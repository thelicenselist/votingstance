// Safety checks for the Voting Stance page. Run: npm test
// Each rule is proven by also feeding it a fake bad page that must FAIL.
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");

const PAGE = path.join(__dirname, "..", "site", "index.html");
const EXPECTED_ORDER = [
  "U.S. Senator", "U.S. Representative, District 4", "State Senator, District 41",
  "State Representative, District 41A", "Governor and Lieutenant Governor", "Secretary of State",
  "State Auditor", "Attorney General", "School Fund Amendment (statewide)", "Washington County Sheriff",
  "Washington County Attorney", "County Question 1: Land and Water Bond", "Afton Mayor", "Afton City Council",
  "Turn your ballot over", "School Board Member, ISD 834", "Supreme Court and Court of Appeals",
  "District Court Judge 38", "Other District Court seats"];

function load(html) {
  return new Promise(resolve => {
    const dom = new JSDOM(html, { url: "https://votingstance.com/", virtualConsole: new VirtualConsole(), runScripts: "dangerously", pretendToBeVisual: true,
      beforeParse(w) { w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {}; } });
    const errs = [];
    dom.window.addEventListener("error", e => errs.push(e.message));
    setTimeout(() => resolve({ w: dom.window, d: dom.window.document, errs }), 300);
  });
}

// Every candidate's full name and last name. "Bond" alone is skipped because the county
// question is called the "Land and Water Bond"; the full name "Rachel Bond" is still checked.
function nameWords(w) {
  const full = w.eval(`[...RACES.flatMap(r=>r.cands.flatMap(c=>c.name.split(" and "))),...GROUPS.flatMap(g=>(g.seats||[]).map(s=>s[2]))]`);
  const last = full.map(n => n.split(" ").pop());
  return [...new Set([...full, ...last])].filter(n => n !== "Bond");
}
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const found = (words, text) => words.filter(n => new RegExp("(^|[^A-Za-z])" + esc(n) + "($|[^A-Za-z])").test(text));
// Page text with a space between every piece, so a name stuck to a button label is still seen.
function textOf(el) {
  const out = [], walk = el.ownerDocument.createTreeWalker(el, 4);
  while (walk.nextNode()) out.push(walk.currentNode.nodeValue);
  return out.join(" ");
}

