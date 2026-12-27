const LINK_REGEX = /(https?:\/\/|chat\.whatsapp\.com\/|whatsapp\.com\/channel\/)\S+/i;

const handler = async (m, { conn, command, args }) => {
  const group = global.db?.groups?.[m.chat] || {};
  if (!global.db.groups) global.db.groups = {};
  if (!global.db.groups[m.chat]) global.db.groups[m.chat] = {};

  if (command === "التفعيلات") {
    if (!args[0]) {
      await conn.buttonV2(m.chat, {
        text: `*⪩ الـتـفـعـيـلات ↯ •*\n` +
              `── ⋅ ⋅ ── 🪻 ── ⋅ ⋅ ── \n\n` +
              `*『 🪻 اختار التفعيل اللي عايزه من الزرار 』*\n\n` +
              `── ⋅ ⋅ ── 🪻 ── ⋅ ⋅ ── \n` +
              `> ⦂ 𝐫𝐢𝐜𝐨 ↚ 𝐛𝐲 : 𝐑𝐈𝐂𝐎 ╷`,
        footer: "𝐫𝐢𝐜𝐨 ⇆ 𝐛𝐲 : 𝐑𝐈𝐂𝐎",
        buttons: [
          {
            name: "single_select",
            buttonParamsJson: JSON.stringify({
              title: "الاعدادات",
              sections: [
                {
                  title: "🪻 ~ الاقـسـام ~ 🪻",
                  highlight_label: "Popular",
                  rows: [
                    {
                      title: `⦑ ➊ ⦒ ⦂ مـنـع الـروابـط`,
                      description: `↳ الـحـالـة: ${group.no_links ? "مـفـعـل ✅" : "مـعـطـل ❌"}`,
                      id: `.${command} no_links`
                    },
                    {
                      title: `⦑ ➋ ⦒ ⦂ الادمـن فـقـط`,
                      description: `↳ الـحـالـة: ${group.onlyAdmin ? "مـفـعـل ✅" : "مـعـطـل ❌"}`,
                      id: `.${command} onlyAdmin`
                    },
                    {
                      title: `⦑ ➌ ⦒ ⦂ الـمـطـور فـقـط`,
                      description: `↳ الـحـالـة: ${group.onlyOwner ? "مـفـعـل ✅" : "مـعـطـل ❌"}`,
                      id: `.${command} onlyOwner`
                    },
                    {
                      title: `⦑ ➍ ⦒ ⦂ الـتـرحـيـب`,
                      description: `↳ الـحـالـة: ${group.welcome ? "مـفـعـل ✅" : "مـعـطـل ❌"}`,
                      id: `.${command} welcome`
                    }
                  ]
                }
              ]
            })
          }
        ],
        newsletter: {
          name: '𝐑𝐈𝐂𝐎 ~ 𝐂𝐡𝐚𝐧𝐧𝐞𝐥 🕷️',
          jid: '120363431565816695@newsletter'
        }
      }, { quoted: m });
      return;
    }

    const type = args[0];
    if (!["no_links", "onlyAdmin", "onlyOwner", "welcome"].includes(type)) return;

    const names = {
      no_links: "مـنـع الـروابـط",
      onlyAdmin: "الادمـن فـقـط",
      onlyOwner: "الـمـطـور فـقـط",
      welcome: "الـتـرحـيـب"
    };

    global.db.groups[m.chat][type] = !global.db.groups[m.chat][type];
    global.saveDB();

    return m.reply(
      `*⪩ تـم الـتـغـيـيـر ↯ •*\n` +
      `── ⋅ ⋅ ── 🪻 ── ⋅ ⋅ ── \n\n` +
      `⦑ ➊ ⦒ ⦂ ${names[type]}\n` +
      `⦑ ➋ ⦒ ⦂ الـحـالـة ↜ ⟦ ${global.db.groups[m.chat][type] ? "مـفـعـل ✅" : "مـعـطـل ❌"} ⟧\n\n` +
      `── ⋅ ⋅ ── 🪻 ── ⋅ ⋅ ── \n` +
      `> ⦂ 𝐫𝐢𝐜𝐨 ↚ 𝐛𝐲 : 𝐑𝐈𝐂𝐎 ╷`
    );
  }

  if (command === "بان") {
    const mentioned = m.mentionedJid?.[0];
    if (!mentioned) return m.reply(
      `*⪩ لازم تـعـمـل مـنـشـن ↯ •*\n` +
      `── ⋅ ⋅ ── 🪻 ── ⋅ ⋅ ── \n\n` +
      `⦑ ➊ ⦒ ⦂ .بـان @شـخـص\n\n` +
      `── ⋅ ⋅ ── 🪻 ── ⋅ ⋅ ── \n` +
      `> ⦂ 𝐫𝐢𝐜𝐨 ↚ 𝐛𝐲 : 𝐑𝐈𝐂𝐎 ╷`
    );

    if (!global.db.users) global.db.users = {};
    global.db.users[mentioned] = global.db.users[mentioned] || {};
    global.db.users[mentioned].banned = true;
    global.saveDB();

    await conn.sendMessage(m.chat, {
      text: `*⪩ تـم الـحـظـر ↯ •*\n` +
            `── ⋅ ⋅ ── 🪻 ── ⋅ ⋅ ── \n\n` +
            `⦑ ➊ ⦒ ⦂ الـمـسـتـخـدم ↜ ⟦ @${mentioned.split('@')[0]} ⟧\n` +
            `⦑ ➋ ⦒ ⦂ الـحـالـة ↜ ⟦ مـحـظـور 🚫 ⟧\n\n` +
            `── ⋅ ⋅ ── 🪻 ── ⋅ ⋅ ── \n` +
            `> ⦂ 𝐫𝐢𝐜𝐨 ↚ 𝐛𝐲 : 𝐑𝐈𝐂𝐎 ╷`,
      mentions: [mentioned]
    }, { quoted: m });
    return;
  }

  if (command === "فك_بان") {
    const mentioned = m.mentionedJid?.[0];
    if (!mentioned) return m.reply(
      `*⪩ لازم تـعـمـل مـنـشـن ↯ •*\n` +
      `── ⋅ ⋅ ── 🪻 ── ⋅ ⋅ ── \n\n` +
      `⦑ ➊ ⦒ ⦂ .فـك_بـان @شـخـص\n\n` +
      `── ⋅ ⋅ ── 🪻 ── ⋅ ⋅ ── \n` +
      `> ⦂ 𝐫𝐢𝐜𝐨 ↚ 𝐛𝐲 : 𝐑𝐈𝐂𝐎 ╷`
    );

    if (global.db.users?.[mentioned]) {
      global.db.users[mentioned].banned = false;
      global.saveDB();
    }

    await conn.sendMessage(m.chat, {
      text: `*⪩ تـم فـك الـحـظـر ↯ •*\n` +
            `── ⋅ ⋅ ── 🪻 ── ⋅ ⋅ ── \n\n` +
            `⦑ ➊ ⦒ ⦂ الـمـسـتـخـدم ↜ ⟦ @${mentioned.split('@')[0]} ⟧\n` +
            `⦑ ➋ ⦒ ⦂ الـحـالـة ↜ ⟦ مـفـعـول ✅ ⟧\n\n` +
            `── ⋅ ⋅ ── 🪻 ── ⋅ ⋅ ── \n` +
            `> ⦂ 𝐫𝐢𝐜𝐨 ↚ 𝐛𝐲 : 𝐑𝐈𝐂𝐎 ╷`,
      mentions: [mentioned]
    }, { quoted: m });
    return;
  }
};

// Runs on every message (before commands) to delete links when no_links is on.
// Assumes the loader calls handler.before and provides isAdmin / isBotAdmin / isOwner.
handler.before = async (m, { conn, isAdmin, isBotAdmin, isOwner }) => {
  if (!m.isGroup) return false;
  if (!global.db?.groups?.[m.chat]?.no_links) return false;
  if (m.fromMe || isAdmin || isOwner) return false;
  if (!isBotAdmin) return false;

  const text = m.text || m.body || "";
  if (!LINK_REGEX.test(text)) return false;

  try {
    await conn.sendMessage(m.chat, { delete: m.key });
    await conn.sendMessage(m.chat, {
      text: `🚫 @${m.sender.split("@")[0]} الروابط ممنوعة في هذا القروب`,
      mentions: [m.sender],
    });
  } catch (e) {
    console.error("no_links delete failed:", e.message);
  }
  return true;
};

handler.command = ["التفعيلات", "بان", "فك_بان"];
handler.usage = ["التفعيلات", "بان", "فك_بان"];
handler.category = "admins";
handler.admin = true;
handler.group = true;

export default handler;
