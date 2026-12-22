const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const money = n => '$' + n.toLocaleString('en-AU');

const hero = $('.hero');
const rows = $$('.records li button');
const message = $('.message');
const solve = $('.solve');
const fields = ['#80e6a6', '#e6d24a', '#f7ac45', '#ff8345'];
const startHTML = rows.map(r => r.innerHTML);
const intro = message.textContent;
const fixes = {
  2: { text: 'Perth is in WA, not QLD.', cell: '.state', from: 'QLD', to: 'WA' },
  3: { text: '2 × $42 is $84. Someone typed an extra zero.', cell: '.amount', from: '$840', to: '$84' },
  5: { text: 'Order 1042 was entered twice.' },
};
let fixed, shown = 1390, solving;

function sums() {
  const s = { NSW: 180, VIC: 190, QLD: 950, WA: 70 };
  if (fixed.has(2)) { s.QLD -= 110; s.WA += 110; }
  if (fixed.has(3)) s.QLD -= 756;
  if (fixed.has(5)) s.VIC -= 95;
  return s;
}

function countTo(to) {
  const from = shown, start = performance.now(), el = $('.total');
  shown = to;
  if (calm.matches) { el.textContent = money(to); return; }
  const step = now => {
    if (shown !== to) return;
    const t = Math.min((now - start) / 600, 1);
    el.textContent = money(Math.round(from + (to - from) * (1 - (1 - t) ** 3)));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function drawReport() {
  const s = sums(), max = Math.max(...Object.values(s)), left = 3 - fixed.size;
  $$('.sums li').forEach(li => {
    li.style.setProperty('--v', s[li.dataset.state] / max);
    $('b', li).textContent = money(s[li.dataset.state]);
  });
  countTo(Object.values(s).reduce((a, b) => a + b));
  hero.dataset.left = left;
  $('meta[name=theme-color]').content = fields[left];
  if (!left) solve.textContent = 'Break it again';
}

function check(i) {
  if (i === 1) i = 5;
  const row = rows[i], cells = $$('span', row).map(c => c.textContent), fix = fixes[i];
  if (fixed.has(i)) { message.textContent = 'You already fixed that one.'; return; }
  if (!fix) {
    row.classList.add('fine');
    message.textContent = `${cells[0]} is fine. ${cells[3]} is ${cells[4]}, and ${cells[1]} is in ${cells[2]}.`;
    return;
  }
  fixed.add(i);
  row.classList.add(fix.cell ? 'fixed' : 'gone');
  if (fix.cell) $(fix.cell, row).innerHTML = `<del>${fix.from}</del> <ins>${fix.to}</ins>`;
  const left = 3 - fixed.size;
  message.textContent = fix.text + (left ? ` ${left} to go.` : ' All fixed. The report was $851 too high, and now you can use it.');
  drawReport();
}

function reset() {
  clearInterval(solving);
  fixed = new Set();
  rows.forEach((r, i) => { r.innerHTML = startHTML[i]; r.className = ''; });
  message.textContent = intro;
  solve.textContent = 'Show me the answers';
  drawReport();
}

rows.forEach((r, i) => r.addEventListener('click', () => check(i)));
solve.addEventListener('click', () => {
  if (fixed.size === 3) return reset();
  clearInterval(solving);
  const next = () => {
    const i = [2, 3, 5].find(n => !fixed.has(n));
    if (i) check(i);
    if (fixed.size === 3) clearInterval(solving);
  };
  next();
  if (fixed.size < 3) solving = setInterval(next, 1600);
});
reset();

const councils = [
  ['The Hills', [417451, 196394, 167184, 81713, 221057], [383483, 161711, 154622, 73247, 221772]],
  ['City of Sydney', [909748, 133462, 111331, 306623, 776286], [894577, 147921, 117839, 276897, 746656]],
  ['Hornsby', [225121, 62513, 41945, 58441, 162608], [142752, -27997, -22203, 54031, 170749]],
  ['Parramatta', [439204, 55652, 69198, 164786, 383552], [471826, 88558, 57452, 159530, 383268]],
  ['North Sydney', [154580, 15177, 13909, 48080, 139403], [151657, 13053, 16690, 49118, 138604]],
  ['Woollahra', [139592, 9963, 8612, 52968, 129629], [136370, 13757, 16212, 47706, 122613]],
];
const millions = n => (n < 0 ? '−' : '') + '$' + Math.abs(n / 1000).toFixed(1) + 'm';
const metrics = {
  result: { of: c => c[1], show: millions, unit: 'Millions of dollars, 2024–25.', finding: 'The Hills finished $196.4 million ahead, on less than half of City of Sydney’s income.' },
  own: { of: c => c[1] - c[2], show: millions, unit: 'Millions of dollars, 2024–25.', finding: 'Without capital grants Parramatta is $13.5 million in the red. A year earlier it was $31.1 million ahead.' },
  margin: { of: c => c[1] / c[0] * 100, show: n => Math.round(n) + 'c', unit: 'Cents left from each dollar of income, 2024–25.', finding: 'The Hills kept 47 cents of every dollar it earned. Woollahra kept 7.' },
  staff: { of: c => c[3] / c[4] * 100, show: n => n.toFixed(1) + '%', unit: 'Share of all spending, 2024–25.', finding: 'Parramatta puts the largest share into staff: 43% of everything it spends.' },
};
const list = $('#bars');
list.innerHTML = councils.map(c => `<li><span>${c[0]}</span><div class="track"><i></i><u></u></div><b></b></li>`).join('');
const items = $$('li', list);

function drawCouncils(name) {
  const m = metrics[name];
  const now = councils.map(c => m.of(c[1])), before = councils.map(c => m.of(c[2]));
  const min = Math.min(0, ...now, ...before), span = Math.max(...now, ...before) - min;
  const tops = items.map(li => li.getBoundingClientRect().top);
  now.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => list.append(items[i]));
  items.forEach((li, i) => {
    li.style.setProperty('--zero', -min / span);
    li.style.setProperty('--v', now[i] / span);
    li.style.setProperty('--was', (before[i] - min) / span);
    li.classList.toggle('loss', now[i] < 0);
    $('b', li).textContent = m.show(now[i]);
    const shift = tops[i] - li.getBoundingClientRect().top;
    if (shift && !calm.matches) li.animate([{ transform: `translateY(${shift}px)` }, { transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.2,.7,.2,1)' });
  });
  $('.finding').textContent = m.finding;
  $('.unit').textContent = m.unit;
}
$$('.metrics button').forEach(b => b.addEventListener('click', () => {
  $$('.metrics button').forEach(o => o.setAttribute('aria-pressed', o === b));
  drawCouncils(b.dataset.metric);
}));
drawCouncils('result');

const guess = $('#guess');
const showGuess = () => { $('.guess output').textContent = guess.value; $('.guess').style.setProperty('--v', guess.value); };
guess.addEventListener('input', showGuess);
showGuess();
$('.guess').addEventListener('submit', e => {
  e.preventDefault();
  const g = +guess.value, gap = Math.abs(g - 35), verdict = $('.verdict');
  $('.answer').hidden = false;
  $('.yours').style.setProperty('--v', g);
  $('.yours b').textContent = g + '%';
  verdict.textContent = 'About 35 do. ' + (gap <= 3 ? 'You were spot on.' : `You were ${gap} too ${g > 35 ? 'high' : 'low'}.`);
  verdict.focus({ preventScroll: true });
  $('.answer').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
});

const states = [
  ['WA', 'Western Australia', 0.31, -10.1], ['NT', 'Northern Territory', 0.07, 0.2], ['QLD', 'Queensland', 0.60, -15.5],
  ['SA', 'South Australia', 0.11, 26.6], ['NSW', 'New South Wales', 1.17, 4.6], ['ACT', 'Australian Capital Territory', 0.04, 47.3],
  ['VIC', 'Victoria', 0.83, -12.8], ['TAS', 'Tasmania', 0.06, -0.2],
];
const signed = n => (n < 0 ? '−' : '+') + Math.abs(n) + '%';
$('.map').innerHTML = states.map(([id, , , yoy]) =>
  `<button type="button" aria-pressed="false" data-id="${id}" class="${yoy < 0 ? 'down' : 'up'}" style="grid-area:${id};--heat:${Math.round(20 + Math.min(Math.abs(yoy) / 16, 1) * 80)}%"><span>${id}</span><b>${signed(yoy)}</b></button>`).join('');
function pick(id) {
  const [, name, sales, yoy] = states.find(s => s[0] === id);
  $$('.map button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
  $('.place').innerHTML = `<h3>${name}</h3><p>Sales ${Math.abs(yoy) < 1 ? 'barely moved' : yoy < 0 ? `fell ${-yoy}%` : `grew ${yoy}%`}. It brings in about ${sales < 0.1 ? money(Math.round(sales * 100) * 10000) : `$${sales.toFixed(2)} million`}, or ${Math.round(sales / 3.19 * 100)}% of the total.</p>`;
}
$('.map').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b.dataset.id); });
pick('QLD');

const defects = [3, 8, 11, 17, 20, 26, 29, 34, 38];
const cells = $('.cells');
cells.innerHTML = '<i></i>'.repeat(40);
let testing;
$('.tests button').addEventListener('click', () => {
  clearInterval(testing);
  const all = $$('i', cells), status = $('.tests [role=status]');
  all.forEach(c => { c.className = ''; });
  status.textContent = 'Testing…';
  let n = 0;
  const run = () => {
    all[n].className = defects.includes(n) ? 'bad' : 'ok';
    if (++n < 40) return;
    clearInterval(testing);
    status.textContent = 'Nine defects found. Order is illustrative.';
  };
  if (calm.matches) { while (n < 40) run(); } else testing = setInterval(run, 60);
});

const race = $('.race');
let racing;
$('button', race).addEventListener('click', () => {
  cancelAnimationFrame(racing);
  const [slow, fast] = $$('li', race), status = $('[role=status]', race), start = performance.now();
  status.textContent = 'Loading…';
  let ready = false;
  const tick = now => {
    const t = (now - start) / 1000;
    [[slow, 50], [fast, 12]].forEach(([li, s]) => {
      li.style.setProperty('--v', Math.min(t / s, 1) * 100);
      $('b', li).textContent = Math.min(Math.floor(t), s) + ' s';
    });
    if (t >= 12 && !ready) { ready = true; status.textContent = 'The new one is ready. The old one needs another 38 seconds.'; }
    if (t < 50) racing = requestAnimationFrame(tick);
    else status.textContent = 'That is what people used to sit through.';
  };
  racing = requestAnimationFrame(tick);
});

$('.copy').addEventListener('click', async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText('ryanhfarahani@gmail.com'); b.textContent = 'Copied'; }
  catch { b.textContent = 'Select the address above'; }
  setTimeout(() => { b.textContent = 'Copy email'; }, 2500);
});

$('.notes-toggle').addEventListener('click', e => {
  const on = document.body.classList.toggle('notes');
  e.currentTarget.setAttribute('aria-pressed', on);
});
