/**
 * 面接案内メールの解析。
 * このファイルでは GAS のサービス（GmailApp, Utilities 等）を使わないこと。
 * Node.js で単体テストできる状態を保つため（test/parser.test.js）。
 */

/**
 * メール群から面接情報を抽出する。新しいメール・引用でない本文を優先する。
 * @param {{subject: string, from: string, date: Date, body: string, isSelf: boolean}[]} messages 新しい順
 * @param {{AGENTS: Object<string, string>, EXCLUDE_COMPANY_WORDS: string[]}} config
 * @return {Object} 抽出結果（取れなかった項目は null、面接官は空配列）
 */
function parseInterviewInfo(messages, config) {
  const msgs = messages.map((m) => {
    const body = normalize_(m.body);
    return {
      ...m,
      subject: normalize_(m.subject),
      fresh: stripQuoted_(body),
      full: body.replace(/^[ \t]*(?:>[ \t]?)+/gm, ''),
    };
  });
  // 引用を除いた本文 → 引用込みの本文 の順で探索する
  const texts = [...msgs.map((m) => m.subject + '\n' + m.fresh), ...msgs.map((m) => m.full)];
  const allText = texts.join('\n');

  const company = extractCompany_(texts, config.EXCLUDE_COMPANY_WORDS);
  const when = extractDateTime_(msgs);
  const meetingUrl = firstMatch_(allText, /(https?:\/\/(?:meet\.google\.com|[\w.-]*zoom\.us|teams\.microsoft\.com|[\w.-]*webex\.com)\/[^\s<>"]+)/);
  const stage = extractStage_(allText);

  return {
    company: company,
    companyShort: company ? stripLegalForm_(company) : null,
    start: when.start,
    end: when.end,
    stage: stage.value,
    stageEstimated: stage.estimated,
    format: extractFormat_(allText, meetingUrl),
    meetingUrl: meetingUrl,
    tool: meetingUrl ? detectTool_(meetingUrl) : null,
    interviewers: extractInterviewers_(texts),
    duration: firstMatch_(allText, /所要時間\s*[:：]\s*([^\n]+)/),
    jobTitle: firstMatch_(allText, /【応募】\s*([^(（\/／【\n]+)/) || firstMatch_(allText, /(?:募集職種|ポジション|職種)\s*[:：]\s*([^\n]+)/),
    agent: detectAgent_(msgs, config.AGENTS),
    viaHelloWork: /ハローワーク/.test(allText),
    isInterview: /面接|面談|選考|見学|実習/.test(allText),
  };
}

const LEGAL_FORM_PATTERN_ =
  '(?:株式会社|有限会社|合同会社|(?:一般|公益)(?:社団|財団)法人|社会福祉法人|特定非営利活動法人|NPO法人|医療法人(?:社団|財団)?)';

/** 全角英数記号を半角にし、全角スペースを半角に揃える */
function normalize_(s) {
  return String(s || '')
    .replace(/[！-～]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/　/g, ' ')
    .replace(/\r\n?/g, '\n');
}

/** 引用行（>）と「〜 wrote:」等の引用ヘッダ行を除去する */
function stripQuoted_(body) {
  return body
    .replace(/^On [^\n]*(?:\n[^\n]*)?wrote:\s*$/gm, '')
    .replace(/^\d{4}年\d{1,2}月\d{1,2}日[^\n]*<[^\n]*>:?\s*$/gm, '')
    .split('\n')
    .filter((line) => !/^\s*>/.test(line))
    .join('\n');
}

function firstMatch_(text, re) {
  const m = text.match(re);
  return m ? m[1].trim() : null;
}

function stripLegalForm_(company) {
  return company.replace(new RegExp(LEGAL_FORM_PATTERN_, 'g'), '').trim();
}

function detectAgent_(msgs, agents) {
  for (const m of msgs) {
    const domain = (m.from.match(/@([\w.-]+)/) || [])[1];
    if (!domain) continue;
    const key = Object.keys(agents).find((d) => domain === d || domain.endsWith('.' + d));
    if (key) return agents[key];
  }
  return null;
}

/** 社名候補を集計し、「企業名:」表記 > 出現回数の多い候補 の順で選ぶ */
function extractCompany_(texts, excludeWords) {
  const labeled = texts.map((t) => firstMatch_(t, /企業名\s*[:：]\s*([^\n]+)/)).find(Boolean);
  if (labeled) return labeled;

  const legal = LEGAL_FORM_PATTERN_;
  const name = '[^\\s\\/／、。,，()「」【】\\[\\]:：※■◇・|<>━─═=_*~-]{1,30}';
  const re = new RegExp(`${legal}[ \\t]?${name}|${name}[ \\t]?${legal}`, 'g');
  const counts = {};
  texts.forEach((t) => {
    (t.match(re) || []).forEach((raw) => {
      // 「株式会社〇〇の内山です」のような後続文を切り落とす
      const c = raw.replace(/(?:の|は|が|へ|より|にて|様|御中|採用|人事|です|さん).*$/, '').trim();
      if (c.length < 3 || excludeWords.some((w) => c.includes(w))) return;
      if (new RegExp(`^${legal}$`).test(c)) return;
      counts[c] = (counts[c] || 0) + 1;
    });
  });
  const ranked = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
  return ranked[0] || null;
}

/**
 * 面接日時を抽出する。新しいメールから順に「月日+時刻」→「日+時刻」→「月日のみ」で探す。
 * 年はメール受信日から推定する。
 */
function extractDateTime_(msgs) {
  const toMin = (m) => (m === '半' ? 30 : m ? Number(m) : 0);
  const reMdTime = /(\d{1,2})\s*月\s*(\d{1,2})\s*日[^\n\d]{0,20}?(\d{1,2})\s*(?::|時)\s*(\d{2}|半)?(?:\s*分)?(?:[^\n\d]{0,6}?(\d{1,2})\s*(?::|時)\s*(\d{2}|半)?)?/;
  const reDTime = /(?:^|[^\d月])(\d{1,2})\s*日[^\n\d]{0,10}?(\d{1,2})\s*(?::|時)\s*(\d{2}|半)?/;
  const reMd = /(\d{1,2})\s*月\s*(\d{1,2})\s*日/;

  const build = (base, month, day, h, mi) => {
    if (h > 23 || mi > 59 || day < 1 || day > 31) return null;
    let d = new Date(base.getFullYear(), month - 1, day, h, mi);
    // 受信日より大きく過去なら翌年の予定とみなす（12月に1月の面接案内が来るケース）
    if (d.getTime() < base.getTime() - 30 * 86400000) d = new Date(base.getFullYear() + 1, month - 1, day, h, mi);
    return d;
  };
  const sources = [
    ...msgs.map((m) => ({ text: m.subject + '\n' + m.fresh, date: m.date })),
    ...msgs.map((m) => ({ text: m.full, date: m.date })),
  ];

  for (const s of sources) {
    const m = s.text.match(reMdTime);
    if (!m) continue;
    const start = build(s.date, +m[1], +m[2], +m[3], toMin(m[4]));
    if (!start) continue;
    const end = m[5] ? build(s.date, +m[1], +m[2], +m[5], toMin(m[6])) : null;
    return { start, end: end && end > start ? end : null };
  }
  for (const s of sources) {
    const m = s.text.match(reDTime);
    if (!m) continue;
    // 月が書かれていない場合: 受信日の日付より前なら翌月とみなす（Date が月の繰り上がりを処理する）
    const month = s.date.getMonth() + 1 + (+m[1] < s.date.getDate() ? 1 : 0);
    const start = build(s.date, month, +m[1], +m[2], toMin(m[3]));
    if (start) return { start, end: null };
  }
  for (const s of sources) {
    const m = s.text.match(reMd);
    if (!m) continue;
    const start = build(s.date, +m[1], +m[2], 0, 0);
    if (start) return { start, end: null };
  }
  return { start: null, end: null };
}

/** 選考段階。明示がなく「面接」とだけある場合は一次面接と推定する */
function extractStage_(text) {
  const rules = [
    [/最終(?:面接|選考)/, '最終面接'],
    [/(?:3|三)次(?:面接|選考)/, '三次面接'],
    [/(?:2|二)次(?:面接|選考)/, '二次面接'],
    [/(?:1|一)次(?:面接|選考)/, '一次面接'],
    [/カジュアル面談/, 'カジュアル面談'],
    [/職場見学|職場実習|実習/, '実習・職場見学'],
  ];
  for (const [re, v] of rules) if (re.test(text)) return { value: v, estimated: false };
  if (/面接/.test(text)) return { value: '一次面接', estimated: true };
  return { value: null, estimated: false };
}

function extractFormat_(text, meetingUrl) {
  if (meetingUrl || /オンライン|web面接|ウェブ面接|ビデオ通話|リモート/i.test(text) || /面接を\s*web/i.test(text)) return 'オンライン';
  if (/電話面接|お電話にて面接/.test(text)) return '電話';
  if (/来社|ご来訪|対面|お越し/.test(text)) return '対面';
  return null;
}

function detectTool_(url) {
  if (/meet\.google/.test(url)) return 'Google Meet';
  if (/zoom\.us/.test(url)) return 'Zoom';
  if (/teams\.microsoft/.test(url)) return 'Microsoft Teams';
  if (/webex/.test(url)) return 'Webex';
  return null;
}

/** 「面接官：〇〇様」「面接担当は〇〇、〇〇になります」等から面接官名を抽出する */
function extractInterviewers_(texts) {
  const patterns = [
    /面接官\s*[:：]\s*([^\n]+)/,
    /面接(?:担当|官)者?(?:は|が)\s*([^\n。]+?)\s*(?:になります|となります|です|が担当|$)/m,
  ];
  for (const t of texts) {
    for (const re of patterns) {
      const raw = firstMatch_(t, re);
      if (!raw) continue;
      const names = raw
        .split(/[、,，・\/／]|\s+と\s*|と(?=\S+様)/)
        .map((s) => s.replace(/様|さん|氏/g, '').trim())
        .filter((s) => s && s.length <= 20);
      if (names.length) return names;
    }
  }
  return [];
}

// Node.js（テスト）から読み込むためのエクスポート。GAS上では module が未定義のため何もしない。
if (typeof module !== 'undefined') {
  module.exports = { parseInterviewInfo, normalize_, stripQuoted_, extractCompany_, extractDateTime_, extractStage_, extractInterviewers_ };
}
