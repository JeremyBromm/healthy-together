/* Healthy Together — phone-first companion app for Jeremy & Renee */
(() => {
const P = window.PLAN;
const PEOPLE = window.HT_PEOPLE || {};
const SECTIONS = ["Meat & seafood","Produce","Dairy","Bakery","Pantry","Frozen","Snacks","Extras"];
const DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const LONGDAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];

/* ---------- helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const pad = n => String(n).padStart(2, "0");
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse = s => { const [y,m,d] = s.split("-").map(Number); return new Date(y, m-1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate()+n); return x; };
const dayIdx = d => (d.getDay() + 6) % 7;                       // Mon = 0
const mondayOf = d => addDays(d, -dayIdx(d));
const START = parse(P.rotationStart);
const HOME = parse(P.homeDate || P.rotationStart);
const weekIndex = d => Math.floor((mondayOf(d) - START) / (7*864e5) + 0.01);
const cycleWeek = d => ((weekIndex(d) % 2) + 2) % 2;            // 0 = Week 1
const mealFor = d => P.rotation[cycleWeek(d)][dayIdx(d)];
const fmt = d => d.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
const fmtShort = s => parse(s).toLocaleDateString(undefined, { month: "short", day: "numeric" });
const num = v => (v === "" || v == null || isNaN(+v)) ? null : +v;
function toast(msg){ const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 1600); }
function deepMerge(a, b){ const out = { ...(a||{}) }; for (const k in b){ const v = b[k]; out[k] = (v && typeof v === "object" && !Array.isArray(v)) ? deepMerge(out[k], v) : v; } return out; }

/* ---------- storage: Firebase when configured, otherwise this device only ---------- */
const Store = {
  mode: "local", db: null, auth: null, user: null, cache: {}, listeners: {},
  async init(){
    if (!window.FIREBASE_CONFIG) return;
    const base = "https://www.gstatic.com/firebasejs/10.12.2/";
    for (const f of ["firebase-app-compat.js","firebase-auth-compat.js","firebase-firestore-compat.js"]) await loadScript(base + f);
    firebase.initializeApp(window.FIREBASE_CONFIG);
    this.auth = firebase.auth();
    await this.auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
    this.db = firebase.firestore();
    try { await this.db.enablePersistence({ synchronizeTabs: true }); } catch (e) {}
    this.mode = "cloud";
  },
  watch(path, cb){
    (this.listeners[path] ||= []).push(cb);
    if (this.cache[path] !== undefined) { cb(this.cache[path]); return; }
    if (this.mode === "local"){
      this.cache[path] = JSON.parse(localStorage.getItem("ht:" + path) || "{}");
      cb(this.cache[path]);
    } else {
      this.db.doc(path).onSnapshot(snap => {
        this.cache[path] = snap.exists ? snap.data() : {};
        (this.listeners[path] || []).forEach(f => f(this.cache[path]));
      }, err => console.warn(path, err));
    }
  },
  get(path){ return this.cache[path] || {}; },
  async set(path, patch){
    if (this.mode === "local"){
      this.cache[path] = deepMerge(this.cache[path], patch);
      localStorage.setItem("ht:" + path, JSON.stringify(this.cache[path]));
      (this.listeners[path] || []).forEach(f => f(this.cache[path]));
    } else {
      await this.db.doc(path).set(patch, { merge: true });
    }
  },
  async remove(path, field){
    if (this.mode === "local"){
      const c = { ...(this.cache[path] || {}) }; delete c[field]; this.cache[path] = c;
      localStorage.setItem("ht:" + path, JSON.stringify(c));
      (this.listeners[path] || []).forEach(f => f(c));
    } else {
      await this.db.doc(path).update({ [field]: firebase.firestore.FieldValue.delete() });
    }
  }
};
function loadScript(src){ return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }

/* ---------- app state ---------- */
const state = { tab: localStorage.getItem("ht:tab") || "today", shopWeek: null, liftPick: null, pending: false };
const today = () => new Date();
const watched = new Set();
function need(path){ if (!watched.has(path)) { watched.add(path); Store.watch(path, () => scheduleRender()); } return Store.get(path); }
function scheduleRender(){
  const a = document.activeElement;
  if (a && /INPUT|TEXTAREA/.test(a.tagName) && a.closest("#app")) { state.pending = true; return; }
  render();
}
document.addEventListener("focusout", () => setTimeout(() => { if (state.pending) { state.pending = false; scheduleRender(); } }, 50));

/* ---------- plan logic ---------- */
function liftFor(d){
  if (d < START) return null;
  const i = dayIdx(d); const slot = [0,2,4].indexOf(i);
  if (slot < 0) return null;
  const session = weekIndex(d) * 3 + slot;
  return ((session % 2) + 2) % 2 === 0 ? "A" : "B";
}
function stepGoal(d){
  if (d < START) return { j: "20+ min walk", r: "20+ min walk", note: "Build the habit now. Check your phone's Health app for a rough step baseline." };
  const w = weekIndex(d) + 1;
  if (w <= 1) return { j: "Baseline week", r: "Baseline week", note: "Just wear your phone or watch and see where you start." };
  if (w <= 3) return { j: "Baseline + 1–2k", r: "Baseline + 1–2k", note: "A 15-minute walk together after dinner gets you there." };
  if (w <= 5) return { j: "7,000", r: "6,000", note: "Add a 10-minute walk at lunch or a treadmill break." };
  if (w <= 7) return { j: "8,500", r: "7,000", note: "Stretch the after-dinner walk to 25–30 minutes." };
  return { j: "10,000", r: "8,000", note: "Jeremy adds an early walk or treadmill session." };
}
function habitsFor(d){
  const lift = liftFor(d);
  return [
    ["walk", "Walk (after dinner counts)"],
    lift ? ["lift", `Workout ${lift}`] : ["mobility", d < START ? "Mobility routine (12 min)" : "5-minute stretch / mobility"],
    ["protein", "Protein at lunch"],
    ["kitchen", "Kitchen closed by 7:30"],
    ["logged", "Logged in Lose It"]
  ];
}

/* ---------- views ---------- */
function mobilityCard(){
  return `<div class="card"><h2>Daily mobility · about 12 min</h2>
    <div class="small muted" style="margin-bottom:6px">No equipment. Works in a hotel room. Great for a stiff back and shoulders.</div>
    ${P.mobility.map(([n, s, cue]) => `<div class="ex"><div class="row" style="justify-content:space-between"><span class="name">${esc(n)}</span><span class="badge green">${esc(s)}</span></div><div class="cue">${esc(cue)}</div></div>`).join("")}
  </div>`;
}
function beforeCards(d){
  const home = d >= HOME;
  return `<div class="card">
    <h2>${home ? "Prep weekend" : "On the road"}</h2>
    <h3>${home ? "Inventory, shop and prep" : "Meals and workouts start " + fmtShort(P.rotationStart)}</h3>
    <div class="small">${home
      ? "Saturday: pantry and freezer inventory (send it to Claude), then shop for week 1. Sunday: smoke the lunch chicken and prep. Lifting starts Monday."
      : "Until then: a daily walk, the 12-minute mobility routine, and the eating window. Tick them off below."}</div>
  </div>
`;
}
function beforeExtras(d){
  const home = d >= HOME;
  return `${mobilityCard()}
  ${home ? "" : `<div class="card"><h2>Eating on the road</h2><ul class="plain">${P.roadTips.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>`}`;
}

function viewToday(){
  const d = today(), key = ymd(d), meal = mealFor(d), m = P.meals[meal];
  const tomorrow = addDays(d, 1), tm = P.meals[mealFor(tomorrow)];
  const daily = need(`daily/${key}`);
  const lift = liftFor(d), steps = stepGoal(d);
  const before = d < START;
  let tip = "";
  if (/crock/i.test(tm.cook)) tip = `Tomorrow is a crock-pot day (${esc(mealFor(tomorrow))}). Get it going before work.`;
  else if (/smoker/i.test(tm.cook)) tip = "Tomorrow is Smoker Sunday. Rub the pork tenderloin and chicken tonight.";
  else if (/crock/i.test(m.cook)) tip = "Crock-pot day. Start it this morning so dinner's done when work is.";
  const plate = (who, cls, p, txt) => `<div class="plate ${cls}"><b>${who}</b>${esc(txt)}${p ? `<small>~${p[0]} cal · ${p[1]} g protein</small>` : ""}</div>`;
  const hab = habitsFor(d).map(([k, label]) => {
    const extra = k === "walk" ? "" : "";
    return `<div class="lbl">${esc(label)}${extra}</div>
      <div class="cell"><button class="tick j ${daily?.jeremy?.[k] ? "on" : ""}" data-habit="jeremy:${k}">${daily?.jeremy?.[k] ? "✓" : ""}</button></div>
      <div class="cell"><button class="tick r ${daily?.renee?.[k] ? "on" : ""}" data-habit="renee:${k}">${daily?.renee?.[k] ? "✓" : ""}</button></div>`;
  }).join("") + `<div class="lbl">Foundation sets (3×10)</div>
      <div class="cell"><button class="tick j ${daily?.jeremy?.pf ? "on" : ""}" data-habit="jeremy:pf">${daily?.jeremy?.pf ? "✓" : ""}</button></div><div class="cell"></div>`;
  return `
  ${before ? beforeCards(d) : ""}
  <div class="card" ${before ? 'style="display:none"' : ""}>
    <h2>Tonight · Week ${cycleWeek(d)+1}</h2>
    <h3>${esc(meal)}</h3>
    <span class="badge">${esc(m.cook)}</span>
    <div class="plates">${plate("Jeremy", "j", m.j, m.jp)}${plate("Renee", "r", m.r, m.rp)}</div>
    ${tip ? `<div class="note">${tip}</div>` : ""}
  </div>
  <div class="card">
    <h2>Today's wins</h2>
    <div class="habits"><div></div><div class="hd j">Jeremy</div><div class="hd r">Renee</div>${hab}</div>
  </div>
  ${before ? beforeExtras(d) : ""}
  <div class="card" ${before ? 'style="display:none"' : ""}>
    <h2>Move</h2>
    ${lift ? `<div class="row" style="justify-content:space-between"><div><b>Workout ${lift}</b><div class="muted small">30 minutes · short on time? warm-up + first 3</div></div><button class="badge green" data-go="lift" style="border:0">Open</button></div>` : `<b>Rest day from lifting</b><div class="muted small">Walk, stretch, maybe the sauna.</div>`}
    <div style="margin-top:12px" class="grid2"><div><span class="muted small">Jeremy steps</span><div><b>${steps.j}</b></div></div><div><span class="muted small">Renee steps</span><div><b>${steps.r}</b></div></div></div>
    <div class="muted small" style="margin-top:6px">${steps.note}</div>
  </div>
  <div class="card">
    <h2>Eating window</h2>
    <b>${P.window}</b>
    <div class="muted small">Lunch around noon, a planned snack around 3, dinner around 6, optional dessert, then the kitchen closes.</div>
  </div>`;
}

function groceryList(monday){
  const cw = cycleWeek(monday), map = new Map();
  const add = (name, amt, sec, from) => {
    const k = slug(name);
    if (!map.has(k)) map.set(k, { key: k, name, sec, amts: [], from: [] });
    const it = map.get(k); it.amts.push(amt); if (from) it.from.push(from);
  };
  P.everyWeek.forEach(([n,a,s]) => add(n, a, s, "every week"));
  P.rotation[cw].forEach((meal, i) => (P.meals[meal].ing || []).forEach(([n,a,s]) => add(n, a, s, DAYS[i])));
  return [...map.values()];
}
function viewShop(){
  const d = today();
  if (!state.shopWeek) state.shopWeek = dayIdx(d) >= 5 ? "next" : "this";
  const base = mondayOf(d) < START ? START : mondayOf(d);
  const monday = addDays(base, state.shopWeek === "next" ? 7 : 0);
  const wk = ymd(monday), doc = need(`groceries/${wk}`);
  const checks = doc.checks || {}, extras = doc.extras || {};
  const items = groceryList(monday);
  Object.keys(extras).forEach(k => items.push({ key: "x-" + k, name: extras[k], sec: "Extras", amts: [], from: [], extra: k }));
  const total = items.length, done = items.filter(i => checks[i.key]).length;
  const bySec = SECTIONS.map(sec => [sec, items.filter(i => i.sec === sec).sort((a,b) => (!!checks[a.key] - !!checks[b.key]) || a.name.localeCompare(b.name))]).filter(([,l]) => l.length);
  return `
  <div class="seg"><button data-shop="this" class="${state.shopWeek==="this"?"on":""}">This week</button><button data-shop="next" class="${state.shopWeek==="next"?"on":""}">Next week</button></div>
  <div class="card">
    <h2>Week of ${fmtShort(wk)} · rotation week ${cycleWeek(monday)+1}</h2>
    <div class="row" style="justify-content:space-between"><b>${done} of ${total} in the cart</b><button class="x small" data-clear="${wk}" style="font-size:14px">Uncheck all</button></div>
    <div class="progress"><i style="width:${total ? Math.round(done/total*100) : 0}%"></i></div>
    <div class="addrow"><input id="extra" placeholder="Add something else…" enterkeyhint="done"><button data-addextra="${wk}">Add</button></div>
  </div>
  ${bySec.map(([sec, list]) => `<div class="card"><div class="section-title">${sec}</div>
    ${list.map(i => `<div class="item ${checks[i.key] ? "done" : ""}">
      <button class="tick g ${checks[i.key] ? "on" : ""}" data-check="${wk}|${i.key}">${checks[i.key] ? "✓" : ""}</button>
      <div class="txt"><div>${esc(i.name)}</div>${i.amts.length ? `<div class="amt">${esc(i.amts.join(" + "))}${i.from.length ? " · " + esc([...new Set(i.from)].join(", ")) : ""}</div>` : ""}</div>
      ${i.extra ? `<button class="x" data-delextra="${wk}|${i.extra}">×</button>` : ""}
    </div>`).join("")}</div>`).join("")}`;
}

function viewLift(){
  const d = today();
  const pick = state.liftPick || liftFor(d) || "A";
  const lifts = need("shared/lifts");
  return `
  ${d < START ? `<div class="demo" style="background:var(--green-soft);color:var(--green)">Lifting starts Monday, ${fmtShort(P.rotationStart)}. Until then, do the daily mobility routine. The workouts below are a preview.</div>${mobilityCard()}` : ""}
  <div class="seg"><button data-lift="A" class="${pick==="A"?"on":""}">Workout A</button><button data-lift="B" class="${pick==="B"?"on":""}">Workout B</button></div>
  <div class="card">
    <h2>How heavy</h2>
    <div class="small">Pick a weight where the last 2 reps are hard but form stays clean. Hit the top of the rep range on every set? Go up the smallest step next time. Rest 60–90 seconds.</div>
  </div>
  <div class="card"><h2>Warm-up · 5 min</h2><ul class="plain">${P.warmup.map(w => `<li>${esc(w)}</li>`).join("")}</ul></div>
  <div class="card"><h2>Workout ${pick}</h2>
    ${P.workouts[pick].map(([name, sets, cue]) => { const v = lifts[slug(name)] || {}; return `
      <div class="ex"><div class="row" style="justify-content:space-between"><span class="name">${esc(name)}</span><span class="badge green">${esc(sets)}</span></div>
        <div class="cue">${esc(cue)}</div>
        <div class="wts">
          <label class="fld" style="color:var(--j)">Jeremy<input inputmode="text" data-wt="${slug(name)}|jeremy" value="${esc(v.jeremy || "")}" placeholder="e.g. 30 lb"></label>
          <label class="fld" style="color:var(--r)">Renee<input inputmode="text" data-wt="${slug(name)}|renee" value="${esc(v.renee || "")}" placeholder="e.g. 15 lb"></label>
        </div>
        ${v.updated ? `<div class="muted small" style="margin-top:6px">Last moved up ${fmtShort(v.updated)}</div>` : ""}
      </div>`; }).join("")}
  </div>
  ${weekIndex(d) >= 4 ? `<div class="card"><h2>Phase 2</h2><div class="small">You've done four weeks. Time to ask Claude for Phase 2.</div></div>` : ""}`;
}

function lastSaturday(d){ return addDays(d, -((d.getDay() + 1) % 7)); }
function sparkline(entries){
  const pts = [{ d: "start", j: P.people.jeremy.start, r: P.people.renee.start }, ...entries.map(([k,v]) => ({ d: k, j: num(v.jeremy?.weight), r: num(v.renee?.weight) }))];
  if (pts.length < 2) return "";
  const W = 320, H = 90, pad = 8;
  const line = (key, base, goal, color) => {
    const vals = pts.map(p => p[key]);
    const lo = goal, hi = base;
    const xy = vals.map((v, i) => v == null ? null : [pad + i * (W - 2*pad) / (pts.length - 1), pad + (hi - v) / (hi - lo) * (H - 2*pad)]).filter(Boolean);
    return `<polyline fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${xy.map(p => p.join(",")).join(" ")}"/>`;
  };
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="Progress toward goal weights">
    <line x1="${pad}" x2="${W-pad}" y1="${H-pad}" y2="${H-pad}" stroke="var(--line)" stroke-dasharray="4 4"/>
    ${line("j", P.people.jeremy.start, P.people.jeremy.goal, "var(--j)")}${line("r", P.people.renee.start, P.people.renee.goal, "var(--r)")}
  </svg><div class="muted small">Each line runs from start weight (top) toward goal weight (dashed line).</div>`;
}
function viewCheck(){
  const all = need("shared/checkins");
  const sat = ymd(lastSaturday(today()));
  const cur = all[sat] || {};
  const entries = Object.entries(all).filter(([k]) => /^\d{4}-/.test(k)).sort(([a],[b]) => a.localeCompare(b));
  const lost = (who, w) => w == null ? "" : `<span class="muted small"> (${(P.people[who].start - w) >= 0 ? "−" : "+"}${Math.abs(P.people[who].start - w).toFixed(1)})</span>`;
  return `
  <div class="card">
    <h2>Saturday check-in · ${fmtShort(sat)}</h2>
    <div class="small muted">Weigh in after the bathroom, before coffee. Ten minutes, together.</div>
    <div class="grid2" style="margin-top:10px">
      <label class="fld" style="color:var(--j)">Jeremy lb<input inputmode="decimal" id="cj_w" value="${esc(cur.jeremy?.weight ?? "")}"></label>
      <label class="fld" style="color:var(--r)">Renee lb<input inputmode="decimal" id="cr_w" value="${esc(cur.renee?.weight ?? "")}"></label>
      <label class="fld" style="color:var(--j)">Jeremy avg steps<input inputmode="numeric" id="cj_s" value="${esc(cur.jeremy?.steps ?? "")}"></label>
      <label class="fld" style="color:var(--r)">Renee avg steps<input inputmode="numeric" id="cr_s" value="${esc(cur.renee?.steps ?? "")}"></label>
    </div>
    <label class="fld" style="margin-top:10px">What went well<textarea id="c_win">${esc(cur.win || "")}</textarea></label>
    <label class="fld" style="margin-top:10px">One tweak for next week<textarea id="c_tweak">${esc(cur.tweak || "")}</textarea></label>
    <button class="btn" data-savecheck="${sat}">Save check-in</button>
  </div>
  <div class="card"><h2>Progress</h2>${sparkline(entries) || `<div class="small muted">Your first check-in starts the chart.</div>`}</div>
  ${entries.length ? `<div class="card"><h2>History</h2><table><tr><th>Date</th><th style="color:var(--j)">Jeremy</th><th style="color:var(--r)">Renee</th></tr>
    ${entries.slice().reverse().map(([k, v]) => `<tr><td>${fmtShort(k)}</td><td>${v.jeremy?.weight ?? "–"}${lost("jeremy", num(v.jeremy?.weight))}</td><td>${v.renee?.weight ?? "–"}${lost("renee", num(v.renee?.weight))}</td></tr>
      ${v.tweak ? `<tr><td></td><td colspan="2" class="muted small" style="border-top:0;padding-top:0">Tweak: ${esc(v.tweak)}</td></tr>` : ""}`).join("")}
  </table></div>` : ""}`;
}

function viewPlan(){
  const pj = P.people.jeremy, pr = P.people.renee;
  const rot = w => P.rotation[w].map((m, i) => `<tr><td>${DAYS[i]}</td><td>${esc(m)}<div class="muted small">${esc(P.meals[m].cook)}</div></td></tr>`).join("");
  return `
  <div class="card"><h2>Targets</h2><table>
    <tr><th></th><th style="color:var(--j)">Jeremy</th><th style="color:var(--r)">Renee</th></tr>
    <tr><td>Start → goal</td><td>${pj.start} → ${pj.goal}</td><td>${pr.start} → ${pr.goal}</td></tr>
    <tr><td>Calories</td><td>${pj.cal.toLocaleString()}</td><td>${pr.cal.toLocaleString()}</td></tr>
    <tr><td>Protein</td><td>${pj.protein} g</td><td>${pr.protein} g</td></tr>
    <tr><td>Fat</td><td>${pj.fat} g</td><td>${pr.fat} g, spread out</td></tr>
    <tr><td>Carbs</td><td>${pj.carbs} g</td><td>${pr.carbs} g</td></tr>
    <tr><td>Steps (week 8+)</td><td>${pj.steps.toLocaleString()}</td><td>${pr.steps.toLocaleString()}</td></tr>
  </table></div>
  <div class="card"><h2>Two-week rotation</h2><b>Week 1</b><table>${rot(0)}</table><b style="display:block;margin-top:12px">Week 2</b><table>${rot(1)}</table></div>
  <div class="card"><h2>Lunches (prepped Sunday)</h2>${P.lunches.map(([n,j,r]) => `<div class="ex"><div class="name">${esc(n)}</div><div class="small"><span style="color:var(--j)">J:</span> ${esc(j)}<br><span style="color:var(--r)">R:</span> ${esc(r)}</div></div>`).join("")}</div>
  <div class="card"><h2>Snacks</h2><ul class="plain">${P.snacks.map(s => `<li>${esc(s)}</li>`).join("")}</ul><h2 style="margin-top:12px">Desserts</h2><ul class="plain">${P.desserts.map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>
  <div class="card"><h2>Sunday prep · about 90 min</h2><ol class="plain">
    <li>Lunch chicken on the smoker (about 1.5 hrs at 250°F), or the Blackstone if you're short on time. Brown the ground turkey.</li>
    <li>Cook a pot of rice and a batch of potatoes or sweet potatoes.</li>
    <li>Chop the week's vegetables.</li>
    <li>Pack 5 lunches each, labeled J and R.</li>
    <li>Portion snacks and dessert.</li>
    <li>Marinate Monday's and Tuesday's proteins.</li></ol></div>
  <div class="card"><h2>Renee's gallbladder guardrails</h2><ul class="plain">
    <li>Steady loss, about 1 lb a week. No extended fasts.</li>
    <li>Some fat at every meal (about 10–15 g), never a lot at once.</li>
    <li>Watch out for fried food, heavy cream or cheese dishes, and fatty cuts.</li></ul></div>
  <div class="card"><h2>App</h2>
    <div class="small">${Store.mode === "cloud" ? `Signed in as ${esc(Store.user?.email)}. Everything syncs between your devices.` : "Demo mode: saves only on this device until Firebase is connected."}</div>
    ${Store.mode === "cloud" ? `<button class="btn ghost" data-signout>Sign out</button>` : ""}
  </div>`;
}

/* ---------- shell ---------- */
const ICONS = {
  today: '<path d="M4 7h16M4 7v12h16V7M4 7l2-3h12l2 3M9 12h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  shop: '<path d="M3 4h2l2.5 11h11L21 7H6.5M10 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm8 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  lift: '<path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  check: '<path d="M4 19V5M4 19h16M8 15l3-4 3 2 5-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  plan: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
};
const TABS = [["today","Today"],["shop","Groceries"],["lift","Workout"],["check","Check-in"],["plan","Plan"]];
const VIEWS = { today: viewToday, shop: viewShop, lift: viewLift, check: viewCheck, plan: viewPlan };
const TITLES = { today: () => today().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }), shop: () => "Groceries", lift: () => "Workout", check: () => "Check-in", plan: () => "The plan" };

/* ---------- Ask: hand a question, with plan context, to Claude or ChatGPT ---------- */
function whoAmI(){
  const e = (Store.user?.email || "").toLowerCase();
  return Object.keys(PEOPLE).find(k => (PEOPLE[k] || "").toLowerCase() === e) || null;
}
function askContext(q){
  const d = today(), before = d < START, lift = liftFor(d);
  const meal = mealFor(d), m = P.meals[meal];
  const who = whoAmI();
  const lines = [
    "I'm following a shared healthy-living plan with my spouse. Use this context to answer my question briefly and practically.",
    "- Jeremy: 49, 6'0\", 265 lb → goal 200. Targets 2,000 cal, 180 g protein. Some lower back and shoulder stiffness.",
    "- Renee: 46, 5'9\", about 195 lb → goal 145. Targets 1,500 cal, 125 g protein, about 50 g fat spread across meals. Occasional gallbladder flare-ups: steady loss, some fat at every meal but never a lot at once, no extended fasts, avoid fried or heavy cream/cheese dishes.",
    "- Eating window 11:30 AM–7:30 PM. Same dinners, different portions. Jeremy cooks on a Blackstone, gas grill and pellet smoker; also crock-pot and air fryer.",
    "- Tastes: Jeremy loves steak and Italian, no Brussels sprouts, weakness for potato chips. Renee loves Mexican, has a sweet tooth, no steak, no broccoli or most green vegetables (salad veggies, green beans and zucchini are OK).",
    "- Home gym: half rack with dual cables, bench with leg extension/curl, barbell, dumbbells 5–25 lb plus adjustables, bands, treadmill, sauna, cold plunge.",
    before
      ? `- Right now: traveling until ${fmtShort(P.homeDate)}; meals and lifting start ${fmtShort(P.rotationStart)}. Doing daily walks and a 12-minute mobility routine.`
      : `- Tonight's dinner: ${meal} (${m.cook}). Jeremy's plate: ${m.jp}. Renee's plate: ${m.rp}.`,
    lift ? `- Today's workout ${lift}: ${P.workouts[lift].map(x => x[0] + " " + x[1]).join("; ")}.` : "",
    who ? `- I'm ${P.people[who].name}.` : "",
    "",
    "My question: " + q.trim()
  ];
  return lines.filter(Boolean).join("\n");
}
const ASK_CHIPS = [
  "Give me a swap for tonight's dinner",
  "Snack ideas under 200 calories",
  "We're eating out at ___. What should we order?",
  "How do I do ___ with good form?",
  "I'm sore today. Should I still work out?"
];
function askSheet(){
  const who = whoAmI();
  const renee = who === "renee";
  const claudeBtn = `<button class="btn ${renee ? "ghost" : ""}" data-askgo="claude">Ask Claude</button>`;
  const gptBtn = `<button class="btn ${renee ? "" : "ghost"}" data-askgo="chatgpt">Ask ChatGPT</button>`;
  return `<div class="sheet-bg"><div class="sheet" role="dialog" aria-label="Ask a question">
    <div class="row" style="justify-content:space-between"><h2>Ask a question</h2><button class="x" data-askclose aria-label="Close">×</button></div>
    <div class="small muted">Your plan details go along with it, so you don't have to explain the plan.</div>
    <div class="chips">${ASK_CHIPS.map(c => `<button data-chip="${esc(c)}">${esc(c)}</button>`).join("")}</div>
    <textarea id="askq" placeholder="What do you want to know?">${esc(state.askDraft || "")}</textarea>
    <div class="asks">${renee ? gptBtn + claudeBtn : claudeBtn + gptBtn}</div>
    <button class="btn ghost" data-askcopy>Copy question with plan details</button>
    <div class="small muted" style="margin-top:10px">If the question doesn't appear in the other app, it's also copied. Just paste it in.</div>
  </div></div>`;
}

function render(){
  const y = window.scrollY;
  $("#app").innerHTML = `
    <header><h1>${TITLES[state.tab]()}</h1><div class="sub">Healthy Together · Jeremy &amp; Renee</div>
      <button class="askbtn" data-ask><svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>Ask</button>
      ${Store.mode === "local" ? `<div class="demo">Demo mode: changes save on this device only.</div>` : ""}</header>
    <main>${VIEWS[state.tab]()}</main>
    <nav class="tabs">${TABS.map(([k, l]) => `<button class="${state.tab===k?"on":""}" data-tab="${k}"><svg viewBox="0 0 24 24">${ICONS[k]}</svg>${l}</button>`).join("")}</nav>
    ${state.askOpen ? askSheet() : ""}`;
  window.scrollTo(0, y);
}

function renderLogin(err){
  $("#app").innerHTML = `<div class="login">
    <h1 style="font-size:30px;margin:0 0 4px">Healthy Together</h1>
    <div class="muted" style="margin-bottom:18px">Sign in once on each device.</div>
    <label class="fld">Email<input id="li_e" type="email" autocomplete="username" autocapitalize="none"></label>
    <label class="fld" style="margin-top:10px">Password<input id="li_p" type="password" autocomplete="current-password"></label>
    ${err ? `<div class="demo">${esc(err)}</div>` : ""}
    <button class="btn" id="li_go">Sign in</button></div>`;
  $("#li_go").onclick = async () => {
    try { await Store.auth.signInWithEmailAndPassword($("#li_e").value.trim(), $("#li_p").value); }
    catch (e) { renderLogin("That email or password didn't work."); }
  };
}

/* ---------- events ---------- */
document.addEventListener("click", async e => {
  const t = e.target.closest("button"); if (!t) return;
  const ds = t.dataset;
  if (ds.tab){ state.tab = ds.tab; localStorage.setItem("ht:tab", ds.tab); window.scrollTo(0,0); render(); }
  else if (ds.go){ state.tab = ds.go; render(); window.scrollTo(0,0); }
  else if (ds.habit){
    const [who, k] = ds.habit.split(":"), path = `daily/${ymd(today())}`;
    const cur = !!Store.get(path)?.[who]?.[k];
    await Store.set(path, { [who]: { [k]: !cur } });
  }
  else if (ds.shop){ state.shopWeek = ds.shop; render(); }
  else if (ds.check){
    const [wk, key] = ds.check.split("|"), path = `groceries/${wk}`;
    const cur = !!(Store.get(path).checks || {})[key];
    await Store.set(path, { checks: { [key]: !cur } });
  }
  else if (ds.clear){
    if (confirm("Uncheck everything on this list?")) {
      const path = `groceries/${ds.clear}`, checks = Store.get(path).checks || {};
      const off = {}; Object.keys(checks).forEach(k => off[k] = false);
      await Store.set(path, { checks: off });
    }
  }
  else if (ds.addextra){
    const v = $("#extra").value.trim(); if (!v) return;
    await Store.set(`groceries/${ds.addextra}`, { extras: { [Date.now().toString(36)]: v } });
    toast("Added");
  }
  else if (ds.delextra){
    const [wk, k] = ds.delextra.split("|");
    await Store.remove(`groceries/${wk}`, `extras.${k}`);
    if (Store.mode === "local") { const c = Store.get(`groceries/${wk}`); delete (c.extras||{})[k]; localStorage.setItem(`ht:groceries/${wk}`, JSON.stringify(c)); render(); }
  }
  else if (ds.lift){ state.liftPick = ds.lift; render(); }
  else if (ds.savecheck){
    const entry = {
      jeremy: { weight: num($("#cj_w").value), steps: num($("#cj_s").value) },
      renee: { weight: num($("#cr_w").value), steps: num($("#cr_s").value) },
      win: $("#c_win").value.trim(), tweak: $("#c_tweak").value.trim()
    };
    document.activeElement?.blur();
    await Store.set("shared/checkins", { [ds.savecheck]: entry });
    toast("Check-in saved");
  }
  else if ("signout" in ds){ await Store.auth.signOut(); location.reload(); }
  else if ("ask" in ds){ state.askOpen = true; render(); setTimeout(() => $("#askq")?.focus(), 50); }
  else if ("askclose" in ds){ state.askDraft = $("#askq")?.value || ""; state.askOpen = false; render(); }
  else if (ds.chip){ const q = $("#askq"); q.value = ds.chip; q.focus(); const i = ds.chip.indexOf("___"); if (i >= 0) q.setSelectionRange(i, i + 3); }
  else if (ds.askgo || "askcopy" in ds){
    const q = ($("#askq")?.value || "").trim();
    if (!q) { toast("Type a question first"); return; }
    const text = askContext(q);
    try { navigator.clipboard?.writeText(text); } catch (err) {}
    if (ds.askgo){
      const url = ds.askgo === "claude" ? "https://claude.ai/new?q=" : "https://chatgpt.com/?q=";
      window.open(url + encodeURIComponent(text), "_blank");
    } else toast("Copied. Paste it into Claude or ChatGPT.");
    state.askDraft = ""; state.askOpen = false; render();
  }
});
document.addEventListener("change", async e => {
  const el = e.target;
  if (el.dataset.wt){
    const [ex, who] = el.dataset.wt.split("|");
    await Store.set("shared/lifts", { [ex]: { [who]: el.value.trim(), updated: ymd(today()) } });
    toast("Saved");
  }
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "extra") { e.preventDefault(); $("[data-addextra]")?.click(); } });

/* ---------- start ---------- */
(async () => {
  try { await Store.init(); } catch (e) { console.warn("Firebase failed to load; using demo mode", e); Store.mode = "local"; }
  if (Store.mode === "cloud"){
    Store.auth.onAuthStateChanged(u => {
      Store.user = u;
      if (!u) return renderLogin();
      const allowed = Object.values(PEOPLE).map(s => s.toLowerCase());
      if (allowed.length && !allowed.includes((u.email || "").toLowerCase())) { Store.auth.signOut(); return renderLogin("This app is only for Jeremy and Renee."); }
      render();
    });
  } else render();
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
  // Roll over to the new day if the app stays open past midnight.
  let day = ymd(today());
  setInterval(() => { if (ymd(today()) !== day) { day = ymd(today()); render(); } }, 60000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && ymd(today()) !== day) { day = ymd(today()); render(); } });
})();
})();
