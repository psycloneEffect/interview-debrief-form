# コーディング規約（GAS / JavaScript）

このリポジトリは TypeScript を使わない、プレーンな JavaScript（GAS V8 ランタイム）のプロジェクト。型は JSDoc で表現する。

## 命名規則

| 対象 | 形式 | 例 |
| --- | --- | --- |
| 関数・変数 | camelCase | `parseInterviewInfo`、`mailLink` |
| 非公開関数 | camelCase + 末尾 `_` | `buildForm_`、`extractStage_` |
| 定数 | UPPER_SNAKE_CASE | `CONFIG`、`PROP_PREFIX`、`LEGAL_FORM_PATTERN_` |
| ソースファイル | camelCase の `.gs` | `formBuilder.gs` |
| テストファイル | `<対象>.test.js` | `parser.test.js` |

- 末尾 `_` の関数は GAS エディタの実行プルダウンに出ない。手動実行やトリガーの対象にする関数だけ `_` を付けない
- 全 `.gs` が 1 つのグローバルスコープを共有するため、新しいトップレベル名を足すときは `grep` で既存の名前と重複しないことを確認する

## 言語仕様

### 使えるもの・使えないもの

| 使える | 使えない（GAS で動かない） |
| --- | --- |
| `const` / `let`、アロー関数、テンプレートリテラル、分割代入、スプレッド構文 | `import` / `export`（ES Modules） |
| `Array.prototype.includes`、`Object.entries`、正規表現の名前付きキャプチャ | `require()`、npm パッケージ |
| `class` | `setTimeout` / `fetch`（代わりに `Utilities.sleep` / `UrlFetchApp`） |

### 非同期処理

GAS のサービス呼び出しは同期的に動く。`async` / `await` や Promise は使わない。

### モジュールとテスト用エクスポート

Node.js から読み込むファイルは、末尾で次のようにエクスポートする。GAS 上では `module` が未定義なので何も起きない。

```javascript
// Node.js（テスト）から読み込むためのエクスポート。GAS上では module が未定義のため何もしない。
if (typeof module !== 'undefined') {
  module.exports = { parseInterviewInfo, normalize_ };
}
```

### トップレベルでの参照禁止

ファイルの読み込み順は保証されない。関数の外で他ファイルの定数を参照しない。

```javascript
// ❌ config.gs より先に読まれると ReferenceError
const LIMIT = CONFIG.MAX_THREADS;

// ✅ 関数の中で参照する
function findInterviewThreads_() {
  const threads = GmailApp.search(CONFIG.SEARCH_QUERY, 0, CONFIG.MAX_THREADS);
}
```

## レイヤーの分離

| ファイル | GAS サービスの利用 | Node.js でのテスト |
| --- | --- | --- |
| `parser.gs` | 禁止 | 必須 |
| `config.gs` | 禁止 | テストから読み込む |
| それ以外 | 可 | 対象外（GAS 上で `previewInterviewMails` などで確認） |

- 新しい解析・整形ロジックは、GAS サービスに依存しない純粋関数として `parser.gs` に書き、テストを付ける
- GAS のオブジェクト（`GmailThread` など）は `gmail.gs` などの境界でプレーンなオブジェクトに変換してから渡す
- `Date` はタイムゾーン `Asia/Tokyo` を前提にする。表示用の整形は `Utilities.formatDate(d, 'Asia/Tokyo', ...)` を使う

## JSDoc

すべての関数に JSDoc を書き、引数と戻り値の型を明示する。GAS の型は `GoogleAppsScript.*` 名前空間で書く。

```javascript
/**
 * スレッドに紐づくフォームIDを返す（未作成なら null）。
 * @param {string} threadId
 * @return {?string}
 */
function findFormIdForThread_(threadId) { ... }
```

- 取れなかった値は `null`、リストは空配列で返す（`undefined` を返さない）
- コメントは「なぜ」を書く。TODO には Issue 番号を付ける（例: `// TODO: 候補日の列挙に対応 (#12)`）

## エラーハンドリング

- 失敗してよい処理（削除済みフォームを開くなど）だけ `try` / `catch` で握りつぶし、その理由をコメントに書く
- それ以外は例外をそのまま投げる。トリガー実行時の例外は GAS の実行ログとメール通知で確認できる
- ログは `Logger.log` を使う。`console.log` は Node.js 側（テスト・スクリプト）でのみ使う

## テスト

- テストランナーは `node:test`、アサーションは `node:assert/strict`
- テスト名は日本語で「条件: 期待する結果」の形にする（例: `'直接応募スレッド: 署名から社名を取る'`）
- テストファイルの先頭で `process.env.TZ = 'Asia/Tokyo'` を設定する（`Date` を作る前に）
- フィクスチャ（`test/fixtures/`）は架空のデータだけを使う。実在の企業名・人名・連絡先・受信メールを含めない
- 抽出ミスのバグ修正では、修正前に失敗するテストを先に追加する

## フォーマット

- インデント: スペース 2 個
- 文字列: シングルクォート。埋め込みがあるときだけテンプレートリテラル
- セミコロン: 付ける
- 1 行 120 文字程度まで。長いメソッドチェーンは改行する
- フォーマッタは導入していない。既存コードのスタイルに合わせる

## 禁止事項

- ❌ スクリプト ID（`.clasp.json`）、API キー、メールアドレスなどのハードコード・コミット
- ❌ 実メールの本文や個人情報をテスト・ログ・Issue に残す
- ❌ `parser.gs` で GAS サービスを使う
- ❌ トップレベルでの他ファイル定数の参照
- ❌ ファイル間での同名関数・同名定数の定義
- ❌ Issue での承認なしに `appsscript.json` の OAuth スコープを増やす

## 確認コマンド

```bash
npm run lint   # 構文チェックとグローバル宣言の衝突検出
npm test       # parser.gs の単体テスト
```

## Git

- コミットメッセージは [Conventional Commits](https://www.conventionalcommits.org/)。scope にはファイル名を使う（`fix(parser): ...`、`feat(formBuilder): ...`）
- ブランチ名: `feature/<Issue番号>-<概要>`、`fix/<Issue番号>-<概要>`。Claude Code が作るブランチは `claude/<概要>`
- main への直接 push はしない。PR 経由でマージする

---

**最終更新**: 2026-12-16
