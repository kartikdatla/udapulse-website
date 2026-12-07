#!/usr/bin/env python3
"""Turns a simulator recording into a small looping web clip.

Draws a touch ring at each logged tap, trims to [start, end], scales to 600 px wide and writes an
H.264 MP4 and a VP9 WebM plus a poster JPEG. Usage: process.py name start end
"""
import json, subprocess, sys, os

D = os.path.dirname(os.path.abspath(__file__))
name, start, end = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
src = os.path.join(D, f'{name}.mov')
taps = json.load(open(os.path.join(D, f'{name}.taps.json')))
out = os.path.join(D, 'web'); os.makedirs(out, exist_ok=True)

SCALE = 3  # recording is in pixels, taps in points
RING = 132
chain, last = [], '[0:v]'
for i, t in enumerate(taps):
    if t.get('swipe'):
        continue  # swipes read clearly on their own
    x, y = t['x'] * SCALE - RING / 2, t['y'] * SCALE - RING / 2
    a, b = t['t'] - 0.55, t['t'] + 0.05
    label = f'[v{i}]'
    chain.append(f"{last}[1:v]overlay=x={x:.0f}:y={y:.0f}:enable='between(t,{a:.2f},{b:.2f})'{label}")
    last = label
chain.append(f"{last}trim=start={start}:end={end},setpts=PTS-STARTPTS,fps=30,scale=600:-2:flags=lanczos[out]")
fc = ';'.join(chain)

base = ['ffmpeg', '-v', 'error', '-y', '-i', src, '-loop', '1', '-i', os.path.join(D, 'ring.png'), '-filter_complex', fc, '-map', '[out]', '-an']
subprocess.run(base + ['-c:v', 'libx264', '-preset', 'slow', '-crf', '30', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-t', str(end - start), os.path.join(out, f'{name}.mp4')], check=True)
subprocess.run(base + ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '40', '-row-mt', '1', '-t', str(end - start), os.path.join(out, f'{name}.webm')], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(end - start - 0.5), '-i', os.path.join(out, f'{name}.mp4'), '-frames:v', '1', '-q:v', '4', os.path.join(out, f'{name}.jpg')], check=True)
for ext in ('mp4', 'webm', 'jpg'):
    p = os.path.join(out, f'{name}.{ext}')
    print(f'{name}.{ext}', round(os.path.getsize(p) / 1024), 'KB')
