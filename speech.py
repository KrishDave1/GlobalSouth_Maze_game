# speech.py

import pyttsx3

engine = pyttsx3.init()

# Optional: adjust voice settings
engine.setProperty('rate', 150)   # speed
engine.setProperty('volume', 1.0) # volume

def speak(text):
    engine.say(text)
    engine.runAndWait()