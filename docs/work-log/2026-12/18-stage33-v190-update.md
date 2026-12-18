# テンプレート統一（Issue #18）段階3-3: v1.9.0 の取り込み

- Issue: [#18](https://github.com/rectaris/gakumasu-timeline/issues/18)
- プルリクエスト: [#32](https://github.com/rectaris/gakumasu-timeline/pull/32)
- 完了日: 2026-12-18
- 結果: 完了
- 記録の種別: 通常

## 決めたこと

- 取り込みは通常の copier update で行い、手作業の移行はしない。
  理由は、リリース前の配布先ベースライン検証でこのリポジトリが verified だったため。
  判断の出典: リリース作業の指示（作成元チャット 74f1c7aa-b800-4560-89ab-aa8d93f4ce93）と、リリース記録 `~/workspace/dev/work/release-v190/STATE.md` の段階3の検証結果。
- 完了記録の索引（`docs/work-log/index.md`）へは、このプルリクエストで行を追加しない。
  理由は、索引は生成物で、通常のプルリクエストでは編集しない作法のため。
  判断の出典: 取り込み済み v1.8.0 の `SPEC_WORK_LOG.md`。
- Issue #18 は、このプルリクエストのマージ後も開いたままにし、締めはマージ後の確認で行う。
  判断の出典: 段階1で定めた進め方（差異は Issue で扱い、解消したらそろえて閉じる）。

## 変更の概要

- copier update で temp_project v1.9.0 を取り込んだ（9パス）。
  `.copier-answers.yml` の `_commit: v1.9.0` 化、仕様書1件（`SPEC_ORCHESTRATION.md`）と `AGENTS.md`、スクリプト6件（`execution-state-core.py`、`plan_validation_commands.py`、`pr-review-repair.py`、`restructure-plan.py`、`validate-copier-update.py` の変更と、`repair_validation.py` の削除）。
- v1.9.0 の配布先向けの注意2点（LEGACY 形式の計画検証の受理終了、修復の検証と separate repair 操作の廃止）について、このプロジェクトには LEGACY 形式の計画も修復の検証の運用も無いため、対応は不要である。
- 本記録を追加した。
- 製品コードとプロジェクト所有ファイルは変更していない。

## 検証結果

- 行った検証（コマンド）:
  - `.project-agent-workflow/scripts/update-from-copier.sh --defaults --vcs-ref v1.9.0`（Copier 9.15.1。更新前と更新後の検証器を含む）
  - `validate-changes.py --all`（Ruff 入りの venv、Python 3.13.18 / Ruff 0.15.7 で実行）
  - `npm ci` のうえ `npm run verify`
  - `git diff --check`、競合マーカーと `*.rej` の検索
- 結果:
  - update は終了コード0で、競合、競合マーカー、`*.rej` は無い。
  - `validate-changes.py --all` は合格した。
  - `npm run verify` は合格した（終了コード0）。
  - 変更ファイルの一覧は、テンプレートの v1.8.0 から v1.9.0 の差分（管理対象分）と一致した。
  - 確認した版: `origin/main` の `5191ff5`（PR #31 のマージ時点）から作った作業ツリー。
- 行っていない検証と、その理由: 棚卸しコマンドによる取り込み後の再確認は、マージ後の段階で行う。

## 影響と、問題が起きたときに戻す方法

- 影響を受ける範囲: テンプレート管理の開発ワークフロー（仕様書と検証スクリプト）だけ。製品コード、設定、公開物の挙動は変わらない。
- 戻す方法: このプルリクエストを revert すると、取り込み前の v1.8.0 の状態へ戻る。

## 残件

- Issue #18 の受け入れ条件のチェックとクローズは、このプルリクエストのマージ後に行う。
