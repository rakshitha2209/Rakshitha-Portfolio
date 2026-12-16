# Rakshitha Murthy — portfolio

Single-page Vite + React 18 + TypeScript site. Coffee tones from milk foam to espresso: editorial, warm, quiet.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static output in dist/
```

## Editing content

All text lives in `src/data/`. You shouldn't need to touch components.

| File | What's in it |
|---|---|
| `site.ts` | Name, intro, email, LinkedIn, resume path, closing line, nav sections |
| `companies.ts` | Work history and education |
| `skills.ts` | Tech stack chip groups |
| `paintings.ts` | Paintings: `src`, `title`, `medium`, `year`, `alt`, `width`, `height` |

### Still to add
- **Paintings**: replace `public/paintings/painting-{1,2,3}.jpg` (current files are soft placeholders) and update their entries in `paintings.ts`. Set `width`/`height` to the real pixel size; the frame takes the painting's own shape. Export around 1200px on the long edge (WebP if you can) to keep the page fast. They sit on the back of flip cards: visitors see a coffee-toned cover first and turn it over to reveal the painting, so colourful work never clashes with the theme. A painting downloads only when someone hovers, focuses or taps its card.
- **Resume**: add `public/Rakshitha_Murthy_Resume_2026.pdf`.
- **Social preview image**: add `public/og-image.png` (1200×630) for link previews.

## Deploying
Static site, no server config needed.
- **Vercel / Netlify**: build command `npm run build`, output directory `dist`.

## Notes
- Preferences: the ⌘K palette can toggle reduced motion and light/dusk theme. Both are saved in `localStorage` (`rm-motion`, `rm-theme`) and applied before first paint.
- Responsive: under 860px wide, or on any touch screen, the nav links fold into a full-screen menu (with the theme and motion toggles). On phones the paintings become a swipe gallery, and the lightbox supports swiping.
- Chat ("Ask me" button, also in ⌘K and the phone menu): a scripted assistant that answers in first person from `src/data/*`, plus small talk and arithmetic. No AI model or server; replies live in `src/lib/chatbot.ts`, maths in `src/lib/calc.ts`. The panel is lazy-loaded on first open.
- "Your turn" canvas (`PaintCanvas.tsx`): visitors paint in the site palette with mouse, touch, pen or keyboard, then save or share a PNG. Nothing is uploaded. The code (~3 KB gzip) only downloads when the section nears the viewport; undo replays strokes rather than storing bitmaps.
- Voice spells (`src/hooks/useSpells.ts`): "Lumos" / "lights on" turns the lamp on (dusk), "Nox" / "lights off" turns it off. Uses the browser's built-in Web Speech API, no library. Opt-in via the "Cast a spell" button or ⌘K, stops after a quiet minute. Works in Chrome, Edge and Safari, over HTTPS or localhost only; hidden where unsupported. Chrome sends audio to Google for recognition, Safari to Apple.
- The command palette (cmdk) is lazy-loaded the first time it's opened, or when the Menu button is hovered or focused.
- Fonts are self-hosted from `public/fonts` (Instrument Serif and Manrope, latin subset).
