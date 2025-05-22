from javascript import require , On , Once, AsyncTask , once, off
import random, math , time
import os
import google.generativeai as genai

safety = [{"category": "HARM_CATEGORY_HARASSMENT" ,"threshold": "BLOCK_NONE"} ,{"category": "HARM_CATEGORY_HATE_SPEECH","threshold": "BLOCK_NONE"},{"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT","threshold": "BLOCK_NONE"},{"category": "HARM_CATEGORY_DANGEROUS_CONTENT","threshold": "BLOCK_NONE"}]
genai.configure(api_key=os.environ["GOOGLE_API_KEY"])
model = genai.GenerativeModel(model_name= "gemma-3-27b-it" , safety_settings=safety)
chat = model.start_chat()

mineflayer = require('mineflayer')
pathfinder = require('mineflayer-pathfinder')
Vec3 = require('vec3')

name = "claire"

bot = mineflayer.createBot(
             {
                 "username" : name,
                 "host":"147.185.221.29",

                 "port":44949 ,
                 "version" : "1.21.4" ,
                 "hideErrors":False ,
                 "disablePacketReordering": True
                 }
         )

async def findBlock(blockname):
    return await bot.findBlock({
        point: bot.entity.position ,
        maxDistance: 100 ,
        matching: bot.mcData.blocksByName[blockname.lower()].id
        })

async def digblock(block):
    await bot.dig(block)

def move(x ,y,z):
    goal = pathfinder.goals.GoalBlock(x, y , z)
    bot.pathfinder.setGoal(goal)

def exact(x ,y,z):
    goal = pathfinder.goals.GoalBlock(x , y, z, range=0)
    bot.pathfinder.setGoal(goal)

bot.loadPlugin(pathfinder.pathfinder)

@On(bot, 'login')
def login(this):
    print("Bot has logged in successfully!")
    bot.chat("I'm online!")

@On(bot , 'playerJoin')
def joined(this, player):
    if player.username != bot.username:
        bot.chat(f'Hey {player.username}!')

found = None

@On(bot, 'chat')
def msgIn(this, user , message , *rest):
     print(f'{user} said "{message}"')

     if message.startswith("hello"):
          bot.chat("hi!! :3")
     elif message.startswith("mine it") or message.startswith("bring it"):
         ipos = bot.entity.position
         move(found.position.x , found.position.y, found.position.z)
         @AsyncTask(start=True)
         async def digTask(task):
             digblock(found)

     elif message.startswith("find block"):
        @AsyncTask(start=True)
        async def scanTask(task):
            blockname = message.lower().split(" ")[2]
            block = await findBlock(blockname)
            found = block
            bot.chat(f"i see {block.name} at {int(block.position.x)}, {int(block.position.y)}, {int(block.position.z)}")

     elif message.startswith("`coords"):
          bot.chat(str(bot.entity.position.plus(Vec3(10 ,0 ,0))))

     elif message.startswith("come to"):
         if len(message.lower().split(" ")) == 4:
             direction = message.lower().split(" ")[2]
             blocks = int(message.lower().split(" ")[3])
             if direction == "north":
                 move(int(bot.entity.position.plus(Vec3(0 ,0 ,-blocks)).x) , int(bot.entity.position.plus(Vec3(0 ,0 ,-blocks)).y) , int(bot.entity.position.plus(Vec3(0,0,-blocks)).z))
             if direction == "south":
                 move(int(bot.entity.position.plus(Vec3(0,0,blocks)).x),int(bot.entity.position.plus(Vec3(0 ,0 ,blocks)).y) ,int(bot.entity.position.plus(Vec3(0,0,blocks)).z))
             if direction == "east":
                 move(int(bot.entity.position.plus(Vec3(blocks,0,0)).x) ,int(bot.entity.position.plus(Vec3(blocks ,0,0)).y),int(bot.entity.position.plus(Vec3(blocks,0 ,0)).z))
             if direction == "west":
                 move(int(bot.entity.position.plus(Vec3(-blocks ,0 ,0)).x) , int(bot.entity.position.plus(Vec3(-blocks ,0,0)).y) , int(bot.entity.position.plus(Vec3(-blocks,0 ,0)).z))
             if direction == "up":
                 move(int(bot.entity.position.plus(Vec3(0,blocks ,0)).x), int(bot.entity.position.plus(Vec3(0,blocks,0)).y), int(bot.entity.position.plus(Vec3(0 ,blocks,0)).z))
             if direction == "down":
                 move(int(bot.entity.position.plus(Vec3(0,-blocks,0)).x),int(bot.entity.position.plus(Vec3(0 ,-blocks ,0)).y),int(bot.entity.position.plus(Vec3(0 ,-blocks,0)).z))
         elif len(message.split(" ")) == 5:
                try:

                    x= int(message.split(" ")[2])
                    y= int(message.split(" ")[3])
                    z= int(message.split(" ")[4])
                    move(x,y,z)
                    bot.chat(f"{random.choice(['AM COMINGGGGG ', f'ok {user} '])}, on my way to {x} {y} {z}")
                except:
                    bot.chat("invalid coords bruh. use like: come to 100 64 -20")
     else:
       if user != name and "claire" in message.lower():
        bot.chat(random.choice(["hmm...", "well... you see", "ahem.."]))
        @AsyncTask(start=True)
        def ask(task):
            try:

                response = chat.send_message(f"youre name is claire , reply to this message acting like a real human player in minecraft , dont bring fake topics out of the blue just act with the flow realistically, with 0 information , dont use emojis only emojicons , dont be cringe, have INTJ personality , dont give any hints of being an AI , act rationally , keep replies short and minimal , use slangs and shortforms like genz but with limits : {message}")
                bot.chat(response.text)
            except:
                bot.chat("idk bruuu wait my brain isnt braining bru lemme breath >.<")

     if '`shutdown' in message and 'claire' in message.lower():
        bot.quit()
        off(bot, 'chat', msgIn)

@On(bot, 'error')
def onErr(this , err , *rest):
    print("An error occurred:")
    print(err)

@On(bot , 'end')
def onEnd(this , reason, *rest):
    print(f"Bot disconnected. Reason: {reason}")

