const fs=require("fs"),S=process.argv[2];(async()=>{const T=["大巴山","米仓山","岷山","邛崃山脉","大凉山","横断山脉","哀牢山","乌蒙山","武陵山脉","巫山山脉","高黎贡山","苗岭","大雪山 (四川)","龙门山","无量山","怒山","贡嘎山","峨眉山","青城山","剑门关","梵净山","玉龙雪山","太白山","夹金山"];
const g=async(h,p)=>{const r=await fetch("https://"+h+"/w/api.php?"+new URLSearchParams({format:"json",formatversion:"2",...p}),{headers:{"User-Agent":"atlas-build/0.1"},signal:AbortSignal.timeout(25000)});if(!r.ok)throw new Error(h+r.status);return r.json()};
const j=await g("zh.wikipedia.org",{action:"query",prop:"pageprops|coordinates",colimit:"50",titles:T.join("|"),redirects:"1"});
const q=j.query.pages.filter(p=>p.pageprops?.wikibase_item).map(p=>[p.title,p.pageprops.wikibase_item]);
const w=await g("www.wikidata.org",{action:"wbgetentities",ids:q.map(x=>x[1]).join("|"),props:"claims"});
const o=q.map(([t,i])=>{const c=w.entities[i].claims.P625?.[0].mainsnak.datavalue?.value;return [t,i,c&&+c.longitude.toFixed(3),c&&+c.latitude.toFixed(3)]});
fs.writeFileSync(S+"/w/mts.json",JSON.stringify(o));console.log(o.map(x=>x.join(" ")).join(" | "));console.log("missing",j.query.pages.filter(p=>p.missing).map(p=>p.title).join(","))
// 今天的城市，补 Natural Earth 里没有中文名的
const L="开封 南阳 许昌 商丘 安阳 信阳 徐州 连云港 淮安 扬州 南通 苏州 蚌埠 芜湖 安庆 阜阳 青岛 烟台 潍坊 济宁 临沂 德州 保定 邯郸 唐山 秦皇岛 张家口 承德 沧州 大同 临汾 长治 运城 榆林 延安 鄂尔多斯 包头 锦州 丹东 大连 荆州 黄石 岳阳 衡阳 永州 郴州 赣州 九江 宁波 温州 金华 厦门 汕头 韶关 梧州 湛江 武威 张掖 酒泉 敦煌 平凉 固原 石家庄 常德 平壤".split(" ");
const c=await g("zh.wikipedia.org",{action:"query",prop:"pageprops",ppprop:"wikibase_item",redirects:"1",titles:L.slice(0,45).map(x=>x+"市").join("|")}),c2=await g("zh.wikipedia.org",{action:"query",prop:"pageprops",ppprop:"wikibase_item",redirects:"1",titles:L.slice(45).map(x=>x==="平壤"?x:x+"市").join("|")});
const id={};for(const x of [c,c2]){const back=Object.fromEntries((x.query.redirects||[]).map(r=>[r.to,r.from]));for(const p of x.query.pages)if(p.pageprops)id[(back[p.title]||p.title).replace(/市$/,"")]=p.pageprops.wikibase_item}
const out=[],ids=L.filter(x=>id[x]);for(let i=0;i<ids.length;i+=45){const e=(await g("www.wikidata.org",{action:"wbgetentities",ids:ids.slice(i,i+45).map(x=>id[x]).join("|"),props:"claims"})).entities;for(const x of ids.slice(i,i+45)){const all=e[id[x]].claims.P625||[],v=(all.find(y=>y.rank==="preferred")||all[0])?.mainsnak.datavalue?.value;if(v)out.push([x,+v.longitude.toFixed(4),+v.latitude.toFixed(4)])}}
fs.writeFileSync(S+"/w/cities.json",JSON.stringify(out));console.log("城市",out.length,"/",L.length,"缺",L.filter(x=>!out.some(o=>o[0]===x)).join())})()
