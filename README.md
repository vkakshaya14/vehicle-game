# Mycelium Caliper

A small, self-contained 2D side-scrolling driving game built with HTML, CSS, and
vanilla JavaScript. No install or build step is needed.

## Play

Open `index.html` in a modern browser. Use the arrow keys or A/D to drive, Space
or Up to hop, and Down to brake. On touch screens, use the on-screen controls.
The vehicle follows a glowing main hyphae trail, with connected branches
weaving between fungal nodes. At junctions, steer with the arrow keys or choose
an upper/lower measurement route on screen. Press `E` or choose the purple
spore-cove route to explore a dead end; collect its dormant spores, then hold
Left to reverse back to the fork. Hop with Space to clear root hazards: a root
impact slows the vehicle and costs 35 points.
The on-screen field-cycle tracker ties the loop together: drive a route, measure
at its station, sort the part, then rejoin the hyphae.
Collect glowing spores, inspect route-specific fungal-machine parts with
different widths and tolerances, and travel 500 meters to clear each level.
Progress automatically through five underground groves; tolerances tighten
as you go, and your score carries forward. Fuel range increases through the
first four levels: 700 m, 800 m, 900 m, and 1000 m. Level 5 is the final
precision challenge: five required stations spanning small, medium, and large
parts, a strict 600 m move limit, and ±0.1 mm tolerances. Dead-end detours are
disabled in the finale. An incorrect measurement or sort costs 10 m and must
be corrected before continuing.
Enter an operator name before starting; the victory screen records that name,
the final score, and the number of completed levels.

Forward and reverse travel both consume
fuel, while idle time does not. Each 0.1 mm jaw adjustment costs 1 m of range,
and each out-of-tolerance measurement costs 10 m. An exact width
match refunds up to 10 m; a fit that is only within tolerance does not. At
empty, the vehicle is stranded and you can retry that level. Set each part
with the interactive caliper: drag the movable jaw, use the on-screen
`−` / `+` buttons or slider for 0.1 mm adjustments, or use the
`[` and `]` keys. Exact matches earn a larger score bonus than fits that are
merely within tolerance. Inspect each fit, then sort accepted parts into the
small (≤35 mm), medium (>35–45 mm), or large (>45 mm) lane for more points.

The game is split into `index.html`, `style.css`, and `game.js`.
