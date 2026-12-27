
const MENU_IMG = "https://files.catbox.moe/kzrc73.jpg";

const handler = async (m, { conn, args, command, cli }) => {
  const senderNum = m.sender.split("@")[0].split(":")[0];
  const status = {
    key: {
      participant: `${senderNum}@s.whatsapp.net`,
      remoteJid: "status@broadcast",
      fromMe: false,
    },
    message: {
      contactMessage: {
        displayName: `${m.pushName || "User"}`,
        vcard: `BEGIN:VCARD\nVERSION:3.0\nFN:${m.pushName || "User"}\nitem1.TEL;waid=${senderNum}:${senderNum}\nEND:VCARD`,
      },
    },
    participant: "0@s.whatsapp.net",
  };

  const CATEGORIES = [
    [1, "『✦』التـحـمـيـل『✦』", "downloads", "📂"],
    [2, "『✦』الـمـجـمـوعـات『✦』", "groups", "🐞"],
    [3, "『✦』الـمـلـصـقـات『✦』", "sticker", "🌄"],
    [4, "『✦』الـمـطـوريـن『✦』", "owners", "🇩🇪"],
    [5, "『✦』الادمــن『✦』", "admins", "👨🏻‍⚖️"],
    [6, "『✦』الالــعـاب『✦』", "games", "🎮"],
    [7, "『✦』الـتـرفـيـه والـمـرح『✦』", "fun", "🎭"],
    [8, "『✦』الـلـوجـو والـتـصـمـيـم『✦』", "logos", "🎨"],
    [9, "『✦』الـبـحـث『✦』", "search", "🔍"],
    [10, "『✦』الـذكـاء الاصـطـنـاعـي『✦』", "ai", "🤖"],
    [11, "『✦』الادوات والـتـحـويـلات『✦』", "tools", "🛠️"],
    [12, "『✦』الـبـوتـات الـفـرعـي『✦』", "sub", "♥️"],
    [13, "『✦』الـمـعـلـومـات『✦』", "info", "ℹ️"],
    [14, "『✦』الـجـيـف『✦』", "gif", "🎞️"],
    [15, "『✦』وضع_البوت『✦』", "mode", "⚙️"],
    [16, "『✦』كـل الأوامـر『✦』", "all", "🪻"],
  ];

  const CATEGORY_ALIASES = {
    download: "downloads",
    downloads: "downloads",
    group: "groups",
    groups: "groups",
    general: "groups",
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
    sarech: "search",
    ai: "ai",
    tool: "tools",
    tools: "tools",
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
    const rawCat = typeof c.category === "string" ? c.category.trim().toLowerCase() : "";
    if (rawCat && CATEGORY_ALIASES[rawCat]) {
      return CATEGORY_ALIASES[rawCat];
    }
    if (rawCat) return rawCat;
    if (c.owner) return "owners";
    return "tools";
  };

  const getCat = (n) => CATEGORIES.find((c) => c[0] === n);
  const selected = parseInt(args[0]);

  if (!selected && !args[0]) {
    const sections = [
      {
        title: "🪻 ~ الاقـسـام ~ 🪻",
        rows: CATEGORIES.map((c) => ({
          title: `${c[0]} ⟐ ${c[1]} ${c[3]}`,
          description: c[2] === "mode" ? "اضغط هنا لعرض الاوامر" : `↳ اضغط لعرض ${c[2] === "all" ? "جميع أوامر البوت" : `أوامر قسم ${c[1]}`}`,
          id: `.${command} ${c[0]}`,
        })),
      },
    ];

    const totalCmds = (await cli.commands()).length;
    const menuText = `
ᥕᥱιᥴ᥆ꦭᥱ ⲧ᥆ ♪ rιᥴ᥆ 𓏺⚔️𓏺𓏺 ۫ ɓ᥆ⲧ ⿻˖ׁׂׅ˖ׂׅ🖤.,
˚.𖦹 ⋅━ׄ━ׄ━ׄ━ׄ┄ׅ━ׄ ˹☬˼‏ ━ׄ┄ׅ━ׄ━ׄ━ׄ━ׄ⋅ 𖦹.˚
🝮 *الـمـسـتـخـدم* ˼‏👤˹ ⤺
*•「 @${senderNum} -⚡ 」•*
🝮 *الـمــطــوّر* ˼‏👑˹ ⤺
*•「 𝐑𝐈𝐂𝐎⚡ 」•*
🝮 *عـدد الأوامـر* ˼‏📜˹ ⤺
•「 ${totalCmds} -⚡ 」•
˚.𖦹 ⋅━ׄ━ׄ━ׄ━ׄ┄ׅ━ׄ ˹☬˼‏ ━ׄ┄ׅ━ׄ━ׄ━ׄ━ׄ⋅ 𖦹.˚
♢ •┆˹‼️╵ *اخـتـر قـسـمـاً مـن الـقـائـمـة أدنـاه* ╷⇊˼`;

    await conn.buttonV3(
      m.chat,
      {
        image: MENU_IMG,
        text: menuText,
        footer: "𝐫𝐢𝐜𝐨 ⇆ 𝐛𝐲 : 𝐑𝐈𝐂𝐎",
        buttons: [
          {
            name: "single_select",
            params: {
              title: "الاوامر",
              sections: sections,
            },
          },
          {
            name: "cta_url",
            params: {
              display_text: "القناة",
              url: "https://whatsapp.com/channel/0029Vb9Zc2JHltYAB5phWT46",
              merchant_url: "https://whatsapp.com/channel/0029Vb9Zc2JHltYAB5phWT46",
            },
          },
          {
            name: "quick_reply",
            params: {
              display_text: "تنصيب البوت",
              id: ".تنصيب",
            },
          },
        ],
        mentions: [m.sender],
        contextInfo: cli?.config?.info?.channel,
      },
      { quoted: status },
    );
    return;
  }

  const cat = getCat(selected);
  if (cat && cat[2] === "mode") {
    const modeText = `˚.𖦹 ⋅━ׄ━ׄ━ׄ━ׄ┄ׅ━ׄ ˹⚙️˼ ━ׄ┄ׅ━ׄ━ׄ━ׄ━ׄ⋅ 𖦹.˚
   ⪩ *وضع_البوت* ⪨
˚.𖦹 ⋅━ׄ━ׄ━ׄ━ׄ┄ׅ━ׄ ˹⚙️˼ ━ׄ┄ׅ━ׄ━ׄ━ׄ━ׄ⋅ 𖦹.˚

هـل تـريد ان يڪـون الـبوت خـاص بك او لا تـريد اسـتخدامه هنا اختار من الزرار

🌎 *الجميع*
الكل يقدر يستخدم البوت سواء قروب او خاص

🔒 *انا فقط*
لصحاب البوت

🔒 *القفل هنا فقط*
في الشات الخاص او القروب

🎉 *فتح هنا*
فتح في هذا القروب او الخاص`;

    await conn.buttonV3(
      m.chat,
      {
        text: modeText,
        footer: "𝐫𝐢𝐜𝐨 ⇆ 𝐛𝐲 : 𝐑𝐈𝐂𝐎",
        buttons: [
          { name: "quick_reply", params: { display_text: "🌎 الجميع", id: ".وضع الجميع" } },
          { name: "quick_reply", params: { display_text: "🔒 انا فقط", id: ".وضع انا" } },
          { name: "quick_reply", params: { display_text: "🔒 القفل هنا فقط", id: ".وضع القفل" } },
          { name: "quick_reply", params: { display_text: "🎉 فتح هنا", id: ".وضع فتح" } },
        ],
        mentions: [m.sender],
        contextInfo: cli?.config?.info?.channel,
      },
      { quoted: status },
    );
    return;
  }
  if (!cat) {
    await conn.sendMessage(
      m.chat,
      {
        text: `🪻: اختار رقم صحيح من 1 لـ ${CATEGORIES.length}`,
        contextInfo: cli?.config?.info?.channel,
      },
      { quoted: status },
    );
    return;
  }

  const cmds = await cli.commands();
  const categoryCmds = cmds.filter((c) => {
    const cmdList = Array.isArray(c.command) ? c.command : [c.command];
    if (cmdList.includes("اوامر") || cmdList.includes("menu")) return false;
    if (cat[2] === "all") return true;
    return resolveCategory(c) === cat[2];
  });

  const cmdsList = categoryCmds
    .flatMap((c) => {
      const rawUsage = c.usage ?? c.useg ?? [];
      const list = Array.isArray(rawUsage) ? rawUsage : [rawUsage];
      return list
        .filter((u) => typeof u === "string" && u.trim())
        .map((cmd) => {
          const cleanCmd = cmd.trim().replace(/^[./]/, "");
          return `⦑ ${cat[3]} ⦒ ⦂ .${cleanCmd}`;
        });
    })
    .join("\n");

  if (!cmdsList.length) {
    await conn.sendMessage(
      m.chat,
      { text: "🪻: القسم فاضي", contextInfo: cli?.config?.info?.channel },
      { quoted: status },
    );
    return;
  }

  const sectionText = `𖦹⋅━ׄ━ׄ━ׄ━ׄ┄ׅ━ׄ ˹☬˼ ━ׄ┄ׅ━ׄ━ׄ━ׄ━ׄ⋅𖦹
   ⪩ ${cat[2] === "all" ? "كـل أوامـر الـبـوت" : `قـسـم ${cat[1]}`} ${cat[3]} ⪨
𖦹⋅━ׄ━ׄ━ׄ━ׄ┄ׅ━ׄ ˹☬˼ ━ׄ┄ׅ━ׄ━ׄ━ׄ━ׄ⋅𖦹

${cmdsList}

˚.𖦹 ⋅━ׄ━ׄ━ׄ━ׄ┄ׅ━ׄ ˹🖤˼ ━ׄ┄ׅ━ׄ━ׄ━ׄ━ׄ⋅ 𖦹.˚
⦑ 🪻 ⦒ ⦂ ~ ${cli?.config?.info?.nameBot || "RICO_bot"} ↜ ⟦ رَبَّنَا اغْفِرْ لَنَا وَلِإِخْوَانِنَا ❤️ ⟧
> ⦂ 𝐫𝐢𝐜𝐨 ↚ 𝐛𝐲 : 𝐑𝐈𝐂𝐎 ╷`.trim();

  await conn.linkPreview(
    m.chat,
    {
      text: sectionText,
      url: MENU_IMG,
      height: 438,
      width: 734,
      title: "𝐑 𝐈 𝐂 𝐎 — 𝐁𝐎𝐓 🪻 | 𝐁𝐨𝐭 𝐢𝐬 𝐛𝐮𝐢𝐥𝐭 𝐨𝐧 𝐭𝐡𝐞 𝐌𝐄𝐎𝐖𝐒𝐀𝐁 𝐅𝐫𝐚𝐦𝐞𝐰𝐨𝐫𝐤",
      description: cat[2] === "all" ? "قـائـمـة جـمـيـع أوامـر الـبـوت 🪻" : `قـائـمـة أوامـر قـسـم ${cat[1]} ${cat[3]}`,
    },
    { quoted: status },
  );
};

handler.command = ["اوامر", "menu"];
export default handler;
