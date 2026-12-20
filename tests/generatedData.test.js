import fs from "node:fs/promises";
import { describe, expect, it } from "vitest";
import {
  getGeneratedDataFiles,
  renderGeneratedFile,
} from "../scripts/generate-data.mjs";

// 最初に違う行を求める。文字列が同じ場合は null を返す。
// 末尾改行だけの差や空白だけの差も、行の差として検出する。
// 片側にその行が無い場合は、その側を undefined のまま返す。
export function findFirstDifference(left, right) {
  if (left === right) {
    return null;
  }

  const leftLines = left.split("\n");
  const rightLines = right.split("\n");
  const lineCount = Math.max(leftLines.length, rightLines.length);

  for (let index = 0; index < lineCount; index += 1) {
    if (leftLines[index] !== rightLines[index]) {
      return {
        line: index + 1,
        left: leftLines[index],
        right: rightLines[index],
      };
    }
  }

  return null;
}

function formatLineExcerpt(value) {
  return value === undefined ? "<行なし>" : JSON.stringify(value);
}

// 差分1件分の報告を作る。ファイル名、最初に違う行、両側の抜粋、理由を含む。
export function formatDifference({ file, reason, leftLabel, rightLabel, left, right }) {
  const difference = findFirstDifference(left, right);
  if (!difference) {
    return null;
  }

  return [
    `${file.generated} (source: ${file.raw})`,
    `  理由: ${reason}`,
    `  最初に違う行: ${difference.line}`,
    `  ${leftLabel}: ${formatLineExcerpt(difference.left)}`,
    `  ${rightLabel}: ${formatLineExcerpt(difference.right)}`,
  ].join("\n");
}

async function renderPass() {
  const files = getGeneratedDataFiles();
  const contents = new Map();

  for (const file of files) {
    contents.set(file.generated, await renderGeneratedFile(file));
  }

  return { files, contents };
}

describe("generated data", () => {
  it("matches deterministic generator output", async () => {
    const firstPass = await renderPass();
    const secondPass = await renderPass();
    const problems = [];

    const firstPaths = firstPass.files.map((file) => file.generated);
    const secondPaths = secondPass.files.map((file) => file.generated);
    const onlyInFirst = firstPaths.filter((name) => !secondPaths.includes(name));
    const onlyInSecond = secondPaths.filter((name) => !firstPaths.includes(name));

    if (onlyInFirst.length > 0 || onlyInSecond.length > 0) {
      problems.push(
        [
          "生成対象のパスの集合が2巡で一致しない（固定した入力での描画結果の不一致）",
          `  1巡目だけにある: ${onlyInFirst.join(", ") || "なし"}`,
          `  2巡目だけにある: ${onlyInSecond.join(", ") || "なし"}`,
        ].join("\n"),
      );
    }

    for (const file of firstPass.files) {
      const firstContent = firstPass.contents.get(file.generated);
      const secondContent = secondPass.contents.get(file.generated);

      if (secondContent !== undefined && secondContent !== firstContent) {
        problems.push(
          formatDifference({
            file,
            reason:
              "固定した入力での描画結果の不一致（2巡同士が違うため、生成側の非決定性が原因）",
            leftLabel: "1巡目",
            rightLabel: "2巡目",
            left: firstContent,
            right: secondContent,
          }),
        );
      }

      let saved = null;
      try {
        saved = await fs.readFile(file.generated, "utf8");
      } catch (error) {
        if (error.code !== "ENOENT") {
          throw error;
        }
      }

      if (saved === null) {
        problems.push(
          [
            `${file.generated} (source: ${file.raw})`,
            "  理由: 現在の描画結果と保存済み生成物の不一致（保存済みファイルが無い）",
          ].join("\n"),
        );
      } else if (saved !== firstContent) {
        problems.push(
          formatDifference({
            file,
            reason:
              "現在の描画結果と保存済み生成物の不一致（再生成のし忘れ、保存済みファイルの手編集、生成したときの実行環境の違いのいずれか）",
            leftLabel: "保存済み",
            rightLabel: "1巡目",
            left: saved,
            right: firstContent,
          }),
        );
      }
    }

    expect(problems).toEqual([]);
  });
});

describe("findFirstDifference", () => {
  it("returns null for identical strings", () => {
    expect(findFirstDifference("a\nb\n", "a\nb\n")).toBeNull();
  });

  it("reports the first differing line with both excerpts", () => {
    expect(findFirstDifference("a\nb\nc\n", "a\nx\nc\n")).toEqual({
      line: 2,
      left: "b",
      right: "x",
    });
  });

  it("detects a trailing-newline-only difference", () => {
    const difference = findFirstDifference("a\n", "a");
    expect(difference.line).toBe(2);
    expect(difference.left).toBe("");
    expect(difference.right).toBeUndefined();
  });

  it("detects a whitespace-only difference", () => {
    const difference = findFirstDifference("a b", "a  b");
    expect(difference.line).toBe(1);
    expect(difference.left).toBe("a b");
    expect(difference.right).toBe("a  b");
  });

  it("formats a report with file name, line, reason, and both sides", () => {
    const report = formatDifference({
      file: { generated: "src/data/generated/example.js", raw: "data/raw/example.json" },
      reason: "固定した入力での描画結果の不一致",
      leftLabel: "1巡目",
      rightLabel: "2巡目",
      left: "a\nb\n",
      right: "a\nx\n",
    });

    expect(report).toContain("src/data/generated/example.js");
    expect(report).toContain("data/raw/example.json");
    expect(report).toContain("最初に違う行: 2");
    expect(report).toContain("固定した入力での描画結果の不一致");
    expect(report).toContain('"b"');
    expect(report).toContain('"x"');
  });

  it("shows a missing line as such in the report", () => {
    const report = formatDifference({
      file: { generated: "src/data/generated/example.js", raw: "data/raw/example.json" },
      reason: "現在の描画結果と保存済み生成物の不一致",
      leftLabel: "保存済み",
      rightLabel: "1巡目",
      left: "a",
      right: "a\n",
    });

    expect(report).toContain("<行なし>");
  });
});
