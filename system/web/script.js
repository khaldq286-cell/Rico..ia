(function () {
  const API = `${location.origin}/api/sub`;
  const $ = id => document.getElementById(id);
  const CODE_SECONDS = 60;
  const RING_C = 339.29;

  // ---------- الدول ----------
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
  const ccSel = $("cc");
  COUNTRIES.forEach(co => {
    const o = document.createElement("option");
    o.value = co.c;
    o.textContent = `${co.f} +${co.c}`;
    ccSel.appendChild(o);
  });

  // ---------- أدوات ----------
  const digitsOf = v => String(v || "").replace(/\D/g, "");
  const fullNumber = () => ccSel.value + digitsOf($("num").value).replace(/^0+/, "");

  function setStatus(text, type) {
    const s = $("statusLine");
    s.textContent = text || "";
    s.className = "muted small " + (type || "");
  }

  function showAnswer(id, text, isErr) {
    const el = $(id);
    el.textContent = text;
    el.className = "answer " + (isErr ? "err" : "ok");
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

  // ---------- التنقل بين النوافذ ----------
  function show(name) {
    document.querySelectorAll(".win").forEach(s => s.classList.toggle("active", s.id === "tab-" + name));
    document.querySelectorAll(".bottom button").forEach(b => b.classList.toggle("active", b.dataset.tab === name));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  document.querySelectorAll(".bottom button").forEach(b => (b.onclick = () => show(b.dataset.tab)));
  document.querySelectorAll("[data-go]").forEach(b => (b.onclick = () => show(b.dataset.go)));

  // شاشة البداية
  setTimeout(() => {
    const sp = $("splash");
    sp.classList.add("out");
    setTimeout(() => sp.remove(), 600);
  }, 2600);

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

  function saveCode(n, c) { try { sessionStorage.setItem("rico_" + n, c); } catch {} }
  function savedCode(n) { try { return sessionStorage.getItem("rico_" + n) || ""; } catch { return ""; } }
  function clearCode(n) { try { sessionStorage.removeItem("rico_" + n); } catch {} }

  function showCode(code, number) {
    $("codeBox").textContent = code || "";
    $("codeWrap").classList.toggle("hidden", !code);
    $("disconnectBtn").classList.toggle("hidden", !code);
    if (code) startCountdown(number);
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
        if (data && data.connected) {
          stopWatch();
          clearCode(number);
          $("codeWrap").classList.add("hidden");
          $("okNote").classList.remove("hidden");
          $("reconnectBtn").classList.remove("hidden");
          $("disconnectBtn").classList.remove("hidden");
          setStatus("تم الربط بنجاح ✅", "ok");
          return;
        }
      } catch {}
      if (token === watchToken) watchTimer = setTimeout(step, 2500);
    };
    watchTimer = setTimeout(step, 2500);
  }

  async function install() {
    const number = fullNumber();
    if (number.length < 10) {
      setStatus("اكتب رقم صحيح من غير الصفر", "bad");
      return;
    }

    stopWatch();
    $("installBtn").disabled = true;
    $("okNote").classList.add("hidden");
    $("reconnectBtn").classList.add("hidden");
    $("disconnectBtn").classList.add("hidden");
    $("codeWrap").classList.add("hidden");

    try {
      setStatus("جاري الفحص...");
      const { data: st } = await api("status", number);
      if (st && st.connected) {
        setStatus("الرقم مربوط بالفعل", "bad");
        return;
      }

      setStatus("جاري توليد كود الاقتران...");
      const { data } = await api("add", number, {}, 25000);
      if (data && data.success && data.code) {
        saveCode(number, data.code);
        showCode(data.code, number);
        setStatus("اضغط على الكود لنسخه، وبانتظار الربط...", "ok");
        watchLink(number);
        return;
      }

      const old = (data && data.code) || savedCode(number);
      if (old) {
        showCode(old, number);
        setStatus("ده الكود الحالي", "ok");
      } else {
        setStatus("الجلسة مفتوحة، انتظر قليلاً");
      }
      watchLink(number);
    } catch {
      const old = savedCode(number);
      if (old) {
        showCode(old, number);
        setStatus("ده الكود الحالي");
        watchLink(number);
      } else {
        setStatus("فشل الاتصال، أعد المحاولة", "bad");
      }
    } finally {
      $("installBtn").disabled = false;
    }
  }

  async function disconnect() {
    const number = fullNumber();
    if (!number) return setStatus("اكتب الرقم أولاً", "bad");
    if (!confirm("تبي تقطع الاتصال للرقم ده؟")) return;
    try {
      const { data } = await api("disconnect", number, { method: "POST" }, 15000);
      if (!data || !data.success) throw new Error();
      stopWatch();
      clearCode(number);
      $("codeWrap").classList.add("hidden");
      $("okNote").classList.add("hidden");
      $("reconnectBtn").classList.remove("hidden");
      setStatus("تم قطع الاتصال ✅", "ok");
    } catch {
      setStatus("فشل قطع الاتصال، أعد المحاولة", "bad");
    }
  }

  async function copyCode() {
    const text = $("codeBox").textContent;
    if (!text || text === "انتهى الكود") return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      window.prompt("انسخ الكود:", text);
    }
    $("copyBtn").textContent = "✅ تم النسخ";
    setTimeout(() => ($("copyBtn").textContent = "📋 نسخ الكود"), 1500);
  }

  $("installBtn").onclick = install;
  $("reconnectBtn").onclick = install;
  $("disconnectBtn").onclick = disconnect;
  $("copyBtn").onclick = copyCode;
  $("codeBox").onclick = copyCode;
  $("num").addEventListener("keydown", e => { if (e.key === "Enter") install(); });

  // ---------- الذكاء الاصطناعي ----------
  const FAQ = {
    "كيف أربط البوت؟": "ادخل تبويب التنصيب، اكتب رقمك، واضغط ربط. بعدين أدخل الكود في واتساب: الأجهزة المرتبطة ← ربط برقم الهاتف.",
    "الكود ما شغال": "الكود بيقعد 60 ثانية. لو انتهى، اضغط ربط مرة تانية عشان يجيك كود جديد، وأدخلو بسرعة.",
    "البوت مجاني؟": "البوت بيشتغل بحدود الاستضافة. للتفاصيل تواصل مع المطور من تبويب بلاغ.",
  };
  const FALLBACK = "أنا RICO AI، أجاوب عن البوت والتنصيب بس. اسألني عن الربط أو الكود.";

  function addMsg(text, who) {
    const d = document.createElement("div");
    d.className = "msg " + who;
    d.textContent = text;
    $("chatLog").appendChild(d);
    $("chatLog").scrollTop = $("chatLog").scrollHeight;
  }

  async function askAI(q) {
    if (!q) return;
    addMsg(q, "me");
    $("aiQ").value = "";
    try {
      const res = await fetch(`${location.origin}/api/ai`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q }),
      });
      const d = await res.json();
      if (!res.ok || !d || !d.reply) throw new Error();
      addMsg(d.reply, "bot");
    } catch {
      addMsg(FAQ[q] || FALLBACK, "bot");
    }
  }

  $("aiSend").onclick = () => askAI($("aiQ").value.trim());
  $("aiQ").addEventListener("keydown", e => { if (e.key === "Enter") askAI($("aiQ").value.trim()); });
  document.querySelectorAll(".chip").forEach(c => (c.onclick = () => askAI(c.dataset.q)));

  // ---------- بلاغ ----------
  async function sendReport(phone, message, type) {
    const res = await fetch(`${location.origin}/api/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, message, type }),
    });
    if (!res.ok) throw new Error();
  }

  $("rCheck").onclick = async () => {
    const phone = digitsOf($("rPhone").value);
    const box = $("rChk");
    if (phone.length < 10) return showAnswer("rAns", "اكتب رقمك مع رمز الدولة", true);
    box.className = "chk";
    box.textContent = "جاري فحص الرقم... 🔍";
    try {
      const { data } = await api("check", phone, {}, 10000);
      if (data && data.blocked) {
        box.className = "chk blocked";
        box.innerHTML = `<div class="bad-x">✕</div><p>هذا الرقم قد تم حظره من استخدام البوت</p>`;
        const btn = document.createElement("button");
        btn.className = "btn-main";
        btn.textContent = "إرسال شكوى";
        btn.onclick = async () => {
          try {
            await sendReport(phone, "شكوى حظر الرقم", "complaint");
            box.innerHTML = "<p>تم إرسال الشكوى ✅ سوف نعلمك لماذا تم حظر رقمك خلال 24 ساعة، وقد يصلك الرد كإشعار بعد يوم أو أسبوع.</p>";
          } catch {
            showAnswer("rAns", "فشل إرسال الشكوى، جرب بعد شوية", true);
          }
        };
        box.appendChild(btn);
      } else {
        box.className = "chk ok";
        box.textContent = "الرقم غير محظور ✅ اكمل بلاغك بالأسفل";
      }
    } catch {
      box.className = "chk hidden";
      showAnswer("rAns", "فشل فحص الرقم، أعد المحاولة", true);
    }
  };

  $("rSend").onclick = async () => {
    const phone = digitsOf($("rPhone").value);
    const msg = $("rMsg").value.trim();
    if (!phone || !msg) return showAnswer("rAns", "اكتب رقمك وبلاغك أولاً", true);
    try {
      await sendReport(phone, msg, "report");
      showAnswer("rAns", "تم إرسال البلاغ، المطور بيرد عليك قريباً ✅", false);
      $("rMsg").value = "";
    } catch {
      showAnswer("rAns", "الخدمة مش متاحة الآن، جرب بعد شوية", true);
    }
  };

  // ---------- الموسيقى ----------
  // عدّل القائمة دي: كل أغنية { title: "الاسم", src: "رابط أو مسار الملف" }
  const SONGS = [
    { title: "الأغنية 1", src: "music/song1.mp3" },
    { title: "الأغنية 2", src: "music/song2.mp3" },
    { title: "الأغنية 3", src: "music/song3.mp3" },
    { title: "الأغنية 4", src: "music/song4.mp3" },
    { title: "الأغنية 5", src: "music/song5.mp3" },
    { title: "الأغنية 6", src: "music/song6.mp3" },
  ];
  const player = $("player");
  const songList = $("songList");
  SONGS.forEach((s, i) => {
    const b = document.createElement("button");
    b.className = "song";
    b.textContent = `▶ ${s.title}`;
    b.onclick = () => {
      document.querySelectorAll(".song").forEach(x => x.classList.remove("on"));
      b.classList.add("on");
      player.src = s.src;
      player.play().catch(() => {});
    };
    songList.appendChild(b);
  });
})();
