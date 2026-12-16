# セットアップガイド

このドキュメントでは、テンプレートリポジトリを使って新しいプロジェクトでIssue-Driven AI Developmentワークフローを構築する手順を説明します。

## 前提条件

以下のツールがインストールされていることを確認してください:

- [Claude Code](https://docs.claude.com/en/docs/claude-code) - AI駆動のコーディングツール
- [GitHub CLI](https://cli.github.com/) - GitHubをコマンドラインから操作
- Git
- Node.js / Python / Ruby (プロジェクトに応じて)

### Claude Codeのインストール

```bash
# macOS / Linux
curl -fsSL https://claude.com/install.sh | sh

# または npm経由
npm install -g @anthropic/claude-code
```

詳細は[公式ドキュメント](https://docs.claude.com/en/docs/claude-code/getting-started)を参照してください。

### GitHub CLIのインストール

```bash
# macOS
brew install gh

# Ubuntu / Debian
sudo apt install gh

# Windows
winget install GitHub.cli
```

インストール後、認証を行います:

```bash
gh auth login
```

## ステップ1: リポジトリの作成

### 方法A: Use this template (推奨)

1. GitHubでこのリポジトリを開く
2. 「Use this template」ボタンをクリック
3. リポジトリ名を入力して作成
4. ローカルにクローン:

```bash
gh repo clone psycloneEffect/interview-debrief-form
cd interview-debrief-form
```

### 方法B: フォーク

```bash
gh repo fork anthropics/claude-code-workflow-template --clone
cd claude-code-workflow-template
```

## ステップ2: ラベルの作成

以下のラベルを作成します。GitHubのUIまたはCLIで作成できます。

### GitHub CLI での一括作成

```bash
# claude-code: Claude Codeで処理するタスク
gh label create "claude-code" --color "0E8A16" --description "Claude Codeで処理するタスク"

# タスクタイプ
gh label create "migration" --color "FBCA04" --description "コード移行タスク"
gh label create "bug" --color "D73A4A" --description "バグ修正"
gh label create "development" --color "1D76DB" --description "新機能開発"
gh label create "investigation" --color "A2EEEF" --description "調査タスク"
gh label create "rfc" --color "D4C5F9" --description "提案・方式検討"

# ステータス
gh label create "in-progress" --color "C5DEF5" --description "作業中"
gh label create "needs-review" --color "FEF2C0" --description "レビュー待ち"

# その他
gh label create "ai-docs" --color "7057FF" --description "AI向けドキュメント関連"
```

### GitHub UI での作成

1. リポジトリの「Issues」タブを開く
2. 「Labels」をクリック
3. 「New label」で上記のラベルを作成

## ステップ3: GitHub Projectsの設定(オプション)

タスクを可視化したい場合は、GitHub Projectsを設定します。

### 1. 新しいProjectを作成

```bash
# CLIで作成
gh project create --title "Claude Code Tasks" --body "AI駆動開発のタスク管理"
```

または、GitHub UIから:
1. リポジトリの「Projects」タブ → 「New project」
2. テンプレート: 「Board」を選択
3. プロジェクト名: 「Claude Code Tasks」

### 2. カラムの設定

以下のカラムを作成:

- 📋 **ToDo**: 未着手タスク
- 🔄 **In Progress**: Claude Codeが処理中
- 👀 **Needs Review**: レビュー待ち
- ✅ **Done**: 完了

### 3. 自動化の設定

GitHub Actionsが自動的にIssueをProjectに追加するため、手動設定は不要です。

## ステップ4: Branch Protection Rulesの設定

mainブランチへの直接コミットを防止します。

### GitHub UI での設定

1. `Settings` → `Branches` → `Add branch protection rule`
2. Branch name pattern: `main`
3. 以下をチェック:
   - ✅ **Require a pull request before merging**
     - ✅ Require approvals: 1
   - ✅ **Require status checks to pass before merging**
     - ✅ Status checks: `CI / lint-and-test`
   - ✅ **Require conversation resolution before merging**
4. 「Create」をクリック

### GitHub CLI での設定

```bash
gh api repos/:owner/:repo/branches/main/protection \
  --method PUT \
  --field required_status_checks='{"strict":true,"contexts":["CI / lint-and-test"]}' \
  --field enforce_admins=true \
  --field required_pull_request_reviews='{"required_approving_review_count":1}' \
  --field restrictions=null
```

## ステップ5: ai_docs/ のカスタマイズ

**最重要**: プロジェクト固有の情報を`ai_docs/`に記載します。

### 1. テンプレートファイルをコピー

```bash
cd ai_docs
cp architecture.md.template architecture.md
cp coding_standards.md.template coding_standards.md
cp glossary.md.template glossary.md
cp migration_guide.md.template migration_guide.md
```

### 2. 各ファイルを編集

各ファイルを開き、`<!-- 📝 カスタマイズポイント -->`のコメントがある箇所を実際のプロジェクト内容に書き換えます。

#### `architecture.md`

- 使用している技術スタック
- ディレクトリ構造
- 設計原則
- セキュリティ制約

#### `coding_standards.md`

- 命名規則
- コーディングスタイル
- 禁止事項
- テスト規約

#### `glossary.md`

- ドメイン用語
- プロジェクト固有の略語
- データベーステーブル定義
- API命名パターン

#### `migration_guide.md`

- 移行時の注意事項
- 特殊なファイル拡張子の扱い
- よくあるエラーと対処法

### 3. テンプレートファイルを削除

```bash
rm *.template
```

### 4. コミット

```bash
git add .
git commit -m "docs(ai-docs): customize for project"
git push
```

## ステップ6: 動作確認

セットアップが正しく完了したか確認します。

### 1. Issueを作成

```bash
gh issue create --title "[DEV] テスト機能の追加" \
  --label "development,claude-code" \
  --body-file .github/ISSUE_TEMPLATE/development_task.md
```

### 2. Claude Codeで読み込み

```bash
claude-code
```

Claude Codeのプロンプトで:

```
read issue #1
```

### 3. GitHub Actionsの確認

1. リポジトリの「Actions」タブを開く
2. 「Claude Code Support」ワークフローが実行されているか確認
3. Issueにコメントが自動追加されているか確認

### 4. CIの確認

```bash
# テストコードを追加してPRを作成
git checkout -b feature/test
# ... (ファイル編集) ...
git commit -m "test: add sample test"
git push -u origin feature/test

# PRを作成
gh pr create --title "Test PR" --body "Testing CI"
```

「Actions」タブでCIが実行されることを確認します。

## ステップ7: チームへの共有

### 1. README.mdを更新

プロジェクト固有の情報を追加:

- プロジェクトの概要
- 開発環境のセットアップ方法
- Claude Codeの使い方へのリンク

### 2. CONTRIBUTINGガイドの作成

`CONTRIBUTING.md`にチームの開発フローを記載:

```markdown
# コントリビューションガイド

## Issue-Driven AI Development

このプロジェクトでは、Claude Codeを活用した開発ワークフローを採用しています。

### タスクの進め方

1. GitHub Issueを作成(テンプレートを使用)
2. Claude Codeで`read issue #番号`を実行
3. Draft PRが自動作成される
4. CIがグリーンになることを確認
5. レビュー依頼

詳細は[docs/quickstart.md](docs/quickstart.md)を参照。
```

### 3. チームミーティングで説明

- セットアップ手順の共有
- デモンストレーション
- 質問対応

## トラブルシューティング

### GitHub Actionsが実行されない

**原因**: GitHub Actionsが有効になっていない

**対処**:
1. `Settings` → `Actions` → `General`
2. 「Allow all actions and reusable workflows」を選択
3. 「Save」をクリック

### Claude Codeがai_docs/を読み込まない

**原因**: Issue内で明示的に参照していない

**対処**:
Issue Templateの「制約・注意事項」に以下を追加:

```markdown
## ⚠️ 制約・注意事項
- [ ] `ai_docs/architecture.md`を参照
- [ ] `ai_docs/coding_standards.md`に従う
```

### CIが失敗する

**原因**: テストやLintの設定が不足

**対処**:
1. `package.json`(Node.js)または`requirements.txt`(Python)を確認
2. Lintツール(ESLint, flake8など)をインストール
3. `.github/workflows/ci.yml`を環境に合わせて調整

## 次のステップ

- [クイックスタート](quickstart.md) - 5分で始める最短ルート
- [ベストプラクティス](best-practices.md) - 効果的な使い方
- [サンプルIssue](examples/example-issue-migration.md) - 実際のIssue例

## サポート

- 質問: GitHub Discussionsで質問してください
- バグ報告: GitHub Issuesで報告してください
- 改善提案: PRを送ってください!

---

セットアップに問題がある場合は、[GitHub Issues](https://github.com/psycloneEffect/interview-debrief-form/issues)で報告してください。
