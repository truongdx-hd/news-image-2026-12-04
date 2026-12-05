// Builds page.html (one 1024x1024 page with inline SVG) from data/stories.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = import.meta.dirname;
const stories = JSON.parse(readFileSync(join(dir, 'data/stories.json'), 'utf8'));
const S = Object.fromEntries(stories.map((s) => [s.rank, s]));
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------- confidence badges ----------
const STATUS = {
  confirmed: { l: 'C', c: '#2d7a4b', w: 'confirmed' },
  official: { l: 'O', c: '#2b5ea7', w: 'official' },
  reported: { l: 'R', c: '#a86c12', w: 'reported' },
  claim: { l: '?', c: '#c8102e', w: 'claim' },
};
const badge = (rank) => {
  const st = STATUS[S[rank].status];
  return `<span class="b" style="background:${st.c}">${st.l}</span>`;
};
const legendBadge = (k) => `<span class="lg"><span class="b" style="background:${STATUS[k].c}">${STATUS[k].l}</span>${STATUS[k].w}</span>`;

// ---------- world map (own simplified outlines, lon/lat) ----------
const LAND = [
  // North America
  [[-165,68],[-156,71],[-140,70],[-128,70],[-115,68],[-95,70],[-85,70],[-80,64],[-90,57],[-82,53],[-78,58],[-70,60],[-64,58],[-56,52],[-60,47],[-66,45],[-70,42],[-74,40],[-76,35],[-81,31],[-80,26],[-82,28],[-85,30],[-90,29],[-97,27],[-97,22],[-94,18],[-90,21],[-87,21],[-88,16],[-84,15],[-83,10],[-79,9],[-80,7],[-85,10],[-92,14],[-100,17],[-106,23],[-110,27],[-113,31],[-115,30],[-110,23],[-114,27],[-117,32],[-121,35],[-124,40],[-124,46],[-123,49],[-130,54],[-135,58],[-142,60],[-150,61],[-155,58],[-162,58],[-165,62]],
  [[-55,60],[-45,60],[-40,65],[-22,70],[-20,77],[-30,83],[-55,82],[-70,78],[-58,75],[-52,68]],
  [[-85,22],[-80,23.2],[-74,20],[-78,20],[-82,22]],
  [[-74.5,19.8],[-68.5,19.5],[-69,18.2],[-74,18.3]],
  // South America
  [[-80,9],[-72,12],[-62,11],[-52,5],[-50,0],[-44,-2],[-35,-5],[-35,-9],[-39,-14],[-40,-22],[-48,-26],[-53,-34],[-58,-35],[-57,-39],[-65,-41],[-65,-46],[-68,-51],[-70,-55],[-74,-52],[-74,-45],[-73,-37],[-71,-30],[-70,-18],[-76,-14],[-81,-6],[-80,-1],[-77,4],[-78,8]],
  // Eurasia
  [[-9,37],[-9,43],[-2,43.5],[-4,48],[2,51],[5,53],[8,54],[14,54],[20,54.5],[21,57],[24,57.5],[24,59.5],[30,60],[38,64],[44,66],[44,68],[60,69],[70,73],[80,73],[100,77],[112,74],[130,71],[140,72],[160,70],[170,70],[180,68],[180,65],[170,60],[163,58],[156,51],[157,58],[150,59],[140,58],[136,54],[141,52],[140,48],[135,43],[130,42],[129,36],[126,35],[126,38],[125,40],[121,40],[122,37],[119,35],[121,31],[122,29],[119,25],[114,22],[110,21],[108,22],[106,19],[109,15],[109,11],[105,9],[103,10],[100,13],[99,9],[103,2],[101,3],[98,8],[98,15],[94,17],[92,22],[90,22],[86,20],[80,15],[80,10],[77,8],[73,17],[72,21],[67,24],[61,25],[57,26],[56,27],[52,28],[48,30],[50,26],[52,24],[56,26],[59,22],[55,17],[52,16],[45,13],[43,13],[39,21],[35,28],[34.5,29.5],[33,28],[32.5,30],[32,31],[34,31.5],[35,33],[36,36],[32,36.5],[28,36.7],[26.5,38.5],[26,40],[23,40],[24,38],[22,37],[20,40],[19,42],[13,45.5],[12.5,44],[16,41],[18,40],[16,38],[15.6,38],[12,42],[9,44],[6,43],[3,43],[3,42],[0,39],[-1,37],[-5,36]],
  // Scandinavia + Finland
  [[5,58],[8,58],[11,59],[12.5,56],[16,56],[19,60],[17,62],[22,65.5],[25,65],[21.5,63],[21.5,61],[23,60],[30,60.5],[32,64],[33,67],[40,67],[42,68],[33,69.5],[28,71],[20,70],[14,67],[5,62]],
  [[-5,50],[1,51],[2,53],[-1,55],[-2,57],[-3,58.6],[-6,58],[-5,55],[-3,54],[-5,52]],
  [[-10,52],[-6,52],[-6,55],[-8,55.3],[-10,54]],
  [[-24,64],[-22,66],[-15,66.5],[-13,65],[-18,63.5]],
  // Africa
  [[-17,21],[-16,28],[-10,30],[-9,33],[-6,36],[0,36],[10,37],[11,34],[20,31],[30,31.5],[32.5,31.3],[32.5,30],[33,28],[35,24],[38,18],[43,12],[51,12],[45,2],[40,-3],[40,-10],[40,-15],[35,-20],[35,-25],[32,-29],[28,-33],[20,-35],[18,-32],[15,-27],[12,-18],[13,-12],[9,-1],[9,4],[5,6],[-2,5],[-8,4.5],[-13,8],[-17,14]],
  [[44,-25],[47,-25],[50,-15],[49,-12],[44,-17]],
  [[80,10],[82,7],[81,6],[80,8]],
  // East / South-East Asia islands
  [[130,31],[132,34],[135,34],[140,35],[141,38],[142,40],[140,41],[139,38],[136,37],[132,35],[130,33]],
  [[140,42],[143,42],[145,44],[142,45.5]],
  [[120,22],[121.5,25],[122,24],[120.5,22]],
  [[120,18],[122,18],[124,13],[126,8],[125,6],[122,7],[121,13],[120,15]],
  [[109,2],[111,-3],[116,-4],[119,1],[117,7],[113,3]],
  [[95,5],[98,4],[104,-2],[106,-6],[102,-4],[96,2]],
  [[105,-6],[114,-7],[114,-8.5],[106,-7.5]],
  [[119,-5.5],[121,-2],[125,1.5],[121,0],[120,1],[119,-3]],
  [[131,-1],[135,-3],[141,-2],[147,-6],[150,-10],[146,-8],[141,-9],[138,-8],[135,-4],[132,-3]],
  // Australia / NZ
  [[114,-22],[114,-34],[118,-35],[124,-33],[131,-31],[135,-35],[138,-35],[140,-38],[146,-39],[150,-37],[153,-31],[153,-25],[146,-19],[145,-15],[142,-11],[141,-17],[136,-15],[137,-12],[132,-11],[129,-15],[125,-14],[122,-18]],
  [[172.5,-34.5],[175,-37],[178,-38],[175,-41.5],[173,-40.5]],
  [[172,-41],[174,-41.5],[171,-44.5],[167,-46.3],[169,-43.5]],
];
const WATER = [
  [[28,41.5],[28,44],[30,46],[33,45],[36,45],[38,47],[39,44],[41.5,41.5],[36,41.5],[31,41]],
  [[47,45],[50,46.5],[53,45],[51,42],[54,41],[54,37],[51,36.5],[49,38],[49.5,40.5],[47,43]],
];
const MAP = { w: 470, h: 172, lon0: -125, lon1: 160, lat0: 70, lat1: -42 };
const px = (lon) => ((lon - MAP.lon0) / (MAP.lon1 - MAP.lon0)) * MAP.w;
const py = (lat) => ((MAP.lat0 - lat) / (MAP.lat0 - MAP.lat1)) * MAP.h;
const poly = (pts) => 'M' + pts.map(([a, b]) => `${px(a).toFixed(1)},${py(b).toFixed(1)}`).join('L') + 'Z';

