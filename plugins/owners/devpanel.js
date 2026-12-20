// أمر لوحة المطور: يرسل رابط صفحة الإدارة للمالك بس
// يحتاج متغيرات البيئة: PUBLIC_URL (رابط الاستضافة) و BOT_OWNERS (أرقام المالكين)
// كلمة السر هي RICO_ADMIN_ACTIVATION_CODE، وما بتنكتب في الرسالة

// الرقم الوحيد اللي يقدر يشغّل الأمر (يتغيّر من متغير DEV_PANEL_NUMBER)
const ALLOWED = (process.env.DEV_PANEL_NUMBER || "249926041710").replace(/\D/g, "");
const senderDigits = jid => String(jid || "").split("@")[0].split(":")[0].replace(/\D/g, "");

const handler = async (m, { conn }) => {
  if (senderDigits(m.sender) !== ALLOWED) return;

  const base = (process.env.PUBLIC_URL || "").trim().replace(/\/$/, "");

  if (!base) {
    try { await m.react("❌"); } catch {}
    return m.reply("🪻: حط رابط الاستضافة في متغير PUBLIC_URL عشان أقدر أرسل رابط اللوحة");
  }

  try { await m.react("🔐"); } catch {}

  await conn.sendMessage(
    m.chat,
    {
      text:
        `*⪩ لوحة المطور ↯ •*\n` +
        `── ⋅ ⋅ ── 🪻 ── ⋅ ⋅ ── \n\n` +
        `⦑ 🔗 ⦒ ⦂ الرابط ↜ ⟦ ${base}/developer.html ⟧\n` +
        `⦑ 🔑 ⦒ ⦂ كلمة السر ↜ ⟦ من متغيرات الاستضافة ⟧\n\n` +
        `── ⋅ ⋅ ── 🪻 ── ⋅ ⋅ ── \n` +
        `> ⦂ 𝐫𝐢𝐜𝐨 ↚ 𝐛𝐲 : 𝐑𝐈𝐂𝐎 ╷`,
    },
    { quoted: m }
  );
};

handler.command = ["لوحة المطور", "لوحه المطور", "devpanel"];
handler.usage = ["لوحة المطور"];
handler.category = "owners";
handler.owner = true;

export default handler;
