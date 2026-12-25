#!/usr/bin/env node
/**
 * Generates the visual assets for the miguellzzz72-source profile README.
 * Static SVGs, light + dark variants — no API, no token, no Actions needed.
 *   node scripts/generate.mjs
 *
 * Visual language adapted from the tanashic0dex profile README:
 * GitHub-native palette, monospace micro-labels, animated contribution-graph
 * wordmark, editorial work cards, logo stack panel, and <picture> theme swaps.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ASSETS = path.join(ROOT, "assets");
const logos = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts", "logos.json"), "utf8"));
const contribGrid = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts", "contributions-data.json"), "utf8"));
const contribTotals = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts", "contributions-totals.json"), "utf8"));

const WORD = "JOÃO";
const CAPTION = "applied ai & llm systems · brazil";

const THEMES = {
  light: {
    bg: "#ffffff",
    border: "#d1d9e0",
    pill: "#f6f8fa",
    text: "#1f2328",
    muted: "#59636e",
    rule: "#d8dee4",
    green: "#1a7f37",
    graphText: "#59636e",
    levels: ["#eff2f5", "#aceebb", "#4ac26b", "#2da44e", "#116329"],
  },
  dark: {
    bg: "#0d1117",
    border: "#3d444d",
    pill: "#151b23",
    text: "#f0f6fc",
    muted: "#9198a1",
    rule: "#30363d",
    green: "#3fb950",
    graphText: "#9198a1",
    levels: ["#151b23", "#033a16", "#196c2e", "#2ea043", "#56d364"],
  },
};

const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function baseStyle(T) {
  return `<style>
text{font-family:${SANS};fill:${T.text}}
.m{font-family:${MONO};font-size:11.5px;fill:${T.muted}}
.pulse{animation:p 2.4s ease-in-out infinite}@keyframes p{50%{opacity:.25}}
@media (prefers-reduced-motion:reduce){.pulse{animation:none}}
</style>`;
}

/* ------------------------------------------------------------------ *
 * 1. Animated contribution-graph wordmark
 * ------------------------------------------------------------------ */
const FONT = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  G: ["01111", "10000", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  "Ã": ["01110", "00000", "01110", "10001", "11111", "10001", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
};

function buildGraph(T) {
  // build the glyph strip, then center it inside a full 53-week contribution graph
  const glyph = Array.from({ length: 7 }, () => []);
  [...WORD].forEach((ch, i) => {
    for (let r = 0; r < 7; r++) {
      for (const bit of FONT[ch][r]) glyph[r].push(bit === "1");
      if (i < WORD.length - 1) glyph[r].push(false);
    }
  });
  const COLS = 53;
  const OFFSET = Math.floor((COLS - glyph[0].length) / 2);
  const mask = Array.from({ length: 7 }, (_, r) => [
    ...Array(OFFSET).fill(false),
    ...glyph[r],
    ...Array(COLS - OFFSET - glyph[0].length).fill(false),
  ]);
  let seed = 20261224;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const noiseLevel = (row, col) => {
    const weekend = row === 0 || row === 6;
    const season = 0.55 + 0.45 * Math.sin(col / 7);
    const p = rnd() * (weekend ? 0.55 : 1) * season;
    return p < 0.3 ? 0 : p < 0.5 ? 1 : p < 0.68 ? 2 : p < 0.82 ? 3 : 4;
  };

  const CELL = 10, GAP = 3, PITCH = CELL + GAP, LEFT = 32, TOP = 22;
  const W = LEFT + COLS * PITCH, H = TOP + 7 * PITCH + 34;
  const DUR = 9;

  const cells = [], used = new Set();
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r < 7; r++) {
      const on = mask[r][c];
      const from = noiseLevel(r, c);
      const to = on ? 4 : rnd() < 0.06 ? 1 : 0;
      used.add(`${from}${to}`);
      const delay = (c * 0.028 + r * 0.012).toFixed(3);
      cells.push(`<rect x="${LEFT + c * PITCH}" y="${TOP + r * PITCH}" width="${CELL}" height="${CELL}" rx="2" fill="${T.levels[to]}" class="k${from}${to}" style="animation-delay:${delay}s"/>`);
    }
  }
  const kf = [...used].map((k) => {
    const a = T.levels[+k[0]], b = T.levels[+k[1]];
    return `.k${k}{animation:a${k} ${DUR}s cubic-bezier(.65,0,.35,1) infinite}@keyframes a${k}{0%,28%{fill:${a}}40%,88%{fill:${b}}100%{fill:${a}}}`;
  }).join("");

  const months = [];
  const start = new Date();
  start.setDate(start.getDate() - (COLS - 1) * 7 - start.getDay());
  let last = -1;
  for (let c = 0; c < COLS; c++) {
    const d = new Date(start.getTime() + c * 7 * 864e5);
    if (d.getMonth() !== last && c < COLS - 2) {
      if (last !== -1 || d.getDate() <= 7) months.push(`<text x="${LEFT + c * PITCH}" y="12">${d.toLocaleString("en-US", { month: "short" })}</text>`);
      last = d.getMonth();
    }
  }
  const days = [[1, "Mon"], [3, "Wed"], [5, "Fri"]].map(([r, s]) => `<text x="0" y="${TOP + r * PITCH + 9}">${s}</text>`).join("");
  const ly = TOP + 7 * PITCH + 16;
  const legend = T.levels.map((col, i) => `<rect x="${W - 30 - (5 - i) * PITCH}" y="${ly}" width="${CELL}" height="${CELL}" rx="2" fill="${col}"/>`).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${WORD} written in a GitHub contribution graph">
