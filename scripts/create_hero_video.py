import subprocess
import os

os.makedirs("videos", exist_ok=True)
output_video = "videos/hero-cinematic.mp4"

# 5 cinematic scenes:
# Scene 1: hero-bolster (slow push-in on strawberry tuna nigiri)
# Scene 2: craft-story (slow macro push on gold leaf garnish)
# Scene 3: dragon-roll (slow macro zoom on green apple scales)
# Scene 4: ikura-roll (slow zoom on glowing popping caviar)
# Scene 5: omakase-spread (wide slow drift across dark slate board)

scenes = [
    {
        "img": "images/hero-bolster.jpg",
        "dur": 4.0,
        "filter": "scale=2752:1536,zoompan=z='min(zoom+0.0008,1.15)':x='iw/2-(iw/zoom/2)-20':y='ih/2-(ih/zoom/2)+10':d=120:s=1920x1080:fps=30,trim=duration=4"
    },
    {
        "img": "images/craft-story.jpg",
        "dur": 4.0,
        "filter": "scale=2752:1536,zoompan=z='min(zoom+0.0007,1.12)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)-30':d=120:s=1920x1080:fps=30,trim=duration=4"
    },
    {
        "img": "images/dragon-roll.jpg",
        "dur": 4.0,
        "filter": "scale=2048:2048,zoompan=z='min(zoom+0.0009,1.18)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=120:s=1920x1080:fps=30,trim=duration=4"
    },
    {
        "img": "images/ikura-roll.jpg",
        "dur": 4.0,
        "filter": "scale=2048:2048,zoompan=z='min(zoom+0.0009,1.18)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=120:s=1920x1080:fps=30,trim=duration=4"
    },
    {
        "img": "images/omakase-spread.jpg",
        "dur": 4.0,
        "filter": "scale=2752:1536,zoompan=z='if(lte(zoom,1.0),1.14,max(1.0,zoom-0.0008))':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=120:s=1920x1080:fps=30,trim=duration=4"
    }
]

clip_files = []
for i, s in enumerate(scenes):
    clip_path = f"videos/scene_{i}.mp4"
    clip_files.append(clip_path)
    cmd = [
        "/opt/homebrew/bin/ffmpeg", "-y",
        "-loop", "1", "-t", str(s["dur"]),
        "-i", s["img"],
        "-vf", s["filter"],
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-t", str(s["dur"]),
        clip_path
    ]
    print(f"Rendering scene {i+1}/5...")
    subprocess.check_call(cmd)

# Assemble with xfade transitions
# 5 clips of 4s with 0.8s crossfades:
# 0 -> 1 at 3.2s
# 1 -> 2 at 6.4s
# 2 -> 3 at 9.6s
# 3 -> 4 at 12.8s
filter_complex = (
    "[0:v][1:v]xfade=transition=fade:duration=0.8:offset=3.2[v01];"
    "[v01][2:v]xfade=transition=fade:duration=0.8:offset=6.4[v02];"
    "[v02][3:v]xfade=transition=fade:duration=0.8:offset=9.6[v03];"
    "[v03][4:v]xfade=transition=fade:duration=0.8:offset=12.8[outv]"
)

inputs = []
for c in clip_files:
    inputs.extend(["-i", c])

cmd = [
    "/opt/homebrew/bin/ffmpeg", "-y",
    *inputs,
    "-filter_complex", filter_complex,
    "-map", "[outv]",
    "-c:v", "libx264", "-preset", "medium", "-crf", "19",
    "-pix_fmt", "yuv420p",
    "-movflags", "+faststart",
    output_video
]

print("Assembling final cinematic video...")
subprocess.check_call(cmd)

# Clean up temp scene clips
for c in clip_files:
    if os.path.exists(c):
        os.remove(c)

print(f"Success: created {output_video}")