// approximate story locations (lon, lat); rank 33 has no location in the data
const LOC = {
  1:[56.3,26.5],2:[-77,38.9],3:[30.5,50.4],4:[138,-4],5:[119.5,26.7],6:[2.35,48.85],7:[-74,40.7],8:[35.2,31.8],9:[35.5,33.9],10:[34.4,31.4],
  11:[11,35.5],12:[-112,33.4],13:[127,37.5],14:[-77.5,38.5],15:[37.6,55.7],16:[43.3,54.9],17:[-82.4,23.1],18:[121,14.6],19:[16.4,48.2],20:[151.2,-33.9],
  21:[-47.9,-15.8],22:[-76.5,39.3],23:[92.2,22.2],24:[96.2,16.8],25:[114.2,22.3],26:[6.1,46.2],27:[-77.2,38.6],29:[-84.4,33.7],30:[-98.5,29.4],
  31:[-76.5,3.4],32:[69.2,41.3],34:[34.8,31],35:[36.3,33],36:[161,56.6],37:[72.9,19],38:[47.5,-19],
};
const LEAD_RANKS = [1, 2, 3];
function mapSvg() {
  let s = `<svg viewBox="0 0 ${MAP.w} ${MAP.h}" width="${MAP.w}" height="${MAP.h}" xmlns="http://www.w3.org/2000/svg">`;
  s += `<rect width="${MAP.w}" height="${MAP.h}" rx="8" fill="#d6e3ec"/>`;
  // faint graticule
  for (const lat of [40, 20, 0, -20]) s += `<line x1="0" x2="${MAP.w}" y1="${py(lat)}" y2="${py(lat)}" stroke="#c3d3df" stroke-width="${lat === 0 ? 1.2 : 0.7}"/>`;
  s += `<g fill="#f5efe1" stroke="#a99d82" stroke-width=".8" stroke-linejoin="round">${LAND.map((p) => `<path d="${poly(p)}"/>`).join('')}</g>`;
  s += `<g fill="#d6e3ec" stroke="#a99d82" stroke-width=".6">${WATER.map((p) => `<path d="${poly(p)}"/>`).join('')}</g>`;
  for (const [r, [lon, lat]] of Object.entries(LOC)) {
    if (LEAD_RANKS.includes(+r)) continue;
    s += `<circle cx="${px(lon).toFixed(1)}" cy="${py(lat).toFixed(1)}" r="4" fill="#c8102e" stroke="#fff" stroke-width="1.2"/>`;
  }
  // numbered lead markers, nudged so they do not hide each other
  const nudge = { 1: [10, 6], 2: [-12, -4], 3: [-6, -12] };
  LEAD_RANKS.forEach((r, i) => {
    const [lon, lat] = LOC[r];
    const x = px(lon), y = py(lat), [dx, dy] = nudge[r];
    s += `<line x1="${x}" y1="${y}" x2="${x + dx}" y2="${y + dy}" stroke="#1b1d22" stroke-width="1.5"/>`;
    s += `<circle cx="${x}" cy="${y}" r="3" fill="#1b1d22"/>`;
    s += `<circle cx="${x + dx}" cy="${y + dy}" r="10" fill="#1b1d22" stroke="#fff" stroke-width="1.6"/>`;
    s += `<text x="${x + dx}" y="${y + dy + 5.5}" text-anchor="middle" font-family="Impact" font-size="15" fill="#fff">${i + 1}</text>`;
  });
  s += `<text x="10" y="${MAP.h - 10}" font-size="11" font-weight="700" letter-spacing="1.2" fill="#4c5a66">WHERE IT HAPPENED</text>`;
  s += `<g transform="translate(${MAP.w - 112},${MAP.h - 14})"><circle cx="5" cy="-4" r="4" fill="#c8102e" stroke="#fff" stroke-width="1.2"/><text x="14" y="0" font-size="11" fill="#4c5a66">= one story</text></g>`;
  return s + '</svg>';
}