<title>${WORD}</title>
<style>
text{font:12px ${SANS};fill:${T.graphText}}
${kf}
@media (prefers-reduced-motion:reduce){rect{animation:none!important}}
</style>
${months.join("")}
${days}
${cells.join("\n")}
<text x="${LEFT}" y="${ly + 9}">${esc(CAPTION)}</text>
<text x="${W - 30 - 5 * PITCH - 6}" y="${ly + 9}" text-anchor="end">Less</text>
${legend}
<text x="${W}" y="${ly + 9}" text-anchor="end">More</text>
</svg>`;
}

/* ------------------------------------------------------------------ *
 * 2. Selected work cards (460 x 200)
 * ------------------------------------------------------------------ */
const WORK = [
  {
    slug: "crawlos", num: "01", title: "CrawlOS",
    lines: ["Durable execution for Python — checkpointed", "steps, replay after crash, queues and cron."],
    tags: ["Python", "PostgreSQL", "SQLite", "MIT"],
    label: "CrawlOS — durable execution for Python",
  },
  {
    slug: "tract", num: "02", title: "Tract",
    lines: ["Ledger, reconciliation and durable workflows", "for marketplaces and PSPs. Double-entry, Go."],
    tags: ["Go", "PostgreSQL"],
    label: "Tract — ledger and reconciliation for PSPs",
  },
  {
    slug: "aegon", num: "03", title: "Aegon",
    lines: ["Evaluation infra for Physical AI — benchmarks,", "immutable eval logs and a regression gate."],
    tags: ["Python", "MIT"],
    label: "Aegon — evaluation infrastructure for Physical AI",
  },
  {
    slug: "vantor", num: "04", title: "Vantor",
    lines: ["Observability, drift detection, tracing and", "evaluation for AI applications."],
    tags: ["Rust", "Python", "MIT"],
    label: "Vantor — observability and evaluation for AI apps",
  },
];

function tagPills(tags, T, y = 152.5, x0 = 24) {
  let x = x0, out = "";
  for (const t of tags) {
    const w = Math.max(46, t.length * 6.9 + 22);
    out += `<rect x="${(x + 0.5).toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="21" rx="10.5" fill="${T.pill}" stroke="${T.border}"/>`;
    out += `<text x="${(x + w / 2).toFixed(1)}" y="${y + 14}" class="m" text-anchor="middle">${esc(t)}</text>`;
    x += w + 8;
  }
  return out;
}

