from mineflayer import createBot

bot = createBot({
    'host': 'localhost' ,
    'port': 25565,
    'username': 'estacy',
    'auth': 'offline',
    'version': '1.21.4'
})

@bot.event
def on_login():
    print(f"Logged in as {bot.username}")

@bot.event
def on_chat(username, message):
    if username == bot.username:
        return
    if message == "hello":
        bot.chat("Hello there!")

@bot.event
def on_error(err):
    print(f"Error: {err}")

@bot.event
def on_end():
    print("Disconnected!")
