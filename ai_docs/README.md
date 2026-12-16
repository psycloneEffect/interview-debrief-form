# AI Docs

このディレクトリは、Claude Codeがタスクを実行する際に参照するドキュメントを格納します。

## 目的

Claude Codeに**プロジェクト固有の文脈**を理解させるための重要なディレクトリです。人間のチームメンバーにプロジェクトのWikiを共有するのと同じように、Claudeにもプロジェクトの背景・規約・用語を伝える必要があります。

## ディレクトリ構成

### 📄 基本ドキュメント

| ファイル | 説明 | 優先度 |
|---------|------|--------|
| `architecture.md` | システムアーキテクチャの概要 | 🔴 必須 |
| `coding_standards.md` | プロジェクトのコーディング規約 | 🔴 必須 |
| `glossary.md` | 用語集・略語集 | 🔴 必須 |
| `migration_guide.md` | バージョン移行時のガイドライン | 🟡 推奨 |

### 📁 作業成果物

| ディレクトリ | 説明 |
|-------------|------|
| `analysis/` | 調査レポート(Issue番号-タイトル.md) |
| `suggestions/` | Claudeからの技術的提案 |
| `fixes/` | バグ修正の詳細記録 |

## 更新ルール

### 1. テンプレートのカスタマイズ

初回セットアップ時に、`.template`ファイルをコピーして実際のプロジェクト内容に書き換えてください:

```bash
cp architecture.md.template architecture.md
cp coding_standards.md.template coding_standards.md
cp glossary.md.template glossary.md
cp migration_guide.md.template migration_guide.md
```

### 2. 継続的な更新

- 新しい技術スタックを導入したら`architecture.md`を更新
- コーディング規約が変更されたら`coding_standards.md`を更新
- プロジェクト固有の用語が増えたら`glossary.md`に追加
- 定期的に古い情報を見直し(3ヶ月に1回を推奨)

### 3. Issue番号との紐付け

作業成果物は必ずIssue番号を含むファイル名で保存:

```
analysis/123-performance-investigation.md
suggestions/456-database-optimization.md
fixes/789-auth-bug-fix.md
```

## 使い方

### Claude Codeに参照させる方法

Issue Templateの「制約・注意事項」セクションで明示的に指示:

```markdown
## ⚠️ 制約・注意事項
- [ ] `ai_docs/coding_standards.md`のルールに従う
- [ ] `ai_docs/migration_guide.md`の手順を参照
- [ ] `ai_docs/glossary.md`で用語を確認
```

### ドキュメントの詳細度の目安

**新しいメンバーがオンボーディングで読むレベル**の詳細度が理想です:

- ✅ 良い例: 「ユーザー取得関数は`fetchUserById()`を使用。理由: キャッシュ機構が組み込まれているため」
- ❌ 悪い例: 「適切な命名をすること」

## よくある質問

### Q: ai_docs/はリポジトリにコミットすべき?

**A:** はい、必ずコミットしてください。チーム全体とClaude Code両方が参照します。

### Q: 機密情報が含まれる場合は?

**A:** 以下のいずれかの方法で対処:
- `.gitignore`で除外(`ai_docs/local/`など)
- Privateリポジトリを使用
- 機密情報は別のセキュアな場所に保存し、リンクのみ記載

### Q: どれくらい詳細に書くべき?

**A:** 以下を基準に判断:
- 新メンバーが理解できるか?
- Claude Codeが適切な判断ができるか?
- 具体例が含まれているか?

### Q: 英語で書くべき?

**A:** プロジェクトの公用語に合わせてください。日本語プロジェクトなら日本語で問題ありません。

## メンテナンス

### レビュー周期

- **毎月**: `analysis/`, `suggestions/`, `fixes/`の整理(クローズしたIssueの成果物をアーカイブ)
- **四半期**: 基本ドキュメント(architecture.md等)の見直し
- **年次**: 全体的な構成の見直し

### アーカイブ方法

古い作業成果物は`archive/YYYY/`ディレクトリに移動:

```bash
mkdir -p ai_docs/archive/2024
mv ai_docs/analysis/123-*.md ai_docs/archive/2024/
```

## 参考リンク

- [Claude Code 公式ドキュメント](https://docs.claude.com/en/docs/claude-code)
- [本リポジトリのセットアップガイド](../docs/setup-guide.md)
