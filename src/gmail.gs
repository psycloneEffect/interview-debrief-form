/**
 * Gmail とのやり取り（検索・メッセージ取得・ラベル付与）。
 */

/**
 * 検索クエリに合致し、面接日時と面接関連情報が取れたスレッドを返す。
 * @return {{thread: GoogleAppsScript.Gmail.GmailThread, info: Object}[]}
 */
function findInterviewThreads_() {
  const threads = GmailApp.search(CONFIG.SEARCH_QUERY, 0, CONFIG.MAX_THREADS);
  return threads
    .filter((t) => !CONFIG.EXCLUDE_SUBJECT_WORDS.some((w) => t.getFirstMessageSubject().includes(w)))
    .map((thread) => ({ thread, info: parseInterviewInfo(toMessageData_(thread), CONFIG) }))
    .filter(({ info }) => info.start && (info.isInterview || info.meetingUrl));
}

/**
 * GmailThread を解析用のプレーンなデータに変換する（新しい順）。
 * @param {GoogleAppsScript.Gmail.GmailThread} thread
 * @return {{subject: string, from: string, date: Date, body: string, isSelf: boolean}[]}
 */
function toMessageData_(thread) {
  const me = Session.getActiveUser().getEmail().toLowerCase();
  return thread
    .getMessages()
    .map((m) => ({
      subject: m.getSubject(),
      from: m.getFrom(),
      date: m.getDate(),
      body: m.getPlainBody(),
      isSelf: me !== '' && m.getFrom().toLowerCase().includes(me),
    }))
    .reverse();
}

/**
 * 処理済みラベルをスレッドに付ける（CONFIG.PROCESSED_LABEL が空なら何もしない）。
 * @param {GoogleAppsScript.Gmail.GmailThread} thread
 */
function labelThreadProcessed_(thread) {
  if (!CONFIG.PROCESSED_LABEL) return;
  const label = GmailApp.getUserLabelByName(CONFIG.PROCESSED_LABEL) || GmailApp.createLabel(CONFIG.PROCESSED_LABEL);
  thread.addLabel(label);
}
