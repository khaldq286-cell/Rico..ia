import { Client } from "meowsab";
import { subBots, subs } from "./system/sub.js";
import { api } from "./system/api.js";
import "meowsab/safe";
import "./system/database.js";
import * as baileys from "baileys";
import notifications from "./system/notifications.js";
import path from "node:path";

/* ========== Client Config ======== */

const client = new Client({
  // commands
  plugsdir: "plugins",
  prefix: [".", "!"],

  // baileys
  library: [baileys],

  // session
  sessionStorage: {
    type: "sqlite",          
    path: "./session",
  },

  // pairing code
  login: {
    method: "pair",
    number: "249926041710",
    code: "RICO1234",
  },

  // owners
  owners: [
    { jid: "249926041710@s.whatsapp.net" },
    { jid: "966575252858@s.whatsapp.net", lid: "269144427626750@lid" },
    { jid: "966567158348@s.whatsapp.net", lid: "230919638098013@lid" },
    { jid: "201066826750@s.whatsapp.net", lid: "247579682029763@lid" },
    { lid: "1838246064203@lid" },
    { jid: "201027439894@s.whatsapp.net", lid: "140656605450455@lid" },
    { username: "T7_14" },  
  ],

  // control settings
  settings: {
    message_owner_only: false,
    private_mode: false,
    message_group_only: false,
    no_message_baileys: false,
    from_me: false,
  },
});

/* ========== Config Info ======== */

const { config } = client;

config.info = {
  nameBot: "𝐑𝐈𝐂𝐎 𝐁𝐎𝐓",
  title: "𝐑𝐈𝐂𝐎 𝐁𝐎𝐓 — 𝐏𝐎𝐖𝐄𝐑𝐄𝐃 𝐁𝐘 𝐌𝐄𝐎𝐖𝐒𝐀𝐁 𝐅𝐫𝐚𝐦𝐞𝐰𝐨𝐫𝐤",
  channel: {
    isForwarded: true,
    forwardingScore: 1,
    forwardedNewsletterMessageInfo: {
      newsletterJid: "120363225356834044@newsletter",
      newsletterName: "🇸🇩 𝐑𝐈𝐂𝐎 ☬ 𝐁𝐄𝐊𝐎 ☬ 𝐒𝐇𝐀𝐃𝐎𝐖 𝐁𝐎𝐓 🇸🇩",
      serverMessageId: 0,
    },
  },
  newsletter: {
    name: "🇸🇩 𝐑𝐈𝐂𝐎 ☬ 𝐁𝐄𝐊𝐎 ☬ 𝐒𝐇𝐀𝐃𝐎𝐖 𝐁𝐎𝐓 🇸🇩",
    jid: "120363225356834044@newsletter",
  },
  images: [
    "https://raw.githubusercontent.com/MohamedVex/Lora-Upload1/main/uploads/1791910619812.jpg",
    "https://raw.githubusercontent.com/MohamedVex/Lora-Upload1/main/uploads/1791910652175.jpg",
    "https://raw.githubusercontent.com/MohamedVex/Lora-Upload1/main/uploads/1791910673893.jpg",
    "https://raw.githubusercontent.com/MohamedVex/Lora-Upload1/main/uploads/1791910702904.jpg",
  ],
};

/* ========== Send the error to owner ======== */

const conn = client.sock;
const owner = client.owners?.[0]?.jid;

client.on("error", async (err) => {
  if (!conn || !owner) return;

  const errorText = String(err?.stack || err?.message || err).slice(0, 3500);

  try {
    await conn.sendMessage(owner, { text: errorText });
  } catch (e) {
    console.error("Failed to send error:", e);
  }
});

/* ========== Notification ======== */

const plugins = client.plug();
plugins.notification(notifications);
/* ========== Starting & Server ======== */

const CHANNEL_INVITE = "0029VbEATWdHgZWfwMtoip0V";

const start = async () => {
  await client.connect();
  try {
    const meta = await client.sock.newsletterMetadata("invite", CHANNEL_INVITE);
    config.info.channel.forwardedNewsletterMessageInfo.newsletterJid = meta.id;
    config.info.newsletter.jid = meta.id;
    console.log("CHANNEL JID", meta.id);
  } catch (e) {
    console.error("CHANNEL LOOKUP FAILED", e.message);
  }
  await subBots(client);
  await subs.start()
  await api({ client, subs })
};

start().catch((err) => {
  console.error("❌ Startup error:", err.message);
});
