/**
 * Googleフォームの作成・設問組み立て・事前入力URL生成。
 */

/**
 * スレッドに紐づくフォームIDを返す（未作成なら null）。
 * @param {string} threadId
 * @return {?string}
 */
function findFormIdForThread_(threadId) {
  return PropertiesService.getScriptProperties().getProperty(PROP_PREFIX + threadId);
}

/**
 * スレッドに紐づく既存フォームを開く。なければ新規作成して紐づけを保存する。
 * @param {string} threadId
 * @param {Object} info parseInterviewInfo の結果
 * @return {GoogleAppsScript.Forms.Form}
 */
function getOrCreateForm_(threadId, info) {
  const existingId = findFormIdForThread_(threadId);
  if (existingId) {
    try {
      return FormApp.openById(existingId);
    } catch (e) {
      // 削除済みなら作り直す
    }
  }
  const date = Utilities.formatDate(info.start || new Date(), 'Asia/Tokyo', 'yyyyMMdd');
  const form = FormApp.create(`${date}_${info.companyShort || '企業名不明'}_面接感想フィードバック`);
  if (CONFIG.FOLDER_ID) DriveApp.getFileById(form.getId()).moveTo(DriveApp.getFolderById(CONFIG.FOLDER_ID));
  PropertiesService.getScriptProperties().setProperty(PROP_PREFIX + threadId, form.getId());
  return form;
}

/**
 * 抽出結果に応じて設問を組み立てる（既存の設問はすべて削除してから作る）。
 * @param {GoogleAppsScript.Forms.Form} form
 * @param {Object} info parseInterviewInfo の結果
 * @param {string} mailLink 元メールのURL
 */
function buildForm_(form, info, mailLink) {
  form.getItems().forEach((item) => form.deleteItem(item));

  form
    .setTitle(`面接感想フィードバック（${info.company || '企業名不明'}）`)
    .setDescription(
      '面接直後の記憶が新しいうちに記録し、次回の選考や企業比較に活かすためのフォームです。\n\n' +
        '■ メールから自動取得した面接情報（誤りがあれば回答で修正）\n' +
        formatInfo_(info) +
        `\n元メール: ${mailLink}`
    )
    .setCollectEmail(false);

  // --- 基本情報 ---
  form.addSectionHeaderItem().setTitle('基本情報');
  form.addDateItem().setTitle('面接日').setRequired(true);
  form.addMultipleChoiceItem().setTitle('選考段階').setChoiceValues(STAGES).showOtherOption(true).setRequired(true);
  form.addMultipleChoiceItem().setTitle('面接形式').setChoiceValues(FORMATS).setRequired(true);
  form.addTextItem().setTitle('面接官（氏名・役職・人数）');

  // --- 手応え ---
  form.addSectionHeaderItem().setTitle('手応え');
  form.addScaleItem().setTitle('全体の手応え').setBounds(1, 5).setLabels('悪い', '良い').setRequired(true);
  form.addScaleItem().setTitle('面接の雰囲気').setBounds(1, 5).setLabels('緊張感が強い', '話しやすい');
  if (info.interviewers.length >= 2) {
    form.addParagraphTextItem()
      .setTitle('面接官ごとの印象・質問の傾向')
      .setHelpText(info.interviewers.map((n) => `${n}様:`).join('\n'));
  }
  form.addParagraphTextItem().setTitle('聞かれた質問（覚えている範囲で）');
  form.addParagraphTextItem().setTitle('うまく答えられた質問・伝えられた強み');
  form.addParagraphTextItem().setTitle('答えに詰まった質問・伝えきれなかったこと');
  form.addParagraphTextItem().setTitle('逆質問の内容と回答');

  // --- 形式・段階に応じた設問 ---
  if (info.format === 'オンライン') {
    form.addParagraphTextItem()
      .setTitle('接続・ツール面で困ったこと')
      .setHelpText(`${info.tool || 'Web会議ツール'}の音声・映像・画面共有、接続環境など`);
  } else if (info.format === '対面') {
    form.addParagraphTextItem().setTitle('オフィス・会場の様子、アクセス');
  }
  if (info.stage === '実習・職場見学') {
    form.addParagraphTextItem().setTitle('実習・見学で体験した業務と所感');
  }
  if (info.stage === '最終面接') {
    form.addParagraphTextItem().setTitle('条件面の話（給与・入社時期・雇用形態など）');
  }

  // --- 企業の印象 ---
  form.addSectionHeaderItem().setTitle('企業の印象');
  form.addParagraphTextItem().setTitle('業務内容・職場環境について分かったこと');
  form.addParagraphTextItem().setTitle('配慮事項・働き方（勤務時間、通院、在宅など）についての説明');
  form.addScaleItem().setTitle('面接後の志望度').setBounds(1, 5).setLabels('低い', '高い').setRequired(true);
  form.addMultipleChoiceItem().setTitle('面接前と比べた志望度の変化').setChoiceValues(['上がった', '変わらない', '下がった']);

  // --- 振り返り ---
  form.addSectionHeaderItem().setTitle('振り返り');
  if (info.agent) {
    form.addParagraphTextItem()
      .setTitle(`エージェント（${info.agent}）への報告内容`)
      .setHelpText('面接の感想・企業への印象・選考を進めたいか');
  }
  form.addParagraphTextItem().setTitle('次回に向けた改善点');
  form.addTextItem().setTitle('結果連絡の予定（日付・方法）');
  form.addParagraphTextItem().setTitle('その他メモ');
}

/**
 * 抽出できた値で基本情報を事前入力したURLを作る（フォームは既定値を持てないため）。
 * @param {GoogleAppsScript.Forms.Form} form
 * @param {Object} info parseInterviewInfo の結果
 * @return {string}
 */
function buildPrefilledUrl_(form, info) {
  const items = {};
  form.getItems().forEach((it) => (items[it.getTitle()] = it));
  const res = form.createResponse();

  if (info.start) res.withItemResponse(items['面接日'].asDateItem().createResponse(info.start));
  if (info.stage && STAGES.includes(info.stage)) {
    res.withItemResponse(items['選考段階'].asMultipleChoiceItem().createResponse(info.stage));
  }
  if (info.format && FORMATS.includes(info.format)) {
    res.withItemResponse(items['面接形式'].asMultipleChoiceItem().createResponse(info.format));
  }
  if (info.interviewers.length) {
    const text = `${info.interviewers.map((n) => n + '様').join('、')}（${info.interviewers.length}名）`;
    res.withItemResponse(items['面接官（氏名・役職・人数）'].asTextItem().createResponse(text));
  }
  return res.toPrefilledUrl();
}
