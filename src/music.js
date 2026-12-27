/* ---------- 音乐 ---------- */
// 访客点了才开始，在这以前什么都不载入；开没开、第几首、音量记在这台电脑上。曲目和许可见 NOTICE.txt
const MUSIC = [
  { file: 'media/music/wuxia.mp3', title: 'Wuxia', label: '管弦乐一 · Wuxia', orig: '原题是拉丁字母写的“武侠”', by: '作曲、制作：PeriTune（むつき醒 Sei Mutsuki），2018 年；中国风的管弦乐，电脑制作', page: 'https://peritune.com/blog/2018/06/24/wuxia/', lic: 'CC BY 4.0' },
  { file: 'media/music/wuxia2.mp3', title: 'Wuxia2', label: '管弦乐二 · Wuxia2', orig: '原题是拉丁字母写的“武侠”加数字 2，和上一首是同一位作者的两首曲子', by: '作曲、制作：PeriTune（むつき醒 Sei Mutsuki），2018 年；中国风的管弦乐，电脑制作', page: 'https://peritune.com/blog/2018/10/13/wuxia2/', lic: 'CC BY 4.0' },
  { file: 'media/music/yangguan.mp3', title: '阳关三叠', label: '古琴一 · 阳关三叠', by: '古曲，谱据《琴学入门》（1867 年）；古琴：Charlie Huang', page: 'https://commons.wikimedia.org/wiki/File:Guqin-Yangguan_Sandie.ogg', lic: 'CC BY-SA 3.0' },
  { file: 'media/music/zuiyu.mp3', title: '醉渔唱晚', label: '古琴二 · 醉渔唱晚', by: '古曲，谱据《天闻阁琴谱》（1876 年）；古琴：Charlie Huang', page: 'https://commons.wikimedia.org/wiki/File:Guqin-Zuiyu_Changwan.ogg', lic: 'CC BY-SA 3.0' },
];
{
  let audio = null, mem = {};
  try { mem = JSON.parse(localStorage.getItem('music') || '{}'); } catch {}
  let i = mem.i % MUSIC.length || 0;
  const keep = () => { try { localStorage.setItem('music', JSON.stringify({ on: audio && !audio.paused, i, vol: +$('mVol').value })); } catch {} };
  let open = false;   // 展开着没有。收起来音乐照放；再点音符又展开
  const shown = () => {
    const on = !!audio && !audio.paused, t = MUSIC[i];
    $('mPlay').setAttribute('aria-pressed', on); $('mPlay').setAttribute('aria-label', say(!on ? '播放音乐' : open ? '暂停音乐' : '展开音乐')); $('mPlay').title = say(!on ? '音乐' : open ? '暂停' : '正在放音乐，点开');
    $('mIcon').setAttribute('d', on && open ? 'M4 2.5h3v11H4zM9 2.5h3v11H9z' : 'M6 12.5a2 2 0 1 1-1.2-1.8V3.2l7-1.4v8.9a2 2 0 1 1-1.2-1.8V4.6L6 5.5z');
    $('mMore').hidden = !open; if (!open) { $('mAbout').hidden = true; $('mInfo').setAttribute('aria-expanded', false); } $('mInfo').textContent = say(t.label);   // 按钮上写“哪一类第几首 · 原题”，四首一眼分得开
    $('mAbout').innerHTML = say(`<b>${t.title}</b>${t.orig ? `（${t.orig}）` : ''}<br>第 ${MUSIC.indexOf(t) + 1} 首，共 ${MUSIC.length} 首<br>${t.by}<br><a href="${t.page}" target="_blank" rel="noopener">录音来源</a> · ${t.lic} · 本站转成了 mp3`);
  };
  const play = () => {
    if (!audio) { audio = new Audio(); audio.onended = () => { i = (i + 1) % MUSIC.length; play(); }; audio.onplay = audio.onpause = () => { shown(); keep(); }; }
    if (!audio.src.endsWith(MUSIC[i].file)) audio.src = MUSIC[i].file;
    audio.volume = +$('mVol').value;
    shown();
    return audio.play();
  };
  $('mVol').value = mem.vol ?? .6;
  $('mPlay').onclick = () => { const on = audio && !audio.paused; if (on && open) { open = false; audio.pause(); } else { open = true; on ? shown() : play().catch(() => {}); } };   // 暂停就收回成一个音符
  $('mShut').onclick = () => { open = false; shown(); $('mPlay').focus(); };
  $('mNext').onclick = () => { i = (i + 1) % MUSIC.length; play().catch(() => {}); };
  $('mVol').oninput = () => { if (audio) audio.volume = +$('mVol').value; keep(); };
  $('mInfo').onclick = () => { $('mAbout').hidden = !$('mAbout').hidden; $('mInfo').setAttribute('aria-expanded', !$('mAbout').hidden); };
  // 上次开着：这次接着放。浏览器不让自动出声的，等第一次点按再开始
  if (mem.on) play().catch(() => { const go = () => { removeEventListener('pointerdown', go); removeEventListener('keydown', go); play().catch(() => {}); }; addEventListener('pointerdown', go); addEventListener('keydown', go); shown(); });
}