// ---------- illustrations (hand-written SVG) ----------
const badgeNum = (n) => `<circle cx="20" cy="20" r="14" fill="#c8102e" stroke="#fff" stroke-width="2"/><text x="20" y="27.5" text-anchor="middle" font-family="Impact" font-size="21" fill="#fff">${n}</text>`;

function artHormuz() {
  let trail = '';
  for (let i = 0; i < 11; i++) trail += `<circle cx="${98 + i * 15}" cy="${1 + i * 0.4}" r="${3 + i * 1.1}" fill="#7d838c" opacity="${(0.75 - i * 0.05).toFixed(2)}"/>`;
  return `<svg viewBox="0 0 324 158" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="hzS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fbde0"/><stop offset="1" stop-color="#e2eef6"/></linearGradient>
<linearGradient id="hzW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f86b5"/><stop offset="1" stop-color="#1b4a74"/></linearGradient></defs>
<rect width="324" height="158" fill="url(#hzS)"/>
<path d="M186,92 Q214,72 252,77 Q290,64 324,69 L324,92 Z" fill="#c4ad7f"/>
<path d="M0,92 L0,75 Q22,67 44,74 Q64,69 86,81 L98,92 Z" fill="#b9a273"/>
<text x="290" y="88" font-size="11" font-weight="800" letter-spacing="1.5" fill="#5b4a2a" text-anchor="middle">IRAN</text>
<text x="40" y="88" font-size="11" font-weight="800" letter-spacing="1.5" fill="#5b4a2a" text-anchor="middle">OMAN</text>
<rect y="92" width="324" height="66" fill="url(#hzW)"/>
<g stroke="#fff" stroke-opacity=".35" stroke-width="1.4" fill="none"><path d="M20,108 q6,-4 12,0 t12,0"/><path d="M80,138 q6,-4 12,0 t12,0"/><path d="M250,112 q6,-4 12,0 t12,0"/><path d="M26,146 q6,-4 12,0 t12,0"/><path d="M290,132 q6,-4 12,0 t12,0"/></g>
<text x="316" y="151" font-size="11" font-weight="700" letter-spacing="1.2" fill="#fff" fill-opacity=".9" text-anchor="end">STRAIT OF HORMUZ</text>
<g transform="translate(214,58) rotate(-25) scale(.8)">
${trail}
<path d="M80,2 L96,2 L100,8 L86,8 Z" fill="#59626d"/>
<path d="M0,0 L14,-4 L26,-6 Q34,-15 46,-8 L68,-7 L82,-31 L90,-31 L89,-7 L94,-5 L94,3 L60,5 L30,8 L24,3 L12,2 Z" fill="#8d98a5" stroke="#3c434c" stroke-width="1.4" stroke-linejoin="round"/>
<path d="M26,-6 Q34,-15 46,-8 Z" fill="#cfe6f5" stroke="#3c434c" stroke-width="1"/>
<path d="M40,2 L72,2 L86,13 L58,13 Z" fill="#6d7884" stroke="#3c434c" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M94,-5 L99,-4 L99,2 L94,3 Z" fill="#3c434c"/>
</g>
<g transform="translate(96,30)">
<path d="M-28,0 Q0,-34 28,0 Q21,-6 14,0 Q7,-6 0,0 Q-7,-6 -14,0 Q-21,-6 -28,0 Z" fill="#f26b2a" stroke="#8a3410" stroke-width="1.2"/>
<path d="M-14,0 Q-7,-6 0,0 Q-2,-20 0,-27 Q-12,-24 -14,0 Z" fill="#fff" opacity=".85"/>
<g stroke="#3a3a3a" stroke-width=".9"><line x1="-28" y1="0" x2="0" y2="38"/><line x1="-14" y1="0" x2="0" y2="38"/><line x1="14" y1="0" x2="0" y2="38"/><line x1="28" y1="0" x2="0" y2="38"/></g>
<circle cx="0" cy="41.5" r="3.6" fill="#2b2f36"/>
<path d="M-3,45 L3,45 L3,55 L5,62 L2,62 L0,56 L-2,62 L-5,62 L-3,55 Z" fill="#4f6b3a" stroke="#2b2f36" stroke-width=".8"/>
</g>
<g transform="translate(150,126)">
<path d="M28,-1 L62,5 M30,2 L58,10" stroke="#fff" stroke-opacity=".7" stroke-width="1.6"/>
<path d="M-32,-8 L30,-8 L36,-2 L28,2 L-26,2 Z" fill="#2f3842" stroke="#11161b" stroke-width="1"/>
<path d="M-14,-8 L10,-8 L5,-17 L-10,-17 Z" fill="#9aa6b1" stroke="#11161b" stroke-width="1"/>
<line x1="-2" y1="-17" x2="-2" y2="-27" stroke="#11161b" stroke-width="1.6"/><circle cx="-2" cy="-28" r="2.6" fill="#e9eef2" stroke="#11161b"/>
<text x="0" y="17" font-size="10.5" font-weight="700" fill="#fff" text-anchor="middle">unmanned boat</text>
</g>
${badgeNum(1)}
</svg>`;
}

