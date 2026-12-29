/* SEOULGIL v2b — 첫 화면 박자 문구 + 애플식 스크롤 장면
   ① 낱말 켜짐 → 영상 창이 화면 가득  ② 영상 카드 넘기기  ③ 칸 켜짐  ④ 프로그램 장(단계가 차례로)
   ⑤ 견본: 설계선 → 인쇄 → 네 장으로 펼침  ⑥ 범위 잡기(길 위의 점)  ⑦ 질문과 답 · 문의 */
document.documentElement.classList.add('js');  // 배포 사이트 보안 규칙(CSP)이 페이지 안 스크립트를 막아서 여기로 옮김
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const easeIO = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = matchMedia('(max-width: 820px)');
  const still = () => reduce || narrow.matches;
  const T = JSON.parse($('#i18n').textContent);
  const MAIL = 'seoulgil@seoulgil.com';

  /* ---------- 머리 ---------- */
  const header = $('#header'), hero = $('#home');
  new IntersectionObserver(([e]) => header.classList.toggle('solid', !e.isIntersecting),
    { rootMargin: `-${header.offsetHeight}px 0px 0px 0px` }).observe(hero);
  const burger = $('#burger');
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? T.close : T.open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false); });
  const navLinks = $$('#menu a[href^="#"]');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    navLinks.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['story', 'services', 'programs', 'samples', 'public'].forEach(id => { const el = document.getElementById(id); el && spy.observe(el); });

  /* ---------- 첫 화면: 컷이 바뀌는 순간에 문구가 한 마디씩 ---------- */
  const film = $('#film'), data = JSON.parse($('#cuts').textContent);
  const lines = $$('.phrase .line'), marks = $$('.bars i'), toggle = $('#toggle');
  const cuts = data.cuts, firstOf = [], barEnd = [];
  cuts.forEach((c, i) => { if (firstOf[c.bar] === undefined) firstOf[c.bar] = i; });
  firstOf.forEach((f, b) => { barEnd[b] = firstOf[b + 1] !== undefined ? cuts[firstOf[b + 1]].t : data.duration; });
  let shown = { bar: -1, chunk: -1 };
  const show = (bar, chunk) => {
    if (bar !== shown.bar) lines.forEach((l, k) => {
      l.classList.toggle('on', k === bar);
      if (k !== bar) $$('.chunk', l).forEach(c => c.classList.remove('in'));
    });
    if (bar !== shown.bar || chunk !== shown.chunk) $$('.chunk', lines[bar]).forEach((c, k) => c.classList.toggle('in', k <= chunk));
    shown = { bar, chunk };
  };
  const render = t => {
    let i = 0;
    for (let k = 0; k < cuts.length; k++) if (t + 0.02 >= cuts[k].t) i = k;
    const bar = cuts[i].bar, n = $$('.chunk', lines[bar]).length;
    show(bar, Math.min(i - firstOf[bar], n - 1));
    const s = cuts[firstOf[bar]].t, e = barEnd[bar];
    marks.forEach((m, k) => m.style.setProperty('--p', k < bar ? 1 : k > bar ? 0 : Math.min(1, (t - s) / (e - s))));
  };
  const loop = () => {
    render(film.currentTime);
    if ('requestVideoFrameCallback' in film) film.requestVideoFrameCallback(loop); else requestAnimationFrame(loop);
  };
  const finalState = () => { show(lines.length - 1, 9); marks.forEach(m => m.style.setProperty('--p', 1)); };
  const portrait = matchMedia('(max-width: 720px) and (orientation: portrait)').matches;
  film.poster = portrait ? 'assets/phone.jpg' : 'assets/film.jpg';
  let userPaused = reduce;
  const setPressed = (btn, paused) => {
    btn.setAttribute('aria-pressed', paused);
    btn.setAttribute('aria-label', paused ? btn.dataset.play : btn.dataset.pause);
  };
  if (reduce) { finalState(); setPressed(toggle, true); }
  else {
    film.src = portrait ? 'assets/phone.mp4' : 'assets/film.mp4';
    film.play().then(() => { render(0); loop(); }).catch(() => { finalState(); setPressed(toggle, true); userPaused = true; });
  }
  toggle.addEventListener('click', () => {
    if (!film.src) film.src = portrait ? 'assets/phone.mp4' : 'assets/film.mp4';
    if (film.paused) { userPaused = false; film.play().then(loop); setPressed(toggle, false); }
    else { userPaused = true; film.pause(); setPressed(toggle, true); }
  });
  new IntersectionObserver(([e]) => {
    if (userPaused || !film.src) return;
    e.isIntersecting ? film.play().catch(() => {}) : film.pause();
  }, { threshold: 0.05 }).observe(hero);

  /* ---------- 반복 영상: 가까워지면 받고, 보일 때만 재생 ---------- */
  const loops = $$('video.loop');
  const held = new WeakSet();            // 사람이 멈춘 영상
  const gate = new WeakMap();            // 카드처럼 '지금 차례'일 때만 도는 영상: () => boolean
  const load = v => { if (!v.src && v.dataset.src) { v.src = v.dataset.src; v.load(); } };
  const want = v => (!reduce || v.dataset.user === '1') && !held.has(v) && v.dataset.vis === '1' && (!gate.has(v) || gate.get(v)());
  const sync = v => { if (want(v)) { load(v); v.play().catch(() => {}); } else if (!v.paused) v.pause(); };
  const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !reduce) load(e.target); }), { rootMargin: '120% 0px' });
  const vis = new IntersectionObserver(es => es.forEach(e => { e.target.dataset.vis = e.isIntersecting ? '1' : '0'; sync(e.target); }), { threshold: 0.15 });
  loops.forEach(v => { near.observe(v); vis.observe(v); });
  // 영상마다 멈춤 단추 (같은 장면 안의 첫 번째 video.loop)
  $$('.vbtn:not(.hl-play)').forEach(b => {
    const v = $('video.loop', b.parentElement);
    if (!v) return;
    if (reduce) setPressed(b, true);
    b.addEventListener('click', () => {
      const paused = !(b.getAttribute('aria-pressed') === 'true');
      paused ? held.add(v) : held.delete(v);
      if (!paused) v.dataset.user = '1';
      setPressed(b, paused); sync(v);
    });
  });

  /* ---------- 스크롤 장면 ---------- */
  const scenes = [];
  const pinP = el => { const r = el.getBoundingClientRect(), t = r.height - innerHeight; return t > 0 ? clamp(-r.top / t) : 1; };
  const passP = (el, a = 0.85, span = 0.75) => { const r = el.getBoundingClientRect(); return clamp((innerHeight * a - r.top) / (r.height * span)); };
  const nearView = el => { const r = el.getBoundingClientRect(); return r.bottom > -innerHeight * .5 && r.top < innerHeight * 1.5; };

  // ① 낱말
  const say = $('.say'), words = $$('.statement .w');
  let lit = -1;
  scenes.push({ el: say, run() {
    const n = Math.round(clamp(pinP(say) * 1.25) * words.length);
    if (n !== lit) { words.forEach((w, k) => w.classList.toggle('on', k < n)); lit = n; }
  }, reset() { words.forEach(w => w.classList.add('on')); lit = -1; } });

  // ① 영상 창 → 화면 가득
  const zoom = $('.zoom'), zMedia = $('.zoom-media'), zShade = $('.zoom-shade'), zOver = $('.zoom-over'), zPts = $$('.zoom-points li'), zBtn = $('.zoom-btn');
  scenes.push({ el: zoom, run() {
    const p = pinP(zoom), k = easeIO(clamp(p / .5));
    const s0 = Math.min(.62, 1100 / innerWidth), s = s0 + (1 - s0) * k;
    zMedia.style.transform = `scale(${s.toFixed(4)})`;
    zMedia.style.borderRadius = `${(30 * (1 - k) / s).toFixed(1)}px`;
    const o = clamp((p - .42) / .2);
    zShade.style.setProperty('--o', o.toFixed(3));
    zBtn.style.setProperty('--o', clamp((p - .3) / .2).toFixed(3));
    zOver.classList.toggle('on', p > .5);
    zPts.forEach((li, i) => li.classList.toggle('on', p > .56 + i * .09));
  }, reset() { zMedia.style.transform = ''; zMedia.style.borderRadius = ''; zShade.style.removeProperty('--o'); zBtn.style.removeProperty('--o'); zOver.classList.add('on'); zPts.forEach(li => li.classList.add('on')); } });

  // ③ 일하는 방식
  const how = $('.how'), cells = $$('.how-grid li');
  scenes.push({ el: how, run() {
    const n = Math.floor(passP(how, .8, .6) * (cells.length + 1));
    cells.forEach((c, i) => c.classList.toggle('on', i < n));
  }, reset() { cells.forEach(c => c.classList.add('on')); } });

  // ④ 프로그램 장
  const chapters = $$('.chapter'), jump = $$('.prog-jump a');
  chapters.forEach(ch => {
    const media = $('.ch-media', ch), rail = $('.ch-rail', ch), steps = $$('.ch-steps li', ch);
    scenes.push({ el: ch, run() {
      const r = ch.getBoundingClientRect();
      const enter = clamp(1 - r.top / innerHeight);          // 아래에서 올라오는 동안 0→1
      const p = pinP(ch);
      media.style.transform = `scale(${(1.14 - .14 * ease(enter) + .04 * p).toFixed(4)})`;
      const q = clamp((p - .05) / .75);
      rail.style.setProperty('--p', q.toFixed(4));
      steps.forEach((li, i) => li.classList.toggle('on', q >= i * .5 - .001 && enter > .6));
    }, reset() { media.style.transform = ''; rail.style.removeProperty('--p'); steps.forEach(li => li.classList.add('on')); } });
  });
  const chSpy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    jump.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-50% 0px -49% 0px' });
  chapters.forEach(c => chSpy.observe(c));

  // ⑤ 견본: 설계선 → 인쇄 → 네 장
  const samples = $('.samples'), sheetsEl = $('.sheets'), lis = $$('.sheet-li'), names = $$('.sheet-name'), badge = $('.deck .badge');
  let geo = null;
  const measure = () => {
    lis.forEach(li => { li.style.transform = 'none'; });
    const deck = $('.deck').getBoundingClientRect();
    const cx = deck.left + deck.width / 2, cy = deck.top + deck.height / 2;
    geo = lis.map(li => {
      const paper = $('.sheet .paper', li).getBoundingClientRect();
      li.style.setProperty('--ph', paper.height + 'px');
      return { dx: cx - (paper.left + paper.width / 2), dy: cy - (paper.top + paper.height / 2), h: paper.height };
    });
    const S = clamp((deck.height * .94) / geo[0].h, 1, 1.9);
    geo.S = S;
  };
  scenes.push({ el: samples, run() {
    if (!geo) measure();
    const p = pinP(samples), S = geo.S;
    const a = clamp((p - .04) / .34);                         // 인쇄되듯 위에서 아래로
    lis[0].style.setProperty('--a', a.toFixed(4));
    lis[0].style.setProperty('--so', a > 0 && a < 1 ? '1' : '0');
    lis[0].style.setProperty('--g', (1 - clamp((a - .9) / .1)).toFixed(3));
    lis.forEach((li, i) => {
      const b = easeIO(clamp((p - .48 - i * .045) / .3));      // 가운데에서 제자리로
      const g = geo[i], sc = S + (1 - S) * b;
      li.style.transform = `translate(${(g.dx * (1 - b)).toFixed(1)}px, ${(g.dy * (1 - b)).toFixed(1)}px) scale(${sc.toFixed(4)})`;
      li.style.zIndex = i === 0 ? 4 : 4 - i;
      li.style.opacity = i === 0 ? 1 : clamp(b * 3).toFixed(3);
    });
    const n = clamp((p - .8) / .12).toFixed(3);
    names.forEach(x => x.style.setProperty('--n', n)); badge.style.setProperty('--n', n);
  }, reset() {
    lis.forEach(li => { li.style.transform = ''; li.style.opacity = ''; li.style.zIndex = ''; ['--a', '--so', '--g'].forEach(k => li.style.removeProperty(k)); });
    names.forEach(x => x.style.removeProperty('--n')); badge.style.removeProperty('--n');
  } });

  // 마지막 길
  const close = $('.close'), road = $('.close-road');
  scenes.push({ el: close, run() { road.style.setProperty('--d', ease(passP(close, 1, .8)).toFixed(4)); }, reset() { road.style.removeProperty('--d'); } });

  let wasStill = null;
  const frame = () => {
    const s = still();
    if (s !== wasStill) { wasStill = s; if (s) scenes.forEach(x => x.reset()); else geo = null; }
    if (s) return;
    scenes.forEach(x => { if (nearView(x.el)) x.run(); });
  };
  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { frame(); ticking = false; }); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { geo = null; onScroll(); });
  narrow.addEventListener('change', onScroll);
  frame();
  addEventListener('load', () => { geo = null; frame(); });

  /* ---------- ② 영상 카드 넘기기 ---------- */
  const track = $('#hl-track'), cards = $$('.hl-card'), dots = $$('.hl-dots button'), hlPlay = $('.hl-play');
  const cardVideos = cards.map(c => $('video', c));
  const DWELL = 6000;
  let cur = 0, auto = !reduce, t0 = performance.now(), inView = false, raf = 0;
  cardVideos.forEach((v, i) => gate.set(v, () => i === cur));
  const setCur = i => {
    cur = i;
    cards.forEach((c, k) => c.classList.toggle('on', k === i));
    dots.forEach((d, k) => { d.toggleAttribute('aria-current', k === i); if (k !== i) $('i', d).style.setProperty('--p', 0); });
    cardVideos.forEach(sync);
    t0 = performance.now();
  };
  const goTo = (i, smooth = true) => {
    i = (i + cards.length) % cards.length;
    const c = cards[i];
    track.scrollTo({ left: c.offsetLeft - cards[0].offsetLeft, behavior: smooth && !reduce ? 'smooth' : 'auto' });
    setCur(i);
  };
  const tick = now => {
    raf = 0;
    if (!auto || !inView) return;
    const p = clamp((now - t0) / DWELL);
    $('i', dots[cur]).style.setProperty('--p', p.toFixed(4));
    if (p >= 1) goTo(cur + 1);
    raf = requestAnimationFrame(tick);
  };
  const run = () => { if (!raf && auto && inView) { t0 = performance.now() - (parseFloat($('i', dots[cur]).style.getPropertyValue('--p')) || 0) * DWELL; raf = requestAnimationFrame(tick); } };
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; inView ? run() : (cancelAnimationFrame(raf), raf = 0); }, { threshold: .45 }).observe(track);
  dots.forEach((d, i) => d.addEventListener('click', () => { goTo(i); }));
  setPressed(hlPlay, !auto);
  hlPlay.addEventListener('click', () => {
    auto = !auto; setPressed(hlPlay, !auto);
    cardVideos.forEach(v => { if (auto) { held.delete(v); v.dataset.user = '1'; } else held.add(v); sync(v); });
    if (auto) run(); else { cancelAnimationFrame(raf); raf = 0; }
  });
  // 손으로 넘기면 그 카드가 차례가 된다
  let scrollT;
  track.addEventListener('scroll', () => {
    clearTimeout(scrollT);
    scrollT = setTimeout(() => {
      const x = track.scrollLeft + cards[0].offsetLeft;
      let best = 0, d = Infinity;
      cards.forEach((c, i) => { const dd = Math.abs(c.offsetLeft - x); if (dd < d) { d = dd; best = i; } });
      if (best !== cur) setCur(best);
    }, 90);
  }, { passive: true });
  track.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(cur + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(cur - 1); }
  });
  setCur(0);

  // 카드 + → 자세히 보기 창
  const svc = $('#svc'), svcBody = $('#svc-body'), svcVid = $('video', svc), svcAsk = $('[data-contact]', svc);
  let lastFocus = null;
  $$('.hl-more').forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.svc;
    lastFocus = b;
    svcBody.innerHTML = $(`template.svc-detail[data-i="${i}"]`).innerHTML;
    $('.dlg-title', svcBody).id = 'svc-title';
    svcVid.poster = cardVideos[i].poster;
    svcVid.src = cardVideos[i].dataset.src;
    if (!reduce) svcVid.play().catch(() => {});
    svcAsk.dataset.topic = $('.dlg-title', svcBody).textContent;
    if (auto) { cancelAnimationFrame(raf); raf = 0; }
    svc.showModal();
  }));
  svc.addEventListener('close', () => { svcVid.pause(); svcVid.removeAttribute('src'); svcVid.load(); run(); });

  /* ---------- 견본 크게 보기 ---------- */
  const viewer = $('#viewer'), vPaper = $('#viewer-paper'), vNotes = $('#viewer-notes'), vTitle = $('#viewer-title');
  const sheets = $$('.sheet');
  let docNow = 0;
  const mark = n => {
    $$('.pin', vPaper).forEach(p => p.classList.toggle('on', p.dataset.n === String(n)));
    $$('li', vNotes).forEach((l, k) => l.classList.toggle('on', k + 1 === n));
  };
  const openDoc = i => {
    docNow = (i + sheets.length) % sheets.length;
    const card = sheets[docNow];
    vPaper.innerHTML = $('.paper', card).innerHTML;
    vTitle.textContent = $('.sheet-name span', card.parentElement).textContent;
    vNotes.innerHTML = $('template.notes', card.parentElement).innerHTML;
    $$('.pin', vPaper).forEach(p => {
      p.setAttribute('role', 'button'); p.tabIndex = 0;
      p.setAttribute('aria-label', p.dataset.n);
      p.addEventListener('click', () => mark(+p.dataset.n));
      p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mark(+p.dataset.n); } });
    });
    $$('li', vNotes).forEach((l, k) => { l.addEventListener('click', () => mark(k + 1)); l.addEventListener('mouseenter', () => mark(k + 1)); });
    mark(1);
  };
  sheets.forEach((c, i) => c.addEventListener('click', () => { lastFocus = c; openDoc(i); viewer.showModal(); }));
  $$('[data-step]', viewer).forEach(b => b.addEventListener('click', () => openDoc(docNow + +b.dataset.step)));
  viewer.addEventListener('keydown', e => { if (e.key === 'ArrowRight') openDoc(docNow + 1); if (e.key === 'ArrowLeft') openDoc(docNow - 1); });

  /* 창 닫기 공통 */
  $$('dialog').forEach(d => {
    $$('[data-close]', d).forEach(b => b.addEventListener('click', () => d.close()));
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => { lastFocus && lastFocus.focus({ preventScroll: true }); if (!$$('dialog').some(x => x.open)) document.documentElement.style.overflow = ''; });
    new MutationObserver(() => { if (d.open) document.documentElement.style.overflow = 'hidden'; }).observe(d, { attributes: true, attributeFilter: ['open'] });
  });

  /* ---------- ⑥ 행사 범위 잡아 보기 ---------- */
  const S = JSON.parse($('#scope-data').textContent), form = $('#scope-form');
  const planSum = $('#plan-sum'), planSteps = $('#plan-steps'), planRoad = $('#plan-road');
  let planText = '', planTopic = '';
  const val = k => (form.querySelector(`input[name=${k}]:checked`) || {}).value;
  const drawPlan = () => {
    const type = val('type'), scale = val('scale'), time = +val('time');
    const steps = S.steps[type].map(s => s.slice());
    if (scale === 'l' && type !== 'desk') steps.splice(3, 0, S.extra.slice());
    planTopic = S.labels.type[type];
    planSum.textContent = S.sum.replace('{type}', planTopic).replace('{scale}', S.labels.scale[scale]).replace('{time}', S.labels.time[val('time')]);
    planSteps.innerHTML = '';
    $$('.rt-node,.rt-end', planRoad).forEach(n => n.remove());
    const ws = steps.map(s => s[0]);
    const lo = Math.min(...ws), hi = Math.max(...ws);
    const xOf = w => type === 'desk' ? (w - lo) / ((hi - lo) || 1) : (hi - w) / ((hi - lo) || 1);
    const whenOf = w => type === 'desk' ? S.when.desk.replace('{n}', w) : w > 0 ? S.when.before.replace('{n}', w) : w === 0 ? S.when.day : S.when.after.replace('{n}', -w);
    const lines = [];
    steps.forEach(([w, name], i) => {
      const when = whenOf(w);
      const tight = time > 0 && type !== 'desk' && w > time;
      const day = w === 0 && type !== 'desk';
      const li = document.createElement('li');
      li.style.setProperty('--i', i);
      if (day) li.className = 'day';
      li.innerHTML = '<span class="s"></span><span class="w"></span>';
      li.children[0].textContent = name;
      if (tight) { const b = document.createElement('em'); b.className = 'tight'; b.textContent = S.when.tight; li.children[0].append(b); }
      li.children[1].textContent = when;
      planSteps.append(li);
      const node = document.createElement('span');
      node.className = 'rt-node' + (day ? ' day' : '');
      node.style.setProperty('--x', xOf(w).toFixed(4)); node.style.setProperty('--i', i);
      node.innerHTML = `<b>${i + 1}</b>`;
      planRoad.append(node);
      lines.push(`- ${name} (${when})${tight ? ' · ' + S.when.tight : ''}`);
    });
    [['s', whenOf(type === 'desk' ? lo : hi)], ['e', whenOf(type === 'desk' ? hi : lo)]].forEach(([c, txt]) => {
      const e = document.createElement('span'); e.className = 'rt-end ' + c; e.textContent = txt; planRoad.append(e);
    });
    planRoad.style.setProperty('--p', 0);
    requestAnimationFrame(() => requestAnimationFrame(() => planRoad.style.setProperty('--p', 1)));
    planText = `${planSum.textContent}\n${S.mail}:\n${lines.join('\n')}`;
  };
  form.addEventListener('change', drawPlan);
  drawPlan();

  /* ---------- 문의 창 ---------- */
  const inquiry = $('#inquiry'), inq = $('.inq', inquiry), status = $('#inq-status'), err = $('#inq-err');
  const openInquiry = (topic, message) => {
    const from = svc.open ? lastFocus : document.activeElement;
    if (svc.open) svc.close();
    lastFocus = from;
    status.textContent = ''; err.hidden = true;
    const sel = inq.topic;
    sel.selectedIndex = 0;
    if (topic) { const o = [...sel.options].find(o => o.text === topic); if (o) sel.value = o.value; }
    if (message !== undefined) inq.message.value = message;
    inquiry.showModal();
    setTimeout(() => (inq.org.value ? inq.message : inq.org).focus(), 60);
  };
  $$('[data-contact]').forEach(b => b.addEventListener('click', () => { setMenu(false); openInquiry(b.dataset.topic); }));
  $('#plan-send').addEventListener('click', () => openInquiry(planTopic, planText));
  const body = () => [
    `${T.topic}: ${inq.topic.value}`,
    inq.org.value && `${T.org}: ${inq.org.value}`,
    inq.when.value && `${T.when}: ${inq.when.value}`,
    '', inq.message.value.trim()].filter(v => v !== '' && v !== undefined && v !== false).join('\n');
  inq.addEventListener('submit', e => {
    e.preventDefault();
    if (!inq.message.value.trim()) { err.hidden = false; inq.message.focus(); return; }
    err.hidden = true;
    const subject = `${T.mailSubject} ${inq.topic.value}${inq.org.value ? ' · ' + inq.org.value : ''}`;
    location.href = `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body())}`;
    status.textContent = T.opened;
  });
  $('#inq-copy').addEventListener('click', async () => {
    const text = `${MAIL}\n\n${body()}`;
    try { await navigator.clipboard.writeText(text); }
    catch { const t = document.createElement('textarea'); t.value = text; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
    status.textContent = T.copied;
  });

  /* ---------- 질문과 답 ---------- */
  $$('.qa-item button').forEach(b => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', open);
    b.closest('.qa-item').classList.toggle('open', open);
  }));
})();