async function run(html) {
  const problems = [];
  // Rule 1: no outside files are loaded (privacy: nobody else learns who visits).
  // The one allowed web address in a tag is the canonical tag naming our own site. It loads nothing.
  const htmlNoCanonical = html.replace('<link rel="canonical" href="https://votingstance.com/">', "");
  if (/<(script|link|img|iframe)[^>]+(src|href)=["']https?:/i.test(htmlNoCanonical)) problems.push("loads a file from another website");
  // Rule 8: the page names its one true address, so Google ignores the onrender.com copy.
  if (!html.includes('<link rel="canonical" href="https://votingstance.com/">')) problems.push("missing canonical tag for https://votingstance.com/");
  // Rule 7: hidden parts stay hidden on a real website (Claude's page adds this for us; a website does not).
  if (!/\[hidden\]\{display:none !important\}/.test(html)) problems.push("hidden parts can show: missing [hidden]{display:none !important}");
  // Rule 2: nothing is saved on the device.
  if (/localStorage\.setItem|sessionStorage\.setItem|indexedDB\.open|document\.cookie\s*=/.test(html)) problems.push("saves something on the device");

  const { w, d, errs } = await load(html);
  try {
  d.querySelector("#skipAllBtn").click();
  // Rule 3: every stance with a finding has sources, and no source is missing.
  const broken = w.eval(`RACES.flatMap(r=>r.cands.flatMap(c=>c.issues.filter(x=>x[2]!=="none"&&(!x[3]||!x[3].length||x[3].some(s=>!s))).map(x=>r.id+": "+x[0])))`);
  if (broken.length) problems.push("stances with missing sources: " + broken.join("; "));
  // Rule 4: offices follow the official sample ballot, front then back.
  const order = [...d.querySelectorAll("#races .race h2")].map(h => h.textContent);
  if (JSON.stringify(order) !== JSON.stringify(EXPECTED_ORDER)) problems.push("ballot order changed: " + order.join(" | "));
  // Rule 5: names never appear on the cards or in any deep dive's stances and fact-checks.
  const names = nameWords(w);
  const onCards = found(names, textOf(d.querySelector("#races")));
  if (onCards.length) problems.push("names on cards: " + onCards.join(", "));
  d.querySelectorAll("#races .race:not(.singles) .cand .dd").forEach(b => {
    b.click();
    const text = d.querySelector("#sheetTitle").textContent + " " + [...d.querySelectorAll("#sheet .issue")].map(textOf).join(" ");
    const leak = found(names, text);
    if (leak.length) problems.push(d.querySelector("#sheetTitle").textContent + " deep dive shows: " + leak.join(", "));
    d.querySelector("#closeBtn").click();
  });
  // Rule 6: names show on the cheat sheet only after the person asks, and still never on cards.
  d.querySelector("#races .race .pick").click();
  if (found(names, w.eval("cheatText()")).length) problems.push("cheat sheet shows names before asked");
  d.querySelector("#revealBtn").click();
  if (!found(names, w.eval("cheatText()")).length) problems.push("cheat sheet does not show names when asked");
  if (found(names, textOf(d.querySelector("#races"))).length) problems.push("names on cards after reveal");
  } catch (e) { problems.push("page broke during the check: " + e.message); }
  if (errs.length) problems.push("page errors: " + errs.join("; "));
  return problems;
}

(async () => {
  const html = fs.readFileSync(PAGE, "utf8");
  let failed = 0;
  const real = await run(html);
  if (real.length) { failed++; console.log("FAIL real page:\n  " + real.join("\n  ")); } else console.log("PASS real page: all 8 rules");

  // Rule 9: robots.txt lets Google in and points to the sitemap, and the sitemap lists the page.
  const site = path.join(__dirname, "..", "site");
  const robots = fs.existsSync(path.join(site, "robots.txt")) ? fs.readFileSync(path.join(site, "robots.txt"), "utf8") : "";
  const sitemap = fs.existsSync(path.join(site, "sitemap.xml")) ? fs.readFileSync(path.join(site, "sitemap.xml"), "utf8") : "";
  const searchProblems = [];
  if (!/^Sitemap: https:\/\/votingstance\.com\/sitemap\.xml$/m.test(robots)) searchProblems.push("robots.txt does not point to the sitemap");
  if (/^Disallow:\s*\/\s*$/m.test(robots)) searchProblems.push("robots.txt blocks the whole site");
  if (!sitemap.includes("<loc>https://votingstance.com/</loc>")) searchProblems.push("sitemap.xml does not list https://votingstance.com/");
  if (searchProblems.length) { failed++; console.log("FAIL search files:\n  " + searchProblems.join("\n  ")); } else console.log("PASS search files: robots.txt and sitemap.xml");

  // Prove the checks work: each fake bad page must be caught.
  const fakes = {
    "a name on a card": html.replace('sum:"Supports a government health plan', 'sum:"Flanagan supports a government health plan'),
    "an outside script": html.replace("</head>", '<script src="https://example.com/x.js"></script></head>'),
    "saving on the device": html.replace("const picks={};", 'const picks={};localStorage.setItem("x","1");'),
    "the hidden-parts rule removed": html.replace("[hidden]{display:none !important}", ""),
    "a missing source": html.replace("[S.pfSite,S.fox9Sen,S.ref1016]", "[S.pfSite,S.notARealSource]"),
    "the canonical tag removed": html.replace('<link rel="canonical" href="https://votingstance.com/">', ""),
    "a canonical tag to another site": html.replace('<link rel="canonical" href="https://votingstance.com/">', '<link rel="canonical" href="https://example.com/">'),
  };
  for (const [what, bad] of Object.entries(fakes)) {
    if (bad === html) { failed++; console.log("FAIL could not build fake page: " + what); continue; }
    const p = await run(bad);
    if (p.length) console.log("PASS caught fake page with " + what);
    else { failed++; console.log("FAIL missed fake page with " + what); }
  }
  console.log(failed ? `${failed} problem(s)` : "All checks passed.");
  process.exit(failed ? 1 : 0);
})();
