const mineflayer = require("mineflayer");
const config = require("./config");

let active = false;

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function fetchPlayers() {
  if (active) throw new Error("Minecraft-запрос уже выполняется. Подожди завершения.");
  active = true;

  return new Promise((resolve, reject) => {
    let bot;
    let finished = false;
    let loginSent = false;
    let modeSent = false;

    const timeout = setTimeout(() => finish(new Error("Тайм-аут подключения к Minecraft.")), config.connectTimeoutMs);

    function finish(error, players) {
      if (finished) return;
      finished = true;
      clearTimeout(timeout);
      try { bot?.quit("TAB request finished"); } catch {}
      active = false;
      if (error) reject(error);
      else resolve(players);
    }

    try {
      const options = {
        host: config.mcHost,
        port: config.mcPort,
        username: config.mcUsername,
        auth: "offline",
        hideErrors: false
      };
      if (config.mcVersion.toLowerCase() !== "auto") options.version = config.mcVersion;

      bot = mineflayer.createBot(options);

      bot.on("error", err => finish(new Error(`Minecraft: ${err.message}`)));
      bot.on("kicked", reason => finish(new Error(`Сервер отключил бота: ${String(reason).slice(0, 300)}`)));

      bot.on("messagestr", message => {
        if (loginSent || !config.mcPassword) return;
        const text = String(message).toLowerCase();
        const asksLogin = /(\/login|\/l\s|please\s+login|логин|авториз|войдите|введите.*парол|enter.*password)/i.test(text);
        if (asksLogin) {
          loginSent = true;
          // Send the secret only after the server explicitly displays a login prompt.
          bot.chat(`/l ${config.mcPassword}`);
        }
      });

      bot.once("spawn", async () => {
        try {
          // Give any server login prompt time to arrive and be handled.
          await wait(4500);
          if (finished) return;
          if (!modeSent) {
            modeSent = true;
            bot.chat(config.modeCommand);
          }
          await wait(config.modeWaitMs);
          if (finished) return;

          // Mineflayer only exposes the player names the server sends to this client.
          const names = Object.keys(bot.players || {}).filter(Boolean);
          finish(null, names);
        } catch (err) {
          finish(err);
        }
      });
    } catch (err) {
      finish(err);
    }
  });
}

module.exports = { fetchPlayers };
