# V3 direction notes (motion-art-direction + shot-composition audit of v2)

Motion language (locked for v3): premium-tech, kinetic-sharp. Easing: ONE out = expo-out cubic-bezier(.16,1,.3,1); ONE in-out = cubic-bezier(.65,0,.35,1); no overshoot except on the logo landing. Base unit 0.2727 s (one 8th at 110 BPM). Transition family: light only (whip-streak + bloom). One wow moment: door bloom -> logo. One hero per frame.

## Audit of v2 (what breaks the rules)
1. 4.2-6.4 s: six things move at once (captions, ticker, ripple, 4 products, orb, curve). No single hero.
2. Four easing families (expo, cubic, back overshoot on A/Z/arrow/products) = inconsistent feel.
3. Three "wow" moments (A-Z comet, door bloom, logo sheen) cancel each other.
4. No depth: one layer + dust. No parallax, no camera move, products flat and small (125-250 px).
5. Product landings (4.60/4.85/5.10/5.35) are off the music's 8th-note grid (0.2727 s).
6. Holds: moves are stacked; few stillness beats before the logo.

## Fixes
- Products enter ONE AT A TIME as the hero (3 big ones, ~380 px on 16:9), each landing on the 8th grid; the 4th fades in as a texture bead.
- Depth: bg (grid + soft blur, 0.2x) / mid (products, 0.6x) / fg (out-of-focus particles 1.2x) + ONE slow push-in 1.00->1.06 over 4.2-6.2 s.
- Remove ticker clicks overlap, ripple becomes a single ring; captions stay.
- One easing vocabulary; keep a single overshoot on the logo.
- 0.3 s of stillness before "Amazon." (7.5-7.82).
- Tech: 4K (3840x2160 / 2160x3840), PNG frames, 8 sub-frames motion blur, OKLCH gradients, product contact shadows + rim light.
