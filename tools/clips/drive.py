#!/usr/bin/env python3
"""Drives the iOS simulator with idb and records short clips.

Taps are found by accessibility label, so they hit real buttons. Each tap is logged with its
time and point so a touch circle can be drawn over the recording afterwards.
"""
import json, subprocess, sys, time, os, signal

IDB = os.path.expanduser('~/.idb-venv/bin/idb')
UDID = '74958DC9-01B5-42C3-9A34-3008B851D373'
OUT = os.path.dirname(os.path.abspath(__file__))


def run(*args):
    return subprocess.run([IDB, *args, '--udid', UDID], capture_output=True, text=True)


def elements():
    r = run('ui', 'describe-all')
    try:
        return json.loads(r.stdout)
    except json.JSONDecodeError:
        return []


def find(label, exact=False, kind=None):
    for _ in range(10):
        for e in elements():
            l = (e.get('AXLabel') or '') + ' ' + (e.get('title') or '')
            ok = l.strip() == label if exact else label.lower() in l.lower()
            if kind and e.get('type') != kind:
                ok = False
            if ok and e.get('enabled', True):
                f = e['frame']
                return f['x'] + f['width'] / 2, f['y'] + f['height'] / 2
        time.sleep(0.5)
    raise SystemExit(f'not found: {label}')


def labels():
    return [e.get('AXLabel') for e in elements() if e.get('AXLabel')]


class Clip:
    def __init__(self, name):
        self.name, self.taps = name, []

    def __enter__(self):
        self.path = os.path.join(OUT, f'{self.name}.mov')
        self.proc = subprocess.Popen(['xcrun', 'simctl', 'io', UDID, 'recordVideo', '--codec', 'h264', '--force', self.path],
                                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(1.5)
        self.t0 = time.time()
        return self

    def tap(self, label=None, xy=None, exact=False, pause=1.2, kind=None):
        x, y = xy if xy else find(label, exact, kind)
        self.taps.append({'t': round(time.time() - self.t0 + 1.5, 2), 'x': x, 'y': y})
        run('ui', 'tap', str(int(x)), str(int(y)))
        time.sleep(pause)

    def swipe(self, x1, y1, x2, y2, pause=1.2, duration=0.4):
        self.taps.append({'t': round(time.time() - self.t0 + 1.5, 2), 'x': x1, 'y': y1, 'swipe': [x2, y2]})
        run('ui', 'swipe', str(x1), str(y1), str(x2), str(y2), '--duration', str(duration))
        time.sleep(pause)

    def text(self, s, pause=1.0):
        run('ui', 'text', s)
        time.sleep(pause)

    def wait(self, s):
        time.sleep(s)

    def __exit__(self, *a):
        time.sleep(1.0)
        self.proc.send_signal(signal.SIGINT)
        self.proc.wait(timeout=30)
        json.dump(self.taps, open(os.path.join(OUT, f'{self.name}.taps.json'), 'w'))
        print('recorded', self.path, self.taps)


if __name__ == '__main__':
    if sys.argv[1] == 'labels':
        print('\n'.join(l for l in labels()))
