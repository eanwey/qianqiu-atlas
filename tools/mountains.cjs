const fs=require("fs"),S=process.argv[2];(async()=>{const T=["大巴山","米仓山","岷山","邛崃山脉","大凉山","横断山脉","哀牢山","乌蒙山","武陵山脉","巫山山脉","高黎贡山","苗岭","大雪山 (四川)","龙门山","无量山","怒山","贡嘎山","峨眉山","青城山","剑门关","梵净山","玉龙雪山","太白山","夹金山"];
const g=async(h,p)=>{const r=await fetch("https://"+h+"/w/api.php?"+new URLSearchParams({format:"json",formatversion:"2",...p}),{headers:{"User-Agent":"atlas-build/0.1"},signal:AbortSignal.timeout(25000)});if(!r.ok)throw new Error(h+r.status);return r.json()};
const j=await g("zh.wikipedia.org",{action:"query",prop:"pageprops|coordinates",colimit:"50",titles:T.join("|"),redirects:"1"});
const q=j.query.pages.filter(p=>p.pageprops?.wikibase_item).map(p=>[p.title,p.pageprops.wikibase_item]);
const w=await g("www.wikidata.org",{action:"wbgetentities",ids:q.map(x=>x[1]).join("|"),props:"claims"});
const o=q.map(([t,i])=>{const c=w.entities[i].claims.P625?.[0].mainsnak.datavalue?.value;return [t,i,c&&+c.longitude.toFixed(3),c&&+c.latitude.toFixed(3)]});
fs.writeFileSync(S+"/w/mts.json",JSON.stringify(o));console.log(o.map(x=>x.join(" ")).join(" | "));console.log("missing",j.query.pages.filter(p=>p.missing).map(p=>p.title).join(","))})()
