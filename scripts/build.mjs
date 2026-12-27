// Draws every animated panel in the README from live GitHub data. No dependencies.
//   GITHUB_TOKEN=... node scripts/build.mjs      (what the workflow runs)
//   node scripts/build.mjs data.json             (draw from a saved data file)
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const LOGIN = 'ohammou-tech';
const NAME = 'Oussama Hammou Messaoud';
const PHRASES = [
  'building shells and HTTP servers',
  'understanding systems at the lowest level',
  'designing high-concurrency services',
  'shipping code that works under pressure',
];
const ABOUT = [
  "I'm a software engineering student at 1337 Coding School, part of the global 42 Network in Ben Guerir, Morocco. The school's peer-to-peer model taught me to learn fast, think independently, and ship code that works under pressure.",
  "My roots are in C and C++ — building shells, HTTP servers, and understanding systems at the lowest level. That foundation now fuels my work in backend engineering, where I design high-concurrency services with Node.js, PostgreSQL, and message queues that handle real-world scale.",
];
const KEYWORDS = /1337 Coding School|42 Network|C\+\+|\bC\b|shells|HTTP servers|Node\.js|PostgreSQL|message queues/g;
const STACK = [
  ['languages', [['C', '#7d8fa3'], ['C++', '#f34b7d'], ['TypeScript', '#3178c6'], ['HTML5', '#e34f26'], ['CSS3', '#1572b6']]],
  ['services', [['Node.js', '#6da55f'], ['Express.js', '#61dafb'], ['Fastify', '#9aa4af'], ['JWT', '#d63aff']]],
  ['data', [['PostgreSQL', '#4f8fd0'], ['SQLite', '#3a9bd1'], ['RabbitMQ', '#ff6600']]],
  ['tooling', [['Docker', '#0db7ed'], ['Nginx', '#009639'], ['Git', '#f05033'], ['Postman', '#ff6c37']]],
];

// Transparent, so the panels take the color of whichever dark GitHub theme the visitor uses.
const THEME = { bg: 'none', line: 'rgba(145,152,161,.32)', text: '#e6edf3', muted: '#9aa2ac', chip: 'rgba(145,152,161,.1)', leet: '#ffb454', flash: '#fff3dc',
  levels: ['rgba(145,152,161,.16)', '#0e5a2c', '#0a7a38', '#26a641', '#39d353'] };
// The same dark panels with a filled background, for visitors on a white GitHub page.
const SOLID = { ...THEME, bg: '#0d1117' };

// 1337, seven rows tall: exactly the height of a contribution graph.
const LEET = [
  '...##....#######...#######...########',
  '..###....########..########..########',
  '.####..........##........##.......##.',
  '...##......#####.....#####.......##..',
  '...##..........##........##.....##...',
  '...##....########..########....##....',
  '.######..#######...#######.....##....',
];
const LEET_W = LEET[0].length;

const W = 850;
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,'DejaVu Sans Mono','Liberation Mono',monospace";
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

