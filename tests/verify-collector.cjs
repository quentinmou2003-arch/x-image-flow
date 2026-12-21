'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '..');
const env = process.env;
if (!env.XIF_TEST_VIDEO || !fs.statSync(env.XIF_TEST_VIDEO).size) {
  throw Error('Set XIF_TEST_VIDEO to a non-empty local MP4 before acceptance testing.');
}
const extension = path.resolve(env.XIF_TEST_EXTENSION || path.join(root,'labs/collector/extension'));
const version = dir => JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'),'utf8')).version;
if (version(extension) !== version(path.join(root,'labs/collector/extension'))) throw Error('Wrong extension version');
const run = args => execFileSync(process.execPath,args,{cwd:root,stdio:'inherit'});
const tests = fs.readdirSync(__dirname).filter(name=>name.endsWith('.test.cjs')).sort();
if (!tests.length) throw Error('No tests found');
run(['--test','--test-reporter=dot',...tests.map(name=>path.join(__dirname,name))]);
run([path.join(__dirname,'collector-x-dom.browser.cjs')]);
console.log('PASS',version(extension),'isolated Chromium and simulated services. Live X and Drive not tested.');
