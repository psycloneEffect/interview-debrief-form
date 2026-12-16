# ベストプラクティス

このドキュメントでは、Claude Codeを使った開発ワークフローを効果的に活用するためのベストプラクティスをまとめています。

## Issue作成のコツ

### 1. 明確なスコープ設定

**❌ 悪い例:**
```markdown
## 📂 スコープ境界
**許可パス**:
- `src/**`
```

**✅ 良い例:**
```markdown
## 📂 スコープ境界
**許可パス**:
- `src/components/UserProfile.tsx`
- `src/pages/ProfilePage.tsx`
- `src/api/userApi.ts`

**禁止パス**:
- `src/payment/**`
- `src/admin/**`
- `.github/**`
```

**理由**: 具体的なパスを指定することで、意図しない変更を防ぎます。

### 2. 適切な粒度

**❌ 大きすぎるタスク:**
```markdown
## 🎯 目的
ユーザー管理機能を実装する
```

**✅ 適切な粒度:**
```markdown
## 🎯 目的
ユーザープロフィール編集画面のUI実装
(認証・権限チェックは別Issue #123で実装済み)
```

**ガイドライン**:
- 1 Issue = 1-3時間で完了する作業
- 10ファイル以内の変更
- 明確な完了条件

### 3. コンテキストの提供

**❌ コンテキスト不足:**
```markdown
## 🎯 目的
エラーを修正する
```

**✅ 十分なコンテキスト:**
```markdown
## 🎯 目的
ログイン時の「Token expired」エラーを修正

## 📍 背景
- Issue #456でJWT実装後に発生
- トークンの有効期限が1時間だが、リフレッシュロジックが未実装
- 影響範囲: 全ユーザー(ログイン後1時間経過すると発生)

## 🔍 再現手順
1. ログインする
2. 1時間待つ
3. APIを呼び出すと401エラー

## 📚 参考
- ai_docs/architecture.md の「認証フロー」参照
- トークンリフレッシュの仕様: #456
```

### 4. ai_docs/の積極的な活用

**✅ Issue内で明示的に参照:**
```markdown
## ⚠️ 制約・注意事項
- [ ] `ai_docs/coding_standards.md`の命名規則に従う
- [ ] `ai_docs/glossary.md`でドメイン用語を確認
- [ ] `ai_docs/architecture.md`の認証フローを参照
```

**効果**:
- Claude Codeがプロジェクトの文脈を理解
- 規約に沿ったコード生成
- 用語の誤用を防止

## スコープ境界の設定方法

### パターン1: 機能単位の制限

```markdown
## 📂 スコープ境界
**許可パス**:
- `src/features/user-profile/**`
- `src/components/shared/Avatar.tsx`

**禁止パス**:
- 上記以外の全て
```

**用途**: 新機能開発、独立したモジュール

### パターン2: ディレクトリ単位の制限

```markdown
## 📂 スコープ境界
**許可パス**:
- `src/legacy/payment/**`

**禁止パス**:
- `src/payment/**` (新実装、触らない)
- `database/migrations/**`
- `.github/**`
```

**用途**: レガシーコードの移行、特定ディレクトリのリファクタリング

### パターン3: ファイルタイプ単位の制限

```markdown
## 📂 スコープ境界
**許可パス**:
- `**/*.test.ts`
- `**/*.spec.ts`

**禁止パス**:
- `**/!(*.test|*.spec).ts` (実装コードは触らない)
```

**用途**: テストの追加、ドキュメントの更新

### パターン4: 読み取り専用パスの指定

```markdown
## 📂 スコープ境界
**許可パス**:
- `src/api/newEndpoint.ts` (新規作成)

**参照のみ許可**:
- `src/api/baseApi.ts` (参考にするが変更しない)
- `src/types/api.ts` (型定義を参照)

**禁止パス**:
- 上記以外
```

**用途**: 既存コードを参考にしながら新規実装

## ai_docs/の書き方

### 具体例を豊富に含める

**❌ 抽象的:**
```markdown
## 命名規則
関数名はcamelCaseで記述すること
```