function artJobs() {
  return `<svg viewBox="0 0 324 158" xmlns="http://www.w3.org/2000/svg">
<rect width="324" height="158" fill="#fbf7ee"/>
<text x="42" y="25" font-size="12" font-weight="800" letter-spacing="1.2" fill="#55595f">US NOVEMBER JOBS REPORT</text>
<g stroke="#e3dccd" stroke-width="1"><line x1="24" x2="232" y1="54" y2="54"/><line x1="24" x2="232" y1="130" y2="130"/></g>
<rect x="44" y="56" width="56" height="36" fill="#eef0f2" stroke="#6f7680" stroke-width="2" stroke-dasharray="5 4"/>
<text x="72" y="79" font-size="12" font-weight="700" fill="#6f7680" text-anchor="middle">a gain</text>
<text x="72" y="49" font-size="11" font-weight="800" letter-spacing="1" fill="#6f7680" text-anchor="middle">FORECAST</text>
<rect x="116" y="92" width="56" height="36" fill="#c8102e"/>
<text x="144" y="145" font-size="11" font-weight="800" letter-spacing="1" fill="#c8102e" text-anchor="middle">ACTUAL</text>
<line x1="24" x2="232" y1="92" y2="92" stroke="#23262b" stroke-width="2.2"/>
<text x="16" y="96" font-size="12" font-weight="700" fill="#23262b" text-anchor="middle">0</text>
<text x="178" y="121" font-family="Impact" font-size="29" fill="#c8102e">−6,000</text>
<g transform="translate(284,6)" fill="#3b4456">
<rect x="-19" y="28" width="38" height="44" rx="9"/>
<rect x="-3" y="70" width="6" height="9"/>
<rect x="-27" y="77" width="54" height="10" rx="5"/>
<path d="M-24,77 L-24,64 L-15,64 M24,77 L24,64 L15,64" stroke="#3b4456" stroke-width="3.5" fill="none" stroke-linecap="round"/>
<rect x="-3.5" y="87" width="7" height="14"/>
<path d="M0,101 L-21,110 M0,101 L21,110 M0,101 L-8,113 M0,101 L8,113" stroke="#3b4456" stroke-width="4" stroke-linecap="round"/>
<circle cx="-21" cy="112" r="3.2"/><circle cx="21" cy="112" r="3.2"/><circle cx="-8" cy="115" r="3.2"/><circle cx="8" cy="115" r="3.2"/>
</g>
<text x="270" y="141" font-size="11" font-weight="700" fill="#55595f" text-anchor="middle">jobless rate 4.0%</text>
${badgeNum(2)}
</svg>`;
}

function onion(cx, y, sz = 1) {
  const k = (v) => (v * sz).toFixed(1);
  return `<path d="M${cx - 7 * sz},${y} C${cx - 10 * sz},${y - 8 * sz} ${cx - 3 * sz},${y - 12 * sz} ${cx},${y - 19 * sz} C${cx + 3 * sz},${y - 12 * sz} ${cx + 10 * sz},${y - 8 * sz} ${cx + 7 * sz},${y} Z" fill="#e3b23c"/><line x1="${cx}" y1="${y - 19 * sz}" x2="${cx}" y2="${y - 26 * sz}" stroke="#e3b23c" stroke-width="1.4"/><line x1="${cx - 3}" y1="${y - 23 * sz}" x2="${cx + 3}" y2="${y - 23 * sz}" stroke="#e3b23c" stroke-width="1.2"/>`;
}
function artKyiv() {
  let stars = '';
  [[60,14],[96,30],[150,12],[190,26],[226,10],[300,18],[262,34],[120,44],[20,52]].forEach(([x, y]) => (stars += `<circle cx="${x}" cy="${y}" r="1" fill="#fff" opacity=".7"/>`));
  let win = '';
  [[4,124],[12,132],[28,110],[30,124],[50,130],[58,136],[206,108],[214,120],[230,116],[240,128],[248,104]].forEach(([x, y]) => (win += `<rect x="${x}" y="${y}" width="4" height="5" fill="#ffd27a" opacity=".85"/>`));
  return `<svg viewBox="0 0 324 158" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="kyS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060b1f"/><stop offset=".65" stop-color="#22325e"/><stop offset="1" stop-color="#4a5a8c"/></linearGradient>
<radialGradient id="kyG"><stop offset="0" stop-color="#ffd27a" stop-opacity=".95"/><stop offset=".45" stop-color="#ff7a1a" stop-opacity=".55"/><stop offset="1" stop-color="#ff5a00" stop-opacity="0"/></radialGradient>
<linearGradient id="kyM" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb347" stop-opacity="0"/><stop offset="1" stop-color="#ffe7b0"/></linearGradient></defs>
<rect width="324" height="158" fill="url(#kyS)"/>
${stars}
<polygon points="74,158 34,0 54,0" fill="#dfe8ff" opacity=".12"/>
<polygon points="236,158 246,0 268,0" fill="#dfe8ff" opacity=".12"/>
<circle cx="150" cy="118" r="46" fill="url(#kyG)"/>
<line x1="56" y1="0" x2="140" y2="96" stroke="#ffb347" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>
<line x1="98" y1="0" x2="168" y2="88" stroke="#ffb347" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>
<circle cx="140" cy="96" r="3.4" fill="#fff4d6"/><circle cx="168" cy="88" r="3.4" fill="#fff4d6"/>
<g transform="translate(222,54) rotate(-28)"><path d="M14,0 L34,0" stroke="#9fb0d0" stroke-width="1" stroke-dasharray="3 3"/><path d="M-12,0 L10,-11 L7,0 L10,11 Z" fill="#141a28" stroke="#b8c6e0" stroke-width="1"/></g>
<g fill="#070a14">
<rect x="0" y="118" width="22" height="40"/><rect x="24" y="104" width="16" height="54"/><rect x="42" y="124" width="26" height="34"/>
<rect x="96" y="112" width="50" height="46"/><rect x="113" y="98" width="16" height="15"/><rect x="99" y="104" width="10" height="9"/><rect x="133" y="104" width="10" height="9"/>
<rect x="72" y="130" width="22" height="28"/><rect x="148" y="128" width="24" height="30"/>
<rect x="176" y="86" width="16" height="72"/><rect x="179" y="72" width="10" height="15"/>
<rect x="198" y="100" width="22" height="58"/><rect x="222" y="112" width="28" height="46"/><rect x="246" y="98" width="10" height="60"/>
<polygon points="264,158 306,158 298,112 272,112"/>
<path d="M279,112 L282,84 L289,84 L292,112 Z"/><circle cx="285.5" cy="79.5" r="3.6"/>
<path d="M288,86 L300,63" stroke="#070a14" stroke-width="3.2" stroke-linecap="round"/>
<path d="M300,63 L307,34" stroke="#070a14" stroke-width="2.4" stroke-linecap="round"/>
<path d="M283,88 L274,94" stroke="#070a14" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="272" cy="96" rx="5" ry="8"/>
<rect x="0" y="148" width="324" height="10"/>
</g>
${win}
${onion(121, 98, 1.05)}${onion(104, 104, 0.75)}${onion(138, 104, 0.75)}${onion(184, 72, 0.8)}
<text x="316" y="150" font-size="12" font-weight="800" letter-spacing="2" fill="#fff" text-anchor="end">KYIV</text>
${badgeNum(3)}
<rect x="42" y="8" width="132" height="22" rx="4" fill="#fff"/><text x="108" y="23.5" text-anchor="middle" font-size="12" font-weight="800" letter-spacing=".8" fill="#1b1d22">DAY OF MOURNING</text></svg>`;
}

