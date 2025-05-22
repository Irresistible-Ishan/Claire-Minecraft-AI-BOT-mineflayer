from javascript import require , On, Once , AsyncTask, once, off
import ollama, random , math , time

mineflayer = require('mineflayer')
pathfinder = require('mineflayer-pathfinder')

bot = mineflayer.createBot(
        {
            "username" : "claire" ,
            "host":"147.185.221.29" ,
            "port":44949 ,
            "version" : "1.21.4" ,
            "hideErrors":False
            }
    )
bot.loadPlugin(pathfinder.pathfinder)

@On(bot, 'chat')
def msgIn(this , user, message , *rest):
     print(f'{user} said "{message}"')

     if message.startswith("hello"):
          bot.chat("hi!! :3")
     elif message.startswith("youre fine?"):
          bot.chat("No man ")
     else:
        bot.chat(random.choice(["hmm...", "well... you see" , "ahem.."]))
        try:
            @AsyncTask(start=True)
            def ask():
                result = ollama.generate(
                    model='phi4-mini-reasoning:3.8b' ,
                    prompt=f"{user} : {message}",
                    )
                bot.chat(result['response'])
        except:
            bot.chat("idk bruuu")

     if 'stop' in message:
        off(bot , 'chat' , msgIn)

