// GAS の実行環境（Asia/Tokyo）に合わせる。Date を生成する前に設定する必要がある。
process.env.TZ = 'Asia/Tokyo';

const test = require('node:test');
const assert = require('node:assert/strict');
const { CONFIG } = require('../src/config.gs');
const { parseInterviewInfo, stripQuoted_, normalize_ } = require('../src/parser.gs');
const { directThread, agentMail, nextYearMail } = require('./fixtures/messages.js');

const parse = (msgs) => parseInterviewInfo(msgs.map((m) => ({ ...m, isSelf: false })), CONFIG);
const local = (d) => d && `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;

test('直接応募スレッド: 署名から社名、カレンダー風本文から日時と終了時刻を取る', () => {
  const info = parse(directThread);
  assert.equal(info.company, '株式会社サンプルブリッジ');
  assert.equal(info.companyShort, 'サンプルブリッジ');
  assert.equal(local(info.start), '2026-12-11 10:30');
  assert.equal(local(info.end), '2026-12-11 11:30');
  assert.equal(info.format, 'オンライン');
  assert.equal(info.tool, 'Google Meet');
  assert.deepEqual(info.interviewers, ['山田', '佐藤']);
  assert.equal(info.stage, '一次面接');
  assert.equal(info.stageEstimated, true);
  assert.equal(info.jobTitle, 'クラウドサービスの運用・保守');
  assert.equal(info.agent, null);
});

test('直接応募スレッド: 最新メールだけでも引用部分から面接官を補完する', () => {
  const info = parse([directThread[0]]);
  assert.equal(info.company, '株式会社サンプルブリッジ');
  assert.deepEqual(info.interviewers, ['山田', '佐藤']);
});

test('直接応募スレッド: 月の書かれていない「11日10時半」を受信月で補う', () => {
  const info = parse([directThread[2]]);
  assert.equal(local(info.start), '2026-12-11 10:30');
  assert.equal(info.format, 'オンライン');
});

test('エージェント定型案内: ラベル付き項目を優先し、エージェント自身の社名は採らない', () => {
  const info = parse(agentMail);
  assert.equal(info.company, 'テストルートコンサルティング株式会社');
  assert.equal(local(info.start), '2026-11-10 15:00');
  assert.equal(info.end, null);
  assert.equal(info.stage, '一次面接');
  assert.equal(info.stageEstimated, false);
  assert.equal(info.tool, 'Microsoft Teams');
  assert.deepEqual(info.interviewers, ['高橋']);
  assert.equal(info.duration, '1時間程度');
  assert.equal(info.agent, 'ギークリー');
});

test('年またぎ・対面・最終面接: 12月受信の1月面接を翌年と判定する', () => {
  const info = parse(nextYearMail);
  assert.equal(info.company, '株式会社みらいテスト');
  assert.equal(local(info.start), '2027-1-8 14:00');
  assert.equal(local(info.end), '2027-1-8 15:00');
  assert.equal(info.stage, '最終面接');
  assert.equal(info.format, '対面');
});

test('normalize_: 全角英数記号を半角にする', () => {
  assert.equal(normalize_('１０：３０　ＡＢＣ'), '10:30 ABC');
});

test('stripQuoted_: 引用行と wrote: ヘッダを除く', () => {
  const body = 'new\nOn Fri, 11 Dec 2026 10:25:10 +0900\nsomeone <a@example.com> wrote:\n> old\n> > older';
  assert.equal(stripQuoted_(body).trim(), 'new');
});
