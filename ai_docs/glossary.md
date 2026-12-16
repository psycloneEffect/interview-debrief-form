# 用語集・略語集

## ドメイン用語

| 用語 | 説明 | コード上の表現 |
| --- | --- | --- |
| 面接案内メール | 企業またはエージェントから届く、面接日時・形式などを知らせるメール | Gmail のスレッド |
| 直接応募 | 企業と直接やり取りする応募。くだけた返信の往復になりやすい | `info.agent === null` |
| エージェント | 転職エージェント。定型フォーマットの案内メールを送ってくる | `CONFIG.AGENTS`（送信元ドメイン → 名前） |
| 選考段階 | カジュアル面談・一次〜三次面接・最終面接・実習・職場見学 | `STAGES`、`info.stage` |
| 推定 | 「面接」とだけあり段階が明示されていないとき一次面接と推定したこと | `info.stageEstimated` |
| 形式 | 対面・オンライン・電話 | `FORMATS`、`info.format` |
| 面接官 | メール本文や署名から抽出した面接担当者名（敬称なし） | `info.interviewers` |
| 感想フィードバックフォーム | 面接ごとに作る Google フォーム。名前は `yyyymmdd_企業名_面接感想フィードバック` | `getOrCreateForm_()` |
| 事前入力 URL | 抽出値を埋めた回答 URL。フォームは既定値を持てないため使う | `buildPrefilledUrl_()` |
| 処理済みラベル | フォームを作成したスレッドに付ける Gmail ラベル | `CONFIG.PROCESSED_LABEL` |

## 技術用語・略語

| 略語 | 正式名称 | 説明 |
| --- | --- | --- |
| GAS | Google Apps Script | Google のサーバー上で動く JavaScript 実行環境 |
| clasp | Command Line Apps Script Projects | GAS をローカルから push / pull する CLI |
| V8 ランタイム | - | GAS の現行ランタイム。ES2015 以降の構文（`const`、アロー関数、テンプレートリテラル）が使える |
| ScriptProperties | PropertiesService.getScriptProperties() | スクリプト単位のキーバリューストア。スレッドとフォームの対応を保存する |
| トリガー | 時間主導型トリガー | `ScriptApp.newTrigger()` で登録する定期実行 |

## 命名上の慣習

| パターン | 意味 | 例 |
| --- | --- | --- |
| 末尾 `_` | 非公開関数。GAS エディタの実行プルダウンに表示されない | `processThread_` |
| 末尾 `_` なし | エントリポイント（手動実行・トリガー対象）か、テストから呼ぶ公開関数 | `createFormsForRecentInterviews`、`parseInterviewInfo` |
| `UPPER_SNAKE_CASE` | 定数 | `CONFIG`、`PROP_PREFIX` |

---

**最終更新**: 2026-12-16
