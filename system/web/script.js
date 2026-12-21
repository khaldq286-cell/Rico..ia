(function () {
  const API = `${location.origin}/api/sub`;
  const $ = id => document.getElementById(id);
  const CODE_SECONDS = 120;
  const RING_C = 339.29;

  // ---------- الدول العربية ----------
  const COUNTRIES = [
    { c: "249", n: "السودان", f: "🇸🇩" }, { c: "20", n: "مصر", f: "🇪🇬" },
    { c: "966", n: "السعودية", f: "🇸🇦" }, { c: "971", n: "الإمارات", f: "🇦🇪" },
    { c: "965", n: "الكويت", f: "🇰🇼" }, { c: "974", n: "قطر", f: "🇶🇦" },
    { c: "973", n: "البحرين", f: "🇧🇭" }, { c: "968", n: "عُمان", f: "🇴🇲" },
    { c: "967", n: "اليمن", f: "🇾🇪" }, { c: "962", n: "الأردن", f: "🇯🇴" },
    { c: "963", n: "سوريا", f: "🇸🇾" }, { c: "964", n: "العراق", f: "🇮🇶" },
    { c: "961", n: "لبنان", f: "🇱🇧" }, { c: "970", n: "فلسطين", f: "🇵🇸" },
    { c: "212", n: "المغرب", f: "🇲🇦" }, { c: "213", n: "الجزائر", f: "🇩🇿" },
    { c: "216", n: "تونس", f: "🇹🇳" }, { c: "218", n: "ليبيا", f: "🇱🇾" },
    { c: "222", n: "موريتانيا", f: "🇲🇷" }, { c: "252", n: "الصومال", f: "🇸🇴" },
    { c: "253", n: "جيبوتي", f: "🇩🇯" }, { c: "269", n: "جزر القمر", f: "🇰🇲" },
  ];

  function detectCountry(digits) {
    let best = null;
    for (const co of COUNTRIES) {
      if (digits.startsWith(co.c) && (!best || co.c.length > best.c.length)) best = co;
    }
    return best;
  }

  function refreshCountry() {
    const co = detectCountry($("num").value.replace(/\D/g, ""));
    $("flag").textContent = co ? co.f : "🌍";
    $("cname").textContent = co ? co.n : "دولة غير معروفة";
    $("cname").style.color = co ? "" : "#FF4D6D";
    $("num").classList.toggle("bad", !co);
  }

  // ---------- أدوات ----------
  function toast(text, bad) {
    const t = $("toast");
    t.textContent = text;
    t.className = "show" + (bad ? " bad" : "");
    clearTimeout(toast.t);
    toast.t = setTimeout(() => (t.className = ""), 2600);
  }

  function statusLine(text, type) {
    const s = $("statusLine");
    s.textContent = text || "";
    s.className = type || "";
  }

  async function api(endpoint, number, opts = {}, timeout = 15000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeout);
    const q = new URLSearchParams({ t: Date.now() });
    if (number) q.set("number", number);
    try {
      const res = await fetch(`${API}/${endpoint}?${q}`, {
        method: opts.method || "GET",
        cache: "no-store",
        signal: ctrl.signal,
      });
      const text = await res.text();
      return { ok: res.ok, data: text ? JSON.parse(text) : null };
    } finally {
      clearTimeout(timer);
    }
  }

  // ---------- شاشة البداية ثم الترحيب ----------
  const splash = $("splash");
  setTimeout(() => {
    splash.classList.add("out");
    setTimeout(() => {
      splash.remove();
      $("welcome").classList.remove("hidden");
    }, 500);
  }, 5000);

  // ---------- التنصيب ----------
  let watchToken = 0;
  let watchTimer = null;
  let countdown = null;

  function stopWatch() {
    watchToken++;
    clearTimeout(watchTimer);
    watchTimer = null;
    clearInterval(countdown);
  }

  function saveCode(n, c) { try { sessionStorage.setItem(`rico_${n}`, c); } catch {} }
  function savedCode(n) { try { return sessionStorage.getItem(`rico_${n}`) ?? ""; } catch { return ""; } }
  function clearCode(n) { try { sessionStorage.removeItem(`rico_${n}`); } catch {} }

  function showCode(code, number) {
    $("codeBox").textContent = code || "";
    $("codeWrap").classList.toggle("hidden", !code);
    $("disconnectBtn").classList.toggle("hidden", !code);
    if (!code) return;
    startCountdown(number);
  }

  function startCountdown(number) {
    clearInterval(countdown);
    let left = CODE_SECONDS;
    const fg = $("ringFg");
    const paint = () => {
      $("tt").textContent = left;
      fg.style.strokeDashoffset = RING_C * (1 - left / CODE_SECONDS);
    };
    paint();
    countdown = setInterval(() => {
      left--;
      paint();
      if (left <= 0) {
        clearInterval(countdown);
        $("codeBox").textContent = "انتهى الكود";
        $("copyBtn").classList.add("hidden");
      }
    }, 1000);
  }

  function watchLink(number) {
    stopWatch();
    const token = watchToken;
    const step = async () => {
      if (token !== watchToken) return;
      try {
        const { data } = await api("status", number, {}, 8000);
        if (data?.connected) {
          stopWatch();
          clearCode(number);
          $("codeWrap").classList.add("hidden");
          $("okNote").classList.remove("hidden");
          $("reconnectBtn").classList.remove("hidden");
          $("disconnectBtn").classList.remove("hidden");
          statusLine("تم الربط بنجاح", "ok");
          return;
        }
      } catch {}
      if (token === watchToken) watchTimer = setTimeout(step, 2500);
    };
    watchTimer = setTimeout(step, 2500);
  }

  async function install() {
    const number = $("num").value.replace(/\D/g, "");
    if (!detectCountry(number) || number.length < 9) {
      statusLine("اكتب رقم صحيح بكود الدولة", "err");
      return;
    }

    stopWatch();
    $("submitBtn").disabled = true;
    $("okNote").classList.add("hidden");
    $("reconnectBtn").classList.add("hidden");
    $("disconnectBtn").classList.add("hidden");
    $("codeWrap").classList.add("hidden");

    try {
      statusLine("جاري الفحص...", "");
      const { data: st } = await api("status", number);
      if (st?.connected) {
        statusLine("الرقم مربوط بالفعل", "err");
        return;
      }

      statusLine("جاري توليد كود الاقتران...", "");
      const { data } = await api("add", number, {}, 25000);
      if (data?.success && data.code) {
        saveCode(number, data.code);
        showCode(data.code, number);
        statusLine("اضغط على الكود لنسخه، وبانتظار الربط...", "ok");
        watchLink(number);
        return;
      }

      const old = data?.code ?? savedCode(number);
      if (old) {
        showCode(old, number);
        statusLine("ده الكود الحالي", "ok");
        watchLink(number);
      } else {
        statusLine("جلسة الرقم مفتوحة، انتظر قليلاً", "");
        watchLink(number);
      }
    } catch {
      const old = savedCode(number);
      if (old) {
        showCode(old, number);
        statusLine("ده الكود الحالي", "");
        watchLink(number);
      } else {
        statusLine("فشل الاتصال، أعد المحاولة", "err");
      }
    } finally {
      $("submitBtn").disabled = false;
    }
  }

  async function disconnect() {
    const number = $("num").value.replace(/\D/g, "");
    if (!number) return statusLine("اكتب الرقم أولاً", "err");
    if (!confirm("تبي تقطع الاتصال للرقم ده؟")) return;
    try {
      const { data } = await api("disconnect", number, { method: "POST" }, 15000);
      if (!data?.success) throw new Error();
      stopWatch();
      clearCode(number);
      $("codeWrap").classList.add("hidden");
      $("okNote").classList.add("hidden");
      $("reconnectBtn").classList.remove("hidden");
      statusLine("تم قطع الاتصال", "ok");
    } catch {
      statusLine("فشل قطع الاتصال، أعد المحاولة", "err");
    }
  }

  async function copyCode() {
    const text = $("codeBox").textContent;
    if (!text || text === "انتهى الكود") return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    toast("تم نسخ الكود ✅");
  }

  function openInstall() {
    $("install").classList.remove("hidden");
    $("num").focus();
  }

  function closeSheet(id) {
    $(id).classList.add("hidden");
  }

  // ---------- الشريط السفلي ----------
  const PANELS = {
    report: {
      title: "📝 ابلاغ",
      html: `
        <p class="muted">مرحبا بك في RICO BOT، هل لديك مشكلة؟</p>
        <p class="muted">اترك رقم هاتفك ليتواصل المطور معك</p>
        <div class="num-row">
          <input class="field cc" id="rpCc" type="tel" inputmode="numeric" dir="ltr" value="249" aria-label="رمز الدولة">
          <input class="field" id="rpNum" type="tel" inputmode="numeric" dir="ltr" placeholder="9xxxxxxxx" aria-label="الرقم">
        </div>
        <button class="main-btn" id="rpCheck">فحص رقمي 🍷</button>
        <div id="rpChk" class="chk hidden"></div>
        <textarea class="field" id="rpMsg" placeholder="أدخل بلاغك (مثال: البوت مش مشغال معاي...)"></textarea>
        <button class="main-btn" id="rpSend">إرسال البلاغ 📝</button>
        <div class="answer" id="rpAns" style="display:none"></div>`,
      bind() {
        const fullNumber = () =>
          ($("rpCc").value.replace(/\D/g, "") + $("rpNum").value.replace(/\D/g, ""));

        // إرسال بلاغ أو شكوى للسيرفر
        async function sendReport(phone, message, type) {
          const res = await fetch(`${location.origin}/api/report`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ phone, message, type }),
          });
          if (!res.ok) throw new Error();
        }

        // فحص الحظر
        $("rpCheck").onclick = async () => {
          const number = fullNumber();
          const box = $("rpChk");
          if (!detectCountry(number) || number.length < 9) {
            return showAns("rpAns", "اكتب رقم صحيح بكود الدولة", true);
          }
          box.className = "chk";
          box.innerHTML = "<div class=\"muted\">جاري فحص الرقم... 🔍</div>";
          try {
            const { data } = await api("check", number, {}, 10000);
            if (data?.blocked) {
              box.className = "chk blocked";
              box.innerHTML = `
                <div class="bad-x" aria-hidden="true">✕</div>
                <p>هذا الرقم قد تم حظره من استخدام البوت</p>
                <div class="row-btns">
                  <button id="rpComplain">إرسال شكوى</button>
                  <button id="rpCancel" class="danger">إلغاء</button>
                </div>`;
              $("rpCancel").onclick = () => { box.className = "chk hidden"; box.innerHTML = ""; };
              $("rpComplain").onclick = async () => {
                try {
                  await sendReport(number, "شكوى حظر الرقم", "complaint");
                  box.innerHTML = "<p>تم إرسال الشكوى ✅ سوف نعلمك لماذا تم حظر رقمك خلال 24 ساعة، وقد يصلك الرد كإشعار بعد يوم أو أسبوع.</p>";
                } catch {
                  showAns("rpAns", "فشل إرسال الشكوى، جرب بعد شوية", true);
                }
              };
            } else {
              box.className = "chk ok";
              box.innerHTML = "<div>الرقم غير محظور ✅ اكمل بلاغك بالأسفل</div>";
            }
          } catch {
            box.className = "chk hidden";
            box.innerHTML = "";
            showAns("rpAns", "فشل فحص الرقم، أعد المحاولة", true);
          }
        };

        // إرسال البلاغ
        $("rpSend").onclick = async () => {
          const phone = fullNumber();
          const msg = $("rpMsg").value.trim();
          if (!phone || !msg) return showAns("rpAns", "اكتب رقمك وبلاغك أولاً", true);
          try {
            await sendReport(phone, msg, "report");
            showAns("rpAns", "تم إرسال البلاغ، المطور بيرد عليك قريباً ✅", false);
          } catch {
            showAns("rpAns", "الخدمة مش متاحة الآن، جرب بعد شوية", true);
          }
        };
      },
    },
    ai: {
      title: "🤖 ريكو AI",
      html: `
        <p class="muted">أنا ريكو، أجاوب عن بوت RICO والمطور بس.</p>
        <textarea class="field" id="aiQ" placeholder="اسأل عن البوت..."></textarea>
        <button class="main-btn" id="aiSend">اسأل 🤖</button>
        <div class="answer" id="aiAns" style="display:none"></div>`,
      bind() {
        $("aiSend").onclick = async () => {
          const q = $("aiQ").value.trim();
          if (!q) return showAns("aiAns", "اكتب سؤالك أولاً", true);
          try {
            const res = await fetch(`${location.origin}/api/ai`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ message: q }),
            });
            const d = await res.json();
            if (!res.ok || !d?.reply) throw new Error();
            showAns("aiAns", d.reply, false);
          } catch {
            showAns("aiAns", "الذكاء الاصطناعي مش متاح الآن", true);
          }
        };
      },
    },
    status: {
      title: "📡 حالة",
      html: `
        <p class="muted">اكتب رقمك ونشوف حالة الربط</p>
        <input class="field" id="stNum" type="tel" inputmode="numeric" dir="ltr" placeholder="249 ¦ 9xxxxxxxx">
        <button class="main-btn" id="stCheck">فحص 🔍</button>
        <div id="stBody" class="kv"></div>
        <div class="row-btns">
          <button class="danger" id="stDisc">قطع الاتصال🚮</button>
          <button id="stRe">اعادة الاتصال 🔄</button>
        </div>`,
      bind() {
        $("stCheck").onclick = () => checkStatus();
        $("stDisc").onclick = () => { $("num").value = $("stNum").value; disconnect(); };
        $("stRe").onclick = () => { $("num").value = $("stNum").value; closeSheet("panel"); openInstall(); install(); };
      },
    },
  };

  async function checkStatus() {
    const number = $("stNum").value.replace(/\D/g, "");
    if (!number) return;
    const body = $("stBody");
    body.textContent = "";
    try {
      const { data } = await api("status", number, {}, 8000);
      const rows = [
        ["الرقم", number],
        ["الحالة", data?.connected ? "البوت شغال عليه ✅" : "غير مرتبط ❌"],
      ];
      if (data?.linkedAt) rows.push(["مدة الربط", data.linkedAt]);
      if (data?.messages != null) rows.push(["عدد الرسائل", data.messages]);
      for (const [k, v] of rows) {
        const row = document.createElement("div");
        const a = document.createElement("span");
        a.textContent = k;
        const b = document.createElement("b");
        b.textContent = v;
        row.append(a, b);
        body.append(row);
      }
    } catch {
      showAns("stBody", "فشل فحص الحالة، أعد المحاولة", true);
    }
  }

  function showAns(id, text, isErr) {
    const el = $(id);
    el.textContent = text;
    el.className = "answer " + (isErr ? "err" : "ok");
    el.style.display = "block";
  }

  function openPanel(key) {
    const p = PANELS[key];
    if (!p) return;
    $("panelTitle").textContent = p.title;
    $("panelBody").innerHTML = p.html;
    p.bind();
    $("panel").classList.remove("hidden");
  }

  // ---------- الأحداث ----------
  $("openInstall").onclick = openInstall;
  $("startBtn").onclick = openInstall;
  $("submitBtn").onclick = install;
  $("copyBtn").onclick = copyCode;
  $("codeBox").onclick = copyCode;
  $("disconnectBtn").onclick = disconnect;
  $("reconnectBtn").onclick = install;
  $("num").addEventListener("input", refreshCountry);
  $("num").addEventListener("keydown", e => { if (e.key === "Enter") install(); });
  document.querySelectorAll("[data-close]").forEach(b => (b.onclick = () => closeSheet(b.dataset.close)));
  document.querySelectorAll("[data-open]").forEach(b => (b.onclick = () => openPanel(b.dataset.open)));
  refreshCountry();
})();