function buildWork(w, T) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="460" height="200" viewBox="0 0 460 200" role="img" aria-label="${esc(w.label)}">
${baseStyle(T)}
<rect x=".5" y=".5" width="459" height="199" rx="12" fill="${T.bg}" stroke="${T.border}"/>
<text x="24" y="35" class="m">${w.num}</text>
<circle cx="378" cy="31" r="3.5" fill="${T.green}" class="pulse"/><text x="436" y="35" class="m" text-anchor="end" style="fill:${T.green}">code ↗</text>
<text x="24" y="76" font-size="22" font-weight="600" letter-spacing="-.4">${esc(w.title)}</text>
<text x="24" y="104" font-size="14" style="fill:${T.muted}">${esc(w.lines[0])}</text>
<text x="24" y="124" font-size="14" style="fill:${T.muted}">${esc(w.lines[1])}</text>
${tagPills(w.tags, T)}
</svg>`;
}

/* ------------------------------------------------------------------ *
 * 3. Stack panel (940 x 216)
 * ------------------------------------------------------------------ */
const CUSTOM_LOGOS = {
  C: `<svg x="{X}" y="{Y}" width="14" height="14" viewBox="0 0 24 24"><path d="M17.5 6.2A8.2 8.2 0 1 0 17.5 17.8" fill="none" stroke="#659AD2" stroke-width="3.2" stroke-linecap="round"/></svg>`,
  Java: `<svg x="{X}" y="{Y}" width="14" height="14" viewBox="0 0 24 24"><path d="M6 9h10v5a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4V9zm10 1.5h2a2 2 0 0 1 0 4h-2" fill="none" stroke="#E76F00" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 5c0 1.4-1 1.4-1 2.6M13 5c0 1.4-1 1.4-1 2.6" fill="none" stroke="#E76F00" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  Svelte: `<svg x="{X}" y="{Y}" width="14" height="14" viewBox="0 0 24 24"><path d="M17.8 4.3c-2.4-2.9-6.8-2.3-9.1.6l-3 4.1c-1.6 2-1.5 4.9.2 6.7-1 2.2-.4 4.5 1.6 5.6 2.2 1.2 5 .5 6.8-1.5l3-4.1c1.6-2 1.5-4.9-.2-6.7 1-2.2.4-4.5-1.6-5.6" fill="none" stroke="#FF3E00" stroke-width="2" stroke-linecap="round"/><path d="M9.5 14.7c-1.3 1.6-1.3 3.5-.2 4.1 1.1.6 2.7-.2 3.9-1.8" fill="none" stroke="#FF3E00" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  HTML: `<svg x="{X}" y="{Y}" width="14" height="14" viewBox="0 0 24 24"><path d="M4 3h16l-1.5 16L12 21l-6.5-2L4 3z" fill="none" stroke="#E34C26" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 8h8M9 12h6M12 8v8" fill="none" stroke="#E34C26" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  REST: `<svg x="{X}" y="{Y}" width="14" height="14" viewBox="0 0 24 24"><path d="M8 6C5 6 5 9 5 12s0 6 3 6M16 6c3 0 3 3 3 6s0 6-3 6M10 12h4" fill="none" stroke="#8957e5" stroke-width="2" stroke-linecap="round"/></svg>`,
  WebRTC: `<svg x="{X}" y="{Y}" width="14" height="14" viewBox="0 0 24 24"><circle cx="5" cy="12" r="2.4" fill="#2f81f7"/><circle cx="19" cy="6" r="2.4" fill="#2f81f7"/><circle cx="19" cy="18" r="2.4" fill="#2f81f7"/><path d="M7.2 10.8 16.8 7.2M7.2 13.2l9.6 3.6" stroke="#2f81f7" stroke-width="1.7" stroke-linecap="round"/></svg>`,
  gRPC: `<svg x="{X}" y="{Y}" width="14" height="14" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5" fill="#244c5a" stroke="#5aa9e6" stroke-width="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.5" fill="#244c5a" stroke="#5aa9e6" stroke-width="1.4"/><path d="M10 6.5h4a3.5 3.5 0 0 1 3.5 3.5v4" fill="none" stroke="#5aa9e6" stroke-width="1.6" stroke-linecap="round"/></svg>`,
};

const STACK_ROWS = [
  ["languages", ["Go", "Rust", "Python", "TypeScript", "C", "Java"]],
  ["frontend & protocols", ["Svelte", "HTML", "REST", "WebRTC"]],
  ["backend & data", ["PostgreSQL", "Redis", "SQLite", "gRPC"]],
  ["infra & tools", ["Docker", "Linux", "Git", "GitHub Actions"]],
];

