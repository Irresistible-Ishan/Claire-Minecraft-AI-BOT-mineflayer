const mineflayer = require('mineflayer');
const { pathfinder, Movements , goals } = require('mineflayer-pathfinder');
const { GoalBlock } = goals;
const { Vec3 } = require('vec3');

const bot = mineflayer.createBot({
  host: '223.236.214.98' ,
  port: 25565 ,
  username: 'claire' ,
  auth: 'offline',
  version: false
});

bot.loadPlugin(pathfinder);

bot.on('login' , () => {
  console.log(`Logged in as ${bot.username}`);
});

bot.on('chat' , (username , message) => {
  if (username === bot.username) return;

  try {
    const comeMatch = message.match(/^\.come (-?\d+),(-?\d+),(-?\d+)$/);
    if (comeMatch) {
      const [_ , x , y, z] = comeMatch.map(Number);
      bot.pathfinder.setGoal(new GoalBlock(x , y, z));
      return;
    }

    const mineMatch = message.match(/^\.mine (-?\d+),(-?\d+),(-?\d+) (-?\d+),(-?\d+),(-?\d+)$/);
    if (mineMatch) {
      const [_ , x1, y1 , z1, x2 , y2, z2] = mineMatch.map(Number);
      startMiningArea(x1, y1, z1 , x2, y2, z2);
      return;
    }

    if (message === '.throwall') {
      dropAll();
      return;
    }
  } catch (error) {
    console.error(`Chat command error: ${error.message}`);
  }
});

bot.on('death' , () => {
  bot.emit('respawn');
});

function startMiningArea(x1 , y1, z1 , x2, y2, z2) {
  try {
    for (let x = Math.min(x1 , x2); x <= Math.max(x1, x2); x++) {
      for (let y = Math.min(y1, y2); y <= Math.max(y1 , y2); y++) {
        for (let z = Math.min(z1 , z2); z <= Math.max(z1, z2); z++) {
          const block = bot.blockAt(new Vec3(x , y , z));
          if (block && bot.canSeeBlock(block)) {
            bot.dig(block);
          }
        }
      }
    }
  } catch (error) {
    console.error(`Mining error: ${error.message}`);
  }
}

function dropAll() {
  try {
    const items = bot.inventory.items();
    for (const item of items) {
      bot.tossStack(item);
    }
  } catch (error) {
    console.error(`Item drop error: ${error.message}`);
  }
}

bot.on('error', err => {
  console.error(`Error: ${err.message}`);
});

bot.on('end' , () => {
  console.log('Bot disconnected! Reconnecting in 5 seconds...');
  setTimeout(() => {
    process.exit(1);
  }, 5000);
});