// card icons: 158 x 90
const card = {
  4: () => `<svg viewBox="0 0 158 90"><rect width="158" height="90" fill="#cfe2ec"/>
<path d="M6,40 L20,30 L33,33 L29,42 L44,44 L70,40 L95,47 L117,58 L138,70 L153,78 L147,84 L126,76 L106,72 L94,76 L78,66 L57,62 L43,58 L35,52 L23,50 L12,48 Z" fill="#d9c895" stroke="#9c8a55" stroke-width="1"/>
<line x1="84" y1="44" x2="84" y2="74" stroke="#7a6a3a" stroke-width="1.2" stroke-dasharray="3 2"/>
<g fill="#555" opacity=".85"><circle cx="52" cy="40" r="6"/><circle cx="56" cy="30" r="8"/><circle cx="50" cy="19" r="9"/><circle cx="58" cy="9" r="8"/></g>
<path d="M52,54 c-6,-8 -8,-12 -8,-15 a8,8 0 0 1 16,0 c0,3 -2,7 -8,15z" fill="#c8102e" stroke="#fff" stroke-width="1.2"/><circle cx="52" cy="39.5" r="3" fill="#fff"/>
<text x="10" y="80" font-size="10.5" font-weight="800" letter-spacing="1" fill="#5d4f22">PAPUA</text><text x="112" y="56" font-size="10" font-weight="700" fill="#7a6a3a">PNG</text></svg>`,
  5: () => `<svg viewBox="0 0 158 90"><rect width="158" height="90" fill="#e8e2d6"/>
<path d="M0,90 L0,52 Q40,22 86,26 Q132,30 158,54 L158,90 Z" fill="#7f9064"/>
<rect x="49" y="47" width="62" height="43" fill="#b9b2a5" stroke="#6d675c"/>
<path d="M58,90 L58,68 Q80,46 102,68 L102,90 Z" fill="#141414"/>
<ellipse cx="80" cy="80" rx="18" ry="10" fill="#ff8a2a" opacity=".9"/>
<path d="M68,90 Q70,76 75,82 Q78,68 82,80 Q86,70 89,82 Q93,76 93,90 Z" fill="#ffd25a"/>
<g fill="#2d2d2d" opacity=".9"><circle cx="82" cy="46" r="8"/><circle cx="90" cy="36" r="10"/><circle cx="101" cy="25" r="12"/><circle cx="116" cy="14" r="13"/><circle cx="133" cy="7" r="12"/></g>
<rect x="60" y="83" width="16" height="7" fill="#303030"/></svg>`,
  6: () => `<svg viewBox="0 0 158 90"><rect width="158" height="90" fill="#dbe4ec"/><rect y="62" width="158" height="28" fill="#2a4d6e"/>
<polygon points="34,62 108,46 118,70" fill="#fff6bf" opacity=".6"/>
<path d="M58,60 L156,60 L150,76 L64,76 Z" fill="#3d4247"/><rect x="58" y="57" width="98" height="4" fill="#7a2a22"/>
<rect x="134" y="40" width="16" height="18" fill="#e6e6e6" stroke="#3d4247"/><rect x="140" y="32" width="6" height="9" fill="#3d4247"/>
<line x1="72" y1="56" x2="128" y2="56" stroke="#9aa0a6" stroke-width="2"/>
<path d="M4,70 L42,70 L37,80 L9,80 Z" fill="#5b6f86"/><rect x="14" y="62" width="16" height="8" fill="#9bb0c6"/><circle cx="32" cy="64" r="3" fill="#fff6bf"/>
<text x="104" y="72" font-size="9.5" font-weight="800" letter-spacing="1" fill="#d9d9d9" text-anchor="middle">TANKER</text></svg>`,
  7: () => `<svg viewBox="0 0 158 90"><rect width="158" height="90" fill="#fbecec"/>
<g stroke="#ecd2d2"><line x1="0" x2="158" y1="30" y2="30"/><line x1="0" x2="158" y1="55" y2="55"/><line x1="0" x2="158" y1="80" y2="80"/></g>
<g stroke="#262b33" stroke-width="2.4">${[22, 30, 38, 46].map((y) => `<line x1="12" x2="60" y1="${y}" y2="${y}"/>`).join('')}${[24, 32, 40, 48].map((x) => `<line y1="10" y2="58" x1="${x}" x2="${x}"/>`).join('')}</g>
<rect x="18" y="16" width="36" height="36" rx="4" fill="#262b33"/><rect x="26" y="24" width="20" height="20" rx="2" fill="#5a6270"/>
<polyline points="58,34 76,40 88,36 102,54 114,50 140,76" fill="none" stroke="#c8102e" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M146,82 L132,80 L142,70 Z" fill="#c8102e"/></svg>`,
  10: () => {
    let rain = '';
    for (let i = 0; i < 16; i++) rain += `<line x1="${8 + i * 10}" y1="${4 + (i % 3) * 8}" x2="${2 + i * 10}" y2="${18 + (i % 3) * 8}" stroke="#eef3f8" stroke-width="1.3" opacity=".8"/>`;
    return `<svg viewBox="0 0 158 90"><rect width="158" height="90" fill="#8a96a3"/>${rain}
<g stroke="#5f5a52" stroke-width="1.2"><polygon points="12,74 34,40 56,74" fill="#ece7dc"/><polygon points="62,76 88,34 114,76" fill="#f4efe4"/><polygon points="116,74 136,46 156,74" fill="#e2dccf"/></g>
<line x1="88" y1="34" x2="88" y2="76" stroke="#5f5a52"/><line x1="34" y1="40" x2="34" y2="74" stroke="#5f5a52"/>
<rect y="64" width="158" height="26" fill="#7a6447" opacity=".93"/>
<g stroke="#b9a27f" stroke-width="1.4" fill="none"><path d="M10,74 q8,-4 16,0 t16,0"/><path d="M70,82 q8,-4 16,0 t16,0"/><path d="M118,76 q8,-4 16,0 t16,0"/></g></svg>`;
  },
  11: () => `<svg viewBox="0 0 158 90"><rect width="158" height="90" fill="#c7d4df"/><rect y="50" width="158" height="40" fill="#1f4a6a"/>
<path d="M30,56 Q74,26 118,56 Z" fill="#c0392b" stroke="#7a1f16" stroke-width="1.2"/><path d="M42,50 Q74,32 106,50" stroke="#fff" stroke-width="2" fill="none"/>
<path d="M0,56 q10,-6 20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 L158,90 L0,90 Z" fill="#1f4a6a"/>
<g stroke="#9fc0d8" stroke-width="1.3" fill="none" opacity=".8"><path d="M8,72 q8,-4 16,0 t16,0"/><path d="M90,80 q8,-4 16,0 t16,0"/></g>
<circle cx="134" cy="64" r="10" fill="none" stroke="#ff7a00" stroke-width="6"/><circle cx="134" cy="64" r="10" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="7.85 7.85"/></svg>`,
};

