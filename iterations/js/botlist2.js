const mineflayer = require('mineflayer');
const { pathfinder, Movements , goals } = require('mineflayer-pathfinder');
const { Item, ItemStack } = require('prismarine-item');
const mcData = require('minecraft-data')('1.21.6');

const bot = mineflayer.createBot({
  host: '223.236.214.98' ,
  port: 25565,
  username: 'Ozymandias',
  auth: 'offline' ,
  version: '1.21.6'
});

bot.loadPlugin(pathfinder);

bot.on('login' , () => {
  console.log(`Logged in as ${bot.username}`);
});

bot.on('chat' , (username, message) => {
  if (username === bot.username) return;

  if (message === 'hello') {
    bot.chat('Hello there!');
  }

  if (message.startsWith('come ') && message.length > 5) {
    const coords = message.slice(5);
    const [x , y, z] = coords.split(',').map(Number);
    if (isNaN(x) || isNaN(y) || isNaN(z)) {
      bot.chat('Invalid coordinates format.');
      return;
    }
    bot.chat('Coming!');
    moveToCoordinates(x , y, z);
  }

  if (message.startsWith('mine ')) {
    const coords = message.slice(5).split(' to ');
    if (coords.length !== 2) {
      bot.chat('Invalid mining command format.');
      return;
    }

    const fromCoords = coords[0].split(',').map(Number);
    const toCoords = coords[1].split(',').map(Number);

    if (fromCoords.length !== 3 || toCoords.length !== 3) {
      bot.chat('Invalid coordinates.');
      return;
    }

    mineArea(fromCoords, toCoords);
  }

  if (message.startsWith('give ')) {
    const targetUsername = message.slice(5).trim();
    const targetPlayer = bot.players[targetUsername];
    if (!targetPlayer) {
      bot.chat('Player not found.');
      return;
    }

    giveAllItemsToPlayer(targetPlayer.entity);
  }
});

function moveToCoordinates(x , y , z) {
  const defaultMove = new Movements(bot , mcData);
  bot.pathfinder.setMovements(defaultMove);
  bot.pathfinder.setGoal(new goals.GoalBlock(x , y , z));

  console.log(`Moving to (${x}, ${y}, ${z})...`);
}

async function mineArea(fromCoords , toCoords) {
  const [fromX , fromY , fromZ] = fromCoords;
  const [toX, toY , toZ] = toCoords;

  for (let x = Math.min(fromX , toX); x <= Math.max(fromX , toX); x++) {
    for (let y = Math.min(fromY, toY); y <= Math.max(fromY , toY); y++) {
      for (let z = Math.min(fromZ, toZ); z <= Math.max(fromZ , toZ); z++) {
        await mineBlockAt(x , y, z);
      }
    }
  }
  bot.chat('Mining complete!');
}

async function mineBlockAt(x, y, z) {
  const block = bot.blockAt(new mineflayer.Vec3(x, y , z));
  if (block) {
    const bestTool = findBestMiningTool(block);
    if (bestTool) {
      bot.equip(bestTool, 'hand');
    }
    bot.dig(block, () => {
      console.log(`Mining block at (${x}, ${y}, ${z})`);
    });
  }
}

function findBestMiningTool(block) {
  const tools = bot.inventory.items().filter(item => item?.type === mcData.itemsByName['diamond_pickaxe'].id || item?.type === mcData.itemsByName['iron_pickaxe'].id || item?.type === mcData.itemsByName['stone_pickaxe'].id);
  if (tools.length === 0) return null;

  const bestTool = tools.reduce((best, tool) => {
    return best ? (tool.durability > best.durability ? tool : best) : tool;
  }, null);

  return bestTool;
}

function giveAllItemsToPlayer(playerEntity) {
  const items = bot.inventory.items();
  items.forEach(item => {
    bot.tossStack(item, () => {
      console.log(`Giving item ${item.displayName} to ${playerEntity.username}`);
    });
  });
}

bot.on('death', () => {
  console.log(`${bot.username} has died. Respawning...`);
  bot.emit('spawn');
});

bot.on('error', err => console.log(`Error: ${err}`));
bot.on('end', () => console.log('Disconnected!'));

bot.once('spawn' , () => {
  console.log("Bot is ready!");
});
