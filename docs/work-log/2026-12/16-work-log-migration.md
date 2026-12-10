# 番号付き plan から Issue + PR + 完了記録への移行

- Issue: [#16](https://github.com/rectaris/gakumasu-timeline/issues/16)
- プルリクエスト: [#21](https://github.com/rectaris/gakumasu-timeline/pull/21), [#22](https://github.com/rectaris/gakumasu-timeline/pull/22)
- 完了日: 2026-12-10
- 結果: 完了
- 記録の種別: 通常

## 決めたこと

- 未完了の plan は0件だったため、テーマ単位の Issue への変換は行わなかった。
  棚卸しの実測（次の「変更の概要」）に基づく判断で、変換対象が存在しないことを確認したうえで決めた。
- ルート `AGENTS.md` に残っていた移行前の追跡行（`docs/plan/` で作業を追跡する旨）を、現行テンプレートの文言へ差し替えた。
  理由は、ルート `AGENTS.md` は Copier の `_skip_if_exists` 対象でプロジェクト側が所有するファイルのため、テンプレート更新では自動では直らず、移行手順書の手順1「プロジェクト側の指示と矛盾させない」に当てはまるため。
- テンプレート側の段階D（plan 作成・実行部品の削除）を、このリポジトリでは受け入れ可能と判断した。
  理由は、未完了 plan が無く、新規の番号付き plan の作成を止め、開発記録を Issue + PR + 完了記録へ移したため。

## 変更の概要

- プルリクエスト #21 で temp_project v1.6.0 を取り込み、Issue テンプレート、PR テンプレート、PR 本文チェック、`docs/work-log/` の置き場所と仕様、移行手順書が入った。
- plan の棚卸しを行った。`docs/plan/active/` と `docs/plan/backlog/` に plan ファイルは無く（使い方の README のみ）、`docs/plan/plan.md` は「No active development items.」、番号付き plan 001〜099 は全て `docs/plan/checked/` で完了済みだった。
- このプルリクエストで、ルート `AGENTS.md` の記録ルールを現行化し、最初の完了記録として本記録を追加した。

## 検証結果

- 行った検証（コマンド）:
  - `npm run verify`（データ検証 `validate:data`、テスト `verify:tests`、ビルド `build`、本番データ確認 `verify-production-story-data`）
  - `git diff --check`
  - plan 棚卸し（`docs/plan/active/`、`docs/plan/backlog/`、`docs/plan/plan.md`、`docs/plan/replanned.md`、`docs/plan/shelved/`、`docs/plan/checked.md` の実測確認）
- 結果:
  - `npm run verify` は合格した。データ検証、テスト（vitest core 144件、worker 20件、全て合格）、UI 確認、ビルド、本番データ確認が全て成功した。
  - `git diff --check` は合格した。
  - 未完了 plan は0件で、変換対象が無いことを確認した。
- CI: プルリクエスト #21 の CI は、既知の Playwright インストール失敗（Issue #19）を除き合格した。このプルリクエストの CI はプルリクエスト上で実行される。
- 行っていない検証と、その理由: なし。変更は文書のみで、製品コードの検証は `npm run verify` で行った。

## 影響と、問題が起きたときに戻す方法

- 影響を受ける範囲: 開発記録の運用だけ。製品コード、設定、検証の挙動は変わらない。
- 戻す方法: このプルリクエストを revert すると、`AGENTS.md` の文言と本記録が戻る。移行そのものを取りやめる場合は、移行手順書の記載どおりテンプレート更新を revert する。

## 残件

なし。
テンプレート側の段階Dの実施はテンプレート側の作業で、配布先全件の移行がそろった後に行われる。このリポジトリ側で残っている作業はない。
