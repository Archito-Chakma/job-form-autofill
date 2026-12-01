const root = document.getElementById("root"), msg = t => document.getElementById("msg").textContent = t;
let profile = {};

function render() {
  root.innerHTML = "";
  for (const [sec, title] of Object.entries(SECTIONS)) {
    const h = document.createElement("h4"); h.textContent = title; root.append(h);
    SCHEMA.filter(f => f.section === sec && !f.derive).forEach(f => {
      const l = document.createElement("label"), s = document.createElement("span");
      s.textContent = f.label || f.key;
      const k = `${sec}.${f.key}`;
      let i;
      if (f.options) {
        i = document.createElement("select");
        ["", ...f.options].forEach(o => i.add(new Option(o || "-- বাছাই করুন --", o)));
      } else {
        i = document.createElement("input"); if (f.type) i.type = f.type;
      }
      i.dataset.k = k; i.value = profile[k] || "";
      l.append(s, i); root.append(l);
    });
  }
}
const collect = () => { root.querySelectorAll("[data-k]").forEach(i => profile[i.dataset.k] = i.value.trim()); return profile; };

(async () => { profile = (await chrome.storage.local.get("profile")).profile || {}; render(); })();

save.onclick = async () => { await chrome.storage.local.set({ profile: collect() }); msg("✅ সেভ হয়েছে"); };
fill.onclick = async () => {
  await chrome.storage.local.set({ profile: collect() });
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  chrome.tabs.sendMessage(tab.id, { type: "fill" }, () => msg(chrome.runtime.lastError ? "❌ পেজ রিলোড করে আবার চেষ্টা করুন" : "⚡ ফিল হয়েছে"));
};
exp.onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(collect(), null, 2)], { type: "application/json" }));
  a.download = "autofill-profile.json"; a.click();
};
imp.onclick = () => file.click();
file.onchange = async e => { profile = JSON.parse(await e.target.files[0].text()); render(); msg("ইমপোর্ট হয়েছে, Save চাপুন"); };
