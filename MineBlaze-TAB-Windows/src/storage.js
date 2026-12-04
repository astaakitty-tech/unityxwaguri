const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const dataDir = process.env.DATA_DIR?.trim() || root;
fs.mkdirSync(dataDir, { recursive: true });
const friendsPath = path.join(dataDir, "friends.json");
const enemiesPath = path.join(dataDir, "enemies.json");

function loadList(file) {
  try {
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    return Array.isArray(data) ? [...new Set(data.filter(x => typeof x === "string").map(x => x.trim()).filter(Boolean))] : [];
  } catch {
    return [];
  }
}

function saveList(file, list) {
  fs.writeFileSync(file, JSON.stringify([...new Set(list)].sort((a, b) => a.localeCompare(b)), null, 2), "utf8");
}

const friends = loadList(friendsPath);
const enemies = loadList(enemiesPath);

module.exports = {
  friends,
  enemies,
  addFriend(name) {
    if (friends.some(x => x.toLowerCase() === name.toLowerCase())) return false;
    friends.push(name);
    saveList(friendsPath, friends);
    return true;
  },
  removeFriend(name) {
    const i = friends.findIndex(x => x.toLowerCase() === name.toLowerCase());
    if (i < 0) return false;
    friends.splice(i, 1);
    saveList(friendsPath, friends);
    return true;
  },
  addEnemy(name) {
    if (enemies.some(x => x.toLowerCase() === name.toLowerCase())) return false;
    enemies.push(name);
    saveList(enemiesPath, enemies);
    return true;
  },
  removeEnemy(name) {
    const i = enemies.findIndex(x => x.toLowerCase() === name.toLowerCase());
    if (i < 0) return false;
    enemies.splice(i, 1);
    saveList(enemiesPath, enemies);
    return true;
  }
};
