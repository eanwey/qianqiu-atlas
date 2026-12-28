// 给 index.html 里每个脚本、样式的网址加上版本号（?v=…），免得访客的浏览器把新页面和缓存里的旧脚本混着用。
// 版本号是 src、data、map 里全部文件内容的摘要。改了那里的任何文件，推送以前跑一次：node tools/stamp.cjs（忘了的话 check.js 会报错）
const fs = require('fs'), path = require('path'), crypto = require('crypto'), root = path.join(__dirname, '..'), page = path.join(root, 'index.html');
const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1).flatMap(f => f.isDirectory() ? walk(d + '/' + f.name) : /\.(js|css)$/.test(f.name) ? [d + '/' + f.name] : []);
const version = () => { const h = crypto.createHash('sha1'); for (const f of ['src', 'data', 'map'].flatMap(walk)) h.update(f).update(fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n')); return h.digest('hex').slice(0, 8); };
const stamped = (html, v) => html.replace(/((?:src|href)="(?:src|data|map)\/[^"?]+\.(?:js|css))(?:\?v=\w+)?"/g, `$1?v=${v}"`).replace(/const VER = "[^"]*"/, `const VER = "?v=${v}"`);
module.exports = { ok: () => { const h = fs.readFileSync(page, 'utf8'); return h === stamped(h, version()); } };
if (require.main === module) { fs.writeFileSync(page, stamped(fs.readFileSync(page, 'utf8'), version())); console.log('版本号', version()); }
