/**
 * 設定値と定数。
 * 注意: 他ファイルのトップレベル（関数の外）から CONFIG を参照しないこと。
 *       GAS はファイルの読み込み順に依存するため、関数内からのみ参照する。
 */

const CONFIG = {
  /** Gmail検索クエリ。除外したい送信元は -from: に追加する */
  SEARCH_QUERY:
    'newer_than:30d (面接 OR 面談 OR 選考) -category:promotions -category:social ' +
    '-from:(scout@bizreach.co.jp OR event-tech@findy.co.jp OR career-user@paiza.jp)',
  MAX_THREADS: 30,
  /** 件名にこの語を含むスレッドは対象外 */
  EXCLUDE_SUBJECT_WORDS: ['スカウト', 'イベント', 'セミナー', '状況伺い', 'メルマガ', '予約フォーム'],
  /** 面接日が今日から何日前までの面接を自動処理の対象にするか */
  LOOKBACK_DAYS: 7,
  /** 終了時刻が分からない場合に仮定する面接時間（分） */
  DEFAULT_DURATION_MIN: 60,
  /** 処理済みスレッドに付けるGmailラベル（空文字なら付けない） */
  PROCESSED_LABEL: '面接FB/フォーム作成済',
  /** 作成したフォームを移動するDriveフォルダID（空文字ならマイドライブ直下） */
  FOLDER_ID: '',
  /** 回答を集約するスプレッドシートID（空文字なら連携しない）。企業比較に便利 */
  RESPONSE_SPREADSHEET_ID: '',
  /** フォーム作成後、事前入力済みURLを自分宛てにメール通知するか */
  NOTIFY_BY_EMAIL: true,
  /** 送信元ドメイン → エージェント名 */
  AGENTS: {
    'geekly.co.jp': 'ギークリー',
    'doda.jp': 'doda',
    'r-agent.com': 'リクルートエージェント',
    'mynavi.jp': 'マイナビ',
    'bizreach.co.jp': 'ビズリーチ',
    'paiza.jp': 'paiza',
    'en-japan.com': 'エン・ジャパン',
    'atgp.jp': 'atGP',
    'jac-recruitment.jp': 'JACリクルートメント',
  },
  /** 社名候補から除外する語（エージェント・求人媒体の社名など） */
  EXCLUDE_COMPANY_WORDS: ['ギークリー', 'GEEKLY', 'ビズリーチ', 'リクルート', 'パーソルキャリア', 'マイナビ', 'paiza', 'ハローワーク'],
};

/** createFormFromThreadId を手動実行するときのスレッドID（GmailのURL末尾などから取得） */
const THREAD_ID_FOR_MANUAL_RUN = '';

const STAGES = ['カジュアル面談', '一次面接', '二次面接', '三次面接', '最終面接', '実習・職場見学'];
const FORMATS = ['対面', 'オンライン', '電話'];
const PROP_PREFIX = 'thread:';

// Node.js（テスト）から読み込むためのエクスポート。GAS上では module が未定義のため何もしない。
if (typeof module !== 'undefined') module.exports = { CONFIG, STAGES, FORMATS };
