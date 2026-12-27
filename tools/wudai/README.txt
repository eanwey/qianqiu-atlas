五代十国的州（data/periods/wudaizhou.js）是怎么生成的。脚本在仓库外的临时文件夹里跑；请求之间隔 8 秒以上，User-Agent 是 atlas-check/0.1。

1. 用 tools/sui/getw.mjs 取维基文库《新五代史/卷60》，存进 wiki 子文件夹。
2. node a.cjs             把“职方考”的表拆成 wd5.json：一行一个州，梁唐晋汉周五栏。
3. python names.py        繁体 → 简体（s5.json）、拼音编号（id5.json）。要 opencc、pypinyin。
4. 用 tools/sui/getb.mjs 取 gen.cjs 里 HAND 写到的词条；node wd.mjs n5.txt wd5p.json 取今地的坐标（n5.txt 是 HAND 里的今地，一行一个）。
5. node gen.cjs <仓库根>  合成 data/periods/wudaizhou.js。

一栏里写了两家的（例如“有　唐”），算后一家：表是照先后写的。
今地沿用本站唐朝同名的州；同名不同地的、《职方考》写明搬过家的写在 NOTANG；唐朝没有的，人逐条看过词条，写在 HAND。
