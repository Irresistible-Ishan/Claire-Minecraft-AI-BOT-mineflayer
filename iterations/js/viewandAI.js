const { GoogleGenerativeAI } = require('@google/generative-ai');
const mineflayer = require('mineflayer');
const { pathfinder, Movements , goals } = require('mineflayer-pathfinder');
const { GoalBlock } = goals;
const { Vec3 } = require('vec3');
const { mineflayer: mineflayerViewer } = require('prismarine-viewer');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

const bot = mineflayer.createBot({
  host: '223.236.214.98',
  port: 25565 ,
  username: 'claire',
  auth: 'offline' ,
  version: false
});

bot.loadPlugin(pathfinder);

bot.on('login' , () => {
  console.log(`Logged in as ${bot.username}`);
});

bot.on('spawn' , () => {

  mineflayerViewer(bot, { port: 3007, firstPerson: true });
});

bot.on('chat', (username , message) => {
  try {

    const comeMatch = message.match(/^\.come (-?\d+),(-?\d+),(-?\d+)$/);
    if (comeMatch) {
      const [_ , x, y, z] = comeMatch.map(Number);
      goTo(new Vec3(x , y , z));
      return;
    }

    if (message === '.throwall') {
      dropAll();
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

bot.on('death', () => {
  bot.emit('respawn');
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
      bot.pathfinder.setGoal(new GoalBlock(doorPos.x , doorPos.y, doorPos.z));
      setTimeout(() => bot.pathfinder.setGoal(new GoalBlock(targetPos.x, targetPos.y , targetPos.z)) , 3000);
    } else {
      bot.pathfinder.setGoal(new GoalBlock(targetPos.x, targetPos.y , targetPos.z));
    }
  } catch (error) {
    console.error(`Navigation error: ${error.message}`);
  }
}

async function askAI(username, msg) {
  try {
    console.log(`User (${username}): ${userMessage}`);

    const players = bot.players;
    let who = "Currently detected players and their coordinates:\n";
    for (const playerName in players) {
      const player = players[playerName];

      if (player && player.entity) {

        const x = Math.round(player.entity.position.x);
        const y = Math.round(player.entity.position.y);
        const z = Math.round(player.entity.position.z);
        who += `${playerName}: x: ${x}, y: ${y}, z: ${z}\n`;
      }
    }

    const prompt = `You are in a Minecraft world and you have control over a bot. You can execute commands like .come x,y,z to move the bot to specific coordinates.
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
