language();

({ clientWidth: W, clientHeight: H } = $('map'));
if (small.matches) document.body.classList.add('folded');   // 手机先看图，资料点开才出来
home = whole();
mark(year);
pick();
resize();
new ResizeObserver(() => { knob.style.left = placeOf(year) + 'px'; centre(); }).observe($('time'));   // 时间轴变宽变窄（收起资料栏、改窗口、换字号）：滑块跟着挪
new ResizeObserver(() => { if ($('map').clientWidth !== W || $('map').clientHeight !== H) resize(); mark(year); }).observe($('map'));
// 手机先按 1280 宽排好再缩小，缩放比例定下来以后照新的像素数重画
let zoomedPage;
window.visualViewport?.addEventListener('resize', () => { clearTimeout(zoomedPage); zoomedPage = setTimeout(draw, 200); });

// 资料多的时期（index.html 里的 HEAVY）：第一次打开才载入，到了接着做 then。其余的资料没到齐就先等（arrived 会接着做）
const fetching = {};
function fetchEra(id, then) {
  if (ERAS[id]) return then();
  if (HEAVY_NEEDS[id] && !ERAS[HEAVY_NEEDS[id]]) return fetchEra(HEAVY_NEEDS[id], () => fetchEra(id, then));
  wait = () => fetchEra(id, then);
  if (!loaded || !HEAVY[id] || fetching[id]) return;
  fetching[id] = true;
  let left = HEAVY[id].length;
  for (const src of HEAVY[id]) { const s = document.createElement('script'); s.src = src + VER; s.async = false; s.onload = s.onerror = () => { if (!--left && ERAS[id]) { const t = wait; wait = null; t?.(); } }; document.head.append(s); }
}
// 第一幅图的底图到了，再载入其余的资料（index.html 里的 LATER）：一起下载，按次序执行，都到了就补上
function arrived() {
  loaded = true;
  if (typeof REGIMES !== 'undefined') FIRST_ERA_YEAR = Math.min(...REGIMES.flatMap(r => r.eras.map(e => e[1])));
  if (typeof RIVERS_NEAR !== 'undefined') for (const [w, d] of RIVERS_NEAR) trace(riverPaths[w], d);
  if (typeof COAST !== 'undefined') {
    seaNear = new Path2D(); seaFar = new Path2D(); seaNear.rect(...BOX); seaFar.rect(...BOX);
    for (const d of COAST) {
      trace(seaNear, d, true);
      // 远看用的：一格不到 1 公里时，4 公里以下的小岛不画，点也隔 0.8 公里才留一个，画起来快得多
      const p = []; let x = 0, y = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < d.length; i += 2) { x += d[i] / 10; y += d[i + 1] / 10; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); if (!p.length || Math.hypot(x - p[p.length - 1][0], y - p[p.length - 1][1]) > .8) p.push([x, y]); }
      if (Math.hypot(x1 - x0, y1 - y0) > 4 && p.length > 2) { p.forEach((q, i) => i ? seaFar.lineTo(...q) : seaFar.moveTo(...q)); seaFar.closePath(); }
    }
  }
  for (const id in eras) delete eras[id];   // 疆域的变化、分州、三国的郡都是后到的：已经准备好的时期重新准备一遍，选中的不动
  if (era) { snapNow = null; era = prepare(era.id); ({ units, groups, realm } = era); }
  showYear();
  const then = wait; wait = null;
  if (then) return then();
  if (!era || picked || zhou || ERAS[era.id].notes) showPanel();   // 打开着的国或州：“更多情况”这时才到
  drawLand();   // 海岸线这时才到：重画一遍，盖住画到海上的疆域
  drawMarks();   // 大名字的介绍到了，才是链接
  if (year) mark(year);   // 大事也是后到的：时间轴上的竖线、下一件大事补上
}
// 图例浮在时间轴上面：时间轴有多高，跟着让开
new ResizeObserver(() => document.documentElement.style.setProperty('--time', $('time').offsetHeight + 'px')).observe($('time'));
base0().img.decode().catch(() => {}).then(() => {
  let left = LATER.length;
  if (!left) arrived();
  for (const src of LATER) { const s = document.createElement('script'); s.src = src + VER; s.async = false; s.onload = s.onerror = () => { if (!--left) arrived(); }; document.head.append(s); }
});
