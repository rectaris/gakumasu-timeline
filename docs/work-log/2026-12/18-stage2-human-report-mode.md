# テンプレート統一（Issue #18）段階2: human-report.py のモード差異をそろえる

- Issue: [#18](https://github.com/rectaris/gakumasu-timeline/issues/18)
- プルリクエスト: [#30](https://github.com/rectaris/gakumasu-timeline/pull/30)
- 完了日: 2026-12-16
- 結果: 完了
- 記録の種別: 通常

## 決めたこと

- Issue #18 はテーマ単位の Issue であり、差異 A-1（`stop_review_gate.py` の no-op 化）が見直し条件待ちで残るため、この記録は段階の記録とし、Issue は開いたままにする。
  理由は、段階1の棚卸しと方針整理（Issue #18 への投稿）で A-1 の見直し条件を「テンプレート側で仕様文と橋渡し実物が一致すること」と定めたため。
- 段階2でそろえるのは A-2 のモード差異だけとする。
  理由は、段階1で「そろえる」と方針を示した項目が A-2 だけだったため。

## 変更の概要

- `.project-agent-workflow/scripts/human-report.py` の Git モードを 100644 から 100755 へ変更した。
  内容は変更していない（blob は変更前後とも同じ）。
  これにより、取り込み済みテンプレート版 v1.7.0 のモードと一致する。
- 本記録と索引行を追加した。

## 検証結果

- 行った検証（コマンド）:
  - `git ls-files -s .project-agent-workflow/scripts/human-report.py` でモードと blob を確認
  - `git diff --cached --summary` と差分の確認（モード変更のみ）
  - `git diff --check`
- 結果:
  - モードは 100755 になり、blob は変更前と同じ `b6c30c8` で、内容差分は無い。
  - `git diff --check` は合格した。
- CI: このプルリクエスト上で実行される（完了は CI 監視で確認する）。
- 行っていない検証と、その理由: 製品コードのテスト一式は行っていない。
  変更はファイルのモードだけで内容が変わらないため、全体の検証は CI へ委ねる。

## 影響と、問題が起きたときに戻す方法

- 影響を受ける範囲: `human-report.py` が実行可能になることだけ。
  スクリプトの内容と挙動は変わらない。
- 戻す方法: このプルリクエストを revert すると、モードが 100644 へ戻る。

## 残件

- A-1（`stop_review_gate.py` の no-op 化と仕様書の Bridge 行）は、理由と見直し条件を Issue #18 に記録したうえで残している。
  見直し条件が満たされたら、再棚卸ししてそろえる。
- 層B（v1.7.0 後のテンプレートの前進3件）は、次のリリース後の copier update で取り込む。