**✅ 具体的:**
```markdown
## 命名規則

### 関数名
- camelCaseで記述
- 動詞で始める

**良い例**:
- `getUserById(id: string)` - ユーザーを取得
- `validateEmail(email: string)` - メールアドレスを検証
- `calculateTotal(items: Item[])` - 合計を計算

**悪い例**:
- `user(id)` - 動詞がない
- `GetUser(id)` - PascalCase(関数はcamelCase)
- `getData()` - 何のデータか不明確
```

### 「なぜ」を記録する

```markdown
## セッション管理

### 注意事項

**セッションIDの生成方法は変更しないこと**

**理由**:
- 既存システム(旧管理画面)と新システムでセッションを共有する必要がある
- 旧システムは特定のフォーマット(`sess_[16桁の16進数]`)を期待している
- 2024年Q4に旧システム廃止予定、その後は変更可能

**関連Issue**: #789
```

### 禁止事項を明示

```markdown
## やってはいけないこと

### ❌ 絶対禁止

1. **個人情報をログに出力**
   ```typescript
   // NG
   console.log('User data:', user)

   // OK
   logger.debug('User ID:', user.id)
   ```

2. **決済処理をトランザクション外で実行**
   ```typescript
   // NG
   await updateInventory()
   await chargePayment()  // エラー時に在庫だけ減る!

   // OK
   await db.transaction(async (tx) => {
     await updateInventory(tx)
     await chargePayment(tx)
   })
   ```

3. **環境変数をハードコード**
   ```typescript
   // NG
   const apiKey = 'sk_live_abc123'

   // OK
   const apiKey = process.env.STRIPE_API_KEY
   if (!apiKey) throw new Error('STRIPE_API_KEY is required')
   ```
```

### プロジェクト固有の用語を定義

```markdown
# glossary.md

| 用語 | 説明 | コード上の表現 |
|------|------|---------------|
| 会員 | システムに登録したユーザー | `User` (モデル) |
| プレミアム会員 | 有料プランのユーザー | `user.subscription.isPremium` |
| ポイント | 購入時に付与される仮想通貨 | `user.points` (1pt=1円) |
| クレジット | API利用枠 | `user.credits` (1cr=1call) |
```

## レビューのポイント

### Claude Codeが生成したコードのチェックリスト

#### 1. 機能要件

- [ ] Issueで指定した機能が実装されている
- [ ] エッジケースが考慮されている
- [ ] エラーハンドリングが適切

#### 2. コード品質

- [ ] 命名規則に従っている(`ai_docs/coding_standards.md`)
- [ ] コメントが適切(「なぜ」が書かれている)
- [ ] 重複コードがない(DRY原則)
- [ ] 適切な抽象化レベル

#### 3. テスト

- [ ] ユニットテストが追加されている
- [ ] テストカバレッジが十分(80%以上推奨)
- [ ] 主要なパスがテストされている
- [ ] エッジケースのテストがある

#### 4. セキュリティ

- [ ] 入力値のバリデーションがある
- [ ] SQLインジェクション対策(Prepared Statement使用)
- [ ] XSS対策(サニタイズ処理)
- [ ] 個人情報の暗号化

#### 5. パフォーマンス

- [ ] N+1クエリが発生していない
- [ ] 大量データの処理が考慮されている(ページネーション等)
- [ ] 不要な計算が繰り返されていない

#### 6. スコープ遵守

- [ ] 許可パス内の変更のみ
- [ ] 禁止パスに変更がない
- [ ] 意図しない副作用がない

### レビューコメントの例

**❌ 不親切:**
```
このコードは良くないです。修正してください。
```

**✅ 具体的:**
```
この部分でN+1クエリが発生する可能性があります:

  for (const user of users) {
    const posts = await getPostsByUserId(user.id)  // N回クエリ
  }

以下のように一括取得を推奨:

  const userIds = users.map(u => u.id)
  const posts = await getPostsByUserIds(userIds)  // 1回のクエリ
  const postsByUserId = groupBy(posts, 'userId')
```

## トラブルシューティング

### 問題: Claude Codeが意図しないファイルを変更

**原因**: スコープ境界が曖昧

