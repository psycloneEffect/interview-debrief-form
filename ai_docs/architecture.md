# システムアーキテクチャ

Gmail に届いた面接案内メールを解析し、面接ごとに感想フィードバック用の Google フォームを作る Google Apps Script（GAS）。

## 技術スタック

| 区分 | 内容 |
| --- | --- |
| 言語 | JavaScript（GAS V8 ランタイム。ソースは `.gs` 拡張子） |
| 実行環境 | Google Apps Script（タイムゾーン `Asia/Tokyo`） |
| 利用サービス | GmailApp、FormApp、DriveApp、PropertiesService、ScriptApp、Session |
| デプロイ | clasp（`clasp push`）または GAS エディタへの手動貼り付け |
| テスト | Node.js 18 以上の組み込みテストランナー（`node --test`）。依存パッケージなし |
| Lint | `scripts/check-syntax.js`（構文エラーと、ファイル間のグローバル宣言の衝突を検出） |
| CI | GitHub Actions（`.github/workflows/ci.yml`） |

## ディレクトリ構造

```text
.
├── src/                  # GAS に push するソース（.claspignore で .gs と appsscript.json のみ）
│   ├── appsscript.json   # マニフェスト（タイムゾーン・OAuth スコープ）
│   ├── config.gs         # 設定値と定数（CONFIG, STAGES, FORMATS, PROP_PREFIX）
│   ├── main.gs           # エントリポイントと処理の組み立て
│   ├── gmail.gs          # Gmail 検索・メッセージ変換・ラベル付与
│   ├── parser.gs         # メール解析（GAS サービス非依存。Node.js でテスト可能）
│   ├── formBuilder.gs    # フォーム作成・設問組み立て・事前入力 URL
│   └── notify.gs         # 抽出結果の整形・自分宛て通知
├── test/
│   ├── parser.test.js    # parser.gs の単体テスト
│   └── fixtures/         # 架空のメールデータ
├── scripts/
│   └── check-syntax.js   # npm run lint の実体
├── ai_docs/              # Claude Code 向けドキュメント（このディレクトリ）
└── docs/                 # AI 駆動開発テンプレートの解説
```

## 処理の流れ

```text
installTrigger() で 1 時間ごとに実行
  └─ createFormsForRecentInterviews()            [main.gs]
       ├─ findInterviewThreads_()                [gmail.gs]
       │    ├─ GmailApp.search(CONFIG.SEARCH_QUERY)
       │    ├─ toMessageData_()  GmailThread → プレーンなオブジェクト
       │    └─ parseInterviewInfo()              [parser.gs]
       ├─ 処理済み・面接前・古すぎるものを除外
       └─ processThread_()                       [main.gs]
            ├─ getOrCreateForm_() / buildForm_() [formBuilder.gs]
            ├─ buildPrefilledUrl_()              [formBuilder.gs]
            ├─ labelThreadProcessed_()           [gmail.gs]
            └─ notifyFormCreated_()              [notify.gs]
```

## 設計原則

- **解析ロジックを GAS から切り離す**: `parser.gs` は GAS のサービスを使わず、プレーンなオブジェクトだけを受け取る。GAS との境界は `gmail.gs` の `toMessageData_()` に集める
- **冪等性**: スレッド ID とフォーム ID の対応を ScriptProperties（キーは `PROP_PREFIX + threadId`）に保存し、再実行時は同じフォームを作り直す
- **設定の集約**: 検索条件・除外語・エージェント一覧などの可変値は `config.gs` の `CONFIG` に置く

## 重要な制約

- GAS では全 `.gs` が 1 つのグローバルスコープを共有する。`const` / `let` / `class` をファイル間で重複させると読み込み時にエラーになる（`npm run lint` で検出）。同名の `function` はエラーにならず後勝ちで上書きされるため、特に注意する
- ファイルの読み込み順は保証されないため、トップレベル（関数の外）で他ファイルの定数を参照しない
- `import` / `export` は使えない。Node.js から読み込むため、ファイル末尾で `typeof module !== 'undefined'` のときだけ `module.exports` する
- GAS の実行時間上限（1 回あたり 6 分）を超えないよう、処理件数は `CONFIG.MAX_THREADS` で制限する
- OAuth スコープは `appsscript.json` で明示している。スコープの追加はユーザーの再承認が必要になるため、Issue で承認を得てから行う

---

**最終更新**: 2026-12-16
