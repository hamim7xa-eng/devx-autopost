// DevX AutoPost v1.5.1 by Dev X Sabbir — loader (source split for deploy upload limits)
'use strict';
const fs = require('fs'); const path = require('path'); const vm = require('vm');
const code = [1,2,3].map(i => fs.readFileSync(path.join(__dirname, 'lib', 'server-part' + i + '.js.txt'), 'utf8')).join('');
const wrapped = '(function (exports, require, module, __filename, __dirname) {' + code + '\n})';
const fn = vm.runInThisContext(wrapped, { filename: path.join(__dirname, 'server-main.js') });
fn(module.exports, require, module, __filename, __dirname);
