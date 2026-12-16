#!/usr/bin/env node
/**
 * GAS ソース（src/*.gs）の構文チェック。依存パッケージなしで動く簡易 lint。
 *
 * 1. 各 .gs を単独でコンパイルし、構文エラーを検出する
 * 2. GAS は全 .gs を 1 つのグローバルスコープで読み込むため、全ファイルを連結して
 *    コンパイルし、ファイル間での const / let / class の重複宣言を検出する
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SRC_DIR = path.join(__dirname, '..', 'src');

const files = fs
  .readdirSync(SRC_DIR)
  .filter((name) => name.endsWith('.gs'))
  .sort()
  .map((name) => ({ name, code: fs.readFileSync(path.join(SRC_DIR, name), 'utf8') }));

let failed = false;

for (const { name, code } of files) {
  try {
    new vm.Script(code, { filename: `src/${name}` });
  } catch (error) {
    failed = true;
    console.error(`構文エラー: src/${name}\n${error.stack}\n`);
  }
}

if (!failed) {
  const combined = files.map(({ code }) => code).join('\n;\n');
  try {
    new vm.Script(combined, { filename: 'src/*.gs (連結)' });
  } catch (error) {
    failed = true;
    console.error(`ファイル間でグローバル宣言が衝突しています: ${error.message}`);
  }
}

if (failed) {
  process.exitCode = 1;
} else {
  console.log(`OK: ${files.length} 個の .gs ファイルに構文エラーはありません`);
}