// second card row
const svgOpen = '<svg viewBox="0 0 158 90" preserveAspectRatio="xMidYMid slice">';
Object.assign(card, {
  13: () => `${svgOpen}<rect width="158" height="90" fill="#efe6d6"/>
<g transform="rotate(-35 48 44)"><rect x="26" y="24" width="44" height="20" rx="4" fill="#7b4b22"/><rect x="44" y="44" width="8" height="38" rx="3" fill="#a86c32"/></g>
<rect x="12" y="74" width="56" height="8" rx="3" fill="#5a3a1c"/>
<text x="90" y="34" font-family="Impact" font-size="25" fill="#8a8378" text-decoration="line-through">30</text><text x="86" y="62" font-family="Impact" font-size="30" fill="#c8102e">&#8594;23</text><text x="150" y="78" text-anchor="end" font-size="11" font-weight="800" fill="#55504a">YEARS</text></svg>`,
  16: () => `${svgOpen}<rect width="158" height="90" fill="#cdd6de"/><rect y="70" width="158" height="20" fill="#8b8f84"/>
<rect x="26" y="40" width="70" height="30" fill="#6e7681"/><rect x="96" y="52" width="34" height="18" fill="#59616c"/>
<g fill="#e9edf1">${[34, 48, 62, 76].map((x) => `<rect x="${x}" y="48" width="7" height="9"/>`).join('')}</g>
<circle cx="86" cy="38" r="9" fill="#ff8a2a"/><g fill="#3a3a3a"><circle cx="90" cy="28" r="9"/><circle cx="100" cy="18" r="11"/><circle cx="115" cy="11" r="11"/></g>
<path d="M0,70 H158" stroke="#4d5148" stroke-width="1.5" stroke-dasharray="3 5"/><text x="8" y="80" font-size="10.5" font-weight="800" fill="#fff" letter-spacing="1">SAROV</text></svg>`,
  14: () => `${svgOpen}<rect width="158" height="90" fill="#d9d2c3"/><path d="M34,20 h34 l8,8 h48 v54 H34 Z" fill="#e8c77a" stroke="#9a7a30"/>
<g transform="rotate(-9 80 54)"><rect x="44" y="44" width="74" height="20" fill="none" stroke="#c8102e" stroke-width="3"/><text x="81" y="59" text-anchor="middle" font-size="12.5" font-weight="800" fill="#c8102e">SECRET</text></g>
<g fill="#2b2f36">${[132, 139, 146, 153].map((x) => `<rect x="${x}" y="14" width="3" height="66"/>`).join('')}</g></svg>`,
  17: () => {
    let l = '';
    [[46, 34, 12], [64, 48, -20], [38, 54, 30], [80, 36, 8], [58, 62, -8], [96, 56, 24]].forEach(([x, y, a]) => { l += `<rect x="${x}" y="${y}" width="10" height="7" fill="#fff" stroke="#777" stroke-width=".6" transform="rotate(${a} ${x} ${y})"/>`; });
    return `${svgOpen}<rect width="158" height="90" fill="#a9d3ea"/><path d="M84,22 L142,16 L148,10 L152,11 L149,22 L90,29 Z" fill="#59616c"/><path d="M108,22 L94,40 L103,40 L125,22 Z" fill="#454c56"/>${l}
<g>${[[0, 66, '#e58f65'], [28, 72, '#f2c14e'], [54, 68, '#7fb069'], [84, 74, '#5fa8d3'], [112, 66, '#d96c75'], [138, 72, '#f2c14e']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="26" height="${90 - y}" fill="${c}"/>`).join('')}</g><text x="8" y="20" font-size="10.5" font-weight="800" fill="#1b4a66" letter-spacing="1">HAVANA</text></svg>`;
  },
  19: () => `${svgOpen}<rect width="158" height="90" fill="#dfe5d3"/><path d="M12,64 Q14,28 46,28 Q78,28 80,64 Z" fill="#5f6b3c"/><rect x="8" y="62" width="82" height="8" rx="4" fill="#4a5430"/>
<text x="122" y="46" text-anchor="middle" font-family="Impact" font-size="30" fill="#c8102e">6&#8594;9</text><text x="122" y="66" text-anchor="middle" font-size="12" font-weight="800" fill="#33381f">MONTHS</text></svg>`,
  20: () => `${svgOpen}<rect width="158" height="90" fill="#ffd9a0"/><circle cx="34" cy="30" r="17" fill="#f2711c"/><g stroke="#f2711c" stroke-width="3">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<line x1="34" y1="6" x2="34" y2="0" transform="rotate(${a} 34 30)"/>`).join('')}</g>
<rect y="68" width="158" height="22" fill="#2a6f97"/><g fill="#fff" stroke="#9a8f7c"><path d="M62,68 Q68,40 90,68 Z"/><path d="M82,68 Q90,34 114,68 Z"/><path d="M106,68 Q114,46 134,68 Z"/></g><text x="150" y="32" text-anchor="end" font-family="Impact" font-size="28" fill="#a3210f">39&#176;C</text></svg>`,
});

