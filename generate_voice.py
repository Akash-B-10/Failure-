import asyncio
import json
import os
import edge_tts

SCRIPT = (
    "You feel like your life is a failure. "
    "Not because you actually failed, but because your brain is running a rigged game. "
    "Every night at 2 AM, you open your phone and compare your messy behind-the-scenes "
    "to a thousand strangers' best five seconds. "
    "A trophy. A supercar. A highlight reel. "
    "Your brain puts all of them on one side of the scale, and just you on the other. "
    "Worse—every time you actually make progress, your brain quietly moves the finish line further away. "
    "So you keep sprinting, exhausted, convinced you are losing. "
    "Until you pull the plug on the comparison screen. "
    "You aren't behind. You're just measuring your life with someone else's ruler. "
    "Beat yesterday's version of you—and the whole game flips."
)

VOICE = "en-US-AndrewNeural"
RATE = "+6%"
OUT_MP3 = os.path.join("public", "voiceover.mp3")
OUT_WORDS = os.path.join("src", "words.json")
OUT_DUR = os.path.join("src", "duration.json")

async def main():
    os.makedirs("public", exist_ok=True)
    os.makedirs("src", exist_ok=True)

    communicate = edge_tts.Communicate(SCRIPT, VOICE, rate=RATE)
    words = []
    audio_chunks = bytearray()

    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            audio_chunks.extend(chunk["data"])
        elif chunk["type"] == "WordBoundary":
            start_s = chunk["offset"] / 10_000_000.0
            dur_s = chunk["duration"] / 10_000_000.0
            words.append({
                "w": chunk["text"],
                "s": round(start_s, 3),
                "e": round(start_s + dur_s, 3)
            })

    with open(OUT_MP3, "wb") as f:
        f.write(audio_chunks)

    with open(OUT_WORDS, "w", encoding="utf-8") as f:
        json.dump(words, f, indent=2)

    total_duration = round((words[-1]["e"] + 1.2) if words else 45.0, 2)
    with open(OUT_DUR, "w", encoding="utf-8") as f:
        json.dump({"duration": total_duration}, f, indent=2)

    print(f"Generated {OUT_MP3} ({len(audio_chunks)} bytes), {len(words)} words, duration={total_duration}s")

if __name__ == "__main__":
    asyncio.run(main())
