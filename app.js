'use strict';
/* Coding Gym. No build step, no server. The data is in problems.js and theory.js. */
const $ = id => document.getElementById(id);
const P = window.PROBLEMS, PLAN = window.PLAN, LESSONS = window.LESSONS, L = Object.fromEntries(LESSONS.map(l => [l.id, l]));
const ORDER = Object.keys(P);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- saved in this browser ---------- */
const KEY = 'gym2';
let S = { code: {}, shown: {}, level: {}, done: {}, timer: {}, subs: {}, own: {}, peek: {}, read: {}, theme: 'auto', left: 42, top: 60 };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')) } catch (e) { /* start empty */ }
let canSave = true;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) { canSave = false } };

const total = p => p.url ? p.n : p.levels.length;
const best = id => Math.min(S.level[id] || 0, total(P[id]));
const solved = id => best(id) >= total(P[id]);
const status = id => solved(id) ? 'solved' : S.level[id] != null || (S.code[id] && S.code[id] !== P[id].start) ? 'started' : 'new';
const date = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) };
const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()) };
const day = s => date(s).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const dayDone = d => d.items.every(solved) && (!d.extra || S.done[d.date]);
const nextDay = () => PLAN.find(d => date(d.date) >= today() && !dayDone(d)) || PLAN.find(d => !dayDone(d)) || PLAN[PLAN.length - 1];

/* ---------- small pieces of HTML ---------- */
const dots = (n, max) => `<span class="dots" role="img" aria-label="Level ${n} of ${max}">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const diff = d => `<span class="${d.toLowerCase()}">${d}</span>`;
const ul = a => `<ul>${a.map(x => `<li>${rich(x)}</li>`).join('')}</ul>`;
const field = (name, text) => `<div class="field"><span>${name}</span><pre>${esc(text)}</pre></div>`;
const link = ([title, url]) => url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(title)}</a>` : esc(title);
const icon = id => ({ solved: '<span class="st ok" title="Solved">✓</span>', started: '<span class="st medium" title="Started">◐</span>', new: '<span class="st" title="New"></span>' })[status(id)];

