# audio.py

import pygame
import numpy as np

pygame.mixer.init(frequency=44100, size=-16, channels=1)

def generate_tone(frequency, duration=0.2, volume=0.5):
    sample_rate = 44100
    n_samples = int(sample_rate * duration)

    t = np.linspace(0, duration, n_samples, False)
    tone = np.sin(frequency * t * 2 * np.pi)

    tone = (tone * 32767 * volume).astype(np.int16)

    # 🔥 Convert to stereo (duplicate channel)
    stereo_tone = np.column_stack((tone, tone))

    return pygame.sndarray.make_sound(stereo_tone)

# Sounds
good_sound = generate_tone(800)   # pleasant
bad_sound = generate_tone(200)    # low tone
beep_sound = generate_tone(1200, 0.1)
wall_sound = generate_tone(100, 0.1)
win_sound = generate_tone(1500, 0.5)