function buildStack(T) {
  const H = 216;
  const all = STACK_ROWS.flatMap(([, items]) => items).join(", ");
  let out = `<svg xmlns="http://www.w3.org/2000/svg" width="940" height="${H}" viewBox="0 0 940 ${H}" role="img" aria-label="Stack: ${esc(all)}">
${baseStyle(T)}
<rect x=".5" y=".5" width="939" height="${H - 1}" rx="12" fill="${T.bg}" stroke="${T.border}"/>`;
  STACK_ROWS.forEach(([label, items], row) => {
    const y = 42 + row * 46;
    out += `\n<text x="24" y="${y}" class="m">${esc(label)}</text>`;
    let x = 160;
    for (const item of items) {
      const logo = logos[item] ? logos[item].replace(/x="[\d.]+"/, `x="${x + 10}"`).replace(/y="[\d.]+"/, `y="${y - 11}"`)
        : (CUSTOM_LOGOS[item] || "").replace("{X}", x + 10).replace("{Y}", y - 11);
      const w = Math.max(52, item.length * 6.9 + 40);
      out += `<rect x="${(x + 0.5).toFixed(1)}" y="${y - 17.5}" width="${w.toFixed(1)}" height="27" rx="14" fill="${T.pill}" stroke="${T.border}"/>${logo}<text x="${(x + 30).toFixed(1)}" y="${y}" class="m" style="fill:${T.text}">${esc(item)}</text>`;
      x += w + 10;
    }
  });
  return out + "\n</svg>";
}

/* ------------------------------------------------------------------ *
 * 4. Stats & languages cards (460 x 200 each)
 * ------------------------------------------------------------------ */
