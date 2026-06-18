require("dotenv").config();
const {
  Client,
  GatewayIntentBits,
  Partials,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
  partials: [Partials.Message, Partials.Channel],
});

const PREFIX = process.env.PREFIX || "!";

const COLORS = {
  Pastel: {
    embedColor: "#FFB6C1",
    list: [
      { name: "Cotton Candy Cloud", hex: "#FFB6C1", emoji: "🍬" },
      { name: "Lavender Haze", hex: "#B57EDC", emoji: "🪻" },
      { name: "Peach Nectar", hex: "#FFDAB9", emoji: "🍑" },
      { name: "Mint Mojito", hex: "#AAF0D1", emoji: "🌿" },
      { name: "Blueberry Milk", hex: "#AEC6CF", emoji: "🫐" },
      { name: "Blush Mirage", hex: "#FFC0CB", emoji: "💞" },
      { name: "Dreamy Lilac", hex: "#E6E6FA", emoji: "🦄" },
      { name: "Buttercream Glow", hex: "#FFFDD0", emoji: "🧈" },
    ],
  },
  Neon: {
    embedColor: "#FF6EC7",
    list: [
      { name: "Neon Dreams", hex: "#FF6EC7", emoji: "🌈" },
      { name: "Solar Flare", hex: "#FFD700", emoji: "☀️" },
      { name: "Ultra Violet Beam", hex: "#7F00FF", emoji: "🟣" },
      { name: "Toxic Lime", hex: "#BFFF00", emoji: "💚" },
      { name: "Grape Fizz", hex: "#9932CC", emoji: "🍇" },
      { name: "Cyber Aqua", hex: "#00FFFF", emoji: "🌊" },
      { name: "Electric Rose", hex: "#FF1493", emoji: "🌹" },
      { name: "Laser Lemon", hex: "#FFFF66", emoji: "🍋" },
    ],
  },
  Sunset: {
    embedColor: "#FF4500",
    list: [
      { name: "Golden Hour", hex: "#FF8C00", emoji: "🌅" },
      { name: "Blood Orange", hex: "#FF4500", emoji: "🍊" },
      { name: "Twilight Velvet", hex: "#4B0082", emoji: "🌆" },
      { name: "Summer Heat", hex: "#FF2400", emoji: "🌡️" },
      { name: "Desert Rose", hex: "#E37383", emoji: "🌺" },
      { name: "Amber Glow", hex: "#FFBF00", emoji: "🕯️" },
    ],
  },
  Royal: {
    embedColor: "#FFD700",
    list: [
      { name: "Imperial Gold", hex: "#FFD700", emoji: "👑" },
      { name: "Majestic Purple", hex: "#800080", emoji: "🏰" },
      { name: "Midnight Sapphire", hex: "#082567", emoji: "💎" },
      { name: "Ruby Throne", hex: "#9B111E", emoji: "🍷" },
      { name: "Emerald Knight", hex: "#50C878", emoji: "🛡️" },
      { name: "Silver Lining", hex: "#C0C0C0", emoji: "⚔️" },
    ],
  },
  Dark: {
    embedColor: "#2F4F4F",
    list: [
      { name: "Midnight Void", hex: "#0D0D0D", emoji: "🖤" },
      { name: "Obsidian Soul", hex: "#1A1A1A", emoji: "🌑" },
      { name: "Crimson Eclipse", hex: "#8B0000", emoji: "🩸" },
      { name: "Phantom Grey", hex: "#696969", emoji: "🌫️" },
      { name: "Lunar Ashen", hex: "#2F4F4F", emoji: "🌙" },
      { name: "Shadow Orchid", hex: "#301934", emoji: "🥀" },
      { name: "Inkstorm", hex: "#191970", emoji: "🌌" },
      { name: "Molten Ember", hex: "#B22222", emoji: "🔥" },
    ],
  },
};

