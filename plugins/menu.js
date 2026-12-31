// RICO menu: lists the categories, then shows the commands of one category.
//   .اوامر        -> category list
//   .اوامر 3      -> commands of category 3

const SEP = "┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄";
const DECO = ".─ִ╾ׄ─ִ─ִ╾ ࣪🪻.─ִ╾ׄ─ִ─ִ╾ ࣪";
const WAVE = "── ⋅ ⋅ ── 🪻 ── ⋅ ⋅ ──";
const MENU_IMG = "https://files.catbox.moe/622iwo.jpg";
const CHANNEL_LINK = "https://whatsapp.com/channel/0029VbEATWdHgZWfwMtoip0V";

const CATEGORIES = [
  [1, "التـحـمـيـل", "downloads", "📂"],
  [2, "الـمـجـمـوعـات", "groups", "🐞"],
  [3, "الـمـلـصـقـات", "sticker", "🌄"],
  [4, "الـمـطـوريـن", "owners", "👑"],
  [5, "الادمــن", "admins", "👨🏻‍⚖️"],
  [6, "الالــعـاب", "games", "🎮"],
  [7, "الـتـرفـيـه والـمـرح", "fun", "🎭"],
  [8, "الـلـوجـو والـتـصـمـيـم", "logos", "🎨"],
  [9, "الـبـحـث", "search", "🔍"],
  [10, "الـذكـاء الاصـطـنـاعـي", "ai", "🤖"],
  [11, "الادوات والـتـحـويـلات", "tools", "🛠️"],
  [12, "الـبـوتـات الـفـرعـيـة", "sub", "♥️"],
  [13, "الـمـعـلـومـات", "info", "ℹ️"],
  [14, "الـجـيـف", "gif", "🎞️"],
  [15, "كـل الأوامـر", "all", "🪻"],
];

// Category names used in plugin files -> the category number above.
const CATEGORY_ALIASES = {
  download: "downloads",
  downloads: "downloads",
  group: "groups",
  groups: "groups",
  general: "info",
  sticker: "sticker",
  stickers: "sticker",
  owner: "owners",
  owners: "owners",
  admin: "admins",
  admins: "admins",
  game: "games",
  games: "games",
  fun: "fun",
  logo: "logos",
  logos: "logos",
  search: "search",
  ai: "ai",
  tool: "tools",
  tools: "tools",
  voice: "tools",
  sub: "sub",
  subs: "sub",
  subbot: "sub",
  subbots: "sub",
  info: "info",
  information: "info",
  gif: "gif",
  gifs: "gif",
};

const resolveCategory = (c) => {
  const raw = typeof c.category === "string" ? c.category.trim().toLowerCase() : "";
  if (raw && CATEGORY_ALIASES[raw]) return CATEGORY_ALIASES[raw];
  if (raw) return raw;
  if (c.owner) return "owners";
  return "tools";
};

const handler = async (m, { conn, args, command, cli }) => {
  await m.react("⚙️").catch(() => {});
  const info = { contextInfo: cli?.config?.info?.channel };
  const senderNum = m.sender.split("@")[0].split(":")[0];

  try {
    // Main page: the category list.
    if (!args[0]) {
      const list = CATEGORIES.map((c) => `⦑ ${c[0]} ⦒ ⦂ ${c[1]} ${c[3]}`).join("\n");

      const text =
        `╭┈───〔 🪻 〕┈───⊷\n` +
        `ان مــــــع العـــــسر يـسرى\n` +
        `╰───────────────────⊷\n\n` +
        `${DECO}\n` +
        `*『 𝑾𝒆𝒍𝒄𝒐𝒎𝒆 𝒕𝒐 𝑹𝑰𝑪𝑶 𝑩𝑶𝑻 』*\n` +
        `${DECO}\n\n` +
        `*👤 ⇢ المـــــستخدم*\n` +
        `_↳ ⇢ @${senderNum}_\n\n` +
        `*🪀 ⇢ المطـور*\n` +
        `_↳ ⇢ 𝐑 𝐈 𝐂 𝐎_\n\n` +
        `*🕹️ ⇢ قـائـمـة الأوامـر*\n` +
        `_↳ ⇢ اخــــــتار من القـائمة ادنـاها_\n` +
        `_↳ ⇢ الاوامـر_\n\n` +
        `${list}\n\n` +
        `⦑ 📌 ⦒ ⦂ اكتب ↜ ⟦ .${command} الرقم ⟧ عشان تشوف أوامر القسم\n` +
        `⦑ 🔗 ⦒ ⦂ القناة ↜ ⟦ ${CHANNEL_LINK} ⟧\n\n` +
        `𝐫𝐢𝐜𝐨 ⇆ 𝐛𝐲 : 𝐑𝐈𝐂𝐎`;

      await conn.sendMessage(
        m.chat,
        { image: { url: MENU_IMG }, caption: text, mentions: [m.sender], ...info },
        { quoted: m }
      );
      await m.react("🪻").catch(() => {});
      return;
    }

    // A category number.
    const selected = parseInt(args[0], 10);
    const cat = CATEGORIES.find((c) => c[0] === selected);
    if (!cat) {
      await m.react("❌").catch(() => {});
      return conn.sendMessage(
        m.chat,
        { text: `🪻: اختار رقم صحيح من 1 لـ ${CATEGORIES.length}`, ...info },
        { quoted: m }
      );
    }

    const cmds = (await cli.commands?.()) || [];
    const inCategory = cmds.filter((c) => {
      const names = Array.isArray(c.command) ? c.command : [c.command];
      if (names.includes("اوامر") || names.includes("menu")) return false;
      if (cat[2] === "all") return true;
      return resolveCategory(c) === cat[2];
    });

    const lines = inCategory
      .flatMap((c) => {
        const raw = c.usage ?? c.useg ?? [];
        const list = Array.isArray(raw) ? raw : [raw];
        return list
          .filter((u) => typeof u === "string" && u.trim())
          .map((u) => `⦑ ${cat[3]} ⦒ ⦂ .${u.trim().replace(/^[./]/, "")}`);
      })
      .join("\n");

    if (!lines) {
      await m.react("❌").catch(() => {});
      return conn.sendMessage(m.chat, { text: "🪻: القسم فاضي", ...info }, { quoted: m });
    }

    const title = cat[2] === "all" ? "كـل أوامـر الـبـوت" : `قـسـم ${cat[1]}`;
    const text =
      `╭┈───〔 🪻 〕┈───⊷\n` +
      `${title} ${cat[3]}\n` +
      `╰───────────────────⊷\n\n` +
      `${DECO}\n` +
      `*『 الأوامـر 』*\n` +
      `${DECO}\n\n` +
      `${lines}\n\n` +
      `⦑ 🪻 ⦒ ⦂ ~ ${cli?.config?.info?.nameBot || "RICO BOT"}\n` +
      `𝐫𝐢𝐜𝐨 ⇆ 𝐛𝐲 : 𝐑𝐈𝐂𝐎`;

    await conn.sendMessage(
      m.chat,
      { image: { url: MENU_IMG }, caption: text, ...info },
      { quoted: m }
    );
    await m.react("🪻").catch(() => {});
  } catch (e) {
    await m.react("❌").catch(() => {});
    await m.reply(`*⪩ حصل خطأ ↯ •*\n${SEP}\n\n⦑ ➊ ⦒ ⦂ ${e.message}\n\n${SEP}`);
  }
};

handler.command = ["اوامر", "menu"];
handler.category = "info";
handler.usage = ["اوامر"];

export default handler;
