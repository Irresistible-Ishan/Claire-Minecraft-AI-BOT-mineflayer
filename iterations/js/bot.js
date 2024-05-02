const mineflayer = require('mineflayer');

const bot = mineflayer.createBot({
  host: '223.236.214.98' ,
  port: 25565 ,
  username: 'fHype',
  auth: 'offline',
  version: false
});

bot.on('login' , () => {
  console.log(`Logged in as ${bot.username}`);
});

bot.on('chat', (username, message) => {
  if (username === bot.username) return;
  if (message === 'hello') {
    bot.chat('Hello there!');
  }
});

bot.on('error' , err => console.log(`Error: ${err}`));
bot.on('end', () => console.log('Disconnected!'));
