# テンプレート統一（Issue #18）段階3-2: v1.8.0 の取り込みと A-1 のそろえ直し

- Issue: [#18](https://github.com/rectaris/gakumasu-timeline/issues/18)
- プルリクエスト: [#31](https://github.com/rectaris/gakumasu-timeline/pull/31)
- 完了日: 2026-12-17
- 結果: 完了
- 記録の種別: 通常

## 決めたこと

- 段階3-2は、copier update（v1.7.0 から v1.8.0）の差分と、A-1 の手戻し2か所を1つのプルリクエストに入れる。
  理由は、段階3-1のリハーサルで、テンプレート側の bridge 実物と `SPEC_COPIER_ADOPTION.md` の Bridge 行が v1.7.0 から v1.8.0 で不変であり、update だけでは A-1 が残ることを実物で確認したため。
  判断の出典: 段階3の開始はユーザーの指示（2026-12-17、リリース連絡経由）。この形は段階3-1の実測に基づく範囲案を親担当が採用したもの。
- 完了記録の索引（`docs/work-log/index.md`）へは、このプルリクエストで行を追加しない。
  理由は、今回取り込んだ v1.8.0 の `SPEC_WORK_LOG.md` により、索引は生成物となり、通常のプルリクエストでは編集しない作法に変わったため。
  索引への反映は、生成スクリプトによる専用の索引更新プルリクエストで後から行う。
  判断の出典: 取り込み後の仕様書の実物。
- Issue #18 は、このプルリクエストのマージ後も開いたままにし、締めはマージ後の確認で行う。
  理由は、A-1 を閉じられるのは、マージ後の main で差異が消えたことを確認してからであるため。
  判断の出典: 段階1で定めた進め方（差異は Issue で扱い、解消したらそろえて閉じる）。

## 変更の概要

- copier update で temp_project v1.8.0 を取り込んだ（11パス）。
  `.copier-answers.yml` の `_commit: v1.8.0` 化、仕様書6件（`SPEC_COPIER_ADOPTION.md`、`SPEC_DEVELOPMENT_FLOW.md`、`SPEC_EXTERNAL_SERVICES.md`、`SPEC_ORCHESTRATION.md`、`SPEC_WORK_LOG.md`、`WORK_LOG_MIGRATION.md`）とスクリプト3件（`opencode_go_transport.py`、`referent-contract.py`、`validate-copier-update.py`）の変更、新規 `generate-work-log-index.py`。
  層Bとして残っていた3件（`validate-copier-update.py`、`SPEC_WORK_LOG.md`、`SPEC_COPIER_ADOPTION.md` の前進分）はこの取り込みで届いた。
- A-1 の手戻しを2か所に入れた。
  `.codex/hooks/stop_review_gate.py` をテンプレートの転送形へ戻し、`SPEC_COPIER_ADOPTION.md` の Bridge 行をテンプレートの文面（"the legacy Stop bridge forwards to the managed lifecycle gate."）へ戻した。
  これで、temp_project Issue #161 で直った Stop Review Gate 節の仕様文と実物が timeline 側でも一致する。
- 本記録を追加した。
- 製品コードとプロジェクト所有ファイルは変更していない。

## 検証結果

- 行った検証（コマンド）:
  - `.project-agent-workflow/scripts/update-from-copier.sh --defaults --vcs-ref v1.8.0`（プロジェクトの wrapper、Copier 9.19.1）
  - `python3 .project-agent-workflow/scripts/validate-copier-update.py --destination .`
  - `validate-changes.py --all`（Ruff 入りの venv、Python 3.13.18 / Ruff 0.15.7 で実行）
  - `npm ci` のうえ `npm run verify`
  - 棚卸しコマンド `scripts/inventory-downstream-divergence.py`（テンプレート v1.8.0 を候補版として実行）
  - `git diff --check`、段階3-1のリハーサル clone の作業ツリーとの全パス一致確認
- 結果:
  - update は終了コード0で、競合、競合マーカー、`*.rej` は無い。
    差分はリハーサルと同一の13パス（update の11パスと A-1 の2か所）だけだった。
  - `validate-copier-update.py` は合格した（"Copier update result validation passed"）。
  - `validate-changes.py --all` は合格した（"All checks passed!"）。
  - `npm run verify`（validate:data、verify:tests、build、本番データ境界確認）は全て合格した（終了コード0）。
  - 棚卸しの結果は、一致170件、条件付き未出荷1件（`codex-ci-autofix.yml`、`ci_autofix_mode: disabled` によるもので説明済み）、内容差異0件だった。
    A-1 の差異が消えたことを確認した。
  - 確認した版: `origin/main` の `e40ffef7`（PR #30 のマージ時点）から作った作業ツリー。
- CI: このプルリクエスト上で実行される（完了は CI 監視で確認する）。
- 行っていない検証と、その理由: プルリクエストの CI 一式はまだ行っていない。
  作成後に CI で確認するため。

## 影響と、問題が起きたときに戻す方法

- 影響を受ける範囲: テンプレート由来の仕様書とスクリプトだけ。
  製品コードの挙動は変わらない。
  Stop hook の bridge は、古い設定から呼ばれた場合に正規実装へ転送する形に戻る（正規実装は助言のみで終了を止めない）。
- 戻す方法: このプルリクエストを revert すると、取り込み済み版が v1.7.0 へ戻り、bridge も no-op へ戻る。

## 残件

- このプルリクエストのマージ後に、main で再棚卸しして A-1 の完了を確認し、Issue #18 の締めを行う（担当は Issue #18 の作成元チャット）。
- 索引への本記録の反映は、生成スクリプトによる専用の索引更新プルリクエストで後から行う。
