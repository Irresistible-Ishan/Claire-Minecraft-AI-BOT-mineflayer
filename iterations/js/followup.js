const { GoogleGenerativeAI } = require('@google/generative-ai');
const mineflayer = require('mineflayer');
const { pathfinder, Movements, goals } = require('mineflayer-pathfinder');
const { GoalBlock, GoalFollow } = goals;
const { Vec3 } = require('vec3');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

const bot = mineflayer.createBot({
  host: '223.236.214.98',
  port: 25565 ,
  username: 'claire',
  auth: 'offline',
  version: false
});

bot.loadPlugin(pathfinder);

let followingPlayer = null;

bot.on('login' , () => {
  console.log(`Logged in as ${bot.username}`);
});

bot.on('chat', (username, message) => {
  try {

    const comeMatch = message.match(/^\.come (-?\d+),(-?\d+),(-?\d+)$/);
    if (comeMatch) {
      const [_, x , y , z] = comeMatch.map(Number);
      goTo(new Vec3(x , y, z));
      return;
    }

    if (message === '.throwall') {
      dropAll();
      return;
    }

    if (message.startsWith('.attack')) {
      const targetType = message.split(' ')[1];
      const target = message.split(' ')[2];

      if (targetType === 'mob') {
        attackNearestHostileMob();
      } else if (targetType === 'player') {
        attackNearestPlayer();
      } else if (targetType === 'username' && target) {
        attackUsername(target);
      }
      return;
    }

    if (message === '.followme') {
      if (followingPlayer === username) {
        followingPlayer = null;
        bot.pathfinder.setGoal(null);
        bot.chat(`Stopped following ${username}`);
      } else if (followingPlayer === null) {
        const player = bot.players[username]?.entity;
        if (player) {
          followingPlayer = username;
          follow(player);
          bot.chat(`Following ${username}`);
        }
      }
      return;
    }

    if (message.toLowerCase().startsWith('claire')) {
      const msg = message.slice(7).trim();
      askAI(username, msg);
      return;
    }
  } catch (error) {
    console.error(`Chat command error: ${error.message}`);
  }
});

bot.on('death' , () => {
  bot.emit('respawn');
  followingPlayer = null;
});

function goTo(targetPos) {
  try {
    const doors = bot.findBlocks({
      matching: (block) => block.name.includes('door'),
      maxDistance: 10 ,
      count: 5
    });

    if (doors.length > 0) {
      const doorPos = bot.blockAt(doors[0]).position;
      bot.pathfinder.setGoal(new GoalBlock(doorPos.x, doorPos.y , doorPos.z));
      setTimeout(() => bot.pathfinder.setGoal(new GoalBlock(targetPos.x, targetPos.y, targetPos.z)), 3000);
    } else {
      bot.pathfinder.setGoal(new GoalBlock(targetPos.x , targetPos.y, targetPos.z));
    }
  } catch (error) {
    console.error(`Navigation error: ${error.message}`);
  }
}

function follow(player) {
  if (!player) return;

  const followGoal = new GoalFollow(player, 1);
  bot.pathfinder.setGoal(followGoal, true);

  const interval = setInterval(() => {
    if (followingPlayer !== player.username || !bot.players[player.username]) {
      bot.pathfinder.setGoal(null);
      clearInterval(interval);
    }
  }, 1000);
}

function attackNearestHostileMob() {
  const hostileMobs = Object.values(bot.entities).filter(entity => entity.mob && entity.mob.hostile);
  if (hostileMobs.length > 0) {
    const nearestMob = hostileMobs.reduce((prev, curr) => (
      prev.position.distanceTo(bot.entity.position) < curr.position.distanceTo(bot.entity.position) ? prev : curr
    ));
    bot.attack(nearestMob);
    console.log('Attacking nearest hostile mob');
  } else {
    console.log('No hostile mobs nearby');
  }
}

function attackNearestPlayer() {
  const players = Object.values(bot.players).filter(player => player.entity);
  if (players.length > 0) {
    const nearestPlayer = players.reduce((prev , curr) => (
      prev.entity.position.distanceTo(bot.entity.position) < curr.entity.position.distanceTo(bot.entity.position) ? prev : curr
    ));
    bot.attack(nearestPlayer.entity);
    console.log('Attacking nearest player');
  } else {
    console.log('No players nearby');
  }
}

async function attackUsername(username) {
  const player = bot.players[username];
  if (player && player.entity) {
    console.log(`Moving to ${username} and attacking`);

    goTo(player.entity.position);

    await new Promise(resolve => {
      const checkDistance = setInterval(() => {
        if (bot.entity.position.distanceTo(player.entity.position) < 2) {
          clearInterval(checkDistance);
          resolve();
        }
      } , 500);
    });

    while (player && player.entity) {
      bot.attack(player.entity);
      if (!player.entity || player.entity.health <= 0) {
        console.log(`${username} has died!`);
        bot.chat(`${username} has died!`);
        break;
      }
      await new Promise(resolve => setTimeout(resolve , 1000));
    }
  } else {
    console.log(`Could not find player: ${username}`);
  }
}

async function askAI(username , msg) {
  try {
    console.log(`User (${username}): ${userMessage}`);

    const players = bot.players;
    let who = "Currently detected players:\n";
    for (const playerName in players) {
      const player = players[playerName];
      if (player && player.entity) {
        const x = Math.round(player.entity.position.x);
        const y = Math.round(player.entity.position.y);
        const z = Math.round(player.entity.position.z);
        who += `${playerName}: x: ${x}, y: ${y}, z: ${z}\n`;
      }
    }

    const prompt = `
    You are in a player in Minecraft world and you have control over a bot.
    You can execute commands like .come x ,y,z to move the bot to specific coordinates.
    dont write explainations when u know which command to write , if some information is missing then ask in minimal works being player
    Here are the currently detected players and their coordinates:
    ${who}

    The user who is chatting is: ${username}
    Respond to this message: ${msg}`;

    setTimeout(async () => {
      try {
        const result = await model.generateContent(prompt);
        const reply = result.response.text();
        console.log(`AI: ${aiResponse}`);
        bot.chat(reply);
      } catch (error) {
        console.error(`AI generation error: ${error.message}`);
      }
    }, 2000);

  } catch (error) {
    console.error(`Error in chatWithAI: ${error.message}`);
  }
}

function dropAll() {
  try {
    bot.inventory.items().forEach(item => bot.tossStack(item));
  } catch (error) {
    console.error(`Item drop error: ${error.message}`);
  }
}

bot.on('error' , err => console.error(`Error: ${err.message}`));
bot.on('end', () => {
  console.log('Bot disconnected! Reconnecting in 5 seconds...');
  setTimeout(() => process.exit(1), 5000);
});
