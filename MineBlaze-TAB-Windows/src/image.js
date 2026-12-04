const { createCanvas } = require("@napi-rs/canvas");

const COLORS = {
  bg: "#090D18",
  panel: "#111A2B",
  panel2: "#17243A",
  cyan: "#45F3FF",
  purple: "#B46CFF",
  green: "#55F7A8",
  red: "#FF557A",
  white: "#F4F7FF",
  muted: "#9EABC4"
};

function chunk(items, size = 20) {
  const result = [];
  for (let i = 0; i < items.length; i += size) result.push(items.slice(i, i + size));
  return result;
}

function categorize(players, friends, enemies) {
  const friendSet = new Set(friends.map(x => x.toLowerCase()));
  const enemySet = new Set(enemies.map(x => x.toLowerCase()));
  const result = { friends: [], players: [], enemies: [] };

  for (const name of [...new Set(players)].sort((a, b) => a.localeCompare(b))) {
    const key = name.toLowerCase();
    if (friendSet.has(key)) result.friends.push(name);
    else if (enemySet.has(key)) result.enemies.push(name);
    else result.players.push(name);
  }
  return result;
}

function drawPanel(ctx, x, y, width, title, pages, color) {
  const headerH = 48;
  const rowH = 27;
  const gap = 14;
  const panelH = headerH + 12 + 20 * rowH + 20;

  pages.forEach((names, pageIndex) => {
    const px = x + pageIndex * (width + gap);
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.fillStyle = COLORS.panel;
    roundRect(ctx, px, y, width, panelH, 14);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = color;
    roundRect(ctx, px, y, width, headerH, 14);
    ctx.fill();
    ctx.fillStyle = "#07101B";
    ctx.font = "bold 18px Arial";
    ctx.textAlign = "center";
    ctx.fillText(pageIndex === 0 ? title : `${title} ${pageIndex + 1}`, px + width / 2, y + 30);
    ctx.restore();

    ctx.fillStyle = COLORS.white;
    ctx.font = "15px Arial";
    ctx.textAlign = "left";
    for (let i = 0; i < names.length; i++) {
      const rowY = y + headerH + 17 + i * rowH;
      if (i % 2 === 0) {
        ctx.fillStyle = COLORS.panel2;
        roundRect(ctx, px + 9, rowY - 17, width - 18, 24, 6);
        ctx.fill();
      }
      ctx.fillStyle = COLORS.white;
      ctx.fillText(`${i + 1 + pageIndex * 20}. ${names[i]}`.slice(0, 38), px + 17, rowY);
    }
    ctx.fillStyle = COLORS.muted;
    ctx.font = "12px Arial";
    ctx.textAlign = "right";
    ctx.fillText(`${names.length}/20`, px + width - 14, y + panelH - 12);
  });

  return pages.length * (width + gap) - gap;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

async function makeTabImage(playerNames, friends, enemies) {
  const groups = categorize(playerNames, friends, enemies);
  const definitions = [
    { key: "friends", title: "FRIENDS", color: COLORS.green },
    { key: "players", title: "PLAYERS", color: COLORS.cyan },
    { key: "enemies", title: "ENEMIES", color: COLORS.red }
  ];
  const panelW = 230;
  const gap = 18;
  const panels = definitions.map(d => ({ ...d, pages: chunk(groups[d.key]) }));
  const totalColumns = panels.reduce((sum, p) => sum + Math.max(1, p.pages.length), 0);
  const width = Math.max(780, 48 + totalColumns * panelW + (totalColumns - 1) * gap + 48);
  const height = 690;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#080D1A");
  gradient.addColorStop(0.55, "#11112A");
  gradient.addColorStop(1, "#071925");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = COLORS.cyan;
  ctx.font = "bold 31px Arial";
  ctx.textAlign = "center";
  ctx.shadowColor = COLORS.cyan;
  ctx.shadowBlur = 18;
  ctx.fillText("MINEBLAZE  /  WAR OF KITS", width / 2, 55);
  ctx.shadowBlur = 0;

  ctx.fillStyle = COLORS.muted;
  ctx.font = "15px Arial";
  ctx.fillText(`ONLINE: ${playerNames.length}     •     GENERATED ${new Date().toLocaleString("ru-RU")}`, width / 2, 86);

  let x = 24;
  const y = 125;
  for (const panel of panels) {
    const pages = panel.pages.length ? panel.pages : [[]];
    const used = drawPanel(ctx, x, y, panelW, `${panel.title}  (${groups[panel.key].length})`, pages, panel.color);
    x += used + gap;
  }

  ctx.fillStyle = COLORS.muted;
  ctx.font = "12px Arial";
  ctx.textAlign = "center";
  ctx.fillText("MineBlaze TAB • Names visible to the connected client only", width / 2, height - 20);

  return canvas.toBuffer("image/png");
}

module.exports = { makeTabImage };
