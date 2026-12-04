const {
  Client,
  GatewayIntentBits,
  AttachmentBuilder
} = require("discord.js");
const config = require("./config");
const storage = require("./storage");
const { fetchPlayers } = require("./minecraft");
const { makeTabImage } = require("./image");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

function isAdmin(message) {
  return message.author.id === config.adminUserId;
}

function allowedChannel(message) {
  return !config.discordChannelId || message.channel.id === config.discordChannelId;
}

function usage() {
  return [
    "**Команды MineBlaze TAB:**",
    "`#tab` — получить PNG со списком игроков режима /kp2",
    "`#friendadd Ник` / `#friendremove Ник`",
    "`#enemyadd Ник` / `#enemyremove Ник`",
    "`#friends` / `#enemies`"
  ].join("\n");
}

async function handleMessage(message) {
  if (message.author.bot || !message.content.startsWith("#")) return;
  if (!allowedChannel(message)) return;

  const [command, ...args] = message.content.trim().split(/\s+/);
  const name = args.join(" ").trim();

  if (!isAdmin(message)) {
    await message.reply("Эта команда доступна только владельцу бота.");
    return;
  }

  if (command === "#help") {
    await message.reply(usage());
    return;
  }

  const actions = {
    "#friendadd": () => storage.addFriend(name),
    "#friendremove": () => storage.removeFriend(name),
    "#enemyadd": () => storage.addEnemy(name),
    "#enemyremove": () => storage.removeEnemy(name)
  };

  if (actions[command]) {
    if (!name || name.length > 32) {
      await message.reply("Укажи один ник длиной от 1 до 32 символов.");
      return;
    }
    const changed = actions[command]();
    const label = command.startsWith("#friend") ? "друзей" : "врагов";
    await message.reply(changed ? `Готово: **${name}** обновлён в списке ${label}.` : `Ничего не изменилось: **${name}** уже есть в списке или не найден.`);
    return;
  }

  if (command === "#friends" || command === "#enemies") {
    const list = command === "#friends" ? storage.friends : storage.enemies;
    const title = command === "#friends" ? "Друзья" : "Враги";
    await message.reply(list.length ? `**${title} (${list.length}):**\n${list.join(", ")}` : `Список «${title}» пуст.`);
    return;
  }

  if (command !== "#tab") return;

  const status = await message.reply("Подключаюсь к MineBlaze, выполняю `/kp2` и собираю доступный TAB…");
  try {
    const players = await fetchPlayers();
    const png = await makeTabImage(players, storage.friends, storage.enemies);
    const attachment = new AttachmentBuilder(png, { name: "mineblaze-tab.png" });
    await status.edit({
      content: `**MineBlaze — Война наборов**\nПолучено имён: **${players.length}**. Это только игроки, чьи данные сервер передал подключённому клиенту.`,
      files: [attachment]
    });
  } catch (error) {
    console.error("TAB error:", error.message);
    await status.edit(`Не удалось получить TAB: ${error.message}\nПроверь доступность сервера, версию протокола и разрешение автоматических подключений.`);
  }
}

client.once("ready", () => {
  console.log(`Discord bot ready: ${client.user.tag}`);
  console.log("Use #help in your Discord server.");
});

client.on("messageCreate", message => {
  handleMessage(message).catch(async error => {
    console.error(error);
    try { await message.reply("Произошла внутренняя ошибка команды."); } catch {}
  });
});

client.login(config.discordToken).catch(error => {
  console.error("Discord login failed:", error.message);
  process.exit(1);
});
