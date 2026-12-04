/* AQUASERV website chat — messages go to the engineering team on Telegram; replies are approved by a human */
(function () {
  "use strict";
  if (/bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent)) return;
  var API = "https://n8n.wrkmc.com/webhook/aquaserv-chat";
  var POLL = "https://n8n.wrkmc.com/webhook/aquaserv-chat-poll";
  var EN = (document.documentElement.lang || "ar").indexOf("en") === 0;
  var T = EN ? {
    open: "Chat with an engineer", title: "AQUASERV EGYPT", sub: "Our engineers reply here — usually within minutes",
    hello: "Hello 👋 How can we help with your water treatment project? Ask us anything — our engineering team will reply here.",
    name: "Your name (optional)", phone: "WhatsApp number (optional)", ph: "Type your message…", send: "Send",
    got: "✅ Received. An engineer will reply here shortly (Sat–Thu, 9 am – 6 pm). Leave your WhatsApp number if you'd like us to call you.",
    err: "⚠️ Message not sent. Please try again, or contact us on WhatsApp.", close: "Close", you: "You", us: "AQUASERV"
  } : {
    open: "كلّم مهندس", title: "اكواسيرف إيجيبت", sub: "مهندسينا بيردوا عليك هنا — عادةً خلال دقايق",
    hello: "أهلاً بحضرتك 👋 إزاي نقدر نساعدك في مشروع معالجة المياه؟ اسأل أي سؤال وفريقنا الهندسي هيرد عليك هنا.",
    name: "اسمك (اختياري)", phone: "رقم واتساب (اختياري)", ph: "اكتب رسالتك…", send: "إرسال",
    got: "✅ رسالتك وصلت. مهندس من فريقنا هيرد عليك هنا قريب (من السبت للخميس، 9 الصبح لـ 6 المسا). ولو حابب سيب رقم واتساب ونكلمك.",
    err: "⚠️ الرسالة موصلتش. جرّب تاني أو كلمنا واتساب.", close: "إغلاق", you: "إنت", us: "اكواسيرف"
  };
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var sid = store("aq_chat_sid");
  if (!sid) { sid = "c" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); store("aq_chat_sid", sid); }
  var hist = []; try { hist = JSON.parse(store("aq_chat_hist") || "[]"); } catch (e) { hist = []; }
  var after = Number(store("aq_chat_after") || 0) || 0;
  var lastSent = Number(store("aq_chat_last") || 0) || 0;
  var open = false, timer = null, unread = 0;

  var css = ".aqc-btn{position:fixed;bottom:90px;inset-inline-end:20px;z-index:61;display:flex;align-items:center;gap:8px;background:#0b5c7a;color:#fff;border:0;border-radius:30px;padding:12px 18px;font:600 15px/1 Tajawal,Inter,system-ui,sans-serif;box-shadow:0 8px 24px rgba(10,37,64,.3);cursor:pointer}"
    + ".aqc-btn svg{width:20px;height:20px;fill:#fff}.aqc-badge{background:#f28c28;border-radius:10px;padding:2px 7px;font-size:12px}"
    + ".aqc-box{position:fixed;bottom:90px;inset-inline-end:20px;z-index:62;width:360px;max-width:calc(100vw - 24px);height:520px;max-height:calc(100vh - 120px);background:#fff;border-radius:16px;box-shadow:0 18px 50px rgba(10,37,64,.3);display:none;flex-direction:column;overflow:hidden;font:15px/1.6 Tajawal,Inter,system-ui,sans-serif}"
    + ".aqc-box.on{display:flex}.aqc-hd{background:linear-gradient(135deg,#0a2540,#0b5c7a);color:#fff;padding:14px 16px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px}"
    + ".aqc-hd b{display:block;font-size:16px}.aqc-hd small{opacity:.85;font-size:12.5px}.aqc-x{background:none;border:0;color:#fff;font-size:22px;cursor:pointer;line-height:1}"
    + ".aqc-msgs{flex:1;overflow-y:auto;padding:14px;background:#f5f9fc;display:flex;flex-direction:column;gap:8px}"
    + ".aqc-m{max-width:85%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word;font-size:14.5px}"
    + ".aqc-m.u{align-self:flex-end;background:#0b5c7a;color:#fff;border-end-end-radius:4px}.aqc-m.a{align-self:flex-start;background:#fff;border:1px solid #e3eaf0;color:#1b2733;border-end-start-radius:4px}"
    + ".aqc-m.s{align-self:center;background:#eaf6fb;color:#0b5c7a;font-size:13px;text-align:center;max-width:95%}"
    + ".aqc-m a{color:inherit;text-decoration:underline}.aqc-f{border-top:1px solid #e3eaf0;padding:10px;display:flex;flex-direction:column;gap:6px;background:#fff}"
    + ".aqc-row{display:flex;gap:6px}.aqc-f input,.aqc-f textarea{width:100%;border:1px solid #d5e0e8;border-radius:10px;padding:8px 10px;font:inherit;font-size:14px;resize:none}"
    + ".aqc-f textarea{height:44px}.aqc-send{background:#f28c28;color:#fff;border:0;border-radius:10px;padding:0 16px;font:700 14px Tajawal,Inter,sans-serif;cursor:pointer}"
    + "@media(max-width:600px){.aqc-btn span.t{display:none}.aqc-btn{padding:14px}.aqc-box{bottom:0;inset-inline-end:0;width:100vw;max-width:100vw;height:100%;max-height:100%;border-radius:0}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var btn = document.createElement("button");
  btn.className = "aqc-btn"; btn.type = "button"; btn.setAttribute("aria-label", T.open);
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2z"/></svg><span class="t">' + T.open + '</span>';
  var box = document.createElement("div");
  box.className = "aqc-box"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", T.title);
  box.innerHTML = '<div class="aqc-hd"><div><b>' + T.title + '</b><small>' + T.sub + '</small></div><button type="button" class="aqc-x" aria-label="' + T.close + '">×</button></div>'
    + '<div class="aqc-msgs" aria-live="polite"></div>'
    + '<form class="aqc-f"><div class="aqc-row"><input name="n" maxlength="60" autocomplete="name" placeholder="' + T.name + '"><input name="p" maxlength="25" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="' + T.phone + '"></div>'
    + '<div class="aqc-row"><textarea name="m" maxlength="1500" placeholder="' + T.ph + '" required></textarea><button class="aqc-send" type="submit">' + T.send + '</button></div></form>';
  document.body.appendChild(btn); document.body.appendChild(box);
  var list = box.querySelector(".aqc-msgs"), form = box.querySelector("form");
  form.n.value = store("aq_chat_name") || ""; form.p.value = store("aq_chat_phone") || "";

  function linkify(s) {
    var d = document.createElement("div"); d.textContent = s;
    return d.innerHTML.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
  }
  function add(kind, text, save) {
    var m = document.createElement("div"); m.className = "aqc-m " + kind; m.innerHTML = linkify(text);
    list.appendChild(m); list.scrollTop = list.scrollHeight;
    if (save) { hist.push({ k: kind, t: text }); hist = hist.slice(-40); store("aq_chat_hist", JSON.stringify(hist)); }
  }
  function render() { list.innerHTML = ""; add("a", T.hello); hist.forEach(function (h) { add(h.k, h.t); }); }
  function badge() {
    var b = btn.querySelector(".aqc-badge");
    if (unread && !open) { if (!b) { b = document.createElement("span"); b.className = "aqc-badge"; btn.appendChild(b); } b.textContent = unread; }
    else if (b) b.remove();
  }
  function poll() {
    fetch(POLL + "?sid=" + encodeURIComponent(sid) + "&after=" + after, { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        (d && d.msgs || []).forEach(function (m) { if (m.id > after) { after = m.id; add("a", m.text, true); if (!open) unread++; } });
        store("aq_chat_after", String(after)); badge();
      }).catch(function () {}).then(schedule);
  }
  function schedule() {
    clearTimeout(timer);
    if (!lastSent) return;
    var age = Date.now() - lastSent;
    if (age > 2 * 24 * 3600 * 1000) return;
    var wait = open ? (age < 20 * 60 * 1000 ? 5000 : 15000) : (age < 60 * 60 * 1000 ? 20000 : 60000);
    timer = setTimeout(poll, wait);
  }
  function toggle(v) {
    open = v; box.classList.toggle("on", v); btn.style.display = v ? "none" : "";
    if (v) { unread = 0; badge(); render(); setTimeout(function () { form.m.focus(); }, 50); poll(); } else schedule();
  }
  btn.addEventListener("click", function () { toggle(true); });
  box.querySelector(".aqc-x").addEventListener("click", function () { toggle(false); });
  form.m.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit")); } });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = form.m.value.trim(); if (!text) return;
    var name = form.n.value.trim(), phone = form.p.value.trim();
    store("aq_chat_name", name); store("aq_chat_phone", phone);
    add("u", text, true); form.m.value = "";
    var first = !hist.some(function (h) { return h.k === "s"; });
    fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({ sid: sid, text: text, name: name, phone: phone, page: location.pathname, lang: EN ? "en" : "ar" }) })
      .then(function (r) { if (!r.ok) throw 0; lastSent = Date.now(); store("aq_chat_last", String(lastSent)); if (first) add("s", T.got, true); schedule();
        try { if (window.gtag) gtag("event", "chat_message"); } catch (x) {} })
      .catch(function () { add("s", T.err); });
  });
  schedule();
})();
