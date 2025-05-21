const ollama = require('ollama');

const response = await ollama.chat({
  model: 'qwen3:4b' ,
  messages: [{ role: 'user', content: 'Why is the sky blue?' }],
})
console.log(response.message.content)
