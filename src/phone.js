// 手机和竖着拿的平板：资料栏可以用手指拖。往下拖收起，往上拖展开到几乎满屏，松手停在最近的一档。版面在 src/phone.css
{
  const panel = $('panel'), body = $('body');
  const half = () => Math.round(innerHeight * (innerWidth > 700 ? .46 : .58)), full = () => innerHeight - 64;
  const set = h => document.body.style.setProperty('--sheet', h + 'px');
  const glideTo = (h, then) => {
    panel.classList.add('snap'); $('fold').classList.add('snap'); set(h);
    setTimeout(() => { panel.classList.remove('snap'); $('fold').classList.remove('snap'); then?.(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 230);
  };
  const reset = () => document.body.style.removeProperty('--sheet');
  let g = null;
  panel.addEventListener('touchstart', e => {
    if (!sheet.matches || e.touches.length > 1) { g = null; return; }
    const t = e.touches[0];
    g = { x: t.clientX, y: t.clientY, h: panel.offsetHeight, head: !body.contains(e.target), at: [[e.timeStamp, t.clientY]] };
  }, { passive: true });
  panel.addEventListener('touchmove', e => {
    if (!g || g.scroll) return;
    const t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
    if (!g.drag) {
      if (Math.hypot(dx, dy) < 6) return;
      // 标题一带随便拖；正文里，到了顶再往下拉是拖面板，还没展开时往上推先展开，别的都是滚动正文
      g.drag = Math.abs(dy) > Math.abs(dx) && (g.head || (dy > 0 ? body.scrollTop <= 0 : g.h < full() - 8));
      if (!g.drag) { g.scroll = true; return; }
      g.y = t.clientY; document.activeElement?.blur?.();
    }
    e.preventDefault();
    set(Math.min(full(), Math.max(0, g.h - (t.clientY - g.y))));
    g.at.push([e.timeStamp, t.clientY]); if (g.at.length > 4) g.at.shift();
  }, { passive: false });
  const done = () => {
    if (!g?.drag) { g = null; return; }
    const [a, b] = [g.at[0], g.at.at(-1)], v = (b[1] - a[1]) / Math.max(1, b[0] - a[0]), h = panel.offsetHeight, was = g.h;   // v：每毫秒几个像素，往下为正
    g = null;
    if (v > .3 ? was < half() * 1.2 || h < half() * .8 : h < half() * .75) glideTo(0, () => { fold(true); reset(); });
    else if (v < -.3 || v <= .3 && h > (half() + full()) / 2) glideTo(full());
    else glideTo(half(), reset);
  };
  panel.addEventListener('touchend', done); panel.addEventListener('touchcancel', done);
  $('q').addEventListener('focus', () => { if (sheet.matches) glideTo(full()); });   // 键盘会盖住下半屏：先展开，搜到的才看得见
  $('fold').addEventListener('click', reset); sheet.addEventListener('change', reset);
}