// 🌈 Helper for 2-color gradients
function getGradientPair(hex) {
  const primary = hex.toUpperCase();
  const r = parseInt(primary.slice(1, 3), 16);
  const g = parseInt(primary.slice(3, 5), 16);
  const b = parseInt(primary.slice(5, 7), 16);
  const darken = (v) => Math.max(0, Math.floor(v * 0.75)).toString(16).padStart(2, '0');
  const secondary = `#${darken(r)}${darken(g)}${darken(b)}`.toUpperCase();
  return { primary, secondary };
}

async function ensureRoles(guild) {
  const botRolePos = guild.members.me.roles.highest.position;
  for (const cat in COLORS) {
    for (const c of COLORS[cat].list) {
      let role = guild.roles.cache.find(r => r.name === c.name);
      const { primary, secondary } = getGradientPair(c.hex);

      if (!role) {
        role = await guild.roles.create({
          name: c.name,
          color: c.hex,
          reason: "Gradient Minimalist Setup"
        }).catch(() => null);
        
        if (role) await role.setPosition(botRolePos - 1).catch(() => {});
      }
      
      if (role && role.setColors) {
        await role.setColors({ primaryColor: primary, secondaryColor: secondary }).catch(() => {});
      }
    }
  }
}

async function postColorEmbeds(channel) {
  for (const cat in COLORS) {
    const category = COLORS[cat];
    
    // Minimalist Description: Only Emoji + Role Mention
    const colorListString = category.list.map(c => {
      const role = channel.guild.roles.cache.find(r => r.name === c.name);
      return `${c.emoji} — ${role ? `<@&${role.id}>` : "`Role Missing`"}`;
    }).join("\n");

    const embed = new EmbedBuilder()
      .setTitle(`${cat} Palette 🎨`)
      .setDescription(`${colorListString}`)
      .setColor(category.embedColor);

    const rows = [];
    let currentRow = new ActionRowBuilder();

    category.list.forEach((c, idx) => {
      currentRow.addComponents(
        new ButtonBuilder()
          .setCustomId(c.name)
          .setEmoji(c.emoji)
          .setStyle(ButtonStyle.Secondary)
      );

      if ((idx + 1) % 5 === 0 || idx === category.list.length - 1) {
        rows.push(currentRow);
        currentRow = new ActionRowBuilder();
      }
    });

    await channel.send({ embeds: [embed], components: rows });
  }

  const resetRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId("resetColor").setLabel("Remove Color").setStyle(ButtonStyle.Danger)
  );
  await channel.send({ components: [resetRow] });
}

client.on("messageCreate", async (msg) => {
  if (msg.author.bot || !msg.content.startsWith(PREFIX)) return;
  const cmd = msg.content.slice(PREFIX.length).trim().toLowerCase();

  if (cmd === "setupcolors") {
    const status = await msg.reply("⏳ Cleaning up and syncing minimalist styles...");
    try {
      await ensureRoles(msg.guild);
      await postColorEmbeds(msg.channel);
      await status.delete().catch(() => {});
    } catch (err) {
      console.error(err);
      await msg.reply("❌ Error during minimalist setup.");
    }
  }
});

client.on("interactionCreate", async (int) => {
  if (!int.isButton()) return;
  await int.deferReply({ ephemeral: true });

  const allRoleNames = Object.values(COLORS).flatMap(cat => cat.list.map(c => c.name));
  const rolesToRemove = int.member.roles.cache.filter(r => allRoleNames.includes(r.name));

  for (const role of rolesToRemove.values()) {
    await int.member.roles.remove(role).catch(() => {});
  }

  if (int.customId === "resetColor") return int.editReply("🎨 Color removed.");

  const role = int.guild.roles.cache.find(r => r.name === int.customId);
  if (role) {
    await int.member.roles.add(role);
    await int.editReply(`✨ Equipped!`);
  } else {
    await int.editReply("❌ Role not found.");
  }
});

client.login(process.env.TOKEN);