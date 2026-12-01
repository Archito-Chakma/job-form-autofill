const sleep = ms => new Promise(r => setTimeout(r, ms));
const norm  = s => (s || "").replace(/\s+/g, " ").trim();
const compact = s => (s || "").toLowerCase().replace(/\s+/g, "");

function setNativeValue(el, value) {
  const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype
              : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
  ["input", "change", "blur"].forEach(t => el.dispatchEvent(new Event(t, { bubbles: true })));
}

// ---- লেবেল খোঁজা: ঘরের বাঁ/উপরের দিকের লেখা (অন্য ঘর বাদ দিয়ে) ----
function labelText(el) {
  let t = "";
  if (el.id) { const l = document.querySelector(`label[for="${CSS.escape(el.id)}"]`); if (l) t += " " + l.textContent; }
  const lab = el.closest("label"); if (lab) t += " " + lab.textContent;
  t += " " + (el.getAttribute("aria-label") || "") + " " + (el.placeholder || "");
  let node = el, found = "";
  for (let lvl = 0; lvl < 5 && node && node !== document.body && !found; lvl++, node = node.parentElement) {
    let p = node.previousElementSibling;
    for (let hops = 0; p && hops < 3; hops++, p = p.previousElementSibling) {
      if (p.matches("input,select,textarea") || p.querySelector("input,select,textarea")) continue;
      const s = norm(p.textContent);
      if (s && s.length < 80) { found = s; break; }
    }
  }
  return norm(t + " " + found + " " + (el.name || "") + " " + (el.id || ""));
}

// ---- সেকশন হেডিং খোঁজা (জায়গা/অবস্থান দেখে, তাই Present/Permanent গুলিয়ে যাবে না) ----
function findHeadings() {
  const heads = [];
  const cand = document.querySelectorAll("h1,h2,h3,h4,h5,h6,legend,div,span,td,th,b,strong,p,a,label");
  for (const el of cand) {
    if (el.querySelector("input,select,textarea")) continue;
    const t = norm(el.textContent);
    if (!t || t.length > 60 || /same\s*as/i.test(t)) continue;
    const h = SECTION_HEADINGS.find(([, re]) => re.test(t));
    if (!h) continue;
    const par = el.parentElement;
    if (par && norm(par.textContent) === t) continue;  // সবচেয়ে বাইরের র‍্যাপারটাই হেডিং বার
    heads.push({ el, section: h[0] });
  }
  return heads;
}

function sectionOf(el, heads) {
  const r = el.getBoundingClientRect();
  if (r.width > 0) {
    const cx = r.left + r.width / 2;
    let best = null, bestTop = -Infinity;
    for (const h of heads) {
      const hr = h.el.getBoundingClientRect();
      if (hr.width > 0 && hr.top <= r.top + 2 && cx >= hr.left - 3 && cx <= hr.right + 3 && hr.top > bestTop) {
        best = h; bestTop = hr.top;
      }
    }
    if (best) return best.section;
  }
  // ফলব্যাক: DOM ক্রমে আগের শেষ হেডিং
  let sec = "basic";
  for (const h of heads) if (h.el.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) sec = h.section;
  return sec;
}

function fillSelect(el, value) {
  const v = compact(value);
  const opts = [...el.options];
  const opt = opts.find(o => compact(o.text) === v || compact(o.value) === v)
           || opts.find(o => o.value !== "" && compact(o.text).includes(v));
  if (!opt) return false;
  setNativeValue(el, opt.value);
  return true;
}

async function runPass(profile, done) {
  const heads = findHeadings();
  const used = new Set();
  const controls = [...document.querySelectorAll("input,select,textarea")];
  for (const el of controls) {
    if (["hidden", "submit", "button", "checkbox", "radio", "file", "image", "reset"].includes(el.type)) continue;
    const section = sectionOf(el, heads);
    if (section === "other") continue;
    const text = labelText(el);
    const rule = SCHEMA.find(r => r.section === section && !used.has(r.section + r.key) &&
                  (!r.tag || r.tag === el.tagName) && r.patterns.some(p => p.test(text)));
    if (!rule) continue;
    const id = rule.section + "." + rule.key;
    used.add(rule.section + rule.key);
    if (done.has(id)) continue;

    let value = rule.derive ? (profile[`${rule.section}.${rule.derive}`] ? "Yes" : "No")
                            : profile[id];
    if (!value) { done.add(id); continue; }
    if (el.disabled || el.readOnly) continue;          // পরের পাসে আবার চেষ্টা হবে

    if (el.tagName === "SELECT") {
      if (!fillSelect(el, value)) continue;            // অপশন এখনো লোড হয়নি → পরের পাসে
      await sleep(700);                                // ডিপেন্ডেন্ট ড্রপডাউন/পোস্টব্যাকের জন্য
    } else {
      el.focus(); setNativeValue(el, value);
    }
    el.style.outline = "2px solid #22c55e";
    done.add(id);
  }
}

async function fillAll() {
  const { profile = {} } = await chrome.storage.local.get("profile");
  const done = new Set();
  for (let pass = 0; pass < 4; pass++) {      // একাধিক পাস: Yes সিলেক্টের পর খোলা ঘর, জেলা → উপজেলা → পোস্ট অফিস
    const before = done.size;
    await runPass(profile, done);
    if (pass > 0 && done.size === before) break;
    await sleep(900);
  }
  return done.size;
}

chrome.runtime.onMessage.addListener((msg, _s, send) => {
  if (msg.type === "fill") fillAll().then(n => send({ filled: n }));
  return true;
});