// ---------- content ----------
const LEADS = [
  { rank: 1, art: artHormuz, title: 'US F-16 goes down near the Strait of Hormuz', text: 'An unmanned boat rescued the pilot. The cause is under investigation.', src: 'CBS News, Al Jazeera' },
  { rank: 2, art: artJobs, title: 'US economy unexpectedly loses 6,000 jobs', text: 'November figures missed forecasts of a gain; unemployment fell to 4.0%.', src: 'US Labor Dept data' },
  { rank: 3, art: artKyiv, title: 'Kyiv mourns, then missiles hit again', text: 'Day of mourning for earlier strikes; Friday evening missiles killed at least 2, hurt 12.', src: 'Al Jazeera, city officials' },
];
const CARDS = [
  { rank: 4, title: 'Papua unrest toll reaches 62', text: 'Indonesian police: 54 of the dead were civilians', place: 'Indonesia' },
  { rank: 5, title: 'Tunnel truck fire kills 26 in China', text: 'Fujian expressway, near midnight Friday', place: 'China' },
  { rank: 6, title: '40 nations vow shadow-fleet clampdown', text: 'Paris talks led by France and UK target Russian tankers', place: 'France' },
  { rank: 7, title: 'AI stocks sink: Seoul index falls 5%', text: 'Nikkei −2.7%; Nvidia lost over 7% in New York', place: 'Asia, USA' },
  { rank: 10, title: 'Storms flood Gaza; UN urges aid access', text: 'Guterres asks Israel to remove aid obstacles', place: 'Gaza' },
  { rank: 11, title: 'Migrant boat sinks off Tunisia: 23 dead', text: 'Four children among the dead; 14 rescued', place: 'Tunisia' },
];
const CARDS2 = [
  { rank: 13, title: "Yoon's sentence cut to 23 years", place: 'South Korea' },
  { rank: 14, title: 'John Bolton gets six months in prison', place: 'USA' },
  { rank: 16, title: 'Sarov nuclear-centre blast kills 5', place: 'Russia' },
  { rank: 17, title: 'Mystery plane drops leaflets on Havana', place: 'Cuba' },
  { rank: 19, title: 'Austria lengthens army service', place: 'Austria' },
  { rank: 20, title: 'Sydney swelters: first big heatwave', place: 'Australia' },
];
const LIST = [
  ['AMERICAS', [
    [12, 'TSMC adds $100bn to Arizona chip plans'],
    [21, 'Brazil: 5 of 10 judges back law aiding Bolsonaro'],
    [22, "Nvidia CEO's closed-door testimony released"],
    [27, 'Trump names UN envoy Waltz press secretary'],
    [29, 'CDC: 29.8m Americans lack health insurance'],
    [30, 'ICE officer shoots man in San Antonio'],
    [31, 'Colombia arrests 3 over Cali media bombings'],
  ]],
  ['EUROPE', [
    [15, 'Russia summons UK, French envoys over call', 'call disputed'],
    [26, "ECB's Lagarde to chair World Economic Forum"],
    [36, 'Kamchatka: Shiveluch volcano erupts, 10 km ash'],
  ]],
  ['MIDDLE EAST', [
    [8, 'Eisenkot says he is near govt without Netanyahu'],
    [9, 'Grenade attack hurts 3 soldiers in Beirut'],
    [34, 'Groups: Palestinian detainee died of neglect'],
    [35, 'Israel says it killed 6 gunmen in south Syria'],
  ]],
  ['AFRICA', [
    [38, 'Madagascar seeks arrest of ex-president Rajoelina'],
    [33, 'Cricket: S. Africa’s Pretorius, 20, hits record ton'],
  ]],
  ['ASIA & OCEANIA', [
    [37, "India's central bank lifts key rate to 6.00%"],
    [18, 'Sara Duterte testifies at impeachment trial'],
    [23, 'Bangladesh hill ambush: 4 troops dead'],
    [24, 'Myanmar rallies against UN court ruling'],
    [25, 'Hong Kong: life terms for Abby Choi murder'],
    [32, "Uzbek leader's daughter to head ruling party"],
  ]],
];

// sanity: every story used exactly once
const used = [...LEADS, ...CARDS, ...CARDS2].map((x) => x.rank).concat(LIST.flatMap(([, items]) => items.map((i) => i[0])));
const missing = stories.map((s) => s.rank).filter((r) => !used.includes(r));
if (missing.length || new Set(used).size !== used.length) throw new Error('story coverage problem: ' + missing);

