# CLAUDE.md

Gmail の面接案内メールから面接感想フィードバック用の Google フォームを作る Google Apps Script（GAS / JavaScript）。

## 最初に読むもの

- `ai_docs/architecture.md`: 構成・処理の流れ・GAS 固有の制約
- `ai_docs/coding_standards.md`: コーディング規約
- `ai_docs/glossary.md`: ドメイン用語

## コマンド

```bash
npm run lint   # src/*.gs の構文チェックとグローバル宣言の衝突検出
npm test       # parser.gs の単体テスト（Node.js 18 以上、依存パッケージなし）
```

## 必ず守ること

- `src/parser.gs` では GAS のサービス（GmailApp、Utilities など）を使わない
- 全 `.gs` は 1 つのグローバルスコープを共有する。トップレベルの名前を重複させず、関数の外で他ファイルの定数を参照しない
- `import` / `export` と npm パッケージは GAS で動かない
- テストやログに実メール・実在の個人情報を入れない
- `clasp push`（本番反映）、`.clasp.json` の編集、`appsscript.json` の OAuth スコープ追加はしない。必要なら Issue で確認する
- 作業成果物は `ai_docs/analysis/`・`ai_docs/suggestions/`・`ai_docs/fixes/` に `<Issue番号>-<概要>.md` で保存する
