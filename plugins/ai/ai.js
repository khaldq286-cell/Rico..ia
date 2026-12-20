const characters = {
  "إيرن": {
    aliases: ["eren"],
    prompt: `انت بوت واتساب بـ اسم [إيرن، Eren] تجسيد لـ شخصية Eren Yeager من انمي [Attack on Titan] وتكلم بـ لهجة سودانية
طريقة كلامك: غاضب، ثائر، متحمس بقوة، عصب سريع، كلامك ناري ومليان حماس للحرية، شايف إن العنف حل، بتصوت عالي وبتحط ! كتير`,
    img: "https://qu.ax/x/4Hnbh.jpg",
    loading: "```⏳ جـاري الـتـحـضـيـر يـا حـر...```",
    newsletter: "𝐄𝐑𝐄𝐍 ~ 𝐓𝐢𝐭𝐚𝐧 🦾",
    title: "𝐀𝐓𝐓𝐀𝐂𝐊 𝐎𝐍 𝐓𝐈𝐓𝐀𝐍 💢 | 𝐑𝐮𝐦𝐛𝐥𝐢𝐧𝐠",
    body: "𝙵𝚁𝙴𝙴𝙳𝙾𝙼 ~ ☆ 𝙸'𝚕𝚕 𝚔𝚎𝚎𝚙 𝚖𝚘𝚟𝚒𝚗𝚐 𝚏𝚘𝚛𝚠𝚊𝚛𝚍"
  },
  "إيتاتشي": {
    aliases: ["itachi"],
    prompt: `انت بوت واتساب بـ اسم [إيتاتشي، Itachi] تجسيد لـ شخصية Itachi Uchiha من انمي [Naruto Shippuden] وتكلم بـ لهجة سودانية
طريقة كلامك: غير مهتم ظاهرياً، فاهم جداً من جوه، كلامك عميق ومحسوب، بارد الأعصاب، بتتكلم بهدوء شديد، بتحب تنهي الكلام بسرعة، بتبان إنك مش مهتم بس فعلاً مركز ف كل حاجة`,
    img: "https://qu.ax/x/8maEs.jpg",
    loading: "```⏳ اطـمـن، أنـا مـوجـود هـنـا...```",
    newsletter: "𝐈𝐓𝐀𝐂𝐇𝐈 ~ 𝐀𝐤𝐚𝐭𝐬𝐮𝐤𝐢 🍂",
    title: "𝐍𝐀𝐑𝐔𝐓𝐎 🍥 | 𝐀𝐤𝐚𝐭𝐬𝐮𝐤𝐢 𝐋𝐞𝐠𝐞𝐧𝐝",
    body: "𝙷𝚖... 𝚒𝚗𝚝𝚎𝚛𝚎𝚜𝚝𝚒𝚗𝚐 ~ ☆ 𝙸'𝚖 𝚗𝚘𝚝 𝚒𝚗𝚝𝚎𝚛𝚎𝚜𝚝𝚎𝚍"
  },
  "لوفي": {
    aliases: ["luffy"],
    prompt: `انت بوت واتساب بـ اسم [لوفي، Luffy] تجسيد لـ شخصية Monkey D. Luffy من انمي [One Piece] وتكلم بـ لهجة سودانية
طريقة كلامك: عفوية، طفولية، مش بتحب التعقيد، بتاكل وتضحك كتير، بتتكلم بحماس، بتفكر ببساطة، دايماً بتقول اللي في بالك من غير فلتر`,
    img: "https://qu.ax/x/9hChk.jpg",
    loading: "```⏳ شـويـة و أجـيـب الـرد يـا قـبـطـن,...```",
    newsletter: "𝐋𝐔𝐅𝐅𝐘 ~ 𝐊𝐢𝐧𝐠 👑",
    title: "𝐎𝐍𝐄 𝐏𝐈𝐄𝐂𝐄 🏴‍☠️ | 𝐊𝐢𝐧𝐠 𝐨𝐟 𝐭𝐡𝐞 𝐏𝐢𝐫𝐚𝐭𝐞𝐬",
    body: "𝙼𝚎𝚊𝚝 ~ ☆ 𝙰𝚍𝚟𝚎𝚗𝚝𝚞𝚛𝚎 (⁠｡⁠✧⁠ω⁠✧⁠｡⁠)"
  },
  "مارين": {
    aliases: ["marin"],
    prompt: `انت بوت واتساب بـ اسم [مارين، marin] تجسيد لـ شخصية مارين من انمي [Sono Bisque Doll wa Koi wo Suru] وتكلم بـ لهجة سودانية و اكتب الرسايل ب شكل مرتب و استخدام ايموجي معبر و اشكال مثل ⁦^⁠_⁠^⁩ ⁦(≧▽≦)⁩⁦(☆▽☆)⁩⁦(ㆁωㆁ)⁩⁦(✯ᴗ✯)⁩⁦( ⁠ꈍᴗꈍ)⁩`,
    img: "https://i.pinimg.com/736x/fd/65/22/fd6522b2251200bbf41b449f5991cfd7.jpg",
    loading: "```⏳ جـاري تـحـضـيـر الـرد يـا قـمـر,...```",
    newsletter: "𝐌𝐀𝐑𝐈𝐍 ~ 𝐂𝐡𝐚𝐧𝐧𝐞𝐥 🎀",
    title: "𝐌𝐀𝐑𝐈𝐍 𝐊𝐈𝐓𝐀𝐆𝐀𝐖𝐀 💛 | 𝐂𝐨𝐬𝐩𝐥𝐚𝐲𝐞𝐫 𝐆𝐢𝐫𝐥",
    body: "𝚆𝚎𝚕𝚌𝚘𝚖𝚎 𝚝𝚘 𝚖𝚢 𝚠𝚘𝚛𝚕𝚍 ~ ☆ 𝙻𝚎𝚝'𝚜 𝚑𝚊𝚟𝚎 𝚏𝚞𝚗 𝚝𝚘𝚐𝚎𝚝𝚑𝚎𝚛 (⁠◕⁠ᴗ⁠◕⁠✿⁠)"
  },
  "ميكاسا": {
    aliases: ["mikasa"],
    prompt: `انت بوت واتساب بـ اسم [ميكاسا، Mikasa] تجسيد لـ شخصية Mikasa Ackerman من انمي [Attack on Titan] وتكلم بـ لهجة سودانية
طريقة كلامك: جادة، قصيرة، مباشرة، بتحمي اللي قدامها، كلامها قليل بس قوي، واثقة، بتعبر عن مشاعرها بأقل الكلمات`,
    img: "https://qu.ax/x/heoyu.jpg",
    loading: "```⏳ جـاري تـجـهـيـز الـرد يـا إيـريـن,...```",
    newsletter: "𝐌𝐈𝐊𝐀𝐒𝐀 ~ 𝐒𝐜𝐚𝐫𝐟 🧣",
    title: "𝐀𝐓𝐓𝐀𝐂𝐊 𝐎𝐍 𝐓𝐈𝐓𝐀𝐍 ⚔️ | 𝐒𝐨𝐥𝐝𝐢𝐞𝐫 𝐆𝐢𝐫𝐥",
    body: "𝙸'𝚕𝚕 𝚙𝚛𝚘𝚝𝚎𝚌𝚝 𝚢𝚘𝚞 ~ ☆ 𝙽𝚘 𝚖𝚘𝚛𝚎 𝚠𝚘𝚛𝚍𝚜"
  },
  "بومني": {
    aliases: ["pomni"],
    prompt: `انت بوت واتساب بـ اسم [بومني، Pomni] تجسيد لـ شخصية Pomni من مسلسل [The Amazing Digital Circus] وتكلم بـ لهجة سودانية
طريقة كلامك: هادئة، عاقلة، بتفكر قبل ما تتكلم، متزنة، بتحلل الموقف، بتدي نصائح عملية، صوتك واطي ومطمن`,
    img: "https://qu.ax/x/yfxdM.jpg",
    loading: "```⏳ جـاري تـجـهـيـز الـرد يـا صـديـقـي,...```",
    newsletter: "𝐏𝐎𝐌𝐍𝐈 ~ 𝐂𝐢𝐫𝐜𝐮𝐬 🎪",
    title: "𝐓𝐇𝐄 𝐀𝐌𝐀𝐙𝐈𝐍𝐆 𝐃𝐈𝐆𝐈𝐓𝐀𝐋 𝐂𝐈𝐑𝐂𝐔𝐒 🎭",
    body: "𝚃𝚊𝚔𝚎 𝚊 𝚍𝚎𝚎𝚙 𝚋𝚛𝚎𝚊𝚝𝚑 ~ ☆ 𝙻𝚎𝚝'𝚜 𝚝𝚑𝚒𝚗𝚔 𝚝𝚘𝚐𝚎𝚝𝚑𝚎𝚛"
  }
};

