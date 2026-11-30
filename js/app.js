/** Udyam 2036 user interface: wires the agents to the page. */
import { FORCES, SECTORS, PRESETS } from './data.js';
import {
  START_YEAR, simulate, classifySector, validateProfile, costOfDelay, grade, formatMoney as L,
  passportId, offlineBriefing, clusterRadar, profilerPrompt, strategistPrompt, parseProfilerReply,
} from './engine.js';
import { createGeminiProvider, createClaudeProvider, checkImage } from './ai.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));

let claudeProvider = null;
let current = null; // { r, p } of the last run

const AGENTS = [
  ['profiler', 'Business Profiler', 'Reads the description or invoice and builds the business profile'],
  ['scanner', '2036 Forces Scanner', 'Matches the profile against eight forces reshaping MP industry'],
  ['sim', 'Risk Simulator', 'Projects revenue year by year to 2036, with and without action'],
  ['strat', 'Pivot Strategist', 'Sequences the moves that recover the most revenue soonest'],
  ['scheme', 'Scheme Matcher', 'Finds central and MP schemes that fund each move'],
];

function provider() {
  return createGeminiProvider($('gkey').value) || claudeProvider;
}

function updateMode() {
  const p = provider();
  $('mode').textContent = p ? `Live AI agents: ${p.name}` : 'Built-in agent engine (works offline)';
  $('inv').disabled = !p;
}

function drawAgents() {
  $('agents').innerHTML = AGENTS.map(([k, n, d]) =>
    `<li class="agent" id="a-${k}"><div class="hd"><b>${n}</b><span class="st"><span class="dot" aria-hidden="true"></span><span class="sx">Waiting</span></span></div><div class="small">${d}</div><div class="out"></div></li>`).join('');
}

function setAgent(k, state, text) {
  const el = $(`a-${k}`);
  el.className = `agent ${state}`;
  el.querySelector('.sx').textContent = state === 'run' ? 'Working' : state === 'done' ? 'Done' : 'Waiting';
  if (text != null) el.querySelector('.out').textContent = text;
}

function usePreset(i) {
  const [, sector, text, values] = PRESETS[i];
  $('desc').value = text;
  $('sector').value = sector;
  for (const [k, v] of Object.entries(values)) $(k).value = v;
  document.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(Number(c.dataset.i) === i)));
}

function readForm() {
  const raw = { sector: $('sector').value, description: $('desc').value };
  for (const k of ['rev', 'emp', 'exp', 'ice', 'dig', 'sol']) raw[k] = $(k).value;
  const { profile, warnings } = validateProfile(raw);
  for (const k of ['rev', 'emp', 'exp', 'ice', 'dig', 'sol']) $(k).value = profile[k];
  $('formmsg').textContent = warnings.length ? `Checked inputs: ${warnings.join('; ')}.` : '';
  return profile;
}