/* Turns `code`, **bold**, call() and snake_case into HTML. */
const rich = text => esc(text).replace(/`([^`]+)`|\*\*(.+?)\*\*|((?<![\w.])[A-Za-z_][\w.]*\([^()\n]*\))|((?<![\w./-])[A-Za-z_]+_[\w]+(?![\w./-]*[/@]))/g,
  (m, code, bold, call, name) => bold ? `<b>${bold}</b>` : `<code>${code || call || name}</code>`);

/* The task texts have fixed line lengths. This makes paragraphs, rules and examples out of them. */
function spec(text) {
  const lines = text.replace(/^LEVEL 1, (.)/m, (m, c) => c.toUpperCase()).split('\n'), out = [];
  const indent = l => l.match(/^ */)[0].length, item = l => /^ +(?:[a-z]\)|\d\.) /.test(l);
  const def = l => /^ {2}\w+(?:\([^)]*\))? {2,}[a-z]/.test(l), said = l => /^ {2}"[A-Z].*[.!]"$/.test(l), cols = l => /\S {4,}\S/.test(l);
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue }
    if (/^~~~/.test(l)) {                          // a block that is shown as it is
      const block = []; i++;
      while (i < lines.length && lines[i] !== '~~~') block.push(lines[i++]);
      i++; out.push(`<pre class="wrapped${l === '~~~' ? '' : ' doc'}">${l === '~~~' ? paint(block.join('\n')) : esc(block.join('\n'))}</pre>`); continue;
    }
    if (item(l) || def(l) || said(l)) {
      const items = [];
      while (i < lines.length && lines[i] && (item(lines[i]) || def(lines[i]) || said(lines[i]))) {
        const base = indent(lines[i]), isDef = !item(lines[i]) && def(lines[i]);
        let text = lines[i++].trim(), before = 0;
        while (i < lines.length && lines[i] && indent(lines[i]) > base && !item(lines[i])) {
          const n = indent(lines[i]); text += (before && n !== before ? '\n' : ' ') + lines[i++].trim(); before = n;
        }
        const m = text.match(isDef ? /^(\w+(?:\([^)]*\))?) +([\s\S]*)$/ : /^([a-z]\)|\d\.) +([\s\S]*)$/), body = t => rich(t.replace(/ {4,}/g, ' '));
        items.push(`<li>${m ? (isDef ? `<code>${esc(m[1])}</code> ` : `<b>${m[1]}</b>`) + body(m[2]) : body(text)}</li>`);
      }
      out.push(`<ul class="rules">${items.join('')}</ul>`); continue;
    }
    if (indent(l) || cols(l)) {
      let block = [];
      while (i < lines.length && lines[i] && (indent(lines[i]) || cols(lines[i])) && !item(lines[i])) block.push(lines[i++]);
      const cut = Math.min(...block.map(indent)), wide = block.some(cols);
      block = block.map(x => x.slice(cut)); if (wide) block = narrow(block);
      out.push(`<pre class="wrapped">${paint(block.join('\n'))}</pre>`); continue;
    }
    const p = [];
    while (i < lines.length && lines[i] && !indent(lines[i]) && !cols(lines[i]) && !/^~~~/.test(lines[i])) p.push(lines[i++]);
    out.push(`<p>${rich(p.join(' '))}</p>`);
  }
  return out.join('');
}
/* Makes the empty gap between two columns smaller. */
function narrow(block) {
  const width = Math.max(...block.map(x => x.length)); let run = 0;
  for (let q = 0; q <= width; q++) {
    if (q < width && block.every(x => (x[q] || ' ') === ' ')) { run++; continue }
    if (run > 4) return block.map(x => x.slice(0, q - run + 4) + x.slice(q));
    run = 0;
  }
  return block;
}

/* ---------- Python colours ---------- */
const KW = /^(?:False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)$/;
const TOKEN = /(#[^\n]*)|([rbfuRBFU]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(\b\d[\d_.]*\b)|([A-Za-z_]\w*)|([\s\S])/g;
function paint(text) {
  let before = '';
  return text.replace(TOKEN, (m, comment, string, number, word) => {
    if (comment) return `<span class="c">${esc(m)}</span>`;
    if (string) return `<span class="s">${esc(m)}</span>`;
    if (number) return `<span class="n">${m}</span>`;
    if (word) { const h = KW.test(word) ? `<span class="k">${word}</span>` : /^(def|class)$/.test(before) ? `<span class="f">${word}</span>` : word; before = word; return h }
    return esc(m);
  });
}

/* ---------- pages ---------- */
const TOPICS = ['LLMs and agents', 'Chunks and search', 'Chats and sessions', 'APIs and async', 'Extra'];
const CORE = ORDER.filter(id => P[id].topic !== 'Extra');
const KINDS = { real: 'Asked in interviews', list: 'In question lists', practice: 'Practice' };
let filter = { topic: '', diff: '', state: '', kind: '', q: '' };
const source = p => p.kind === 'real' ? esc(p.source) : p.kind === 'list' ? `<span class="soft">${esc(p.source)}</span>` : '<span class="soft">practice</span>';
function rows() {
  const q = filter.q.toLowerCase();
  const ids = ORDER.filter(id => { const p = P[id]; return (!filter.topic || p.topic === filter.topic) && (!filter.diff || p.diff === filter.diff) && (!filter.kind || p.kind === filter.kind) && (!filter.state || status(id) === filter.state) && (!q || (p.no + ' ' + p.title + ' ' + p.source + ' ' + p.theory.map(t => L[t].title).join(' ')).toLowerCase().includes(q)) });
  return `<div class="row head"><span></span><span>Title</span><span>Asked at</span><span>Levels</span><span>Time</span><span>Difficulty</span></div>` + (ids.map((id, i) => { const p = P[id], line = p.topic === 'Extra' && !filter.topic && (!i || P[ids[i - 1]].topic !== 'Extra') ? '<div class="divide">Extra: OOP design and data. Not in the study plan.</div>' : ''; return line + `<a class="row" href="#/p/${id}">${icon(id)}<b>${p.no}. ${esc(p.title)}</b><span class="from">${source(p)}</span>${dots(best(id), total(p))}<span class="soft">${p.minutes} min</span>${diff(p.diff)}</a>` }).join('') || '<p style="padding:6px 16px">No problem fits. Change the filters.</p>');
}
function problemsPage() {
  const d = nextDay(), done = CORE.filter(solved).length;
  const bar = (name, ids, cls) => { const n = ids.filter(solved).length; return `<div class="${cls}"><div class="stat"><span>${name}</span><span class="soft">${n} / ${ids.length}</span></div><div class="bar"><i style="width:${100 * n / ids.length}%"></i></div></div>` };
  $('page').innerHTML = `<div class="in"><h1>Problems</h1><div class="home"><div>
    <div class="chips" id="topics">${['', ...TOPICS].map(t => `<button data-topic="${t}" aria-pressed="${filter.topic === t}">${t || 'All topics'} <small>${t ? ORDER.filter(i => P[i].topic === t).length : ORDER.length}</small></button>`).join('')}</div>
    <div class="filters"><input id="q" type="search" placeholder="Search a problem, a company or a pattern" aria-label="Search" value="${esc(filter.q)}">
      <select id="fdiff" aria-label="Difficulty">${['', 'Easy', 'Medium', 'Hard'].map(x => `<option value="${x}" ${filter.diff === x ? 'selected' : ''}>${x || 'All difficulties'}</option>`).join('')}</select>
      <select id="fkind" aria-label="Source">${[['', 'All sources'], ...Object.entries(KINDS)].map(([v, t]) => `<option value="${v}" ${filter.kind === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <select id="fstate" aria-label="Status">${[['', 'All'], ['new', 'New'], ['started', 'Started'], ['solved', 'Solved']].map(([v, t]) => `<option value="${v}" ${filter.state === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
    <div class="list" id="list">${rows()}</div></div>
    <aside><div class="card"><div class="soft">${date(d.date) <= today() ? 'Today' : 'Next session'}: ${day(d.date)}</div>${d.items.map(i => `<p><a href="#/p/${i}">${P[i].no}. ${esc(P[i].title)}</a></p>`).join('')}${d.extra ? `<p>${esc(d.extra.title)}</p>` : ''}<a class="btn small" href="#/plan">Study plan</a></div>
      <div class="card"><div class="big">${done}<span class="soft" style="font-size:16px"> / ${CORE.length} solved</span></div><div style="height:10px"></div>${TOPICS.slice(0, 4).map(t => bar(t, CORE.filter(i => P[i].topic === t), 'plain')).join('')}</div>
      <p class="meta">Your code and progress stay in this browser. <a href="#/about">About this collection</a></p></aside></div></div>`;
}
function planPage() {
  const weeks = ['2026-12-28', '2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25', '2027-02-01'], now = nextDay(); let last = -1;
  $('page').innerHTML = `<div class="in"><h1>Study plan</h1><p class="soft">60 to 90 minutes a day: read, solve the long problem, then the short one. No AI, and talk aloud. Only LLMs, agents, chunks, chats and APIs.</p>` + PLAN.map(d => {
    const w = weeks.filter(x => x <= d.date).length - 1, head = w !== last ? `<h2 class="week">Week ${w + 1}</h2>` : ''; last = w;
    return head + `<div class="card day ${d === now ? 'today' : ''}"><div><h3>${day(d.date)}</h3><span class="meta">${d.minutes} min${dayDone(d) ? ' <b class="ok">✓ done</b>' : ''}</span></div><div>
      ${d.read.length ? `<div class="item"><span>Read</span>${d.read.map(t => `<a href="#/theory/${t}">${esc(L[t].title)}</a>${S.read[t] ? '<span class="ok">✓</span>' : ''}`).join('<span class="soft">·</span>')}</div>` : ''}
      ${d.items.map(i => `<div class="item"><span>Solve</span><a href="#/p/${i}">${P[i].no}. ${esc(P[i].title)}</a>${dots(best(i), total(P[i]))}<span class="meta">${P[i].minutes} min</span></div>`).join('')}
      ${d.extra ? `<div class="item"><span>Do</span><b>${esc(d.extra.title)}</b><span class="meta">${d.extra.minutes} min</span><button class="btn small" data-done="${d.date}" aria-pressed="${!!S.done[d.date]}">Done</button></div><p class="soft" style="margin:0 0 0 64px">${esc(d.extra.text)}</p>` : ''}</div></div>`;
  }).join('') + '</div>';
  const t = document.querySelector('.day.today'); if (t && now !== PLAN[0]) t.scrollIntoView({ block: 'center' });
}
const uses = id => ORDER.filter(i => P[i].theory.includes(id));
function theoryPage() {
  $('page').innerHTML = `<div class="in"><h1>Theory</h1><p class="soft">${LESSONS.length} short lessons, about 3 minutes each. Every one has an example that you can run.</p>` + ['LLM and RAG', 'Reliable backends', 'Python and data', 'Design patterns', 'OOP basics'].map(g =>
    `<h2 class="week">${g}</h2><div class="lessons">${LESSONS.filter(l => l.group === g).map(l => `<a class="card" href="#/theory/${l.id}"><b>${esc(l.title)}</b> ${S.read[l.id] ? '<span class="ok">✓</span>' : ''}<small>${uses(l.id).length ? uses(l.id).length + (uses(l.id).length > 1 ? ' problems' : ' problem') : 'for all design questions'}</small></a>`).join('')}</div>`).join('') + '</div>';
}
const lesson = (l, h) => `<${h}>${esc(l.title)}</${h}><p>${rich(l.idea)}</p><h4>When it helps</h4>${ul(l.when)}<h4>Example</h4><pre>${paint(l.code)}</pre><p><button class="btn small" data-try="${l.id}">Try it in the playground</button></p><h4>Watch out</h4>${ul(l.watch)}<h4>One sentence for the interview</h4><p class="say">“${rich(l.say)}”</p><p class="meta">Read more: ${l.links.map(link).join(', ')}</p>`;
function lessonPage(id) {
  const i = LESSONS.findIndex(l => l.id === id), l = LESSONS[i], u = uses(id);
  $('page').innerHTML = `<div class="in text prose"><p><a href="#/theory">Theory</a> <span class="soft">/ ${l.group}</span></p>${lesson(l, 'h1')}${u.length ? `<h4>Practise it</h4><div class="chips">${u.map(p => `<a class="chip" href="#/p/${p}">${P[p].no}. ${esc(P[p].title)}</a>`).join('')}</div>` : ''}
    <p style="margin-top:24px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-read="${id}" aria-pressed="${!!S.read[id]}">${S.read[id] ? '✓ Read' : 'Mark as read'}</button>${LESSONS[i + 1] ? `<a class="btn" href="#/theory/${LESSONS[i + 1].id}">Next: ${esc(LESSONS[i + 1].title)}</a>` : ''}</p></div>`;
}
function aboutPage() {
  $('page').innerHTML = `<div class="in text prose"><h1>About this collection</h1>
    <h2>The format</h2><p>A practical problem that grows in 2 or 3 levels, like in many interviews: the interviewer adds something when you finish a part. Long problems take 45 to 60 minutes, short ones about 25 to 30.</p>
    <h2>Which questions are real?</h2><p>Each problem says where it comes from:</p><ul><li><b>Asked in interviews</b> (${CORE.filter(i => P[i].kind === 'real').length} of ${CORE.length} in the study plan): candidates reported a question like this, usually with a company and a month.</li><li><b>In question lists</b> (${CORE.filter(i => P[i].kind === 'list').length}): it is in public lists or guides. Nobody confirms when it was asked.</li><li><b>Practice</b> (${CORE.filter(i => P[i].kind === 'practice').length}): no report. These train a skill that the others need.</li></ul>
    <p>The reports are short, so the rules, examples, tests and solutions here were written for this site. A real interview will be different in the details. Four problems are links to <a href="https://pujunru.github.io/practical-coding/" target="_blank" rel="noopener">Practical Coding</a>, a free site by somebody else.</p>
    <h2>What is missing</h2><p>Many companies also ask classic algorithm questions, like on LeetCode. They are not here. Most reports are from companies in the USA. In the study plan, only Unit8 is from Zurich.</p>
    <h2>Your data</h2><p>Your code and progress stay in this browser. Python runs in the browser too (<a href="https://pyodide.org" target="_blank" rel="noopener">Pyodide</a>). Nothing is sent to a server.</p>
    <p><button class="btn" id="wipe">Delete all my code and progress</button></p>
    <p class="meta">Main sources: ${[['FastPrep, reports by company', 'https://www.fastprep.io/openai-interview/phone-screen'], ['Unit8 on Glassdoor', 'https://www.glassdoor.com/Interview/Unit8-Interview-Questions-E2908131.htm'], ['Sierra, a candidate', 'https://gaijineer.co/sierra-software-engineer-agent-interview-experience'], ['Anthropic, the agent round', 'https://aceoffer.app/interviews/anthropic/agent-coding'], ['PracHub', 'https://prachub.com/companies/figma'], ['a list by company', 'https://github.com/pallavi-shekhar/ai-engineering-interview-questions-company-wise'], ['another list', 'https://github.com/ombharatiya/FAANG-Coding-Interview-Questions/blob/main/AI-Companies-Interview-Questions.md']].map(link).join(', ')}</p></div>`;
}

/* ---------- one problem ---------- */
const PLAY = '_play';
let cur = null, tab = 'description', rtab = 'cases', pick = 0, shown = 1, result = null, bad = null;
const cases = () => P[cur].tests[shown - 1].slice(0, 3);
function info(fresh) {
  const p = P[cur], el = $('info');
  if (cur === PLAY) {
    $('ltabs').innerHTML = '<b>Playground</b>';
    el.innerHTML = '<div class="prose"><h1>Playground</h1><p>Write any Python code and press Run. The value of each line is shown, like in a notebook.</p><p>Many modules of Python work: <code>re</code>, <code>json</code>, <code>collections</code>, <code>asyncio</code>, <code>decimal</code> and more. The internet and your files are not available here.</p><h4>Load an example</h4><div class="chips">' + LESSONS.map(l => `<button data-try="${l.id}">${esc(l.title)}</button>`).join('') + '</div></div>'; return;
  }
  const names = p.url ? ['description', 'theory'] : ['description', 'theory', 'hints', 'solution', 'submissions'];
  $('ltabs').innerHTML = names.map(n => `<button role="tab" data-ltab="${n}" aria-selected="${tab === n}">${n[0].toUpperCase() + n.slice(1)}</button>`).join('');
  let h = '';
  if (tab === 'description') {
    h = `<h1>${p.no}. ${esc(p.title)}</h1><div class="tags"><span class="tag">${diff(p.diff)}</span>${p.kind === 'real' ? `<span class="tag real">Asked at ${esc(p.source)}${p.reports > 1 ? `, ${p.reports} reports` : ''}</span>` : ''}<span class="tag">${p.topic}</span><span class="tag">${p.minutes} minutes</span><span class="tag">${total(p)} levels</span>${solved(cur) ? '<span class="tag ok">✓ Solved</span>' : ''}</div>`;
    if (p.url) h += `<p>${esc(p.about)}</p><p><a class="btn go" href="${esc(p.url)}" target="_blank" rel="noopener">Open the problem</a></p><p>This problem is on another free website, with its own editor and tests. Afterwards, mark the level that you reached:</p><div class="lv">${Array.from({ length: p.n + 1 }, (_, i) => `<button class="btn" data-lv="${i}" aria-pressed="${S.level[cur] === i}">${i}</button>`).join('')}</div><h3>The usual mistake</h3><p>${rich(p.trap)}</p><h3>Follow-up questions</h3>${ul(p.follow)}`;
    else {
      if (p.brief) h += `<p class="brief">${rich(p.brief)}</p>`;
      h += p.levels.slice(0, shown).map((t, i) => `<div class="level ${fresh && i === shown - 1 ? 'new' : ''}" id="level${i + 1}"><h3>Level ${i + 1}${fresh && i === shown - 1 ? ': the interviewer adds something' : ''}</h3>${spec(t)}</div>`).join('');
      if (shown < total(p)) h += `<div class="level"><p class="soft">Level ${shown + 1} opens when you submit a correct solution for level ${shown}.</p></div>`;
    }
    if (p.pattern) h += `<div class="from-box"><h4>Design pattern to use</h4><p><b>${esc(p.pattern.name)}.</b> ${rich(p.pattern.why)}</p><p>Read about it: ${p.pattern.links.map(link).join(', ')}</p></div>`;
    h += `<div class="from-box"><h4>Where this comes from</h4><p>${{ real: 'Candidates reported a question like this. Most reports have only a few sentences, so the exact rules, examples and tests here are new.', list: 'This is in public lists of questions or in interview guides. Nobody confirms when it was asked, and the task here is new.', practice: 'A practice task. I found no report of this question, but you need the skill for the others.' }[p.kind]}</p>${p.asked.length ? `<p>${p.asked.map(link).join('<br>')}</p>` : ''}</div>`;
  }
  if (tab === 'theory') h = p.theory.map(t => lesson(L[t], 'h1')).join('<hr style="border:0;border-top:1px solid var(--line);margin:26px 0">');
  if (tab === 'hints') h = `<h1>Hints</h1><details><summary>Questions that you could ask first (write down your own before you look)</summary><div>${ul(p.ask)}</div></details><details><summary>A hint, if you are stuck for 10 minutes</summary><div><p>${rich(p.idea)}</p></div></details><details><summary>The usual mistake</summary><div><p>${rich(p.trap)}</p></div></details>`;
  if (tab === 'solution') h = solved(cur) || S.peek[cur] ? `<h1>Solution</h1><p class="soft">One good way, not the only one. It solves all levels.</p><pre>${paint(p.solution)}</pre><h3>The usual mistake</h3><p>${rich(p.trap)}</p><h3>Follow-up questions to answer aloud</h3>${ul(p.follow)}` : `<h1>Solution</h1><p>You haven't solved this problem yet. Try for at least 30 minutes, then use the hint. That is how you learn the most.</p><p><button class="btn" id="peek">Show the solution</button></p>`;
  if (tab === 'submissions') h = '<h1>Submissions</h1>' + ((S.subs[cur] || []).map((s, i) => `<div class="card" style="margin:10px 0"><div class="stat"><b class="${s.ok ? 'ok' : 'no'}">${esc(s.text)}</b><span class="meta">${new Date(s.t).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</span></div><details><summary>Code</summary><div><pre>${paint(s.code)}</pre><p><button class="btn small" data-load="${i}">Put this code into the editor</button></p></div></details></div>`).join('') || '<p class="soft">Nothing submitted yet.</p>');
  el.innerHTML = `<div class="prose">${h}</div>`;
  if (fresh) $('level' + shown).scrollIntoView({ block: 'start' }); else el.scrollTop = 0;
}
const at = (e, where) => e.line ? where ? ` in line ${e.line} of your test` : ` in <button class="link" data-line="${e.line}">line ${e.line}</button>` : '';
const caseView = c => field('Input', c.input) + (c.error ? `<div class="field"><span>Your code raised</span><pre class="no">${esc(c.error.text)}</pre>${at(c.error)}</div>` : field('Output', c.got)) + field('Expected', c.want) + (c.printed ? field('Printed', c.printed) : '');
function out() {
  const play = cur === PLAY; if (!play && P[cur].url) return;
  $('rtabs').innerHTML = play ? '<b>Output</b>' : [['cases', 'Testcase'], ['result', 'Test result']].map(([k, t]) => `<button role="tab" data-rtab="${k}" aria-selected="${rtab === k}">${t}</button>`).join('');
  const r = result, printed = r && r.printed ? field('Printed', r.printed) : ''; let h = '';
  const chips = (list, own) => `<div class="cases">${list.map((c, i) => `<button data-pick="${i}" aria-pressed="${pick === i}">${c.ok == null ? '' : c.ok ? '<span class="ok">✓ </span>' : '<span class="no">✗ </span>'}Case ${i + 1}</button>`).join('')}${own ? `<button data-pick="own" aria-pressed="${pick === 'own'}">Your test</button>` : ''}</div>`;
  if (r && r.stop) h = `<h3 class="verdict no">${r.stop}</h3>${r.html}`;
  else if (play) h = r ? (r.printed ? `<pre style="white-space:pre-wrap">${esc(r.printed)}</pre>` : r.error ? '' : '<p class="soft">The code ran without an output.</p>') + (r.error ? `<p class="no"><b>${esc(r.error.text)}</b>${at(r.error)}</p>` : '') : '<p class="soft">Press Run.</p>';
  else if (rtab === 'cases') {
    const list = cases();
    h = chips(list, true) + (pick === 'own' ? `<label for="own" class="soft">Your own test. It runs after your code, and the value of each line is shown.</label><textarea id="own" spellcheck="false" placeholder="for example: print(my_function(1))">${esc(S.own[cur] || '')}</textarea>` : `<p class="soft">Level ${shown}: ${esc(list[pick][0])}</p>` + field('Input', (list[pick][1] + '\n' + list[pick][2]).trim()) + field('Expected', /^[A-Z]\w+$/.test(list[pick][3]) && !/^(None|True|False)$/.test(list[pick][3]) ? list[pick][3] + ' is raised' : list[pick][3]));
  } else if (!r) h = '<p class="soft">Press Run to test the examples, or Submit to run all tests.</p>';
  else if (r.error) h = `<h3 class="verdict no">${/^(Syntax|Indentation|Tab)Error/.test(r.error.text) ? 'Syntax error' : 'Runtime error'}</h3><div class="field"><pre class="no">${esc(r.error.text)}</pre>${at(r.error)}</div>${printed}`;
  else if (r.cases) {
    const n = r.cases.filter(c => c.ok).length, all = n === r.cases.length;
    h = `<h3 class="verdict ${all ? 'ok' : 'no'}">${all ? 'All examples passed' : `${n} of ${r.cases.length} examples passed`}</h3>` + chips(r.cases, !!r.own) + (pick === 'own' && r.own ? field('Output of your test', r.own.printed || '(nothing)') + (r.own.error ? `<div class="field"><pre class="no">${esc(r.own.error.text)}</pre>${at(r.own.error, 'own')}</div>` : '') : `<p class="soft">${esc(r.cases[pick].title)}</p>` + caseView(r.cases[pick])) + printed + (all ? '<p class="soft">Now press Submit. It runs all tests.</p>' : '');
  } else {
    const n = total(P[cur]);
    if (r.passed >= n) h = `<h3 class="verdict ok">Accepted: all ${n} levels</h3><p>Now answer the follow-up questions aloud and compare your code with the solution.</p><p><button class="btn" data-ltab="solution">Solution and follow-up questions</button> <a class="btn" href="#/plan">Study plan</a></p>`;
    else if (r.opened) h = `<h3 class="verdict ok">Level ${r.passed} accepted</h3><p>Level ${r.passed + 1} is open now. Your code must still pass the levels before.</p><p><button class="btn" data-ltab="description">Read level ${r.passed + 1}</button></p>`;
    else h = `<h3 class="verdict no">Wrong answer</h3><p class="soft">Level ${r.passed + 1}: ${r.good} of ${r.total} tests passed before this one. ${esc(r.fail.title)}</p>` + caseView(r.fail);
    h += printed;
  }
  $('out').innerHTML = (canSave ? '' : '<p class="no">Your browser doesn\'t save anything here. Use “Save as file”.</p>') + h; $('out').scrollTop = 0;
}

/* ---------- editor ---------- */
const code = $('code');
function draw() {
  $('hl').innerHTML = paint(code.value) + '\n';
  $('nums').innerHTML = Array.from({ length: code.value.split('\n').length }, (_, i) => i + 1 === bad ? `<span class="err">${i + 1}</span>` : i + 1).join('\n');
}
function put(text) { code.focus(); if (!document.execCommand('insertText', false, text)) { code.setRangeText(text, code.selectionStart, code.selectionEnd, 'end'); code.dispatchEvent(new Event('input')) } }
function editLines(change) {
  const v = code.value, a = v.lastIndexOf('\n', code.selectionStart - 1) + 1; let b = code.selectionEnd; if (b > a && v[b - 1] === '\n') b--;
  let e = v.indexOf('\n', b); if (e < 0) e = v.length;
  const t = change(v.slice(a, e).split('\n')).join('\n'); code.setSelectionRange(a, e); put(t); code.setSelectionRange(a, a + t.length);
}
let leave = false;
code.addEventListener('keydown', e => {
  const v = code.value, a = code.selectionStart, b = code.selectionEnd, mod = e.ctrlKey || e.metaKey, line = v.slice(v.lastIndexOf('\n', a - 1) + 1, a);
  if (e.key === 'Escape') { leave = true; return }
  if (e.key === 'Tab' && !leave) { e.preventDefault(); if (e.shiftKey) editLines(L => L.map(l => l.replace(/^ {1,4}/, ''))); else if (v.slice(a, b).includes('\n')) editLines(L => L.map(l => l ? '    ' + l : l)); else put('    ') }
  else if (e.key === 'Enter' && !mod) { e.preventDefault(); put('\n' + line.match(/^ */)[0] + (/:\s*(#.*)?$/.test(line) ? '    ' : '')) }
  else if (e.key === '/' && mod) { e.preventDefault(); editLines(L => L.every(l => /^\s*#|^\s*$/.test(l)) ? L.map(l => l.replace(/^(\s*)# ?/, '$1')) : L.map(l => l.trim() ? l.replace(/^(\s*)/, '$1# ') : l)) }
  else if (e.key === 'Backspace' && a === b && !mod && /^ +$/.test(line) && line.length % 4 === 0) { e.preventDefault(); code.setSelectionRange(a - 4, a); if (!document.execCommand('delete')) { code.setRangeText('', a - 4, a, 'end'); code.dispatchEvent(new Event('input')) } }
  if (e.key !== 'Shift') leave = false;
});
code.addEventListener('input', () => { bad = null; S.code[cur] = code.value; save(); draw() });
code.addEventListener('blur', () => { leave = false });
function goLine(n) { const all = code.value.split('\n'), a = all.slice(0, n - 1).join('\n').length + (n > 1 ? 1 : 0); code.focus({ preventScroll: true }); code.setSelectionRange(a, a + all[n - 1].length); $('ed').scrollTo({ top: Math.max(0, parseFloat(getComputedStyle(code).lineHeight) * (n - 4)) }) }

/* ---------- Python runs in a worker, so that an endless loop can be stopped ---------- */
const PYTHON = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js';
let worker = null, ready = false, busy = null, jobId = 0, killer = 0;
function start() {
  ready = false;
  const source = `let py; try { importScripts(${JSON.stringify(PYTHON)}); py = loadPyodide().then(p => { p.runPython(${JSON.stringify(window.RUNNER)}); postMessage({ ready: 1 }); return p }); py.catch(e => postMessage({ fatal: String(e) })) } catch (e) { postMessage({ fatal: String(e) }) }
    onmessage = async e => { try { const p = await py; postMessage({ id: e.data.id, out: p.globals.get('main')(e.data.text) }) } catch (x) { postMessage({ id: e.data.id, crash: String(x) }) } }`;
  try { worker = new Worker(URL.createObjectURL(new Blob([source], { type: 'text/javascript' }))) } catch (e) { return fatal(e) }
  worker.onerror = e => fatal(e.message);
  worker.onmessage = e => {
    const m = e.data;
    if (m.ready) { ready = true; state(); if (busy) arm() } else if (m.fatal) fatal(m.fatal);
    else if (busy && m.id === busy.id) { clearTimeout(killer); const job = busy; busy = null; state(); if (m.crash) { worker.terminate(); start(); stop('Runtime error', `<p>Your code stopped Python. This often means that a function calls itself for ever.</p><pre>${esc(m.crash.slice(-600))}</pre>`) } else finish(job, JSON.parse(m.out)) }
  };
}
function stop(title, html) { result = { stop: title, html }; rtab = 'result'; out() }
function fatal(e) { busy = null; worker = null; state('Python could not start'); if (cur) stop('Python could not start', `<p>The page loads Python from the internet. Check your connection or your ad blocker, then press Run again.</p><pre>${esc(e)}</pre>`) }
function arm() { clearTimeout(killer); killer = setTimeout(() => { busy = null; worker.terminate(); start(); state(); stop('Time limit exceeded', '<p>Your code ran for 10 seconds. Either a loop never ends, or the code is too slow. Look at your <code>while</code> loops, and at loops inside of loops.</p>') }, 10000) }
function state(text) {
  $('run').disabled = $('submit').disabled = !!busy;
  $('status').textContent = text || (busy ? ready ? 'Running…' : 'Loading Python. The first time takes a few seconds…' : ready ? 'Python is ready' : worker ? 'Loading Python…' : '');
}
function send(mode) {
  if (busy || !cur || (cur !== PLAY && P[cur].url)) return; if (cur === PLAY) mode = 'play'; if (!worker) start();
  const job = { mode, code: code.value }; if (mode === 'run') { job.cases = cases(); job.own = S.own[cur] || '' } if (mode === 'submit') job.levels = P[cur].tests;
  busy = { id: ++jobId, problem: cur, mode, code: code.value, shown }; worker.postMessage({ id: jobId, text: JSON.stringify(job) }); state(); if (ready) arm();
}
function finish(job, r) {
  if (job.mode === 'submit') {
    const id = job.problem, n = total(P[id]), passed = r.error ? 0 : r.passed;
    if (S.level[id] == null || passed > S.level[id]) S.level[id] = Math.max(passed, S.level[id] || 0);
    const next = Math.min(n, passed + 1); r.opened = passed < n && next > job.shown; if (next > (S.shown[id] || 1)) S.shown[id] = next;
    const text = r.error ? 'Error' : passed === n ? 'Accepted: all levels' : r.opened ? `Level ${passed} accepted` : `Wrong answer on level ${passed + 1}`;
    S.subs[id] = [{ t: Date.now(), ok: !r.error && (passed === n || r.opened), text, code: job.code }, ...(S.subs[id] || [])].slice(0, 10); save();
  }
  if (job.problem !== cur) return;
  result = r; rtab = 'result'; const e = r.error || (r.fail && !r.opened && r.fail.error) || (r.cases && (r.cases.find(c => c.error && !c.ok) || {}).error); bad = e ? e.line : null;
  if (r.cases) { const wrong = r.cases.findIndex(c => !c.ok); pick = wrong >= 0 ? wrong : pick === 'own' && r.own ? 'own' : 0 }
  if (job.mode === 'submit') { const open = r.opened; shown = S.shown[cur] || 1; if (open) { tab = 'description'; info(true) } else info() }
  draw(); out();
}

/* ---------- navigation ---------- */
function openWork(id) {
  cur = id; const p = P[id]; tab = 'description'; rtab = 'cases'; pick = 0; result = null; bad = null; shown = p && !p.url ? Math.min(S.shown[id] || 1, total(p)) : 1;
  $('page').hidden = true; $('work').hidden = false; $('work').classList.toggle('ext', !!(p && p.url)); code.value = p && p.url ? '' : S.code[id] ?? (p ? p.start : '1 + 1');
  draw(); $('ed').scrollTo(0, 0); info(); out(); if (!(p && p.url) && !worker) start(); state();
}
function route() {
  const [, a = '', b = ''] = location.hash.split('/'); cur = null; let name = a || 'problems';
  if (a === 'p' && P[b]) { openWork(b); name = 'problems' } else if (a === 'play') openWork(PLAY);
  else {
    $('page').hidden = false; $('work').hidden = true;
    if (a === 'plan') planPage(); else if (a === 'theory') L[b] ? lessonPage(b) : theoryPage(); else if (a === 'about') aboutPage(); else { problemsPage(); name = 'problems' }
    if (a !== 'plan') $('page').scrollTop = 0;
  }
  document.querySelectorAll('#tabs a').forEach(t => t.dataset.tab === name ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current'));
  const p = P[cur], i = ORDER.indexOf(cur); document.body.classList.toggle('working', !!cur); $('actions').hidden = !cur; $('run').hidden = !!(p && p.url); $('submit').hidden = !p || !!p.url;
  for (const [el, j] of [[$('prev'), i - 1], [$('next'), i + 1]]) { el.hidden = !p; el.setAttribute('aria-disabled', !ORDER[j]); if (ORDER[j]) { el.href = '#/p/' + ORDER[j]; el.title = P[ORDER[j]].title } else el.removeAttribute('href') }
  document.title = (p ? p.title + ' - ' : '') + 'Coding Gym'; tick();
}
const mmss = s => { const a = Math.abs(s); return Math.floor(a / 60) + ':' + String(Math.floor(a % 60)).padStart(2, '0') };
function tick() {
  const p = P[cur], end = S.timer[cur], b = $('timer'), c = $('clock'); b.hidden = !p; if (!p || !end) { c.textContent = ''; if (p) b.textContent = `Start ${p.minutes}:00`; return }
  const left = Math.round((end - Date.now()) / 1000); c.textContent = left < 0 ? mmss(left) + ' over' : mmss(left); c.classList.toggle('late', left < 0); b.textContent = 'Stop';
}
function theme() { document.documentElement.dataset.theme = S.theme; $('theme').textContent = { auto: 'Auto', light: 'Light', dark: 'Dark' }[S.theme]; $('theme').title = 'Colours: ' + S.theme }
function reset() { delete S.code[cur]; if (cur !== PLAY) { delete S.shown[cur]; shown = 1 } save(); code.value = cur === PLAY ? '' : P[cur].start; bad = null; result = null; rtab = 'cases'; pick = 0; draw(); info(); out() }
const sure = {};
function confirmed(b, text) { if (sure[b.id]) { clearTimeout(sure[b.id].timer); b.textContent = sure[b.id].old; delete sure[b.id]; return true } sure[b.id] = { old: b.textContent, timer: setTimeout(() => { b.textContent = sure[b.id].old; delete sure[b.id] }, 3500) }; b.textContent = text; return false }

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.topic != null) { filter.topic = d.topic; problemsPage() }
  else if (d.ltab) { tab = d.ltab; info() } else if (d.rtab) { rtab = d.rtab; if (pick !== 'own' && pick > 2) pick = 0; out() }
  else if (d.pick) { pick = d.pick === 'own' ? 'own' : +d.pick; out(); if (pick === 'own' && $('own')) $('own').focus() }
  else if (d.line) goLine(+d.line); else if (d.lv) { S.level[cur] = +d.lv; save(); info() }
  else if (d.done) { S.done[d.done] = !S.done[d.done]; save(); const y = $('page').scrollTop; planPage(); $('page').scrollTop = y }
  else if (d.read) { S.read[d.read] = !S.read[d.read]; save(); const y = $('page').scrollTop; lessonPage(d.read); $('page').scrollTop = y }
  else if (d.try) { S.code[PLAY] = L[d.try].code + (d.try === 'asyncio' ? '\nasyncio.run(main())' : ''); save(); if (cur === PLAY) openWork(PLAY); else location.hash = '#/play' }
  else if (d.load) { code.focus(); code.select(); put(S.subs[cur][+d.load].code) }
  else if (b.id === 'run') send('run'); else if (b.id === 'submit') send('submit'); else if (b.id === 'peek') { S.peek[cur] = true; save(); info() }
  else if (b.id === 'timer') { if (S.timer[cur]) delete S.timer[cur]; else S.timer[cur] = Date.now() + P[cur].minutes * 6e4; save(); tick() }
  else if (b.id === 'theme') { S.theme = { auto: 'light', light: 'dark', dark: 'auto' }[S.theme]; save(); theme() }
  else if (b.id === 'reset') { if (confirmed(b, 'Delete my code?')) reset() }
  else if (b.id === 'wipe') { if (confirmed(b, 'Really delete everything?')) { localStorage.removeItem(KEY); location.hash = '#/'; location.reload() } }
  else if (b.id === 'save') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([code.value], { type: 'text/x-python' })); a.download = (cur === PLAY ? 'playground' : cur.replace(/-/g, '_')) + '.py'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000) }
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { filter.q = e.target.value; $('list').innerHTML = rows() } else if (e.target.id === 'fdiff') { filter.diff = e.target.value; $('list').innerHTML = rows() } else if (e.target.id === 'fkind') { filter.kind = e.target.value; $('list').innerHTML = rows() } else if (e.target.id === 'fstate') { filter.state = e.target.value; $('list').innerHTML = rows() }
  else if (e.target.id === 'own') { S.own[cur] = e.target.value; save() }
});
document.addEventListener('keydown', e => {
  if (e.target.id === 'own' && e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); document.execCommand('insertText', false, '    ') }
  if (cur && (e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); send(e.shiftKey || cur === PLAY ? 'run' : 'submit') } else if (cur && (e.ctrlKey || e.metaKey) && e.key === "'") { e.preventDefault(); send('run') }
});
/* the two lines between the panels */
for (const [id, name, axis] of [['splitv', 'left', 'x'], ['splith', 'top', 'y']]) {
  const bar = $(id), box = axis === 'x' ? $('work') : $('col'), set = v => { S[name] = Math.min(80, Math.max(15, v)); $('work').style.setProperty('--' + name, S[name] + '%') }; set(S[name]);
  bar.addEventListener('pointerdown', e => { bar.setPointerCapture(e.pointerId); bar.classList.add('drag') });
  bar.addEventListener('pointermove', e => { if (!bar.classList.contains('drag')) return; const r = box.getBoundingClientRect(); set(axis === 'x' ? 100 * (e.clientX - r.left) / r.width : 100 * (e.clientY - r.top) / r.height) });
  for (const end of ['pointerup', 'pointercancel']) bar.addEventListener(end, () => { bar.classList.remove('drag'); save() });
  bar.addEventListener('keydown', e => { const s = { ArrowLeft: -2, ArrowUp: -2, ArrowRight: 2, ArrowDown: 2 }[e.key]; if (s) { e.preventDefault(); set(S[name] + s); save() } });
}
window.addEventListener('hashchange', route); setInterval(tick, 1000); theme(); route();
