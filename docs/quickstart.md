# クイックスタート - 5分で始めるClaude Code

このガイドでは、最短ルートでClaude Codeを使った開発を体験できます。

## 前提条件

- Claude Codeがインストール済み([インストール方法](https://docs.claude.com/en/docs/claude-code))
- GitHubリポジトリがセットアップ済み([セットアップガイド](setup-guide.md))

## ステップ1: Issueを作成 (1分)

GitHub上でIssueを作成します。

### 方法A: GitHub UI

1. リポジトリの「Issues」タブを開く
2. 「New issue」をクリック
3. テンプレートを選択(例: 「汎用開発タスク」)
4. 必要事項を記入:

```markdown
---
name: Development Task
about: Claude Codeで実装する汎用的な開発タスク
title: '[DEV] ユーザープロフィール機能の追加'
labels: development, claude-code
assignees: ''
---

## 🎯 目的・背景
ユーザーが自分のプロフィールを編集できる機能を追加する

## 📑 出力契約(Claude必読)
- 実装の設計判断を記録
- 未解決の技術的負債を明示
- エラー/不明点は質問節で停止

## 📂 スコープ境界
**許可パス**:
- `src/components/UserProfile.tsx`
- `src/pages/ProfilePage.tsx`

**禁止パス**:
- `src/payment/**`
- `.github/**`

## 🛡️ 安全弁
- すべて**Draft PR**で作成すること
- 10ファイル/500行を超える変更は分割コミット

## 📋 Claude Code用タスク定義

### 準備
1. ブランチ`feature/[issue-number]-user-profile`を作成
2. イシューステータスを「In Progress」に変更

### 実装
3. UserProfileコンポーネントを作成
4. ProfilePageにコンポーネントを統合
5. 基本的なバリデーションを追加

### 完了処理
6. 作業ログをイシューに記録
7. **Draft** PRを作成

## ⚠️ 制約・注意事項
- `ai_docs/coding_standards.md`に従う
- React Hooksを使用

## ✅ 完了条件
- [ ] CI(lint/test)がグリーン
- [ ] 実装完了
- [ ] Draft PRレビュー依頼済み
```

5. 「Submit new issue」をクリック

### 方法B: GitHub CLI(より速い!)

```bash
# テンプレートを使ってIssueを作成
gh issue create --title "[DEV] ユーザープロフィール機能の追加" \
  --label "development,claude-code" \
  --body "$(cat .github/ISSUE_TEMPLATE/development_task.md | sed 's/title:.*/title: [DEV] ユーザープロフィール機能の追加/')"
```

## ステップ2: Claude Codeを起動 (30秒)

ターミナルでリポジトリのルートディレクトリに移動し、Claude Codeを起動します。

```bash
cd /path/to/your/project
claude-code
```

## ステップ3: IssueをClaude Codeに読み込ませる (30秒)

Claude Codeのプロンプトで、作成したIssueを読み込ませます。

```
read issue #1
```

または、Issueの内容を直接コピー&ペーストすることもできます。

```
以下のタスクを実行してください:

[Issueの内容をコピー&ペースト]
```

## ステップ4: Claude Codeが自動実行 (2-5分)

Claude Codeが以下を自動で実行します:

1. ✅ ブランチ作成(`feature/1-user-profile`)
2. ✅ コードの実装
3. ✅ 段階的なコミット
4. ✅ 作業ログの記録
5. ✅ Draft PR作成

進捗はリアルタイムでターミナルに表示されます。

### 作業中の出力例

```
🔍 Issueを読み込みました: #1 ユーザープロフィール機能の追加

📋 タスクを分析中...
- UserProfileコンポーネントの作成
- ProfilePageへの統合
- バリデーション追加

🌿 ブランチを作成: feature/1-user-profile

✍️  ファイルを作成: src/components/UserProfile.tsx
✅ コミット: feat(profile): add UserProfile component (#1)

✍️  ファイルを編集: src/pages/ProfilePage.tsx
✅ コミット: feat(profile): integrate UserProfile into ProfilePage (#1)

✍️  テストを追加: src/components/UserProfile.test.tsx
✅ コミット: test(profile): add UserProfile tests (#1)

📝 作業ログを記録中...

🚀 Draft PRを作成中...
✅ PR作成完了: https://github.com/psycloneEffect/interview-debrief-form/pull/2

🎉 タスク完了!
```

## ステップ5: レビューとマージ (1-2分)

### 1. CIの確認

GitHub上でPRを開き、CIが実行されていることを確認します。

- ✅ Lintがパス
- ✅ テストがパス
- ✅ セキュリティチェックがパス

### 2. コードレビュー

変更内容を確認:

```bash
# ローカルでPRをチェックアウト
gh pr checkout 2

# 変更を確認
git diff main

# 動作確認
npm start  # または python manage.py runserver など
```

### 3. マージ

問題がなければマージ:

```bash
# Draft状態を解除
gh pr ready 2

# レビュー承認
gh pr review 2 --approve

# マージ
gh pr merge 2 --squash
```

## 完了! 🎉

これで最初のClaude Code駆動開発が完了しました!

## 次のステップ

### もっと複雑なタスクに挑戦

- **コード移行**: [移行タスクテンプレート](.github/ISSUE_TEMPLATE/migration_task.md)
- **バグ修正**: [バグ修正テンプレート](.github/ISSUE_TEMPLATE/bug_fix.md)
- **調査タスク**: [調査タスクテンプレート](.github/ISSUE_TEMPLATE/investigation_task.md)

### ベストプラクティスを学ぶ

- [ベストプラクティス](best-practices.md) - 効果的な使い方
- [サンプルIssue](examples/example-issue-migration.md) - 実際のIssue例

### ワークフローのカスタマイズ

- [ai_docs/のカスタマイズ](setup-guide.md#ステップ5-ai_docs-のカスタマイズ)
- [GitHub Actionsの調整](setup-guide.md#ステップ3-github-projectsの設定オプション)

## トラブルシューティング

### Claude Codeが応答しない

```bash
# Claude Codeを再起動
exit
claude-code
```

### Issueが見つからない

```bash
# Issue番号を確認
gh issue list

# 正しい番号で再実行
read issue #正しい番号
```

### CIが失敗する

```bash
# ローカルでテストを実行
npm test  # または pytest など

# Lintを実行
npm run lint  # または flake8 など

# 修正してコミット
git add .
git commit -m "fix: resolve CI errors"
git push
```

## ヒント

### 💡 Issueの書き方

- **具体的に**: 「ユーザープロフィール機能」より「ユーザー名とアバターの編集機能」
- **スコープを明確に**: 許可パス・禁止パスを必ず指定
- **ai_docs/を参照**: プロジェクト固有の情報はai_docs/に記載

### 💡 効率的な作業

- **小さく始める**: 最初は1-2ファイルの変更から
- **段階的に進める**: 大きなタスクは複数のIssueに分割
- **フィードバックループ**: 問題があればすぐにIssueを更新

### 💡 チームでの活用

- **テンプレートを共有**: プロジェクト固有のテンプレートを作成
- **作業ログを残す**: 後から振り返れるようにIssueに記録
- **知見を蓄積**: ai_docs/に学びを追加

## 参考リンク

- [Claude Code 公式ドキュメント](https://docs.claude.com/en/docs/claude-code)
- [GitHub CLI ドキュメント](https://cli.github.com/manual/)
- [セットアップガイド](setup-guide.md)

---

質問や問題がある場合は、[GitHub Issues](https://github.com/psycloneEffect/interview-debrief-form/issues)で質問してください!