function buildStats(T) {
  const rows = [
    ["contributions (12 months)", "10,245"],
    ["stars earned", "10"],
    ["public repositories", "9"],
    ["followers", "6"],
  ];
  let body = "";
  rows.forEach(([k, v], i) => {
    const y = 76 + i * 32;
    body += `<text x="24" y="${y}" font-size="13" style="fill:${T.muted}">${esc(k)}</text><text x="436" y="${y}" font-size="13" font-weight="600" text-anchor="end">${esc(v)}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="460" height="200" viewBox="0 0 460 200" role="img" aria-label="João's GitHub stats: 10245 contributions in the last 12 months, 10 stars, 9 public repos, 6 followers">
${baseStyle(T)}
<rect x=".5" y=".5" width="459" height="199" rx="12" fill="${T.bg}" stroke="${T.border}"/>
<text x="24" y="35" class="m">by the numbers</text>
<line x1="24" y1="48" x2="436" y2="48" stroke="${T.rule}"/>
${body}
</svg>`;
}

const LANGS = [
  ["Go", "35.2%", "#00ADD8"],
  ["Rust", "33.0%", "#dea584"],
  ["Python", "19.6%", "#3572A5"],
  ["TypeScript", "4.8%", "#3178c6"],
  ["HTML", "2.3%", "#e34c26"],
  ["Svelte", "1.9%", "#ff3e00"],
];

function buildLanguages(T) {
  // explicit share widths summing to 412
  const widths = [145.0, 135.9, 80.8, 19.8, 9.5, 7.9];
  let barRects = "";
  let bx = 24;
  LANGS.forEach(([, , color], i) => {
    barRects += `<rect x="${bx.toFixed(2)}" y="72" width="${widths[i]}" height="12" fill="${color}"/>`;
    bx += widths[i];
  });
  const legend = LANGS.map(([name, pct, color], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const lx = 24 + col * 212, ly = 116 + row * 26;
    return `<circle cx="${lx + 4}" cy="${ly - 4}" r="4" fill="${color}"/><text x="${lx + 15}" y="${ly}" font-size="12" style="fill:${T.muted}">${esc(name)}</text><text x="${lx + 190}" y="${ly}" font-size="12" font-weight="600" text-anchor="end">${pct}</text>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="460" height="200" viewBox="0 0 460 200" role="img" aria-label="Most used languages: Go 35.2%, Rust 33.0%, Python 19.6%, TypeScript 4.8%, HTML 2.3%, Svelte 1.9%">
${baseStyle(T)}
<defs><clipPath id="bar"><rect x="24" y="72" width="412" height="12" rx="6"/></clipPath></defs>
<rect x=".5" y=".5" width="459" height="199" rx="12" fill="${T.bg}" stroke="${T.border}"/>
<text x="24" y="35" class="m">most used languages</text>
<line x1="24" y1="48" x2="436" y2="48" stroke="${T.rule}"/>
<text x="24" y="64" class="m">by bytes of code · public repositories</text>
<g clip-path="url(#bar)"><rect x="24" y="72" width="412" height="12" fill="${T.pill}"/>${barRects}</g>
${legend}
</svg>`;
}

/* ------------------------------------------------------------------ *
 * 5. Real contribution heatmaps 2022–2026
 * ------------------------------------------------------------------ */
const YEARS = [2022, 2023, 2024, 2025, 2026].map((year) => ({
  year,
  total: contribTotals[year].toLocaleString("en-US"),
}));

function buildContributions(T) {
  const CELL = 10, GAP = 2, PITCH = CELL + GAP, LEFT = 128, TOP = 96, ROW_H = 92;
  const W = 1000, H = TOP + 5 * ROW_H + 42;
  const months = [[0, "Jan"], [13, "Apr"], [26, "Jul"], [39, "Oct"]]
    .map(([c, m]) => `<text x="${LEFT + c * PITCH}" y="78" class="m">${m}</text>`).join("");
  let out = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Contribution history from 2022 to 2026: ${YEARS.map((y) => y.total).join(", ")} contributions">
${baseStyle(T)}
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="${T.bg}" stroke="${T.border}"/>
<text x="24" y="38" font-size="20" font-weight="600" letter-spacing="-.3">contribution history</text>
<text x="976" y="38" class="m" text-anchor="end">public contributions · 2022–2026</text>
<line x1="24" y1="52" x2="976" y2="52" stroke="${T.rule}"/>
${months}`;
  YEARS.forEach(({ year, total }, yi) => {
    const y0 = TOP + yi * ROW_H;
    out += `\n<text x="24" y="${y0 + 30}" font-size="16" font-weight="600">${year}</text><text x="24" y="${y0 + 48}" class="m">contributions</text>`;
    out += `<text x="976" y="${y0 + 34}" font-size="16" font-weight="600" text-anchor="end">${total}</text>`;
    out += `<line x1="24" y1="${y0 + 72}" x2="976" y2="${y0 + 72}" stroke="${T.rule}" opacity=".6"/>`;
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 53; c++) {
        const lvl = +contribGrid[yi][r][c];
        out += `<rect x="${LEFT + c * PITCH}" y="${y0 + r * PITCH}" width="${CELL}" height="${CELL}" rx="2" fill="${T.levels[lvl]}"/>`;
      }
    }
  });
  const ly = TOP + 5 * ROW_H + 12;
  const legend = T.levels.map((col, i) => `<rect x="${946 - (5 - i) * PITCH}" y="${ly - 9}" width="${CELL}" height="${CELL}" rx="2" fill="${col}"/>`).join("");
  out += `\n<text x="24" y="${ly}" class="m">from github's public contribution calendar — imported history, note below</text>`;
  out += `<text x="${946 - 5 * PITCH - 6}" y="${ly}" class="m" text-anchor="end">Less</text>${legend}<text x="976" y="${ly}" class="m" text-anchor="end">More</text>`;
  return out + "\n</svg>";
}

/* ------------------------------------------------------------------ *
 * Write all pairs
 * ------------------------------------------------------------------ */
fs.mkdirSync(ASSETS, { recursive: true });
let count = 0;
const write = (name, content) => {
  fs.writeFileSync(path.join(ASSETS, name), content, "utf8");
  count++;
};

for (const [theme, T] of Object.entries(THEMES)) {
  write(`graph-${theme}.svg`, buildGraph(T));
  write(`stack-${theme}.svg`, buildStack(T));
  write(`stats-${theme}.svg`, buildStats(T));
  write(`languages-${theme}.svg`, buildLanguages(T));
  write(`contributions-${theme}.svg`, buildContributions(T));
  for (const w of WORK) write(`work-${w.slug}-${theme}.svg`, buildWork(w, T));
}
console.log(`✓ wrote ${count} SVGs to assets/ (${Object.keys(THEMES).length} themes)`);
