---
name: "🐛 バグ修正"
about: 抽出ミス・フォーム生成の不具合など、既存機能のバグ修正
title: "[BUG] "
labels: ["bug", "claude-code"]
assignees: []
---

## 🐛 問題の説明

<!-- 何が起きているか。期待する動作と実際の動作 -->

**期待する動作**:

**実際の動作**:

**再現手順**:

1.
2.

**再現データ**:

<!-- 抽出ミスの場合は、問題のメール本文を個人情報を伏せた架空データに置き換えて貼る。実メールは貼らない -->

```text

```

## 📂 影響範囲

<!-- 該当するものにチェック -->
- [ ] メール解析（`src/parser.gs`）
- [ ] Gmail 検索・ラベル付与（`src/gmail.gs`）
- [ ] フォーム作成・事前入力URL（`src/formBuilder.gs`）
- [ ] 通知（`src/notify.gs`）
- [ ] 実行関数・トリガー（`src/main.gs`）
- [ ] 設定値（`src/config.gs`）

## 📑 出力契約(Claude必読)

- 修正前に原因の仮説と根拠を説明する
- 解析ロジックのバグは、修正前に失敗するテストを `test/parser.test.js` に追加する
- 修正内容と影響範囲を報告する
- 不明点があれば推測せず質問する

## 📂 スコープ境界

**許可パス**:

- `src/`
- `test/`
- `ai_docs/fixes/`

**禁止パス**:

- `.git/`
- `.github/workflows/`
- `node_modules/`
- `.clasp.json`（スクリプトIDを含むローカル設定）
- `src/appsscript.json` の `oauthScopes`（権限追加は要承認）

※ 上記以外に変更が必要な場合はこのIssueで要承認

## 🛡️ 安全弁

- 修正は最小限にとどめ、無関係なリファクタリングをしない
- 5ファイル以上の変更が必要になったら、途中で報告して指示を待つ
- `clasp push` など GAS 本番環境への反映は行わない（人が実施する）

## 📋 Claude Code用タスク定義

- [ ] 再現テストの追加（失敗することを確認）
- [ ] 原因の特定
- [ ] 修正の実装
- [ ] `npm run lint` が成功（GAS 構文チェック）
- [ ] `npm test` が成功
- [ ] `ai_docs/fixes/<Issue番号>-<概要>.md` に原因と対処を記録

## 🧾 コミット規約

```text
fix(parser): [修正内容の簡潔な説明]

- 原因
- 対処

Closes #[Issue番号]
```

詳細: [Conventional Commits](https://www.conventionalcommits.org/)

## ⚠️ 注意事項

- [ ] `ai_docs/coding_standards.md` のルールに従う（GAS / JavaScript）
- [ ] 実メールの本文・個人情報をテストやログにコミットしない（`test/fixtures/` は架空データのみ）

## ✅ 完了条件

- [ ] **CI が全てパス** ← 最優先
- [ ] 再現テストが追加され、修正後にパスする
- [ ] 既存テストが全てパスする
- [ ] 修正記録が `ai_docs/fixes/` にある
- [ ] 作業ログがこのIssueに記録されている

## 📝 作業ログ

<!-- Claude Codeの作業記録をここに記載 -->