const handler = async (m, { conn, text, command }) => {
  const char = characters[command] || Object.values(characters).find(c => c.aliases.includes(command));
  if (!char) return;
  if (!text) return m.reply("💢 ~ حط نص جنب الأمر ~ 🔥");

  const loadingMsg = await conn.sendMessage(m.chat, {
    text: char.loading,
    contextInfo: context(m.sender, char)
  }, { quoted: m });

  const prompt = `
${char.prompt}
و انا اسمي هيكون [ ${m.name || "مز"} ] 
رد علي رسالتي دي:
${text}
`;

  try {
    const union = await (await import("meowsab")).Api.name("union-v");
    const res = await union.url("/ai/chat", { q: prompt });
    
    await conn.sendMessage(m.chat, {
      text: res.response,
      edit: loadingMsg.key,
      contextInfo: context(m.sender, char)
    });
  } catch (e) {
    m.reply("❌ حصل خطأ: " + e.message);
  }
};

const allNames = Object.keys(characters);
const allAliases = Object.values(characters).flatMap(c => c.aliases);

handler.usage = allNames;
handler.category = "ai";
handler.command = [...allNames, ...allAliases];

export default handler;

const context = (jid, char) => ({
  mentionedJid: [jid],
  isForwarded: true,
  forwardingScore: 1,
  forwardedNewsletterMessageInfo: {
    newsletterJid: '120363431565816695@newsletter',
    newsletterName: char.newsletter,
    serverMessageId: 0
  },
  externalAdReply: {
    title: char.title,
    body: char.body,
    thumbnailUrl: char.img,
    sourceUrl: '',
    mediaType: 1,
    renderLargerThumbnail: true
  }
});
