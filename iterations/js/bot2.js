const mineflayer = require('mineflayer');
const readline = require('readline');

const bot = mineflayer.createBot({
  host: '223.236.214.98' ,
  port: 25565,
  username: 'Ozymandias' ,
  auth: 'offline' ,
  version: false
});

bot.on('login', () => {
  console.log(`Logged in as ${bot.username}`);
});

bot.on('chat', (username, message) => {
  if (username === bot.username) return;
  if (message === 'hello') {
    bot.chat('Hello there!');
  }
});

bot.on('error' , err => console.log(`Error: ${err}`));
bot.on('end' , () => console.log('Disconnected!'));

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function readInput() {
  rl.question('> ', (input) => {
    if (input.toLowerCase() === 'exit') {
      console.log('Exiting bot chat...');
      rl.close();
      bot.end();
      return;
    }
    bot.chat(input);
    readInput();
  });
}

bot.once('spawn', () => {
  console.log('Bot is ready! Type messages to send in chat.');
  readInput();
});