function drawChart(r) {
  const svg = $('chart');
  const draw = () => {
    const W = svg.clientWidth, H = svg.clientHeight;
    if (!W) return;
    const pl = W < 520 ? 48 : 64, pr = W < 520 ? 12 : 90, pt = 16, pb = 30;
    const max = Math.max(...r.base, ...r.piv) * 1.05;
    const X = (i) => pl + ((W - pl - pr) * i) / (r.years.length - 1);
    const Y = (v) => pt + (H - pt - pb) * (1 - v / max);
    const path = (a) => a.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
    const n = r.years.length - 1;
    const area = path(r.piv) + r.bau.map((_, i) => `L${X(n - i)} ${Y(r.bau[n - i])}`).join('') + 'Z';
    let g = '';
    for (let k = 0; k <= 4; k++) {
      const v = (max * k) / 4;
      g += `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${pl - 8}" y="${Y(v) + 4}" text-anchor="end" font-size="12" fill="var(--mute)">${esc(L(v))}</text>`;
    }
    r.years.forEach((y, i) => { if (W >= 520 || i % 2 === 0) g += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle" font-size="12" fill="var(--mute)">${y}</text>`; });
    svg.innerHTML = g +
      `<path d="${area}" fill="var(--green)" opacity=".12"/>` +
      `<path d="${path(r.base)}" fill="none" stroke="var(--mute)" stroke-width="1.5" stroke-dasharray="4 4"/>` +
      `<path d="${path(r.bau)}" fill="none" stroke="var(--red)" stroke-width="3"/>` +
      `<path d="${path(r.piv)}" fill="none" stroke="var(--green)" stroke-width="3"/>` +
      (W >= 520 ? `<text x="${X(n) + 8}" y="${Y(r.piv[n]) + 4}" font-size="13" font-weight="700" fill="var(--green)">${esc(L(r.piv[n]))}</text><text x="${X(n) + 8}" y="${Y(r.bau[n]) + 4}" font-size="13" font-weight="700" fill="var(--red)">${esc(L(r.bau[n]))}</text>` : '');
    svg.setAttribute('aria-label', `Revenue 2026 to 2036. Business as usual reaches ${L(r.bau[n])}; with the pivot ${L(r.piv[n])}.`);
  };
  draw();
  drawChart.redraw = draw;
}
new ResizeObserver(() => drawChart.redraw?.()).observe(document.getElementById('chart'));

function renderPassport(r, p) {
  const id = passportId(p);
  const rows = [
    ['Business', `${r.sector.n}, ${p.city || r.sector.c}`],
    ['Turnover / staff', `${L(p.rev)} · ${p.emp} people`],
    ['Top risks', r.forces.slice(0, 3).map((f) => f.n).join('; ')],
    ['Transition plan', `${r.moves.length} moves, ${r.moves[0].y} to ${r.moves.at(-1).y}`],
    ['Transition loan ask', `${L(r.capex)} over five years`],
    ['Payback', r.payback ? `by ${r.payback}` : 'beyond 2036 at current settings'],
    ['Revenue protected, 2026-36', L(r.cum)],
    ['Funding routes', r.schemes.slice(0, 3).map((x) => x.n).join('; ')],
  ];
  $('pass').innerHTML = `<div class="top"><b>Udyam Transition Passport</b><span>${esc(id)}</span></div><div class="body"><div><div class="grade" aria-label="Grade ${grade(r.score)}">${grade(r.score)}</div><div class="small">Readiness ${r.score}/100</div></div><dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></div><button class="ghost" id="cp-pass" type="button">Copy passport text</button> <span class="small" role="status" id="cp-pass-msg"></span>`;
  $('cp-pass').addEventListener('click', () => copyText(`Udyam Transition Passport ${id}\nGrade ${grade(r.score)} (readiness ${r.score}/100)\n${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}`, 'cp-pass-msg'));
}

async function copyText(text, msgId) {
  try { await navigator.clipboard.writeText(text); $(msgId).textContent = 'Copied'; } catch { $(msgId).textContent = 'Select the text to copy it'; }
}

function updateDelay() {
  if (!current) return;
  const start = Number($('start').value);
  $('startv').textContent = start;
  const r = simulate(current.p, start);
  drawChart(r);
  $('kpi-piv').textContent = L(r.piv.at(-1));
  if (start === START_YEAR) {
    $('cost').textContent = L(costOfDelay(current.p, START_YEAR + 1));
    $('costl').textContent = 'of revenue lost for every year you wait';
  } else {
    $('cost').textContent = L(costOfDelay(current.p, start));
    $('costl').textContent = `lost by waiting until ${start}, 2026-36`;
  }
}

function render(r, p) {
  $('results').hidden = false;
  $('r-title').textContent = `2036 outlook: ${r.sector.n}, ${p.city || r.sector.c}`;
  const kpis = [['kpi-score', `${r.score}/100`, '2036 readiness score'], ['kpi-bau', L(r.bau.at(-1)), '2036 revenue if nothing changes'], ['kpi-piv', L(r.piv.at(-1)), '2036 revenue with the pivot'], ['kpi-jobs', `${r.jobs} jobs`, 'at risk without reskilling']];
  $('kpis').innerHTML = kpis.map(([id, v, l]) => `<div class="kpi"><div class="v" id="${id}">${esc(v)}</div><div class="l">${esc(l)}</div></div>`).join('');
  $('start').value = START_YEAR;
  drawChart(r);
  $('forces').innerHTML = r.forces.map((f) => `<tr><td><b>${esc(f.n)}</b><div class="small">${esc(f.e)}</div></td><td>${f.on}</td><td><div class="bar" role="img" aria-label="Exposure ${Math.round(f.ex * 100)}%"><i style="width:${Math.round(f.ex * 100)}%"></i></div></td><td class="n">${Math.round(f.risk * 100)}%</td></tr>`).join('');
  $('road').innerHTML = r.moves.map((m) => `<li class="it"><div class="yr">${m.y}</div><div><b>${esc(m.t)}</b><div>${esc(m.d)}</div><div class="small">Est. investment ${esc(L(m.capex))} · counters: ${esc(m.fx.map((k) => FORCES.find((f) => f.k === k).n).join(', '))}</div></div></li>`).join('');
  $('schemes').innerHTML = r.schemes.map((x) => `<tr><td><b>${esc(x.n)}</b></td><td>${esc(x.g)}</td><td>${esc(x.use)}</td></tr>`).join('');
  $('brief').textContent = offlineBriefing(r);
  $('capsule').innerHTML = '';
  renderPassport(r, p);
  updateDelay();
}

async function run() {
  const btn = $('go');
  btn.disabled = true;
  btn.setAttribute('aria-busy', 'true');
  drawAgents();
  const p = readForm();
  const ai = provider();
  let image = null;
  try {
    try { image = checkImage($('inv').files[0]); } catch (e) { $('formmsg').textContent = e.message; }
    setAgent('profiler', 'run');
    let profiled = false;
    if (ai) {
      try {
        const reply = parseProfilerReply(await ai.generate(profilerPrompt(p.description, Boolean(image)), { image, json: true }));
        if (reply) {
          for (const k of ['sector', 'city', 'rev', 'emp', 'exp', 'ice', 'dig', 'sol']) if (reply[k] !== undefined) p[k] = reply[k];
          for (const k of ['rev', 'emp', 'exp', 'ice', 'dig', 'sol']) $(k).value = p[k];
          setAgent('profiler', 'done', `${reply.summary} Sector: ${SECTORS[p.sector].n}. (${ai.name})`);
          profiled = true;
        }
      } catch (e) {
        $('formmsg').textContent = `${e.message}. Using the built-in engine.`;
      }
    }
    if (!profiled) {
      await wait(400);
      p.sector = classifySector(p.description, p.sector);
      setAgent('profiler', 'done', `Sector: ${SECTORS[p.sector].n}. Turnover ${L(p.rev)}, ${p.emp} people, ${p.exp}% exported.`);
    }
    $('sector').value = p.sector;

    setAgent('scanner', 'run'); await wait(500);
    const r = simulate(p);
    setAgent('scanner', 'done', `${r.forces.length} forces apply. Strongest: ${r.forces.slice(0, 3).map((f) => f.n).join('; ')}.`);
    setAgent('sim', 'run'); await wait(500);
    setAgent('sim', 'done', `Business as usual: ${L(r.bau.at(-1))} in 2036 against ${L(r.base.at(-1))} with no disruption. Readiness ${r.score}/100.`);
    setAgent('strat', 'run'); await wait(400);
    setAgent('strat', 'done', `${r.moves.length} moves from ${r.moves[0].y} to ${r.moves.at(-1).y}, about ${L(r.capex)} in total, recovering ${L(r.gap)} of 2036 revenue.`);
    setAgent('scheme', 'run'); await wait(300);
    setAgent('scheme', 'done', `${r.schemes.length} schemes matched, led by ${r.schemes[0]?.n}.`);

    current = { r, p };
    render(r, p);
    if (ai) {
      $('brief').textContent = 'Pivot Strategist is writing your briefing…';
      try {
        $('brief').textContent = await ai.generate(strategistPrompt(r, p), { onText: ({ text }) => { $('brief').textContent = text; } });
      } catch {
        $('brief').textContent = offlineBriefing(r);
      }
    }
    $('results').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    $('r-title').focus({ preventScroll: true });
  } finally {
    btn.disabled = false;
    btn.removeAttribute('aria-busy');
  }
}

function sealPromise() {
  if (!current) return;
  const { r, p } = current;
  const name = $('owner').value.trim().slice(0, 80) || 'My unit';
  const checkpoints = [2028, 2031, 2036].map((y) => `${y}: ${L(r.piv[y - START_YEAR])}`).join(' · ');
  const sealed = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  $('capsule').innerHTML = `<div class="cap"><div class="seal" aria-hidden="true">SEALED<br>2026<br>→ 2036</div><h3>${esc(name)}</h3><p>${esc(r.sector.n)}, ${esc(p.city || r.sector.c)}</p><p><b>My promise:</b> grow to ${esc(L(r.piv.at(-1)))} by 2036 instead of ${esc(L(r.bau.at(-1)))}, by ${esc(r.moves.map((m) => m.t).join('; '))}.</p><p><b>Checkpoints:</b> ${esc(checkpoints)}</p><p class="small">Sealed ${esc(sealed)} · Opens 15 December 2036</p><button class="btn ghost" id="cp-cap" type="button">Copy my promise</button> <span class="small" role="status" id="cp-cap-msg"></span></div>`;
  $('cp-cap').addEventListener('click', () => copyText(`${name}: 2036 promise. Grow to ${L(r.piv.at(-1))} by 2036. Checkpoints ${checkpoints}. Sealed ${sealed}.`, 'cp-cap-msg'));
}

function renderRadar() {
  const units = [...document.querySelectorAll('#rtab input')].map((i) => i.value);
  const { rows, total } = clusterRadar(units.length ? units : undefined);
  $('rk').innerHTML = [[total.units.toLocaleString('en-IN'), 'units modelled'], [total.jobs.toLocaleString('en-IN'), 'jobs at risk by 2036'], [L(total.gap), 'yearly revenue saved by pivoting'], [L(total.capex), 'pivot investment needed']]
    .map(([v, l]) => `<div class="kpi"><div class="v">${esc(v)}</div><div class="l">${esc(l)}</div></div>`).join('');
  const max = Math.max(1, ...rows.map((x) => x.jobs));
  $('rbars').innerHTML = rows.slice().sort((a, b) => b.jobs - a.jobs).map((x) => `<div class="hb"><span>${esc(`${x.place} ${SECTORS[x.sector].n.split(' (')[0].toLowerCase()}`)}</span><div class="bar"><i style="width:${(x.jobs / max) * 100}%"></i></div><b>${x.jobs.toLocaleString('en-IN')}</b></div>`).join('');
  if (!units.length) {
    $('rtab').innerHTML = rows.map((x, i) => `<tr><td><b>${esc(x.place)}</b></td><td>${esc(SECTORS[x.sector].n)}</td><td class="n"><input id="u${i}" type="number" min="0" max="100000" value="${x.units}" aria-label="Units in ${esc(x.place)} ${esc(SECTORS[x.sector].n)}"></td><td class="n" data-c="score"></td><td class="n" data-c="jobs"></td><td class="n" data-c="gap"></td><td class="n" data-c="capex"></td></tr>`).join('');
  }
  [...$('rtab').rows].forEach((tr, i) => {
    const x = rows[i];
    tr.querySelector('[data-c=score]').textContent = `${x.score}/100`;
    tr.querySelector('[data-c=jobs]').textContent = x.jobs.toLocaleString('en-IN');
    tr.querySelector('[data-c=gap]').textContent = L(x.gap);
    tr.querySelector('[data-c=capex]').textContent = L(x.capex);
  });
}

function setupVoice() {
  const Rec = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
  if (!Rec) return;
  const mic = $('mic');
  mic.hidden = false;
  let rec = null;
  mic.addEventListener('click', () => {
    if (rec) { rec.stop(); return; }
    rec = new Rec();
    rec.lang = $('vlang').value;
    rec.interimResults = false;
    rec.onresult = (e) => { $('desc').value = [...e.results].map((x) => x[0].transcript).join(' ').slice(0, 2000); };
    rec.onend = () => { rec = null; mic.setAttribute('aria-pressed', 'false'); mic.textContent = 'Speak'; };
    rec.onerror = () => { $('formmsg').textContent = 'Voice input is not available here. Please type instead.'; };
    mic.setAttribute('aria-pressed', 'true');
    mic.textContent = 'Stop';
    rec.start();
  });
}

/** Labels table cells so stacked tables stay readable on phones. */
function labelStackedCells() {
  for (const c of document.querySelectorAll('.stack td:not([data-l])')) {
    let i = 0, p = c;
    while ((p = p.previousElementSibling)) i += p.colSpan;
    c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || '';
  }
}

function init() {
  new MutationObserver(labelStackedCells).observe(document.body, { childList: true, subtree: true });
  $('f').addEventListener('submit', (e) => { e.preventDefault(); run(); });
  $('sector').innerHTML = Object.entries(SECTORS).map(([k, s]) => `<option value="${k}">${esc(s.n)}</option>`).join('');
  $('presets').innerHTML = PRESETS.map((p, i) => `<button class="chip" type="button" data-i="${i}" aria-pressed="false">${esc(p[0])}</button>`).join('');
  $('presets').addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (b) usePreset(Number(b.dataset.i)); });
  usePreset(0);
  drawAgents();
  renderRadar();
  $('rtab').addEventListener('input', renderRadar);
  $('go').addEventListener('click', run);
  $('start').addEventListener('input', updateDelay);
  $('seal').addEventListener('click', sealPromise);
  $('gkey').addEventListener('input', updateMode);
  setupVoice();
  updateMode();
  createClaudeProvider().then((p) => { claudeProvider = p; updateMode(); });
}

init();
