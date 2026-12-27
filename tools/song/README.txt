刘宋的郡（data/periods/songjun.js）是怎么生成的。脚本在仓库外的临时文件夹里跑；请求之间隔 7 秒，User-Agent 是 atlas-check/0.1。

1. 取维基文库《宋書》卷35—38（宋書 (維基文庫點校本)），存成 wiki/wikisource-宋書_卷35.json 等，内容是 { rev, text }。
2. node a.cjs > a.json          把《宋书·州郡志》拆成 州 → 郡 → 县；郡的县数、户、口照原文的数字。加 -v 看摘要。
3. python names.py a.json names.json   繁体 → 简体，郡名配拼音编号（要 opencc、pypinyin）。
4. node gen.cjs a.json names.json <仓库根>   合成 data/periods/songjun.js。

今地不在这里查：data/periods/nanbeichao.js 载入时，借本站西晋同名、第一个县也相同的郡；人看过以后不借的写在那里的 DROP 里。
