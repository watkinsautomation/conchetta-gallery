import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import sys, os
rng = np.random.default_rng(7)
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
font = ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf', 26)

def grid(w, h):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    return x / w, y / h

def piece(name, w, h, shape, c1, c2, rim, bg=(18, 17, 16), label='Placeholder piece'):
    x, y = grid(w, h)
    # background: dark wall with soft pool of light from above
    light = np.exp(-(((x - 0.5) / 0.55) ** 2 + ((y - 0.35) / 0.6) ** 2))
    img = np.zeros((h, w, 3), np.float32)
    for i in range(3):
        img[..., i] = bg[i]
    cx, cy = 0.5, 0.48
    ar = w / h
    dx, dy = (x - cx) * ar, (y - cy)
    if shape == 'disc':
        r = np.sqrt(dx ** 2 + dy ** 2) / 0.3
    elif shape == 'oval':
        r = np.sqrt((dx / 0.75) ** 2 + (dy / 1.0) ** 2) / 0.32
    elif shape == 'tile':
        r = np.maximum(np.abs(dx) / 0.26, np.abs(dy) / 0.32)
    else:  # drop
        r = np.sqrt((dx / (0.7 + dy * 0.8)) ** 2 + dy ** 2) / 0.3
    inside = r < 1
    rimz = (r >= 1) & (r < 1.06)
    t = np.clip(r, 0, 1)
    # enamel: two-colour gradient + mottling + depth
    noise = rng.normal(0, 1, (h // 8 + 1, w // 8 + 1)).astype(np.float32)
    noise = np.array(Image.fromarray(((noise - noise.min()) / (np.ptp(noise)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)) / 255.0
    mix = np.clip(0.55 * t + 0.45 * noise, 0, 1)
    for i in range(3):
        enamel = c1[i] * (1 - mix) + c2[i] * mix
        enamel *= 0.75 + 0.35 * (1 - t) ** 0.7
        img[..., i] = np.where(inside, enamel, img[..., i])
        rimcol = rim[i] * (0.6 + 0.6 * np.clip(1 - (y - 0.2), 0, 1))
        img[..., i] = np.where(rimz, rimcol, img[..., i])
    # specular highlight (softbox reflection)
    hl = np.exp(-(((dx + 0.08) / 0.09) ** 2 + ((dy + 0.12) / 0.035) ** 2))
    img += (hl * inside * 170)[..., None]
    # shadow under the piece
    sh = np.exp(-(((dx) / 0.32) ** 2 + ((y - (cy + 0.36)) / 0.025) ** 2))
    img *= (1 - 0.55 * sh * (~inside))[..., None]
    grain = rng.normal(0, 1.2, (h, w, 1))
    img = np.clip(img + grain, 0, 255).astype(np.uint8)
    im = Image.fromarray(img).filter(ImageFilter.GaussianBlur(0.6))
    d = ImageDraw.Draw(im)
    txt = f'PLACEHOLDER  ·  {label}  ·  not a real piece'
    tw = d.textlength(txt, font=font)
    d.text(((w - tw) / 2, h - 56), txt, fill=(200, 190, 178), font=font)
    im.save(os.path.join(out, name), optimize=True)

def surface(name, w, h, c1, c2, label):
    x, y = grid(w, h)
    n = rng.normal(0, 1, (h // 24 + 1, w // 24 + 1)).astype(np.float32)
    n = np.array(Image.fromarray(((n - n.min()) / np.ptp(n) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)) / 255.0
    n2 = rng.normal(0, 1, (h // 10 + 1, w // 10 + 1)).astype(np.float32)
    n2 = np.array(Image.fromarray(((n2 - n2.min()) / np.ptp(n2) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)) / 255.0
    m = np.clip(0.75 * n + 0.25 * n2, 0, 1)
    m = np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))) / 255.0
    img = np.zeros((h, w, 3), np.float32)
    for i in range(3):
        img[..., i] = c1[i] * (1 - m) + c2[i] * m
    hl = np.exp(-(((x - 0.62) / 0.25) ** 2 + ((y - 0.3) / 0.08) ** 2))
    img += (hl * 120)[..., None]
    vign = 1 - 0.55 * (((x - 0.5) ** 2 + (y - 0.5) ** 2) * 2)
    img *= vign[..., None]
    img = np.clip(img + rng.normal(0, 3, (h, w, 1)), 0, 255).astype(np.uint8)
    im = Image.fromarray(img)
    d = ImageDraw.Draw(im)
    txt = f'PLACEHOLDER  ·  {label}'
    tw = d.textlength(txt, font=font)
    d.text(((w - tw) / 2, h - 56), txt, fill=(235, 228, 218), font=font)
    im.save(os.path.join(out, name), optimize=True)

pieces = [
    ('placeholder-piece-1.png', 1600, 1200, 'disc', (18, 62, 120), (40, 140, 160), (190, 120, 70), 'Placeholder piece 1'),
    ('placeholder-piece-2.png', 1200, 1500, 'drop', (150, 30, 40), (220, 120, 60), (210, 175, 90), 'Placeholder piece 2'),
    ('placeholder-piece-3.png', 1200, 1500, 'oval', (30, 110, 90), (190, 200, 150), (200, 200, 205), 'Placeholder piece 3'),
    ('placeholder-piece-4.png', 1400, 1400, 'tile', (230, 190, 90), (190, 70, 40), (185, 115, 65), 'Placeholder piece 4'),
    ('placeholder-piece-5.png', 1600, 1200, 'oval', (60, 40, 110), (200, 90, 150), (210, 175, 90), 'Placeholder piece 5'),
    ('placeholder-piece-6.png', 1200, 1500, 'disc', (230, 225, 210), (120, 150, 190), (200, 200, 205), 'Placeholder piece 6'),
    ('placeholder-piece-7.png', 1400, 1400, 'drop', (20, 90, 70), (20, 30, 60), (190, 120, 70), 'Placeholder piece 7'),
    ('placeholder-piece-8.png', 1600, 1200, 'tile', (200, 60, 30), (40, 20, 20), (210, 175, 90), 'Placeholder piece 8'),
]
for p in pieces:
    piece(p[0], p[1], p[2], p[3], p[4], p[5], p[6], label=p[7])
surface('placeholder-process-1.png', 1600, 1100, (25, 70, 130), (220, 150, 60), 'Process photo: enamel surface close-up')
surface('placeholder-process-2.png', 1600, 1100, (90, 30, 20), (240, 120, 30), 'Process photo: kiln firing')
surface('placeholder-studio-1.png', 1400, 1700, (60, 52, 45), (150, 130, 105), 'Studio photo')
surface('placeholder-portrait.png', 1200, 1500, (70, 60, 55), (170, 150, 130), 'Artist portrait')
