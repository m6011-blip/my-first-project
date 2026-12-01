"""Shared timing + constants so picture and sound stay in sync."""
W, H, FPS = 1080, 1920, 30
DUR = 30.0
BPM = 120
BEAT = 60.0 / BPM            # 0.5 s
T_DROP = 5.5                 # bass drop = beat-grid origin of the music
SCENES = {1: (0.0, 4.0), 2: (4.0, 8.0), 3: (8.0, 13.0), 4: (13.0, 23.0), 5: (23.0, 30.0)}
EV = dict(slam=4.0, pop=5.0, drop=5.5, sip=10.0, montage=13.0, impact=23.0,
          txt1=23.5, txt2=25.2, logo=27.0)


def heartbeats():
    """Lub times (s) of the scene-1 heartbeat; 'dub' follows 0.2 s later. Accelerates."""
    ts, t, iv = [], 0.45, 1.05
    while t < 3.9:
        ts.append(t)
        t += iv
        iv = max(0.62, iv - 0.07)
    return ts


# Scene-4 cut list: (start_time, source, label). One cut per second = every 2 beats @120 BPM.
CUTS = [13.0 + i * 1.0 for i in range(10)]
