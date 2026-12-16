# interview-debrief-form

Google Apps Script that builds a Google Form for job seekers to record post-interview impressions, with responses collected in Google Sheets for review.

Gmailに届いた面接案内メールを解析し、面接ごとに感想フィードバック用のGoogleフォームを自動生成するGoogle Apps Script（GAS）です。

## 特徴

- 企業からの直接連絡（くだけた返信のやり取り）と、転職エージェントの定型案内メールの両方から、企業名・日時・選考段階・形式・面接官を抽出する
- 面接ごとに `yyyymmdd_企業名_面接感想フィードバック` のフォームを作成し、再実行時は同じフォームを作り直す
- 抽出した値を事前入力した回答URLを発行する（Googleフォームは既定値を持てないため）
- 形式（オンライン／対面）、選考段階（最終面接／実習）、エージェント経由か、面接官の人数に応じて設問を追加する
- 時間主導トリガーで、面接終了後に自動作成してメール通知する

## ファイル構成

```text
.
├── .clasp.json.example   # clasp 設定のひな形（.clasp.json は gitignore 対象）
├── .claspignore
├── package.json          # テスト実行用（依存パッケージなし）
├── src/
│   ├── appsscript.json   # マニフェスト（タイムゾーン・OAuthスコープ）
│   ├── config.gs         # 設定値と定数
│   ├── main.gs           # 実行用の関数と処理の組み立て
│   ├── gmail.gs          # Gmail の検索・メッセージ取得・ラベル付与
│   ├── parser.gs         # メール解析（GASのサービス非依存）
│   ├── formBuilder.gs    # フォーム作成・設問組み立て・事前入力URL
│   └── notify.gs         # 抽出結果の整形・自分宛て通知
└── test/
    ├── parser.test.js
    └── fixtures/         # 架空のメールデータ
```

## セットアップ

### clasp を使う場合

1. clasp をインストールしてログインする。

    ```bash
    npm install -g @google/clasp
    ```

    ```bash
    clasp login
    ```

2. `.clasp.json.example` を `.clasp.json` にコピーし、`scriptId` に GAS プロジェクトのスクリプトIDを設定する。
3. GAS に反映する。

    ```bash
    clasp push
    ```

### GAS エディタに手で貼る場合

`src/` 内の各 `.gs` を同名のスクリプトファイルとして作成して貼り付け、プロジェクトの設定で「appsscript.json マニフェスト ファイルをエディタで表示する」を有効にして `src/appsscript.json` の内容を反映する。

## 使い方

| 関数 | 内容 |
| --- | --- |
| `previewInterviewMails` | 解析結果をログに出すだけ。最初にこれで抽出結果を確認する |
| `createFormsForRecentInterviews` | 面接が終了済みで未処理の面接についてフォームを作成する |
| `createFormFromThreadId` | `config.gs` の `THREAD_ID_FOR_MANUAL_RUN` のスレッドから作成する |
| `installTrigger` | `createFormsForRecentInterviews` を1時間ごとに実行するトリガーを登録する |

検索対象・除外する送信元・回答の集約先スプレッドシートなどは `src/config.gs` の `CONFIG` で変更する。

## 開発

### テスト

`parser.gs` は GAS のサービスを使わないため、Node.js（22以上。`node --test` のglob指定に必要）で単体テストできる。

```bash
npm test
```

### 実装上の約束

- `parser.gs` では GAS のサービス（`GmailApp`、`Utilities` など）を使わない
- GAS は全ファイルが1つのグローバル名前空間を共有するため、関数名の重複に注意する
- ファイルのトップレベル（関数の外）から他ファイルの定数を参照しない（読み込み順に依存するため）
- テストデータに実在の企業名・人名・連絡先・実際の受信メールを含めない

## 制約

- 「一次」などの明示がなく「面接」とだけあるメールは、一次面接と推定する（説明欄に「（推定）」と表示）
- 日程調整中の候補日が並んだメールでは、最初の日時を面接日として拾う可能性がある
- `appsscript.json` でOAuthスコープを明示している。スコープ不足のエラーが出た場合は追加する

## ライセンス

MIT
