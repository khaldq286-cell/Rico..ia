(function () {
  const API = `${location.origin}/api/sub`;
  const $ = (id) => document.getElementById(id);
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
  COUNTRIES.forEach((co) => {
    const o = document.createElement("option");
    o.value = co.c;
    o.textContent = `${co.f} +${co.c}`;
    ccSel.appendChild(o);
  });

  // ---------- أدوات ----------
  const digitsOf = (v) => String(v || "").replace(/\D/g, "");
  const fullNumber = () => ccSel.value + digitsOf($("num").value).replace(/^0+/, "");

  function setStatus(text, type) {
    const s = $("statusLine");
    s.textContent = text || "";
    s.className = "small " + (type || "muted");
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

  // ---------- التنقل ----------
  function show(name) {
    document.querySelectorAll(".win").forEach((s) => s.classList.toggle("active", s.id === "tab-" + name));
    document.querySelectorAll(".bottom button").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (name === "music") resizeViz();
  }
  document.querySelectorAll(".bottom button").forEach((b) => (b.onclick = () => show(b.dataset.tab)));
  document.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => show(b.dataset.go)));

  // شاشة البداية
  setTimeout(() => {
    const sp = $("splash");
    sp.classList.add("out");
    setTimeout(() => sp.remove(), 600);
  }, 1900);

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
    if (code) startCountdown();
  }

  function startCountdown() {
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

      setStatus("جاري توليد رمز الاقتران...");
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

  // النسخ يكون بالكود العادي (بدون أي زخرفة) عشان يتكتب في واتساب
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
  $("num").addEventListener("keydown", (e) => { if (e.key === "Enter") install(); });

  // ---------- AI RICO ----------
  const FAQ = {
    "كيف أربط البوت؟": "ادخل تبويب التنصيب، اكتب رقمك، واضغط ربط. بعدين أدخل الكود في واتساب: الأجهزة المرتبطة ← ربط برقم الهاتف.",
    "الكود ما شغال": "الكود بيقعد 60 ثانية. لو انتهى، اضغط ربط مرة تانية عشان يجيك كود جديد، وأدخله بسرعة.",
    "البوت مجاني؟": "البوت بيشتغل بحدود الاستضافة. للتفاصيل تواصل مع المطور من تبويب فحص.",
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
  $("aiQ").addEventListener("keydown", (e) => { if (e.key === "Enter") askAI($("aiQ").value.trim()); });
  document.querySelectorAll(".chip").forEach((c) => (c.onclick = () => askAI(c.dataset.q)));

  // ---------- فحص + بلاغ ----------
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
            box.innerHTML = "<p>تم إرسال الشكوى ✅ سوف نعلمك لماذا تم حظر رقمك خلال 24 ساعة.</p>";
          } catch {
            showAnswer("rAns", "فشل إرسال الشكوى، جرب بعد شوية", true);
          }
        };
        box.appendChild(btn);
      } else {
        box.className = "chk ok";
        box.textContent = "الرقم غير محظور ✅ تقدر تكمل بلاغك تحت";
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

  // ---------- الموسيقى + الفيجوال ----------
  // كل أغنية ليها شكل خاص في الفيجوال (style = رقم الأغنية - 1)
  const SONGS = [
    { title: "الأغنية 1", src: "music/song1.mp3" },
    { title: "الأغنية 2", src: "music/song2.mp3" },
    { title: "الأغنية 3", src: "music/song3.mp3" },
    { title: "الأغنية 4", src: "music/song4.mp3" },
    { title: "الأغنية 5", src: "music/song5.mp3" },
    { title: "الأغنية 6", src: "music/song6.mp3" },
    { title: "الأغنية 7", src: "music/song7.mp3" },
    { title: "الأغنية 8", src: "music/song8.mp3" },
  ];

  const player = $("player");
  const songList = $("songList");
  const canvas = $("viz");
  const g = canvas.getContext("2d");
  let audioCtx = null;
  let analyser = null;
  let freq = null;
  let wave = null;
  let rafId = null;
  let current = 0;
  let particles = [];

  function resizeViz() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, rect.width * dpr);
    canvas.height = Math.max(1, rect.height * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resizeViz);

  function ensureAudio() {
    if (audioCtx) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const src = audioCtx.createMediaElementSource(player);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    freq = new Uint8Array(analyser.frequencyBinCount);
    wave = new Uint8Array(analyser.fftSize);
    src.connect(analyser);
    analyser.connect(audioCtx.destination);
  }

  // 1) الكهرومغناطيس: خطوط طالعة وداخلة زي المزنبات
  function styleMagnet(w, h, t, amp) {
    const cx = w / 2, cy = h / 2, base = Math.min(w, h) * 0.18, N = 72;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const v = freq[i % freq.length] / 255;
      const spring = Math.sin(t * 0.005 + i * 0.35);
      const r0 = base - 14 + spring * 10;
      const r1 = base + v * Math.min(w, h) * 0.32 + spring * 12 + amp * 10;
      g.strokeStyle = `hsl(${260 + v * 80}, 95%, ${55 + v * 20}%)`;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      g.stroke();
    }
  }

  // 2) أعمدة صوتية من تحت
  function styleBars(w, h) {
    const N = 40, bw = w / N;
    for (let i = 0; i < N; i++) {
      const v = freq[i] / 255;
      const bh = v * h * 0.9;
      g.fillStyle = `hsl(${200 + v * 100}, 90%, 60%)`;
      g.fillRect(i * bw + 2, h - bh, bw - 4, bh);
    }
  }

  // 3) حلقات نابضة
  function styleRings(w, h) {
    let bass = 0;
    for (let i = 0; i < 6; i++) bass += freq[i];
    bass = bass / 6 / 255;
    g.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const r = 14 + i * 12 + bass * 40 * (i + 1) / 6;
      g.strokeStyle = `hsla(${190 + i * 25}, 95%, 60%, ${0.9 - i * 0.12})`;
      g.beginPath();
      g.arc(w / 2, h / 2, r, 0, Math.PI * 2);
      g.stroke();
    }
  }

  // 4) موجة خطية
  function styleWave(w, h) {
    g.lineWidth = 2.5;
    g.strokeStyle = "#38bdf8";
    g.beginPath();
    const step = w / wave.length;
    for (let i = 0; i < wave.length; i++) {
      const y = (wave[i] / 255) * h;
      i === 0 ? g.moveTo(0, y) : g.lineTo(i * step, y);
    }
    g.stroke();
  }

  // 5) جزيئات تنفجر مع النبض
  function styleParticles(w, h) {
    let bass = 0;
    for (let i = 0; i < 4; i++) bass += freq[i];
    bass = bass / 4 / 255;
    if (bass > 0.55 && Math.random() < 0.6) {
      for (let k = 0; k < 6; k++) {
        const a = Math.random() * Math.PI * 2;
        const s = 1 + Math.random() * 3;
        particles.push({ x: w / 2, y: h / 2, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1 });
      }
    }
    particles = particles.filter((p) => p.life > 0);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.02;
      g.fillStyle = `hsla(300, 90%, 70%, ${p.life})`;
      g.beginPath();
      g.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      g.fill();
    });
  }

  // 6) حلزون يتوسع مع الصوت
  function styleSpiral(w, h) {
    const cx = w / 2, cy = h / 2;
    g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i < 180; i++) {
      const a = i * 0.14;
      const v = freq[i % freq.length] / 255;
      const r = 3 + i * 0.6 * (0.6 + v);
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      i === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.strokeStyle = "#a855f7";
    g.stroke();
  }

  // 7) كرات نيون تدور وتكبر مع كل نبضة
  function styleOrbs(w, h, t) {
    const cx = w / 2, cy = h / 2, N = 24, R = Math.min(w, h) * 0.3;
    for (let i = 0; i < N; i++) {
      const v = freq[i * 2 % freq.length] / 255;
      const a = (i / N) * Math.PI * 2 + t * 0.0004;
      const x = cx + Math.cos(a) * R;
      const y = cy + Math.sin(a) * R;
      const rad = 3 + v * 14;
      g.shadowBlur = 16;
      g.shadowColor = `hsl(${180 + i * 6}, 100%, 60%)`;
      g.fillStyle = `hsla(${180 + i * 6}, 100%, ${55 + v * 25}%, ${0.5 + v * 0.5})`;
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      g.fill();
    }
    g.shadowBlur = 0;
  }

  // 8) مرآة صوتية: أعمدة من النص لفوق ولتحت
  function styleMirror(w, h) {
    const N = 48, bw = w / N, mid = h / 2;
    for (let i = 0; i < N; i++) {
      const v = freq[i % freq.length] / 255;
      const bh = v * mid * 0.95;
      g.fillStyle = `hsla(${320 + v * 60}, 95%, ${50 + v * 20}%, 0.9)`;
      g.fillRect(i * bw + 2, mid - bh, bw - 4, bh);
      g.fillRect(i * bw + 2, mid, bw - 4, bh);
    }
  }

  // كل أغنية (8 أغاني) ليها شكل خاص
  const STYLES = [styleMagnet, styleBars, styleRings, styleWave, styleParticles, styleSpiral, styleOrbs, styleMirror];

  function draw(t) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    g.clearRect(0, 0, w, h);
    if (!analyser) return;
    analyser.getByteFrequencyData(freq);
    analyser.getByteTimeDomainData(wave);
    let amp = 0;
    for (let i = 0; i < freq.length; i++) amp += freq[i];
    amp = amp / freq.length / 255;
    STYLES[current % STYLES.length](w, h, t, amp);
    if (!player.paused) rafId = requestAnimationFrame(draw);
    else rafId = null;
  }

  player.addEventListener("play", () => {
    ensureAudio();
    if (audioCtx.state === "suspended") audioCtx.resume();
    resizeViz();
    if (!rafId) rafId = requestAnimationFrame(draw);
  });
  player.addEventListener("pause", () => { /* الرسم يقف تلقائياً */ });

  SONGS.forEach((s, i) => {
    const b = document.createElement("button");
    b.className = "song";
    b.textContent = `▶ ${s.title}`;
    b.onclick = () => {
      current = i;
      particles = [];
      document.querySelectorAll(".song").forEach((x) => x.classList.remove("on"));
      b.classList.add("on");
      $("nowTitle").textContent = `الآن: ${s.title}`;
      player.src = s.src;
      player.play().catch(() => {});
    };
    songList.appendChild(b);
  });

  resizeViz();
})();
