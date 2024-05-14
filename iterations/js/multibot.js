const { GoogleGenerativeAI } = require('@google/generative-ai');
const mineflayer = require('mineflayer');
const { pathfinder , Movements, goals } = require('mineflayer-pathfinder');
const { GoalFollow , GoalBlock } = goals;
const { Vec3 } = require('vec3');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

const botUsernames = ['claire', 'cara', 'alex'];
let bots = [];

botUsernames.forEach(username => {
  const bot = mineflayer.createBot({
    host: '223.236.214.98' ,
    port: 25565 ,
    username: username,
    auth: 'offline' ,
    version: false
  });
  bot.loadPlugin(pathfinder);

  bot.on('spawn' , () => {
    console.log(`${username} has spawned!`);
  });

  bot.on('chat', (username , message) => {
    handleChatCommand(bot , username, message);
  });

  bot.on('error', (err) => {
    console.error(`${username} encountered an error:` , err);
  });

  bot.on('end' , () => {
    console.log(`${username} disconnected. Reconnecting...`);
    bot = mineflayer.createBot({
      host: '223.236.214.98' ,
      port: 25565,
      username: username ,
      auth: 'offline' ,
      version: false
    });
  });

  bots.push(bot);
});

function handleChatCommand(bot , username, message) {
  try {
    if (message.startsWith('.come')) {
      const coords = message.match(/^\.come (-?\d+),(-?\d+),(-?\d+)$/);
      if (coords) {
        const [_, x, y, z] = coords.map(Number);
        goTo(bot , new Vec3(x , y , z));
      }
      return;
    }

    if (message.startsWith('.throwall')) {
      dropLogs(bot);
      return;
    }

    if (message.toLowerCase().startsWith(`.${bot.username.toLowerCase()}come`)) {
      const coords = message.match(/^\.([a-z]+)come (-?\d+),(-?\d+),(-?\d+)$/);
      if (coords) {
        const [_ , username, x, y, z] = coords;
        goTo(bot, new Vec3(Number(x), Number(y) , Number(z)));
      }
    }

    if (message.startsWith('.followme')) {
      if (!bot.following) {
        bot.following = true;
        bot.target = username;
        follow(bot, username);
      } else {
        bot.following = false;
        bot.target = null;
        bot.pathfinder.setGoal(null);
      }
      return;
    }

    if (message.startsWith('.throwlogs')) {
      dropLogs(bot);
      return;
    }

    if (message.toLowerCase().startsWith('claire')) {
      askAI(bot, username , message.slice(7).trim());
      return;
    }

    if (message === '.allcome') {
      bots.forEach(b => {
        const coords = message.match(/^\.allcome (-?\d+),(-?\d+),(-?\d+)$/);
        if (coords) {
          const [_ , x , y, z] = coords.map(Number);
          goTo(b, new Vec3(x, y, z));
        }
      });
      return;
    }

    if (message === '.allthrow') {
      bots.forEach(b => {
        dropLogs(b);
      });
      return;
    }
  } catch (error) {
    console.error(`Chat command error for bot ${bot.username}: ${error.message}`);
  }
}

function follow(bot , username) {
  const player = bot.players[username];
  if (!player || !player.entity) return;

  bot.pathfinder.setGoal(new GoalFollow(player.entity , 1), true);

  const interval = setInterval(() => {
    if (!bot.following || !bot.players[username] || !bot.players[username].entity) {
      bot.pathfinder.setGoal(null);
      clearInterval(interval);
    }
  }, 1000);
}

function goTo(bot, targetPos) {
  try {
    if (!targetPos || !targetPos.x || !targetPos.y || !targetPos.z) {
      console.error("Invalid target position for moveToWithDoors.");
      return;
    }

    const doors = bot.findBlocks({
      matching: (block) => block.name.includes('door') ,
      maxDistance: 10,
      count: 5
    });

    if (doors.length > 0) {
      const doorPos = bot.blockAt(doors[0]).position;
      bot.pathfinder.setGoal(new GoalBlock(doorPos.x, doorPos.y, doorPos.z));
      setTimeout(() => bot.pathfinder.setGoal(new GoalBlock(targetPos.x, targetPos.y, targetPos.z)), 3000);
    } else {
      bot.pathfinder.setGoal(new GoalBlock(targetPos.x, targetPos.y, targetPos.z));
    }
  } catch (error) {
    console.error(`Navigation error for ${bot.username}: ${error.message}`);
  }
}

function dropLogs(bot) {
  try {
    const logs = bot.inventory.items().filter(item => item.name.includes('log'));
    if (logs.length === 0) {
      bot.chat("No logs in inventory to throw!");
      return;
    }

    logs.forEach(log => {
      bot.tossStack(log);
      console.log(`Throwing ${log.name}`);
    });

    bot.chat("All logs have been thrown!");
  } catch (error) {
    console.error(`Error throwing logs for ${bot.username}: ${error.message}`);
  }
}

async function askAI(bot, username , msg) {
  try {
    if (bot.username !== 'claire') {
      return;
    }

    console.log(`User (${username}): ${userMessage}`);

    const players = bot.players;
    let who = "Currently detected players:\n";
    for (const playerName in players) {
      if (players[playerName] && players[playerName].entity) {
        const { x , y, z } = players[playerName].entity.position;
        who += `${playerName}: x: ${Math.round(x)}, y: ${Math.round(y)}, z: ${Math.round(z)}\n`;
      }
    }

    const prompt = `
    You are a player named Claire in a Minecraft world and you have control over a bot.
    You can execute commands like .come x,y ,z to move the bot to specific coordinates.
    dont write explanations when u know which command to write,
    dont say anything in the text along with commands when u are writing commands

    if some information is missing, ask in minimal words being player.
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
        console.error(`AI error for bot ${bot.username}: ${error.message}`);
      }
    }, 2000);
  } catch (error) {
    console.error(`Error in chatWithAI for bot ${bot.username}: ${error.message}`);
  }
}