function frame(t, h, label, css, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-label="${esc(label)}">
<style>text{font-family:${MONO};fill:${t.text}}${css}
.m{fill:${t.muted}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<rect x=".5" y=".5" width="${W - 1}" height="${h - 1}" rx="10" fill="${t.bg}" stroke="${t.line}"/>
${body}
</svg>
`;
}

/* ---------- header: the comment block every 1337 student puts on top of a .c file ---------- */
function header(t, d) {
  const COLS = 66, CW = 12, X = (W - COLS * CW) / 2, LH = 27, TOP = 42;
  const day = (s) => s.slice(0, 10).replaceAll('-', '/');
  const stars = ` ${'*'.repeat(COLS - 6)} `;
  const lines = [stars, '', '   ohammou-tech.c', '', `   By: ${NAME}`, '   Software Engineering Student', '   Ben Guerir & Casablanca, Morocco', '',
    `   Created: ${day(d.createdAt)}`, `   Updated: ${day(d.updatedAt)}`, '', stars];
  const at = (col) => (X + col * CW).toFixed(1);
  const put = (s, col, y, cls = '') => `<text x="${at(col)}" y="${y}" textLength="${s.length * CW}" lengthAdjust="spacingAndGlyphs" class="${cls}">${esc(s)}</text>`;
  let body = '';
  lines.forEach((l, i) => {
    const y = TOP + i * LH, s = l.trim(), col = 2 + l.indexOf(s);
    body += `<g class="ln" style="animation-delay:${(i * 0.09).toFixed(2)}s">${put('/*', 0, y, 'm')}${s ? put(s, col, y, s[0] === '*' ? 'm' : i === 4 ? 'b' : '') : ''}${put('*/', COLS - 2, y, 'm')}</g>\n`;
  });
  const P = 9.4, gx = X + (COLS - 4) * CW - LEET_W * P, gy = TOP + LH;
  LEET.forEach((row, r) => [...row].forEach((c, x) => {
    if (c === '#') body += `<rect class="px" x="${(gx + x * P).toFixed(1)}" y="${(gy + r * P).toFixed(1)}" width="7.8" height="7.8" rx="1.6" style="animation-delay:${(1.2 + (x + r) * 0.05).toFixed(2)}s"/>`;
  }));
  const ty = TOP + lines.length * LH + 24, slot = 4.5, total = slot * PHRASES.length;
  body += `\n${put('>', 0, ty, 'a')}`;
  PHRASES.forEach((p, i) => {
    const n = p.length, delay = (1 + i * slot).toFixed(1);
    const w = n * CW, run = (k) => `animation:${k}${i} ${total}s linear ${delay}s infinite both`;
    // The window slides right while the text slides left by the same amount, so letters appear in place.
    body += `<g class="ph${i ? '' : ' first'}" style="animation-delay:${delay}s"><clipPath id="p${i}"><rect x="${at(2)}" y="${ty - 24}" width="${w}" height="36"/></clipPath>`
      + `<g style="${run('w')}"><g clip-path="url(#p${i})"><g style="${run('t')}">${put(p, 2, ty)}</g></g></g>`
      + `<g transform="translate(${2 * CW + X} 0)"><g style="transform:translateX(${w}px);${run('c')}"><rect class="cur" y="${ty - 17}" width="10" height="22"/></g></g></g>\n`;
  });
  const pc = (s) => ((s / total) * 100).toFixed(2) + '%';
  const css = `text{font-size:19.5px}.b{font-weight:700}.a,.px,.cur{fill:${t.leet}}
.ln{animation:in .35s ease-out both}@keyframes in{from{opacity:0;transform:translateX(-14px)}}
.px{animation:px 6s ease-in-out infinite}@keyframes px{0%,14%,100%{fill:${t.leet}}7%{fill:${t.flash}}}
.cur{animation:bl 1s steps(1) infinite}@keyframes bl{50%{opacity:0}}
.ph{opacity:0;animation:ph ${total}s steps(1) infinite}@keyframes ph{0%{opacity:1}${pc(slot)},100%{opacity:0}}
${PHRASES.map((p, i) => {
    const w = p.length * CW, st = `animation-timing-function:steps(${p.length})`;
    const key = (k, off, on) => `@keyframes ${k}${i}{0%{transform:translateX(${off}px);${st}}${pc(1.5)},${pc(3.7)}{transform:translateX(${on}px);${st}}${pc(4.4)},100%{transform:translateX(${off}px)}}`;
    return key('w', -w, 0) + key('t', w, 0) + key('c', 0, w);
  }).join('')}
@media (prefers-reduced-motion:reduce){.first{opacity:1}}`;
  return frame(t, ty + 26, `${NAME}. Software Engineering Student. Ben Guerir and Casablanca, Morocco. 1337. ${PHRASES.join(', ')}.`, css, body);
}

/* ---------- about: an open editor, typed line by line, then the cursor walks through it ---------- */
function about(t) {
  const COLS = 64, CW = 11.8, X = 72, LH = 32, TOP = 44;
  const lines = [];
  ABOUT.forEach((p, i) => {
    if (i) lines.push('');
    let l = '';
    for (const w of p.split(' ')) {
      if (l && l.length + 1 + w.length > COLS) { lines.push(l); l = w; } else l = l ? `${l} ${w}` : w;
    }
    lines.push(l);
  });
  const h = TOP + (lines.length - 1) * LH + 30, intro = lines.length * 0.4;
  let body = `<rect class="row" x="1" y="${TOP - 22}" width="${W - 2}" height="${LH}"/><path d="M56 1V${h - 1}" stroke="${t.line}"/>`, k = 0;
  lines.forEach((l, i) => {
    const y = TOP + i * LH;
    body += `\n<text class="m no" x="42" y="${y}">${i + 1}</text>`;
    if (!l) return;
    const rich = esc(l).replace(KEYWORDS, (w) => `<tspan class="k" style="animation-delay:${(intro + k++ * 0.35).toFixed(2)}s">${w}</tspan>`);
    const w = (l.length * CW).toFixed(1);
    const at = `style="--w:${w}px;animation-delay:${(i * 0.4).toFixed(1)}s"`;
    body += `<clipPath id="l${i}"><rect x="${X}" y="${y - 22}" width="${w}" height="32"/></clipPath><g class="win" ${at}><g clip-path="url(#l${i})"><g class="txt" ${at}>`
      + `<text x="${X}" y="${y}" textLength="${w}" lengthAdjust="spacingAndGlyphs">${rich}</text></g></g></g>`;
  });
  const n = lines.length, step = 100 / n;
  const css = `text{font-size:19.2px}.no{font-size:15px;text-anchor:end}
.k{fill:${t.leet};font-weight:600;animation:k 6s ease-in-out infinite}@keyframes k{0%,14%,100%{fill:${t.leet}}7%{fill:${t.flash}}}
.win{animation:win .7s steps(32) both}.txt{animation:txt .7s steps(32) both}@keyframes win{from{transform:translateX(calc(-1*var(--w)))}}@keyframes txt{from{transform:translateX(var(--w))}}
.row{fill:${t.chip};animation:row ${n * 1.6}s steps(1) ${intro.toFixed(1)}s infinite}@keyframes row{${lines.map((_, i) => `${(i * step).toFixed(2)}%{transform:translateY(${i * LH}px)}`).join('')}}`;
  return frame(t, h, ABOUT.join(' '), css, body);
}

/* ---------- contribution graph that rearranges itself into 1337 and back ---------- */
function streaks(days) {
  let best = 0, run = 0;
  for (const d of days) { run = d.count ? run + 1 : 0; best = Math.max(best, run); }
  // Today still counts as open: an empty today does not break yesterday's streak.
  let i = days.length - 1, cur = 0;
  if (i >= 0 && !days[i].count) i--;
  while (i >= 0 && days[i].count) { cur++; i--; }
  return { best, cur };
}

function contributions(t, d) {
  const weeks = [];
  for (const day of d.days) {
    const wd = new Date(day.date + 'T00:00:00Z').getUTCDay();
    if (!weeks.length || wd === 0) weeks.push([]);
    weeks.at(-1).push({ ...day, wd });
  }
  const n = weeks.length, L = 46, PX = (W - L - 20) / n, S = PX - 3, TOP = 72, off = Math.floor((n - LEET_W) / 2), T = 14;
  let body = `<text x="20" y="31" class="h">${plural(d.total, 'contribution')} in the last year</text>`;
  // Label each week that contains the first of a month.
  weeks.forEach((w, c) => {
    const first = w.find((x) => x.date.endsWith('-01'));
    if (first && c < n - 1) body += `<text class="m s" x="${(L + c * PX).toFixed(1)}" y="${TOP - 9}">${new Date(first.date + 'T00:00:00Z').toLocaleString('en', { month: 'short', timeZone: 'UTC' })}</text>`;
  });
  for (const [r, l] of [[1, 'Mon'], [3, 'Wed'], [5, 'Fri']]) body += `<text class="m s" x="18" y="${(TOP + r * PX + S - 2).toFixed(1)}">${l}</text>`;
  const used = new Set();
  weeks.forEach((w, c) => {
    body += `\n<g style="--d:${(c * 0.04).toFixed(2)}s">`;
    const byDay = new Map(w.map((x) => [x.wd, x]));
    for (let r = 0; r < 7; r++) {
      const day = byDay.get(r), on = LEET[r][c - off] === '#';
      if (!day && !on) continue;
      const k = `${day ? day.level : 'x'}${on ? 'y' : 'n'}`;
      used.add(k);
      body += `<rect class="c k${k}" x="${(L + c * PX).toFixed(1)}" y="${(TOP + r * PX).toFixed(1)}" width="${S.toFixed(1)}" height="${S.toFixed(1)}" rx="2.5"/>`;
    }
    body += '</g>';
  });
  const fy = (TOP + 7 * PX + 24).toFixed(1), s = streaks(d.days);
  body += `\n<text class="m f" x="${L}" y="${fy}">current streak <tspan class="v">${plural(s.cur, 'day')}</tspan></text><text class="m f" x="${L + 210}" y="${fy}">longest <tspan class="v">${plural(s.best, 'day')}</tspan></text>`;
  const lx = W - 20 - 5 * 16 - 38;
  body += `<text class="m s" text-anchor="end" x="${lx - 6}" y="${fy}">Less</text>` + t.levels.map((f, i) => `<rect x="${lx + i * 16}" y="${fy - 11}" width="12.5" height="12.5" rx="2.5" fill="${f}"/>`).join('') + `<text class="m s" text-anchor="end" x="${W - 20}" y="${fy}">More</text>`;
  let css = `text{font-size:14px}.h{font-size:17px;font-weight:600}.s{font-size:12px}.f{font-size:13px}.v{fill:${t.text};font-weight:600}
.c{animation:${T}s ease-in-out var(--d) infinite;transform-box:fill-box;transform-origin:center}`;
  for (const k of used) {
    const real = k[0] === 'x' ? 'transparent' : t.levels[k[0]], on = k[1] === 'y';
    const word = on ? t.leet : k[0] === 'x' ? 'transparent' : t.levels[0];
    css += `\n.k${k}{fill:${real};animation-name:k${k}}@keyframes k${k}{0%,26%{fill:${real};transform:scale(1)}`
      + (on ? `29%{fill:${t.flash};transform:scale(.35)}33%{fill:${word};transform:scale(1.12)}36%,78%{fill:${word};transform:scale(1)}81%{fill:${t.flash};transform:scale(.35)}`
        : `29%{transform:scale(.6)}33%,78%{fill:${word};transform:scale(1)}81%{transform:scale(.6)}`)
      + `86%,100%{fill:${real};transform:scale(1)}}`;
  }
  return frame(t, Math.round(+fy + 20), `Contribution graph: ${d.total} contributions in the last year. The squares rearrange to spell 1337.`, css, body);
}

/* ---------- tech stack: four queues with messages running through them ---------- */
function stack(t) {
  const RH = 58, TOP = 14, X = 138, CW = 9.4, END = W - 24, LAP = 7;
  let body = '';
  STACK.forEach(([label, items], r) => {
    const y = TOP + r * RH + RH / 2;
    body += `\n<text class="m l" x="24" y="${y + 5}">${label}</text>`;
    let x = X + 22, gap = X - 2, gaps = '';
    for (const [n] of items) { gaps += `<rect x="${gap.toFixed(1)}" y="${y - 6}" width="${(x - gap).toFixed(1)}" height="12"/>`; gap = x + n.length * CW + 42; x = gap + 18; }
    gaps += `<rect x="${gap.toFixed(1)}" y="${y - 6}" width="${(END + 2 - gap).toFixed(1)}" height="12"/>`;
    body += `<clipPath id="g${r}">${gaps}</clipPath><g clip-path="url(#g${r})"><path d="M${X} ${y}H${END}" stroke="${t.line}" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/>`;
    for (let k = 0; k < 2; k++) body += `<rect class="msg" x="${X}" y="${y - 3}" width="16" height="6" rx="3" style="animation-delay:${(-r * 1.3 - k * LAP / 2).toFixed(1)}s"/>`;
    body += '</g>';
    x = X + 22;
    for (const [n, color] of items) {
      const w = n.length * CW + 42;
      const reach = (x - X) / (END - X) * LAP - r * 1.3; // light up when the message arrives
      body += `<rect x="${x.toFixed(1)}" y="${y - 18}" width="${w.toFixed(1)}" height="36" rx="7" fill="${t.chip}" stroke="${t.line}"/>`
        + `<rect class="hit" x="${x.toFixed(1)}" y="${y - 18}" width="${w.toFixed(1)}" height="36" rx="7" fill="none" stroke="${color}" stroke-width="2" style="animation-delay:${(reach - LAP).toFixed(2)}s"/>`
        + `<circle cx="${(x + 17).toFixed(1)}" cy="${y}" r="5" fill="${color}"/><text x="${(x + 30).toFixed(1)}" y="${y + 5.5}" textLength="${(n.length * CW).toFixed(1)}" lengthAdjust="spacingAndGlyphs">${esc(n)}</text>`;
      x += w + 18;
    }
  });
  const css = `text{font-size:15.5px}.l{font-size:14px}.msg{fill:${t.leet};animation:go ${LAP}s linear infinite}@keyframes go{to{transform:translateX(${END - X - 16}px)}}
.hit{opacity:0;animation:hit ${LAP / 2}s ease-out infinite}@keyframes hit{0%{opacity:0}4%{opacity:1}45%,100%{opacity:0}}`;
  return frame(t, TOP * 2 + STACK.length * RH, `Tech stack: ${STACK.flatMap((s) => s[1].map((i) => i[0])).join(', ')}`, css, body);
}

/* ---------- stats: rolling counters and language bar ---------- */
function stats(t, d) {
  const cells = [['Commits', d.commits], ['Pull requests', d.prs], ['Issues', d.issues], ['Stars earned', d.stars], ['Contributed to', d.contributedTo]].filter((c) => c[1] != null);
  const DW = 24, DH = 46, cw = (W - 48) / cells.length;
  let body = '';
  cells.forEach(([label, v], i) => {
    const x = 24 + i * cw;
    [...String(v)].forEach((ch, k) => {
      const seq = Array.from({ length: 10 }, (_, j) => (+ch + 1 + j) % 10); // ends on the real digit
      body += `<svg x="${(x + k * DW).toFixed(1)}" y="20" width="${DW}" height="${DH}" overflow="hidden"><g transform="translate(0 ${-9 * DH})"><g class="roll" style="animation-delay:${(i * 0.15 + k * 0.12).toFixed(2)}s">${seq.map((q, j) => `<text class="n" x="${DW / 2}" y="${j * DH + 36}">${q}</text>`).join('')}</g></g></svg>`;
    });
    body += `<text class="m" x="${x.toFixed(1)}" y="88">${label}</text>`;
  });
  const sum = d.languages.reduce((a, l) => a + l.size, 0) || 1;
  const top = d.languages.slice(0, 6), BW = W - 48, topSum = top.reduce((a, l) => a + l.size, 0) || 1;
  const share = (l) => `${(l.size / sum * 100).toFixed(1)}%`;
  let x = 24;
  body += `\n<path d="M24 112H${W - 24}" stroke="${t.line}"/><text x="24" y="143" class="h">Most used languages</text><clipPath id="r"><rect x="24" y="158" width="${BW}" height="14" rx="7"/></clipPath><g clip-path="url(#r)"><g class="grow">`;
  for (const l of top) { const w = l.size / topSum * BW; body += `<rect x="${x.toFixed(1)}" y="158" width="${(w + 0.4).toFixed(1)}" height="14" fill="${l.color}"/>`; x += w; }
  body += `</g><rect class="shine" x="-110" y="158" width="110" height="14" fill="#fff" opacity=".35"/></g>`;
  top.forEach((l, i) => {
    const lx = 24 + (i % 3) * (BW / 3), ly = 203 + Math.floor(i / 3) * 27;
    body += `<circle cx="${(lx + 6).toFixed(1)}" cy="${ly - 5}" r="6" fill="${l.color}"/><text x="${(lx + 20).toFixed(1)}" y="${ly}">${esc(l.name)} <tspan class="m">${share(l)}</tspan></text>`;
  });
  const css = `text{font-size:15px}.h{font-weight:600}.n{font-size:38px;font-weight:700;text-anchor:middle}
.roll{animation:roll 15s infinite both}@keyframes roll{0%{transform:translateY(${9 * DH}px);animation-timing-function:cubic-bezier(.15,.8,.2,1)}11%,100%{transform:none}}
.grow{transform-origin:24px 0;animation:grow 1.4s cubic-bezier(.2,.8,.2,1) both}@keyframes grow{from{transform:scaleX(0)}}
.shine{animation:sh 5s ease-in-out 1.4s infinite}@keyframes sh{60%,100%{transform:translateX(${W + 110}px)}}`;
  return frame(t, top.length > 3 ? 250 : 223, `${cells.map((c) => `${c[0]}: ${c[1]}`).join(', ')}. Languages: ${top.map((l) => `${l.name} ${share(l)}`).join(', ')}`, css, body);
}

/* ---------- data ---------- */
async function gh(url, init = {}) {
  const res = await fetch(url, { ...init, headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': 'readme-panels' } });
  if (!res.ok) throw new Error(`${url} answered ${res.status}: ${await res.text()}`);
  return res.json();
}

async function load() {
  if (!process.env.GITHUB_TOKEN) throw new Error('GITHUB_TOKEN is not set');
  const query = `query($login:String!){user(login:$login){createdAt
    contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}
    pullRequests{totalCount} issues{totalCount}
    repositoriesContributedTo(contributionTypes:[COMMIT,ISSUE,PULL_REQUEST,REPOSITORY]){totalCount}
    repositories(first:100,ownerAffiliations:OWNER,privacy:PUBLIC){nodes{isFork stargazerCount languages(first:20,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}}}}`;
  const [g, c] = await Promise.all([
    gh('https://api.github.com/graphql', { method: 'POST', body: JSON.stringify({ query, variables: { login: LOGIN } }) }),
    gh(`https://api.github.com/search/commits?q=author:${LOGIN}&per_page=1`),
  ]);
  if (g.errors) throw new Error(JSON.stringify(g.errors));
  const u = g.data.user, cal = u.contributionsCollection.contributionCalendar;
  const level = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
  const langs = {};
  for (const r of u.repositories.nodes) if (!r.isFork) for (const e of r.languages.edges) (langs[e.node.name] ??= { name: e.node.name, color: e.node.color ?? '#8b949e', size: 0 }).size += e.size;
  return {
    createdAt: u.createdAt, updatedAt: new Date().toISOString(), total: cal.totalContributions,
    days: cal.weeks.flatMap((w) => w.contributionDays).map((x) => ({ date: x.date, count: x.contributionCount, level: level[x.contributionLevel] })),
    commits: c.total_count, prs: u.pullRequests.totalCount, issues: u.issues.totalCount, contributedTo: u.repositoriesContributedTo.totalCount,
    stars: u.repositories.nodes.reduce((a, r) => a + r.stargazerCount, 0),
    languages: Object.values(langs).sort((a, b) => b.size - a.size),
  };
}

const data = process.argv[2] ? JSON.parse(await readFile(process.argv[2], 'utf8')) : await load();
const out = new URL('../assets/', import.meta.url);
await mkdir(out, { recursive: true });
for (const [file, draw] of Object.entries({ header, about, contributions, stack, stats })) {
  await writeFile(new URL(`${file}.svg`, out), draw(THEME, data));
  await writeFile(new URL(`${file}-solid.svg`, out), draw(SOLID, data));
}
console.log(`Drew 10 panels: ${data.total} contributions, ${data.languages.length} languages`);
