import asyncio, json, os, sys
import edge_tts
from mutagen.mp3 import MP3

BASE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(BASE, "..", "public", "chem")
os.makedirs(PUB, exist_ok=True)
VOICE = "ko-KR-InJoonNeural"
RATE = "+4%"

data = json.load(open(os.path.join(BASE, "scenes.json"), encoding="utf-8"))

async def gen(name, text):
    out = os.path.join(PUB, f"{name}.mp3")
    if not os.path.exists(out):
        await edge_tts.Communicate(text, VOICE, rate=RATE).save(out)
    return MP3(out).info.length

async def main():
    manifest = {}
    manifest["intro"] = await gen("intro", data["intro"]["tts"])
    for s in data["scenes"]:
        manifest[s["id"]] = await gen(s["id"], s["tts"])
        print(s["id"], round(manifest[s["id"]], 2))
    manifest["outro"] = await gen("outro", data["outro"]["tts"])
    print("intro", round(manifest["intro"], 2), "outro", round(manifest["outro"], 2))
    json.dump(manifest, open(os.path.join(BASE, "durations.json"), "w"), indent=1)
    print("total narration", round(sum(manifest.values()), 1), "s")

asyncio.run(main())
