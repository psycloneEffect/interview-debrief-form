/**
 * 抽出結果の整形と、自分宛ての通知。
 */

/**
 * 抽出結果を人が読める箇条書きにする。
 * @param {Object} info parseInterviewInfo の結果
 * @return {string}
 */
function formatInfo_(info) {
  const fmt = (d) => (d ? Utilities.formatDate(d, 'Asia/Tokyo', 'yyyy/MM/dd(E) HH:mm') : '不明');
  const lines = [
    `企業: ${info.company || '不明'}`,
    `日時: ${fmt(info.start)}${info.end ? ' 〜 ' + Utilities.formatDate(info.end, 'Asia/Tokyo', 'HH:mm') : ''}`,
    `選考段階: ${info.stage || '不明'}${info.stageEstimated ? '（推定）' : ''}`,
    `形式: ${info.format || '不明'}${info.tool ? '（' + info.tool + '）' : ''}`,
    `面接官: ${info.interviewers.length ? info.interviewers.map((n) => n + '様').join('、') : '不明'}`,
  ];
  if (info.jobTitle) lines.push(`求人: ${info.jobTitle}`);
  if (info.duration) lines.push(`所要時間: ${info.duration}`);
  if (info.agent) lines.push(`経由: ${info.agent}`);
  else if (info.viaHelloWork) lines.push('経由: ハローワーク紹介');
  return lines.map((l) => '・' + l).join('\n');
}

/**
 * フォーム作成を自分宛てにメール通知する。
 * @param {GoogleAppsScript.Forms.Form} form
 * @param {Object} info parseInterviewInfo の結果
 * @param {string} prefilledUrl 事前入力済みの回答URL
 * @param {string} mailLink 元メールのURL
 */
function notifyFormCreated_(form, info, prefilledUrl, mailLink) {
  GmailApp.sendEmail(
    Session.getActiveUser().getEmail(),
    `【面接FB】${info.companyShort || '企業名不明'} の感想フォームを作成しました`,
    `記憶が新しいうちに記録しましょう。\n\n回答（事前入力済み）: ${prefilledUrl}\n編集: ${form.getEditUrl()}\n\n${formatInfo_(info)}\n\n元メール: ${mailLink}`
  );
}
