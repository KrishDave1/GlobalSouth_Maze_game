# audio.py

import pygame

pygame.mixer.init()

# 🎵 Background music (looping)
correct_music = pygame.mixer.Sound("sounds/correct.mp3")
wrong_music = pygame.mixer.Sound("sounds/wrong.mp3")

# 🔔 Sound effects
intersection_sound = pygame.mixer.Sound("sounds/intersection.wav")
win_sound = pygame.mixer.Sound("sounds/completion.wav")
thud_sound = pygame.mixer.Sound("sounds/thud.mp3")

# Volumes
correct_music.set_volume(5)
wrong_music.set_volume(0.5)
intersection_sound.set_volume(0.7)
win_sound.set_volume(0.8)
thud_sound.set_volume(0.8)

# 🎧 Dedicated channels
bg_channel = pygame.mixer.Channel(0)   # background
sfx_channel = pygame.mixer.Channel(1)  # effects

current_state = None  # "correct" or "wrong"

def play_background(state):
    global current_state

    if state == current_state:
        return

    # Stop ONLY background channel
    bg_channel.stop()

    if state == "correct":
        bg_channel.play(correct_music, loops=-1)
    else:
        bg_channel.play(wrong_music, loops=-1)

    current_state = state


def play_intersection():
    sfx_channel.play(intersection_sound)


def play_win():
    # Stop background when game ends
    bg_channel.stop()
    sfx_channel.play(win_sound)

def play_thud():
    sfx_channel.play(thud_sound)