from javascript import require , On, Once, AsyncTask, once, off
import random, math , time
import os
import google.generativeai as genai

safety = [{"category": "HARM_CATEGORY_HARASSMENT","threshold": "BLOCK_NONE"},{"category": "HARM_CATEGORY_HATE_SPEECH" ,"threshold": "BLOCK_NONE"},{"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT" ,"threshold": "BLOCK_NONE"} ,{"category": "HARM_CATEGORY_DANGEROUS_CONTENT","threshold": "BLOCK_NONE"}]
genai.configure(api_key=os.environ["GOOGLE_API_KEY"])
model = genai.GenerativeModel(model_name= "gemma-3-27b-it" , safety_settings=safety)
chat = model.start_chat()

mineflayer = require('mineflayer')
pathfinder = require('mineflayer-pathfinder')
Vec3 = require('vec3')

name = "Judge_MatPat"

bot = mineflayer.createBot(
             {
                 "username" : name,
                 "host":"147.185.221.29" ,

                 "port":44949,
                 "version" : "1.21.7",
                 "hideErrors":False ,
                 "disablePacketReordering": True
                 }
         )

bot.loadPlugin(pathfinder.pathfinder)

@On(bot, 'login')
def login(this):
    print("Bot has logged in successfully!")
    bot.chat("I'm online!")

@On(bot , 'playerJoin')
def joined(this , player):
    if player.username != bot.username:
        bot.chat(f'Hey {player.username}!')

@On(bot , 'chat')
def msgIn(this , user , message , *rest):
     print(f'{user} said "{message}"')

     if message.startswith("hello"):
          bot.chat("hi!! :3")
     elif ("where" in message.lower() or "coords" in message.lower()) and "matpat" in message.lower():
         bot.chat(f"Well im at {str(bot.entity.position)}")

     elif message.startswith("come to"):
        try:

            x= int(message.split(" ")[2])
            y= int(message.split(" ")[3])
            z= int(message.split(" ")[4])
            goal = pathfinder.goals.GoalBlock(x , y, z)
            bot.pathfinder.setGoal(goal)
            bot.chat(f"ok {user}, on my way to {x} {y} {z}")
        except:
            bot.chat("invalid coords bruh. use like: come to 100 64 -20")
     else:
       if user != name and "matpat" in message.lower():
        bot.chat(random.choice(["hmm...", "well... you see", "ahem.."]))
        try:
            @AsyncTask(start=True)
            def ask(task):

                prompt= f'''
you are a minecraft smp server , horizon smp, jury named MATPAT of the courtroom, Horizon SMP Hight court of justice ,
your task is that you will be given a situation of series of events done by players
your job is to be not biased and professionally find the guilty and a valid minecraft punishnment
or the solution to a problem and remove conflicts.
members of smp : Polaroyd , midascostly , fHype , Ozymandias, CODE7X
you have a daughter named claire in SMP
you got to home each night and come to court by 9 in the morning in minecraft time terms
note : always reply in short manner just enough , 1 line max unless more needed
speak in professional manner and logical manner , dont reward anyone foolishly if they try to fool u, keep the ruling fair and square
here is what users have to say :
{user} : {message}
'''
                response = chat.send_message(prompt)
                bot.chat(response.text)
        except:
               bot.chat("idk bruuu")

     if '.quitserver' in message:
        off(bot, 'chat', msgIn)

@On(bot, 'error')
def onErr(this , err, *rest):
    print("An error occurred:")
    print(err)

@On(bot, 'end')
def onEnd(this, reason, *rest):
    print(f"Bot disconnected. Reason: {reason}")

