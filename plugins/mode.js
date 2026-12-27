// Bot mode plugin: all / owner / lock / unlock
// Settings are stored in global.db (same as the antilink settings) and saved with global.saveDB()

const MODES = {
  الجميع: "all",
  all: "all",
  انا: "owner",
  owner: "owner",
  القفل: "lock",
  lock: "lock",
  فتح: "unlock",
  unlock: "unlock",
};

const handler = async (m, { conn, args, cli }) => {
  global.db ??= {};
  global.db.settings ??= {};
  global.db.groups ??= {};
  global.db.groups[m.chat] ??= {};

  const choice = (args[0] || "").trim();
  const action = MODES[choice];

  if (!action) {
    await conn.sendMessage(
      m.chat,
      { text: "⚙️ استخدم: .وضع الجميع | .وضع انا | .وضع القفل | .وضع فتح", contextInfo: cli?.config?.info?.channel },
      { quoted: m },
    );
    return;
  }

  let reply = "";
  if (action === "all" || action === "owner") {
    global.db.settings.mode = action;
    reply = action === "all" ? "🌎 البوت متاح للجميع (قروب وخاص)" : "🔒 البوت للمطورين بس";
  } else if (action === "lock") {
    global.db.groups[m.chat].locked = true;
    reply = "🔒 تم قفل البوت هنا";
  } else {
    global.db.groups[m.chat].locked = false;
    reply = "🎉 تم فتح البوت هنا";
  }

  global.saveDB?.();
  await conn.sendMessage(m.chat, { text: reply, contextInfo: cli?.config?.info?.channel }, { quoted: m });
};

// Called by the main message handler before running any command.
// Returns true if the user is allowed to use the bot in this chat.
handler.canUse = (m, isOwner) => {
  const mode = global.db?.settings?.mode || "all";
  const locked = global.db?.groups?.[m.chat]?.locked === true;
  if (mode === "owner" && !isOwner) return false;
  if (locked && !isOwner) return false;
  return true;
};

handler.command = ["وضع", "mode"];
handler.owner = true;

export default handler;
