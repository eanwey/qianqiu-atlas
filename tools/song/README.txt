刘宋的郡（data/periods/songjun.js）是怎么生成的。脚本在仓库外的临时文件夹里跑；请求之间隔 7 秒，User-Agent 是 atlas-check/0.1。

1. 取维基文库《宋書》卷35—38（宋書 (維基文庫點校本)），存成 wiki/wikisource-宋書_卷35.json 等，内容是 { rev, text }。
2. node a.cjs > a.json          把《宋书·州郡志》拆成 州 → 郡 → 县；郡的县数、户、口照原文的数字。加 -v 看摘要。
3. python names.py a.json names.json   繁体 → 简体，郡名配拼音编号（要 opencc、pypinyin）。
4. node gen.cjs a.json names.json <仓库根>   合成 data/periods/songjun.js。

今地不在这里查：data/periods/nanbeichao.js 载入时，借本站西晋同名、第一个县也相同的郡；人看过以后不借的写在那里的 DROP 里。

第二遍（南齐、东魏、西魏的郡，和刘宋的今地），生成 data/periods/qiweijun.js。先 set ATLAS=<仓库根>：
5. 用 tools/sui/getw.mjs 取《南齊書》卷14、15 和《魏書》卷106上中下；node qi.cjs、node wei.cjs 拆成 qi.json、wei.json。
6. python names_qw.py      繁体 → 简体、拼音编号（sqw.json）。
7. 用 tools/sui/getb.mjs 取三本志里各郡、各治所县的维基百科词条。
8. node loc1.cjs           第一遍今地：《魏书》写明“漢、晉屬”某郡的县，和本站那个郡同名的治所当作同一座城。
9. node loc2.cjs song|qi|wei   第二遍：郡、县的词条里写“治某县（今……）”的一句，列出来给人看。
10. node accept.cjs        人看过以后的取舍（DROP、KEEP、ALT、NOW），并核对引文真在词条里；今地名写进 nplace.txt，用 tools/wudai/wd.mjs 取坐标存成 wdnb.json；node at.cjs 合起来。t2s2.json 是今地名里繁体字对简体字的表。
11. node gennb.cjs <仓库根>   合成 data/periods/qiweijun.js。
圆点落在图上别国范围里的，是在无头浏览器里逐个查的，写在 nanbeichao.js 的 OUTSIDE 里。

第三遍（西晋、三国、南齐、东魏、西魏、刘宋里还没有今地的郡）：
12. node loc3.cjs   各郡、各县的词条是消歧义页的，列出它指到的词条（“X县 (北魏)”），再用 getb.mjs 取。
13. node loc4.cjs song|qi|wei|xijin|sanguo   在这些词条里找同一朝、写明今地的一句，列出来给人看。
14. node acc3.cjs   人看过以后用的；核对引文后存成 at3.json，写进 qiweijun.js、xijin.js 和 sanguojun.js。
