# Example Issue: Python 2→3移行タスク

このドキュメントは、実際にコピー&ペーストして使えるIssueの例です。

## 使い方

1. 以下の内容をコピー
2. GitHub Issuesで「New issue」→「コード移行・アップグレードタスク」テンプレートを選択
3. ペーストして必要に応じて編集
4. Submit!

---

## Issue内容(ここからコピー)

```markdown
---
name: "🔄 コード移行・アップグレードタスク"
about: レガシーコードの移行や依存関係のアップグレードを行うタスク
title: "[MIGRATE] legacy/utilsディレクトリをPython 3に移行"
labels: ["migration", "claude-code"]
assignees: []
---

## 🎯 目的
`src/legacy/utils/`ディレクトリ配下のPython 2コードをPython 3に移行する

## 📦 対象
**対象パス**:
- `src/legacy/utils/`

**ファイル拡張子**:
- `.py`

**移行元→移行先**:
- Python 2.7 → Python 3.11

## 📋 Claude Code用タスク定義

### 環境準備
- [ ] 対象ファイルの洗い出し(`src/legacy/utils/*.py`)
- [ ] 依存関係の確認(requirements.txtを確認)
- [ ] バックアップブランチの確認(このIssueからブランチ作成)

### 実装
- [ ] print文をprint()関数に変換
- [ ] xrange()をrange()に変換
- [ ] .iteritems(), .iterkeys(), .itervalues()を.items(), .keys(), .values()に変更
- [ ] unicode型の扱いを修正(u"string" → "string")
- [ ] except句の構文を修正(`except Exception, e:` → `except Exception as e:`)
- [ ] 変更は段階的にコミット(ファイルごとまたは5ファイルごと)

### 完了処理
- [ ] 全テストの実行と成功確認(`pytest tests/`)
- [ ] Lintエラーの解消(`flake8 src/legacy/utils/`)
- [ ] 作業ログをこのIssueに記録(変更ファイル数、主な変更内容)
- [ ] Draft PRを作成

## 📑 出力契約(Claude必読)
- すべてMarkdownで出力
- 各ステップ終了時に「作業ログ」節を追記(差分要約・ファイル数・既知リスク)
- ファイル変更時は変更内容の概要を報告(どのパターンを何箇所修正したか)
- エラー/不明点は「質問」節で列挙し停止(自己判断で進めない)
- 推測が必要な箇所があれば必ず質問

## 📂 スコープ境界
**許可パス**:
- `src/legacy/utils/**/*.py`
- `tests/legacy/utils/**/*.py` (テストの更新)

**禁止パス**:
- `src/payment/**` (決済処理は触らない)
- `src/admin/**` (管理画面は別Issue)
- `database/migrations/**` (マイグレーションは別Issue)
- `.github/**` (ワークフローは触らない)

※ 上記以外に変更が必要な場合はこのIssueで要承認

## 🧾 コミット規約
```
refactor(legacy): migrate [ファイル名] to Python 3 (#[issue-number])

- print文 → print()関数
- xrange() → range()
- .iteritems() → .items()
```

例:
```
refactor(legacy): migrate string_utils.py to Python 3 (#123)

- print文をprint()関数に変換(5箇所)
- xrange()をrange()に変換(2箇所)
- except構文を修正(1箇所)
```

詳細: [Conventional Commits](https://www.conventionalcommits.org/)

## 🛡️ 安全弁
- すべて**Draft PR**で作成すること
- 5ファイルごとに段階的にコミット(理由をログに記載)
- 各コミット後にテストを実行(`pytest tests/legacy/utils/`)
- テストが失敗した場合は作業を停止して質問

## ⚠️ 制約・注意事項
- [ ] 移行が主目的。過度なリファクタリングは避ける(変数名変更、ロジック改善など)
- [ ] 既存の動作を壊さない(テストが全てパスすること)
- [ ] `ai_docs/migration_guide.md`の「Python 2→3移行」セクションを参照
- [ ] `ai_docs/coding_standards.md`のPython規約に従う
- [ ] 不明点は作業前にコメントで確認

## 📚 参考資料
- [Python 3 公式移行ガイド](https://docs.python.org/3/howto/pyporting.html)
- [2to3 ツールドキュメント](https://docs.python.org/3/library/2to3.html)
- `ai_docs/migration_guide.md` - プロジェクト固有の注意事項

## ✅ 完了条件
- [ ] **CI(lint/test/build)が全てグリーン** ← 最優先
- [ ] `src/legacy/utils/`配下の全`.py`ファイルがPython 3に移行完了
- [ ] 既存機能が正常動作(全テストがパス)
- [ ] Lintエラーが0件(`flake8`でグリーン)
- [ ] 主要リスク・除外項目をPR説明に明記
- [ ] 作業ログ記録済み
- [ ] Draft PRレビュー依頼済み

## 📝 作業ログ
<!-- Claude Codeの作業記録をここに記載 -->

### 対象ファイル一覧
<!--
例:
- string_utils.py
- date_utils.py
- file_utils.py
- math_utils.py
- crypto_utils.py
-->

### 変更サマリー
<!--
例:
- print文 → print()関数: 25箇所
- xrange() → range(): 8箇所
- .iteritems() → .items(): 12箇所
- unicode型の修正: 5箇所
- except構文の修正: 3箇所
-->

### 発見した問題点
<!--
例:
- crypto_utils.py: hashlib.md5()の引数がbytes型必須に(修正済み)
- file_utils.py: open()のエンコーディング指定が必要(utf-8に統一)
-->

### 除外項目
<!--
例:
- なし(全ファイル移行完了)
-->
```

---

## ポイント解説

### 1. スコープ境界が具体的

```markdown
**許可パス**:
- `src/legacy/utils/**/*.py` ← ワイルドカードで柔軟に

**禁止パス**:
- `src/payment/**` ← 重要なパスは明示的に禁止
```

### 2. 出力契約が明確

```markdown
- 各ステップ終了時に「作業ログ」節を追記
- ファイル変更時は変更内容の概要を報告
- 推測が必要な箇所があれば必ず質問
```

### 3. 安全弁が適切

```markdown
- 5ファイルごとに段階的にコミット
- 各コミット後にテストを実行
- テストが失敗した場合は作業を停止して質問
```

### 4. ai_docs/を参照

```markdown
- [ ] `ai_docs/migration_guide.md`の「Python 2→3移行」セクションを参照
- [ ] `ai_docs/coding_standards.md`のPython規約に従う
```

### 5. 完了条件が明確

```markdown
- [ ] **CI(lint/test/build)が全てグリーン** ← 最優先
- [ ] 既存機能が正常動作(全テストがパス)
- [ ] Lintエラーが0件
```

## 期待される結果

このIssueをClaude Codeに渡すと:

1. ✅ `src/legacy/utils/`配下のファイルを自動検出
2. ✅ Python 2→3の変換パターンを適用
3. ✅ 5ファイルごとに段階的にコミット
4. ✅ 各コミット後にテストを実行
5. ✅ 作業ログを詳細に記録
6. ✅ Draft PRを作成

## 作業時間の目安

- 10ファイル程度: 20-30分
- テスト実行・修正: 10-20分
- PR作成: 5分

**合計**: 35-55分程度

## カスタマイズポイント

- **対象パス**: プロジェクトの構造に合わせて変更
- **移行パターン**: Python 2→3以外(Node.js, Reactなど)にも応用可能
- **コミット粒度**: プロジェクトサイズに応じて調整(5ファイル→10ファイルなど)

---

このテンプレートを使って、効率的なコード移行を実現してください!
