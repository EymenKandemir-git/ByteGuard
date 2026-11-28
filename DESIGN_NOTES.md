# Design notes: taken from the friend's prototype (deney2.netlify.app)

The prototype is used **only as a visual reference**. All code will be rewritten from zero.

## Look and feel
- **Fonts:** Nunito 700/800/900 for headings and buttons; Inter for body text; JetBrains Mono for code.
- **Colours** (from its Tailwind config, matching the Blueprint palette):

| Token | Hex | Use |
|---|---|---|
| midnight | `#0F172A` | dark background |
| slateCard | `#1E293B` | dark-mode cards |
| tealBrand | `#14B8A6` | brand, active nav, primary actions |
| successGreen | `#58CC02` | correct answers (Duolingo's own green, so swap it for our own shade) |
| violetLab | `#7C3AED` | labs |
| amberXP | `#F59E0B` | streak, XP, completed nodes |
| alertRed | `#DC2626` | mistakes, shields |
| cloudLight | `#F1F5F9` | light background |

- **Shapes:** rounded corners (12–24 px), pill badges, chunky "3D" buttons with a 4 px bottom border that presses down on tap.
- **Animations:** pulsing ring on the current lesson node, shake on a wrong answer, feedback panel slides up.
- **Theme:** light and dark, toggled with a button.
- **Mascot:** "Byte", a shield robot drawn in SVG (teal body, dark visor, green eyes).

## Layout (menu structure)
- **Top header (sticky):** logo and name on the left; on mobile, small stat pills for streak, XP and shields; on the right, sound and theme buttons.
- **Left sidebar (tablet and desktop, ≥768 px):** icon-only at tablet size, icon and label at ≥1280 px. Items, each with a Lucide icon: Learn (compass), Practice Hub (dumbbell), Hands-On Labs (terminal), Threat of Week (radar), Leagues & Quests (trophy), Gem Shop (gem), Profile & Cert (award). The active item has a teal tint and border. A mascot card sits at the bottom.
- **Centre:** the learning path.
- **Right rail (≥1024 px):** streak, XP, shields and gems; daily quests; league table.
- **Bottom tab bar (phones, <768 px):** Learn, Practice, Labs, Threat, Profile.
- **Lesson player:** a full-screen overlay with an exit (X) button, a teal-to-green progress bar and a shield counter.

## Problems seen in the prototype (do not repeat)
- Everything is one 374 KB HTML file, which is hard to maintain.
- It loads Tailwind from its CDN (`cdn.tailwindcss.com`), which is not meant for production use.
- The header button is stuck on "Packaging ZIP...".
- Stats, the league and quests are hard-coded fake numbers.
- It loads `lucide@latest`, an unpinned version that can break without warning.