**対処**:
```markdown
## 📂 スコープ境界
**許可パス**:
- `src/components/UserProfile.tsx` ← 具体的に指定

**禁止パス**:
- `src/**` を除く全て
- `src/components/**` を除く `UserProfile.tsx` 以外 ← より厳密に
```

### 問題: Claude Codeがai_docs/を参照していない

**原因**: Issue内で明示的に参照していない

**対処**:
```markdown
## ⚠️ 制約・注意事項
以下のドキュメントを**必ず読んで**から作業すること:
- [ ] `ai_docs/coding_standards.md`
- [ ] `ai_docs/glossary.md`
- [ ] `ai_docs/architecture.md`
```

### 問題: コミットが大きすぎる

**原因**: タスクの粒度が大きい

**対処**:
```markdown
## 🛡️ 安全弁
- 10ファイル/500行を超える変更は分割コミット(理由をログに記載)
- 各コミット後にテストを実行

## 📋 タスク定義
### フェーズ1: 基本実装
1. UserProfileコンポーネント作成
2. **コミット**

### フェーズ2: バリデーション
3. バリデーション追加
4. **コミット**

### フェーズ3: テスト
5. テスト追加
6. **コミット**
```

### 問題: CIが頻繁に失敗する

**原因**: ローカルでテストを実行していない

**対処**:
```markdown
## 📋 タスク定義

### 実装
1. コードを実装
2. **ローカルでテストを実行**: `npm test`
3. **ローカルでLintを実行**: `npm run lint`
4. 全てパスしたらコミット

### 完了処理
5. 全テストを再実行
6. CIグリーンを確認してからDraft PR作成
```

## ワークフローの最適化

### 1. テンプレートのカスタマイズ

プロジェクト固有のテンプレートを作成:

```bash
cp .github/ISSUE_TEMPLATE/development_task.md \
   .github/ISSUE_TEMPLATE/frontend_task.md
```

`frontend_task.md`をカスタマイズ:
```markdown
## 📂 スコープ境界(フロントエンド固定)
**許可パス**:
- `src/components/**`
- `src/pages/**`
- `src/hooks/**`

**禁止パス**:
- `src/backend/**`
- `database/**`

## ⚠️ 制約(フロントエンド固定)
- [ ] React Hooksを使用(Class Componentは禁止)
- [ ] Tailwind CSSでスタイリング
- [ ] `ai_docs/frontend-standards.md`に従う
```

### 2. GitHub Actionsのカスタマイズ

プロジェクト固有のチェックを追加:

```yaml
# .github/workflows/claude-code-support.yml
jobs:
  validate-scope:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Check if PR modifies forbidden paths
        run: |
          git diff --name-only origin/main | grep -E '(^database/|^\.github/)' && exit 1 || exit 0
```

### 3. 定期的なai_docs/の見直し

```markdown
# ai_docs/README.md

## メンテナンススケジュール

- **毎週月曜**: 前週のIssue/PRから学んだことを追加
- **毎月1日**: 基本ドキュメントの見直し
- **四半期**: 全体的な構成の見直し
```

## チーム運用のコツ

### 1. オンボーディング

新メンバー向けのチェックリスト:

```markdown
# 新メンバーオンボーディング

- [ ] Claude Codeインストール
- [ ] GitHub CLI インストール
- [ ] リポジトリクローン
- [ ] `ai_docs/`を全て読む
- [ ] 練習Issue(#999)を実行してみる
- [ ] 初めてのPRを作成
```

### 2. ナレッジ共有

```markdown
# 週次ミーティングで共有

- Claude Codeで効率化できたタスク
- 困ったことと解決方法
- ai_docs/に追加すべき知見
```

### 3. メトリクスの計測

```markdown
# 効果測定

- PR作成までの時間: Issue作成から何分?
- CIの成功率: 初回で何%パス?
- レビューコメント数: 平均何件?

→ ai_docs/の改善につなげる
```

## 参考リンク

- [Claude Code 公式ドキュメント](https://docs.claude.com/en/docs/claude-code)
- [GitHub Issue Templates](https://docs.github.com/ja/communities/using-templates-to-encourage-useful-issues-and-pull-requests)
- [Conventional Commits](https://www.conventionalcommits.org/)

---

質問や改善案は[GitHub Issues](https://github.com/psycloneEffect/interview-debrief-form/issues)でシェアしてください!
