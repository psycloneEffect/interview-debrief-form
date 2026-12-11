/**
 * エントリポイント（GASエディタのプルダウンから実行する関数）と処理の組み立て。
 *
 *   previewInterviewMails()          … 解析結果をログに出すだけ（フォームは作らない）
 *   createFormsForRecentInterviews() … 面接が終わった未処理の面接すべてについてフォームを作る
 *   createFormFromThreadId()         … THREAD_ID_FOR_MANUAL_RUN のスレッドから作る
 *   installTrigger()                 … 1時間ごとに createFormsForRecentInterviews を自動実行する
 */

/** 解析結果をログ出力する（ドライラン） */
function previewInterviewMails() {
  findInterviewThreads_().forEach(({ thread, info }) => {
    Logger.log(`--- ${thread.getFirstMessageSubject()}\n  threadId: ${thread.getId()}\n${formatInfo_(info)}`);
  });
}

/** 面接が終了済みで未処理のものについてフォームを作成する（トリガー実行向け） */
function createFormsForRecentInterviews() {
  const now = new Date();
  const oldest = new Date(now.getTime() - CONFIG.LOOKBACK_DAYS * 86400000);

  findInterviewThreads_().forEach(({ thread, info }) => {
    if (findFormIdForThread_(thread.getId())) return; // 処理済み
    if (!info.start || !info.company) return; // 日時か社名が取れないものは手動対応
    const end = info.end || new Date(info.start.getTime() + CONFIG.DEFAULT_DURATION_MIN * 60000);
    if (end > now || info.start < oldest) return; // 面接前、または古すぎる
    processThread_(thread, info);
  });
}

/** THREAD_ID_FOR_MANUAL_RUN のスレッドからフォームを作成（再実行時は同じフォームを作り直す） */
function createFormFromThreadId() {
  if (!THREAD_ID_FOR_MANUAL_RUN) throw new Error('THREAD_ID_FOR_MANUAL_RUN を設定してください');
  const thread = GmailApp.getThreadById(THREAD_ID_FOR_MANUAL_RUN);
  if (!thread) throw new Error('スレッドが見つかりません: ' + THREAD_ID_FOR_MANUAL_RUN);
  processThread_(thread, parseInterviewInfo(toMessageData_(thread), CONFIG));
}

/** 1時間ごとの自動実行トリガーを登録する（重複登録しない） */
function installTrigger() {
  const fn = 'createFormsForRecentInterviews';
  ScriptApp.getProjectTriggers()
    .filter((t) => t.getHandlerFunction() === fn)
    .forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger(fn).timeBased().everyHours(1).create();
  Logger.log('トリガーを登録しました: ' + fn);
}

/**
 * 1スレッド分の処理: フォーム作成 → 事前入力URL作成 → ラベル付与 → 通知。
 * @param {GoogleAppsScript.Gmail.GmailThread} thread
 * @param {Object} info parseInterviewInfo の結果
 * @return {GoogleAppsScript.Forms.Form}
 */
function processThread_(thread, info) {
  const form = getOrCreateForm_(thread.getId(), info);
  buildForm_(form, info, thread.getPermalink());
  if (CONFIG.RESPONSE_SPREADSHEET_ID) {
    form.setDestination(FormApp.DestinationType.SPREADSHEET, CONFIG.RESPONSE_SPREADSHEET_ID);
  }
  const prefilledUrl = buildPrefilledUrl_(form, info);

  labelThreadProcessed_(thread);
  if (CONFIG.NOTIFY_BY_EMAIL) notifyFormCreated_(form, info, prefilledUrl, thread.getPermalink());

  Logger.log(`作成: ${form.getTitle()}\n事前入力URL: ${prefilledUrl}\n編集URL: ${form.getEditUrl()}`);
  return form;
}
