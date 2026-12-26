# 从标准输入读 JSON 字符串数组，输出 {原字符串: 简体}。python t2s.py < in.json > out.json
import sys, json
from opencc import OpenCC
cc = OpenCC('t2s'); a = json.load(sys.stdin)
json.dump({s: cc.convert(s) for s in a}, sys.stdout, ensure_ascii=False)
