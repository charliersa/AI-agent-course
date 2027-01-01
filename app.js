{
const KEY = 'ai-agent-app-v1';
let st = { done: {}, check: {}, quiz: {}, last: 0, tool: 'q', find: '' };
try { st = { ...st, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const view = $('#view');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const lesson = n => LESSONS.find(l => l.n === n);

// ---------- 區塊 ----------
const pair = ([a, b]) => `<li><b>${esc(a)}</b>${esc(b)}</li>`;
const box = (type, [a, b], from = '') => `<div class="box ${type}"><header><span>${from}${esc(a)}</span><button class="cp" aria-label="複製：${esc(a)}">複製</button></header>${type === 'x' ? `<pre>${esc(b)}</pre>` : `<p>${esc(b)}</p>`}</div>`;
const fix = ([a, b], from = '') => `<details><summary>${from}${esc(a)}</summary><p>${esc(b)}</p></details>`;
const term = ([a, b], from = '') => `<dt>${esc(a)}</dt><dd>${esc(b)}${from}</dd>`;
const draw = {
  p: it => `<ul class="p">${it.map(pair).join('')}</ul>`,
  s: it => `<ol class="s">${it.map(pair).join('')}</ol>`,
  w: it => `<ul class="warn">${it.map(pair).join('')}</ul>`,
  g: it => `<dl class="g">${it.map(x => term(x)).join('')}</dl>`,
  q: it => it.map(x => box('q', x)).join(''),
  x: it => it.map(x => box('x', x)).join(''),
  f: it => `<div class="f">${it.map(x => fix(x)).join('')}</div>`,
  k: (it, id) => `<div class="k">${it.map((t, i) => `<label><input type="checkbox" id="${id}-${i}"${st.check[id + '-' + i] ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div>`,
  i: it => `<div class="im">${it.map(([f, t]) => `<figure><img src="img/${f}" alt="${esc(t)}" loading="lazy"><figcaption>${esc(t)}</figcaption></figure>`).join('')}</div>`,
  b: it => `<div class="score">${it.map(([t, v]) => `<div><span>${esc(t)}</span><b>${v} 分</b><i style="--v:${v * 4}%"></i></div>`).join('')}</div>`,
};
const table = (cols, rows) => `<table class="${cols.length > 3 ? 'c4' : ''}${cols[0] === '指令' ? ' cmd' : ''}"><thead><tr>${cols.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table>`;
const section = (b, n, i) => `<section class="sec w" id="b${n}-${i}"><h2>${esc(b[1])}</h2>${b[0] === 't' ? table(b[2], b[3]) : draw[b[0]](b[2], 'c' + n + '-' + i)}</section>`;

// ---------- 首頁 ----------
function home() {
  const d = LESSONS.filter(l => st.done[l.n]).length;
  const next = lesson(st.last && !st.done[st.last] ? st.last : (LESSONS.find(l => !st.done[l.n]) || LESSONS[0]).n);
  view.innerHTML = `<section class="hero"><div class="w"><div><h1>AI 代理<br>實作課程</h1><p>十六堂課重點整理　杜赫倫 著</p></div>
<a class="go" href="#l-${next.n}"><span><small>${d === 16 ? '全部完成，從頭複習' : st.last ? '繼續學習' : '從這裡開始'}・第 ${next.n} 課</small>${esc(next.t)}</span></a></div></section>
<section class="list"><div class="w"><div class="prog"><span>已完成 ${d} / 16 課</span><div class="bar"><i style="width:${d / 16 * 100}%"></i></div></div>
${PARTS.map(([t, ns]) => `<h2>${t}</h2><ul>${ns.map(n => `<li><a href="#l-${n}" class="${st.done[n] ? 'ok' : ''}"><img src="img/thumb-${n}.jpg" alt="" loading="lazy"><span><small>第 ${n} 課</small>${esc(lesson(n).t)}</span></a></li>`).join('')}</ul>`).join('')}</div></section>`;
}

// ---------- 課程頁 ----------
let spy;
function read(n) {
  const l = lesson(n), nx = lesson(n + 1);
  st.last = n; save();
  view.innerHTML = `<header class="ban"><div class="w"><a class="back" href="#home">‹ 所有課程</a><img src="img/thumb-${n}.jpg" alt=""><small>第 ${n} 課</small><h1>${esc(l.t)}</h1></div></header>
<div class="sum"><p class="w">${esc(l.sum)}</p></div>
<nav class="chips" aria-label="本課內容"><div class="w">${l.b.map((b, i) => `<button data-go="b${n}-${i}">${esc(b[1].split('（')[0])}</button>`).join('')}</div></nav>
${l.b.map((b, i) => section(b, n, i)).join('')}
<div class="end w"><button class="btn b3" id="done" aria-pressed="${!!st.done[n]}">${st.done[n] ? '已完成這一課（再按取消）' : '標記為已完成'}</button>
${QUIZ[n] ? `<a class="btn b2" href="#quiz-${n}">做第 ${n} 課測驗</a>` : ''}
<a class="btn" href="${nx ? '#l-' + nx.n : '#home'}">${nx ? '下一課：' + esc(nx.t) : '回所有課程'}</a></div>`;
  $('#done').onclick = e => {
    st.done[n] ? delete st.done[n] : st.done[n] = 1; save();
    e.target.textContent = st.done[n] ? '已完成這一課（再按取消）' : '標記為已完成'; e.target.setAttribute('aria-pressed', !!st.done[n]);
  };
  const row = $('.chips .w'), chips = $$('[data-go]'), secs = $$('.sec');
  spy = () => {
    let i = secs.findIndex(s => s.getBoundingClientRect().bottom > 130); if (i < 0) i = secs.length - 1;
    if (chips[i].classList.contains('on')) return;
    chips.forEach((c, k) => c.classList.toggle('on', k === i));
    row.scrollTo({ left: chips[i].offsetLeft - row.offsetLeft - 16 });
  };
  spy();
}

// ---------- 工具箱 ----------
const KINDS = { q: ['提示詞', '複製後貼給 AI 代理，＿＿ 的地方換成自己的內容。'], x: ['指令', '在 PowerShell 或編輯器中使用，一次貼一段。'], f: ['排錯', '找到你遇到的狀況，點開看處理方式。'], g: ['名詞', '全課程的名詞解釋。'] };
function tools() {
  const k = KINDS[st.tool] ? st.tool : 'q';
  const groups = LESSONS.map(l => [l, l.b.filter(b => b[0] === k)]).filter(g => g[1].length);
  view.innerHTML = `<header class="head"><div class="w"><h1>工具箱</h1><p>${KINDS[k][1]}</p></div></header>
<nav class="chips" aria-label="工具分類"><div class="w">${Object.keys(KINDS).map(x => `<button data-kind="${x}" class="${x === k ? 'on' : ''}" aria-pressed="${x === k}">${KINDS[x][0]}</button>`).join('')}</div></nav>
${groups.map(([l, bs]) => bs.map(b => `<section class="sec w"><h2><small>第 ${l.n} 課</small>${esc(b[1])}</h2>${draw[k](b[2])}</section>`).join('')).join('')}<div class="end"></div>`;
  $$('[data-kind]').forEach(b => b.onclick = () => { st.tool = b.dataset.kind; save(); tools(); scrollTo(0, 0); });
}

// ---------- 測驗 ----------
const all = Object.entries(QUIZ).flatMap(([n, qs]) => qs.map((q, i) => ({ ...q, n: +n, id: n + '-' + i })));
function quizHome() {
  const miss = all.filter(q => st.quiz[q.id] === 0).length;
  view.innerHTML = `<header class="head"><div class="w"><h1>測驗</h1><p>共 ${all.length} 題，答完馬上看結果。</p></div></header>
<div class="w"><div class="end"><a class="btn" href="#quiz-mix">隨機 10 題</a>${miss ? `<a class="btn b2" href="#quiz-miss">複習答錯的 ${miss} 題</a>` : ''}</div>
<div class="qs">${Object.keys(QUIZ).map(n => { const r = QUIZ[n].map((_, i) => st.quiz[n + '-' + i]), ans = r.filter(x => x != null).length, ok = r.filter(Boolean).length;
    return `<a href="#quiz-${n}"><span><small>第 ${n} 課</small>${esc(lesson(+n).t)}</span><em>${ans ? '答對 ' + ok + ' / 5' : '未作答'}</em></a>`; }).join('')}</div><div class="end"></div></div>`;
}
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function quiz(key) {
  const set = key === 'mix' ? mix(all).slice(0, 10) : key === 'miss' ? all.filter(q => st.quiz[q.id] === 0) : all.filter(q => q.n === +key);
  if (!set.length) return quizHome();
  const name = key === 'mix' ? '隨機 10 題' : key === 'miss' ? '複習答錯的題目' : '第 ' + key + ' 課測驗';
  let i = 0; const wrong = [];
  const head = `<header class="ban"><div class="w"><a class="back" href="#quiz">‹ 所有測驗</a><h1>${name}</h1></div></header>`;
  const step = () => {
    const q = set[i];
    view.innerHTML = head + `<div class="ask w"><div class="prog" style="color:inherit"><span>第 ${i + 1} / ${set.length} 題</span><div class="bar"><i style="width:${(i + 1) / set.length * 100}%"></i></div></div>
<h2>${esc(q.q)}</h2>${q.o.map((o, k) => `<button class="o"><i>${'ABCD'[k]}</i><span>${esc(o)}</span></button>`).join('')}<p class="fb" role="status"></p><button class="btn" id="next" hidden>${i + 1 < set.length ? '下一題' : '看結果'}</button></div>`;
    const os = $$('.o');
    os.forEach((b, k) => b.onclick = () => {
      const ok = k === q.a; st.quiz[q.id] = ok ? 1 : 0; save(); if (!ok) wrong.push(q);
      os.forEach(x => x.disabled = true); os[q.a].classList.add('right'); if (!ok) b.classList.add('wrong');
      $('.fb').textContent = ok ? '答對了。' : '正確答案是 ' + 'ABCD'[q.a] + '。';
      const nx = $('#next'); nx.hidden = false; nx.focus({ preventScroll: true }); nx.scrollIntoView({ block: 'nearest' });
    });
    $('#next').onclick = () => { i++; i < set.length ? step() : end(); scrollTo(0, 0); };
  };
  const end = () => {
    view.innerHTML = head + `<div class="ask w"><p class="big">${set.length - wrong.length} / ${set.length}</p><p>${wrong.length ? '下面是答錯的題目，點課名可以回去看重點。' : '全部答對。'}</p>
<ul class="miss">${wrong.map(q => `<li><b>${esc(q.q)}</b>正確答案：${esc(q.o[q.a])}<br><a href="#l-${q.n}">看第 ${q.n} 課</a></li>`).join('')}</ul>
<div class="end"><button class="btn" id="again">再做一次</button><a class="btn b3" href="#quiz">回所有測驗</a></div></div>`;
    $('#again').onclick = () => { quiz(key); scrollTo(0, 0); };
  };
  step();
}

// ---------- 搜尋 ----------
const index = LESSONS.flatMap(l => [{ n: l.n, i: -1, h: '一句話重點', s: l.t + '：' + l.sum }, ...l.b.flatMap((b, i) => (b[0] === 't' ? b[3] : b[2]).map(x => ({ n: l.n, i, h: b[1], s: Array.isArray(x) ? (b[0] === 'i' ? x[1] : x.join('　')) : x })))]);
function search() {
  view.innerHTML = `<header class="head"><div class="w"><h1>搜尋</h1><input class="find" id="find" type="search" placeholder="例如：look、粉紅色、commit" aria-label="搜尋全部課程" autocomplete="off"></div></header><div class="w" id="hits"></div>`;
  const inp = $('#find'), out = $('#hits'); inp.value = st.find;
  const run = () => {
    const t = inp.value.trim().toLowerCase(); st.find = inp.value; save();
    if (!t) { out.innerHTML = '<p class="none">輸入關鍵字，會找出所有課程中的重點、指令與名詞。</p>'; return; }
    const r = index.filter(x => (x.h + x.s).toLowerCase().includes(t));
    out.innerHTML = `<p class="none">${r.length ? '找到 ' + r.length + ' 筆' + (r.length > 60 ? '，顯示前 60 筆' : '') : '找不到「' + esc(inp.value.trim()) + '」，換個關鍵字試試。'}</p>` + r.slice(0, 60).map(x => {
      const p = x.s.toLowerCase().indexOf(t), a = Math.max(0, p - 24), e = p < 0 ? 70 : p + t.length + 50;
      const txt = p < 0 ? esc(x.s.slice(0, e)) : (a ? '…' : '') + esc(x.s.slice(a, p)) + '<mark>' + esc(x.s.slice(p, p + t.length)) + '</mark>' + esc(x.s.slice(p + t.length, e));
      return `<a class="hit" href="#l-${x.n}${x.i < 0 ? '' : '-' + x.i}"><small>第 ${x.n} 課・${esc(x.h)}</small>${txt}${e < x.s.length ? '…' : ''}</a>`; }).join('');
  };
  inp.oninput = run; run();
}

// ---------- 切換頁面 ----------
const pos = {}; let cur;
function route() {
  const h = location.hash.slice(1) || 'home', m = h.match(/^l-(\d+)(?:-(\d+))?$/), q = h.match(/^quiz-(\w+)$/);
  spy = null; let tab = 'home', target;
  if (m && lesson(+m[1])) { read(+m[1]); if (m[2]) target = document.getElementById('b' + m[1] + '-' + m[2]); }
  else if (q) { tab = 'quiz'; quiz(q[1]); }
  else if (h === 'quiz') { tab = 'quiz'; quizHome(); }
  else if (h === 'tools') { tab = 'tools'; tools(); }
  else if (h === 'search') { tab = 'search'; search(); }
  else home();
  $$('#tabs a').forEach(a => a.hash === '#' + tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  cur = h;
  if (target) { target.scrollIntoView(); target.classList.add('flash'); }
  else scrollTo(0, ['home', 'tools', 'search'].includes(h) ? pos[h] || 0 : 0);
}
addEventListener('hashchange', route);
addEventListener('scroll', () => { if ((location.hash.slice(1) || 'home') === cur) pos[cur] = scrollY; if (spy) spy(); }, { passive: true });

// ---------- 點擊與勾選 ----------
let timer;
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => e.classList.remove('on'), 1600); };
async function copy(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch {}
  const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch {} a.remove(); return ok;
}
document.addEventListener('click', async e => {
  const c = e.target.closest('.cp'), g = e.target.closest('[data-go]');
  if (c) toast(await copy($('pre,p', c.closest('.box')).textContent) ? '已複製' : '無法複製，請長按文字選取');
  if (g) document.getElementById(g.dataset.go).scrollIntoView();
});
document.addEventListener('change', e => { const i = e.target; if (i.type === 'checkbox') { i.checked ? st.check[i.id] = 1 : delete st.check[i.id]; save(); } });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
route();

// 放上網站後可離線使用
if ('serviceWorker' in navigator && location.protocol === 'https:' && self === top) navigator.serviceWorker.register('sw.js').catch(() => {});
}