const slice = (svg) => (svg.includes('preserveAspectRatio') ? svg : svg.replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" '));
const listItem = ([r, t, note]) => `<div class="it fit">${badge(r)}<span class="tx">${esc(t)}${note ? ` <i>(${esc(note)})</i>` : ''}</span></div>`;
const group = ([name, items]) => `<div class="grp"><div class="gh">${name}</div>${items.map(listItem).join('')}</div>`;
const cols = [[LIST[0]], [LIST[1], LIST[2]], [LIST[4], LIST[3]]];

const html = `<!doctype html><html><head><meta charset="utf-8"><title>World news, Friday 4 December 2026</title><style>
@font-face{font-family:"Impact";src:url(file:///mnt/c/Windows/Fonts/impact.ttf)}
@font-face{font-family:"Segoe UI";font-weight:100 500;src:url(file:///mnt/c/Windows/Fonts/segoeui.ttf)}
@font-face{font-family:"Segoe UI";font-weight:600 900;src:url(file:///mnt/c/Windows/Fonts/segoeuib.ttf)}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1024px;height:1024px;overflow:hidden;background:#f3eee3;color:#1b1d22;font-family:"Segoe UI",Arial,sans-serif}
.a{position:absolute}
.day{font-family:Impact,"Arial Black",sans-serif;font-size:46px;line-height:50px;color:#c8102e;letter-spacing:1px}
.date{font-family:Impact,"Arial Black",sans-serif;font-size:74px;line-height:80px;letter-spacing:.5px;white-space:nowrap}
.sub{font-size:14.5px;font-weight:800;letter-spacing:1.6px;margin-top:2px;white-space:nowrap}
.legend{display:flex;gap:12px;align-items:center;font-size:12.5px;margin-top:5px;color:#3a3d42;white-space:nowrap}
.lg{display:inline-flex;align-items:center;gap:4px}
.b{display:inline-flex;width:16px;height:16px;border-radius:4px;color:#fff;font-weight:800;font-size:11.5px;line-height:1;align-items:center;justify-content:center;flex:none}
.rule{left:16px;width:992px;height:3px;background:#1b1d22}
.lead svg{height:146px!important}
.leads{left:16px;top:199px;width:992px;display:flex;gap:14px}
.lead{width:321px}
.lead svg{display:block;width:321px;height:157px;border-radius:6px}
.lead h2{font-size:21px;line-height:24px;font-weight:800;margin-top:7px;height:48px;letter-spacing:-.2px}
.lead p{font-size:13px;line-height:17px;margin-top:3px;color:#33363b;height:34px}
.src{display:flex;gap:6px;align-items:center;font-size:12px;color:#55595f;margin-top:4px;white-space:nowrap}
.cards{left:16px;top:462px;width:992px;display:flex;gap:9px}
.card{width:158px;background:#fffdf7;border:1px solid #d6cdbb;border-radius:6px;overflow:hidden;height:196px}
.card svg{display:block;width:156px;height:89px}
.card h3{font-size:14.5px;line-height:17.5px;font-weight:800;padding:6px 7px 0;height:41px}
.card p{font-size:12px;line-height:15px;color:#3a3d42;padding:2px 7px 0;height:32px}
.card .src{padding:0 7px;margin-top:6px;font-size:11.5px}
.card svg{height:72px}
.card{height:172px}.card .src{margin-top:3px}
.cards2{top:640px}.cards2 .card{height:139px}.cards2 svg{height:72px}.cards2 .src{margin-top:3px}.cards2 .tx{max-width:122px;overflow:hidden}
.sec{left:16px;top:784px;width:992px;font-size:12.5px;font-weight:800;letter-spacing:2px;color:#1b1d22;display:flex;align-items:center;gap:10px}
.sec:after{content:"";flex:1;height:2px;background:#1b1d22}
.cols{left:16px;top:802px;width:992px;display:flex;gap:20px}
.col{width:317px}
.gh{font-size:12px;font-weight:800;letter-spacing:1.6px;color:#c8102e;border-bottom:1px solid #cbbfa8;padding-bottom:1px;margin:1px 0 1px}
.it{display:flex;gap:6px;align-items:center;font-size:14px;line-height:19px;height:19.5px;white-space:nowrap;overflow:hidden}
.it i{font-style:normal;color:#77706a;font-size:12px}
.note{margin-top:5px;font-size:12px;line-height:16px;color:#4a4d52;border-top:1px solid #cbbfa8;padding-top:3px}
</style></head><body>
<div class="a" style="left:16px;top:10px;width:520px">
<div class="day">FRIDAY</div>
<div class="date fit">4 DECEMBER 2026</div>
<div class="sub">WORLD NEWS IN ONE PICTURE · ${stories.length} STORIES · 6 CONTINENTS</div>
<div class="legend">${['confirmed', 'official', 'reported', 'claim'].map(legendBadge).join('')}</div>
</div>
<div class="a" style="left:538px;top:12px">${mapSvg()}</div>
<div class="a rule" style="top:192px"></div>
<div class="a leads">${LEADS.map((l) => `<div class="lead">${slice(l.art())}<h2 class="fith">${esc(l.title)}</h2><p class="fith">${esc(l.text)}</p><div class="src">${badge(l.rank)}<span>${STATUS[S[l.rank].status].w} · ${esc(l.src)}</span></div></div>`).join('')}</div>
<div class="a cards">${CARDS.map((c) => `<div class="card">${slice(card[c.rank]())}<h3 class="fith">${esc(c.title)}</h3><p class="fith">${esc(c.text)}</p><div class="src">${badge(c.rank)}<span>${STATUS[S[c.rank].status].w} · ${esc(c.place)}</span></div></div>`).join('')}</div>
<div class="a cards cards2">${CARDS2.map((c) => `<div class="card">${card[c.rank]()}<h3 class="fith">${esc(c.title)}</h3><div class="src">${badge(c.rank)}<span class="tx fit">${STATUS[S[c.rank].status].w} · ${esc(c.place)}</span></div></div>`).join('')}</div>
<div class="a sec">ALSO ON FRIDAY 4 DECEMBER</div>
<div class="a cols">${cols.map((c, i) => `<div class="col">${c.map(group).join('')}${i === 0 ? `<div class="note">Events of 4 Dec or first reported then. Sources: Al Jazeera, AFP, Reuters, CBS, NBC, Business Standard.</div>` : ''}</div>`).join('')}</div>
<script>
// shrink any text that would overflow its box (never clip)
for (const el of document.querySelectorAll('.fit')) { let f = parseFloat(getComputedStyle(el).fontSize); while (el.scrollWidth > el.clientWidth + 1 && f > 9) { f -= 0.5; el.style.fontSize = f + 'px'; } if (f < parseFloat(getComputedStyle(el).fontSize) || el.style.fontSize) document.body.dataset.shrunk = (document.body.dataset.shrunk || '') + '|' + el.textContent.slice(0, 30) + '@' + f; }
for (const el of document.querySelectorAll('.fith')) { let f = parseFloat(getComputedStyle(el).fontSize), lh = parseFloat(getComputedStyle(el).lineHeight); while (el.scrollHeight > el.clientHeight + 1 && f > 9) { f -= 0.5; lh -= 0.5; el.style.fontSize = f + 'px'; el.style.lineHeight = lh + 'px'; } if (el.style.fontSize) document.body.dataset.shrunk = (document.body.dataset.shrunk || '') + '|' + el.textContent.slice(0, 30) + '@' + f; }
</script>
</body></html>`;
writeFileSync(join(dir, 'page.html'), html);
console.log('page.html written,', html.length, 'bytes');
