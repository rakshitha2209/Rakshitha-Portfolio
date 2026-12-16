# Rakshitha Murthy · Portfolio

> **A developer by morning, a pahadi by night.**
> Software engineer who constantly wants to run off to Himachal.

Hi, I'm Rakshitha. 👋 By day I build accessible, fast web interfaces with React, TypeScript and Angular, and I've been doing it for 4.5+ years across healthcare, edtech and industrial automation. By night I'm either painting, planning my next escape to the mountains, or both. I believe good interfaces and good paintings come down to the same thing: care for detail, colour, and how things *feel*.

This repo is my little corner of the internet, built like a cosy studio: soft periwinkle hues, a desk lamp you can switch on, and a golden retriever puppy who naps under the desk.

---

## What you'll find on the site

| Section | What it shows |
|---|---|
| **Hero** | My name over slow, drifting waves, and an illustrated studio: me at the easel in a Gryffindor jumper, a laptop full of code, a plant, a mug, and a lamp. **Click the lamp** to switch between light and dark-roast mode. |
| **01 · Companies** | Where I've worked, from Accenture to IQVIA. |
| **02 · Tech stack** | The tools I reach for every day. |
| **03 · Paintings** | My paintings, hung as **flip cards**. Each starts face-down with an on-theme cover; turn it over to see the colourful painting underneath, then open it full-screen. |
| **04 · Your turn** | A blank canvas in my palette. **Paint me something**, then save or share it. Nothing is uploaded. |
| **05 · Resume & contact** | Download my résumé, copy my email, or find me on LinkedIn. |

### Little things to discover
- 🪄 **Say "Lumos" or "Nox".** Tap *Cast a spell*, allow the mic, and the lamp obeys. ("Lights on" / "lights off" work too, for the Muggles.)
- 🐶 **The puppy.** A pixel golden retriever naps under my desk by day. Turn the lamp on and it wakes up, wanders around and sits at my feet. Give it a pat.
- 💬 **Ask me.** A small chat in the corner answers questions about my work in my voice, and can handle "how are you?" and "what's 5 + 7?".
- ⌘ **Press ⌘K / Ctrl K** to jump anywhere, copy my email, switch themes or reduce motion.

### Built with care
- **Accessible:** keyboard-friendly throughout, screen-reader labels and announcements, visible focus, and everything stills down when *Reduce motion* is on.
- **Fast:** Lighthouse 97–100 across Performance, Accessibility, Best Practices and SEO. The chat, command palette, paint canvas and paintings only load when they're needed.
- **Responsive:** designed for phones, tablets and big screens, with a swipeable gallery and a full-screen menu on mobile.

---

## Tech

Vite · React 18 · TypeScript · CSS Modules with design tokens · [`motion`](https://motion.dev) for animation · [`cmdk`](https://cmdk.paco.me) for the command palette · Web Speech API for the spells. No backend: it's a fully static site.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static output in dist/
```

## Editing content

All the words live in `src/data/`, so you shouldn't need to touch the components.

| File | What's in it |
|---|---|
| `site.ts` | Name, intro, email, LinkedIn, résumé path, closing line, nav sections |
| `companies.ts` | Work history and education |
| `skills.ts` | Tech stack chip groups |
| `paintings.ts` | Paintings: `src` (the painting), `cover` (its on-theme card front), `medium`, `alt`, `width`, `height`, and optional `title` / `year` |

The colour palette (milk foam → latte → cappuccino → caramel → mocha → espresso) lives in `src/styles/tokens.css`.

### Still to add
- **Résumé:** `public/Rakshitha_Murthy_Resume_2026.pdf`
- **Social preview image:** `public/og-image.png` (1200 × 630) for link previews

## Deploying

It deploys to **Netlify** with no setup: `netlify.toml` already sets the build command (`npm run build`), the publish folder (`dist`), Node 22, caching and security headers. Connect the repo in Netlify and every push to `main` goes live.

## Notes for future me
- Theme and reduced-motion preferences are saved in `localStorage` (`rm-theme`, `rm-motion`) and applied before the first paint, so there's no flash.
- The chat is scripted, with no AI model or server: replies are in `src/lib/chatbot.ts` and the maths in `src/lib/calc.ts`.
- Voice spells use the browser's built-in speech recognition (Chrome, Edge, Safari) and only work over HTTPS. Chrome sends audio to Google to transcribe it, and Safari to Apple.
- Fonts (Instrument Serif and Manrope) are self-hosted in `public/fonts`.

---

*Made with React, coffee, and a quiet wish to be somewhere in the hills.* ⛰️
