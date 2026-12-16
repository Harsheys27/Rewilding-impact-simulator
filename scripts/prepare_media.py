"""Run from the project root, with the downloads saved in ./raw
Needs: ffmpeg, and  pip install "rembg[cpu]" pillow
"""
import subprocess
import sys
from pathlib import Path

from PIL import Image
from rembg import remove

RAW = Path("raw")
OUT = Path("public/media/expedition")

# name: (seconds, width, crf)
VIDEOS = {
    "hero": (12, 1920, 26),
    "forest": (12, 1920, 27),
    "desert": (8, 960, 28),
    "wolf": (8, 960, 28),
    "arctic": (8, 960, 28),
}
POSTERS = ["hero", "forest", "desert", "arctic"]  # taken from the videos
PHOTOS = ["rainforest", "island", "coastal"]
CUTOUTS = {"wolf": "wolf-cut", "bison": "bison-cut", "fox": "fox-cut"}

CREDITS = """hero.mp4 / hero.webp | Nicky Pe | Pexels License | https://www.pexels.com/video/video-of-a-wolf-in-jungle-8138139/
wolf.mp4 | Nicky Pe | Pexels License | https://www.pexels.com/video/wolf-looking-around-10727436/
forest.mp4 / forest.webp | see source page | Pexels License | https://www.pexels.com/video/thick-fog-covering-a-dense-forest-4287973/
desert.mp4 / desert.webp | Engin Akyurt | Pexels License | https://www.pexels.com/video/sand-dunes-in-the-desert-in-the-wind-26745835/
arctic.mp4 / arctic.webp | Mikhail Nilov | Pexels License | https://www.pexels.com/video/view-of-giant-glaciers-at-greenland-8318417/
rainforest.webp | Elif Ilkel | Pexels License | https://www.pexels.com/photo/aerial-shot-of-a-dense-green-forest-7867865/
island.webp | Katie Cerami | Pexels License | https://www.pexels.com/photo/island-on-sea-11807178/
coastal.webp | see source page | Pexels License | https://www.pexels.com/photo/1998438
wolf.webp (background removed) | Gary Kramer, USFWS | Public domain | https://commons.wikimedia.org/wiki/File:Gray_wolf_(5584759091).jpg
bison.webp (background removed) | Jack Dykinga, USDA ARS | Public domain | https://commons.wikimedia.org/wiki/File:American_bison_k5680-1.jpg
fox.webp (background removed) | see source page | CC0 | https://commons.wikimedia.org/wiki/File:Vulpes_lagopus_in_Iceland_(cropped_2).jpg
Videos were trimmed, resized and muted. Images were resized and converted.
"""


def source(stem):
    found = sorted(RAW.glob(stem + ".*"))
    if not found:
        sys.exit(f"Missing download: raw/{stem}.*")
    return found[0]


def save_photo(image, name):
    image = image.convert("RGB")
    image.thumbnail((1920, 1920))
    image.save(OUT / f"{name}.webp", quality=80)


OUT.mkdir(parents=True, exist_ok=True)

for name, (seconds, width, crf) in VIDEOS.items():
    subprocess.run([
        "ffmpeg", "-y", "-loglevel", "error",
        "-i", str(source(name + "-video")), "-t", str(seconds),
        "-vf", f"scale={width}:-2,fps=24", "-c:v", "libx264",
        "-crf", str(crf), "-pix_fmt", "yuv420p", "-an",
        "-movflags", "+faststart", str(OUT / f"{name}.mp4"),
    ], check=True)

for name in POSTERS:
    frame = RAW / f"_{name}.png"
    subprocess.run([
        "ffmpeg", "-y", "-loglevel", "error", "-ss", "1",
        "-i", str(OUT / f"{name}.mp4"), "-frames:v", "1", str(frame),
    ], check=True)
    save_photo(Image.open(frame), name)

for name in PHOTOS:
    save_photo(Image.open(source(name)), name)

for name, stem in CUTOUTS.items():
    cut = remove(Image.open(source(stem)).convert("RGB"))
    cut = cut.crop(cut.getbbox())
    cut.thumbnail((1600, 1600))
    canvas = Image.new("RGBA", (1600, 1600))
    canvas.paste(cut, ((1600 - cut.width) // 2, 1600 - cut.height))
    canvas.save(OUT / f"{name}.webp", quality=85)

(OUT / "CREDITS.txt").write_text(CREDITS, encoding="utf-8")

for file in sorted(OUT.iterdir()):
    print(f"{file.name:20} {file.stat().st_size / 1_000_000:6.2f} MB")