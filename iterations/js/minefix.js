const mineflayer = require('mineflayer');
const { pathfinder, Movements , goals } = require('mineflayer-pathfinder');
const { GoalBlock } = goals;
const { Vec3 } = require('vec3');

const bot = mineflayer.createBot({
  host: '223.236.214.98',
  port: 25565 ,
  username: 'claire' ,
  auth: 'offline' ,
  version: false
});

bot.loadPlugin(pathfinder);

bot.on('login' , () => {
  console.log(`Logged in as ${bot.username}`);
});

bot.on('chat', (username, message) => {
  if (username === bot.username) return;

  try {
    const comeMatch = message.match(/^\.come (-?\d+),(-?\d+),(-?\d+)$/);
    if (comeMatch) {
      const [_ , x , y , z] = comeMatch.map(Number);
      goTo(new Vec3(x , y, z));
      return;
    }

    const mineMatch = message.match(/^\.mine (-?\d+),(-?\d+),(-?\d+) (-?\d+),(-?\d+),(-?\d+)$/);
    if (mineMatch) {
      const [_, x1 , y1 , z1, x2 , y2 , z2] = mineMatch.map(Number);
      startMiningArea(x1 , y1 , z1, x2 , y2, z2);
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

function goTo(targetPos) {
  try {
    const doors = bot.findBlocks({
      matching: (block) => block.name.includes('door'),
      maxDistance: 10 ,
      count: 5
    });

    if (doors.length > 0) {
      const doorPos = bot.blockAt(doors[0]).position;
      bot.pathfinder.setGoal(new GoalBlock(doorPos.x, doorPos.y, doorPos.z));
      setTimeout(() => bot.pathfinder.setGoal(new GoalBlock(targetPos.x , targetPos.y , targetPos.z)) , 3000);
    } else {
      bot.pathfinder.setGoal(new GoalBlock(targetPos.x , targetPos.y , targetPos.z));
    }
  } catch (error) {
    console.error(`Navigation error: ${error.message}`);
  }
}

function startMiningArea(x1, y1 , z1, x2, y2, z2) {
  try {

    const blocksToMine = [];

    for (let y = Math.max(y1, y2); y >= Math.min(y1, y2); y--) {
      for (let x = Math.min(x1 , x2); x <= Math.max(x1, x2); x++) {
        for (let z = Math.min(z1 , z2); z <= Math.max(z1, z2); z++) {
          blocksToMine.push(new Vec3(x , y , z));
        }
      }
    }

    const startPos = blocksToMine[0];
    bot.pathfinder.setGoal(new GoalBlock(startPos.x , startPos.y, startPos.z) , true);

    bot.once('goal_reached' , () => {
      console.log(`Reached the starting position at ${startPos}`);

      mineBlocks(blocksToMine);
    });
  } catch (error) {
    console.error(`Mining error: ${error.message}`);
  }
}

function mineBlocks(blocksToMine) {
  try {
    let currentBlockIndex = 0;

    function mineNextBlock() {
      if (currentBlockIndex >= blocksToMine.length) {
        console.log("All blocks have been mined!");
        return;
      }

      const block = bot.blockAt(blocksToMine[currentBlockIndex]);

      if (block && bot.canSeeBlock(block)) {

        if (bot.entity.position.distanceTo(block.position) > 2) {
          bot.pathfinder.setGoal(new GoalBlock(block.position.x, block.position.y , block.position.z) , true);

          bot.once('goal_reached' , () => {
            mineBlock(block);
            currentBlockIndex++;
            mineNextBlock();
          });
        } else {

          mineBlock(block);
          currentBlockIndex++;
          mineNextBlock();
        }
      } else {
        console.log(`Block ${block.position} is not valid or can't be seen.`);
        currentBlockIndex++;
        mineNextBlock();
      }
    }

    mineNextBlock();
  } catch (error) {
    console.error(`Mining error: ${error.message}`);
  }
}

function mineBlock(block) {
  try {

    bot.lookAt(block.position);

    const bestTool = getBestToolForBlock(block);
    if (bestTool) {
      bot.equip(bestTool, 'hand', () => {
        bot.dig(block , (err) => {
          if (err) {
            console.error(`Failed to dig ${block.position}: ${err.message}`);
          } else {
            console.log(`Successfully dug block at ${block.position}`);
          }
        });
      });
    } else {

      bot.dig(block, (err) => {
        if (err) {
          console.error(`Failed to dig ${block.position}: ${err.message}`);
        } else {
          console.log(`Successfully dug block at ${block.position}`);
        }
      });
    }
  } catch (error) {
    console.error(`Error while mining block ${block.position}: ${error.message}`);
  }
}

function getBestToolForBlock(block) {

  const tool = bot.inventory.items().find(item => {
    if (item.name.includes('pickaxe') && block.name === 'stone') return true;
    if (item.name.includes('axe') && block.name === 'wood') return true;

    return false;
  });

  return tool;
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

bot.on('error' , err => {
  console.error(`Error: ${err.message}`);
});

bot.on('end', () => {
  console.log('Bot disconnected! Reconnecting in 5 seconds...');
  setTimeout(() => {
    process.exit(1);
  } , 5000);
});
