/**
 * A small scripted assistant. It runs entirely in the browser: no AI model, no
 * server, no data leaves the page. Answers come from the same data files the
 * site renders, so editing src/data/* keeps the bot up to date.
 */
import { companies, education } from '../data/companies';
import { paintings } from '../data/paintings';
import { site, type SectionId } from '../data/site';
import { skills } from '../data/skills';
import { evaluate, extractExpression, formatNumber } from './calc';

export type BotAction =
  | { kind: 'section'; id: SectionId; label: string }
  | { kind: 'copy-email'; label: string }
  | { kind: 'link'; href: string; label: string; download?: boolean; external?: boolean };

export type BotReply = { text: string; actions?: BotAction[]; suggestions?: string[] };

export type BotContext = { lastCompany?: number; visitorName?: string; fallbacks: number };

export const starterSuggestions = ['Where do you work now?', "What's your tech stack?", 'Tell me about the paintings', 'How are you?', "What's 5 + 7?"];

/* ---------- helpers ---------- */

const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
const has = (s: string, ...words: (string | RegExp)[]) => words.some((w) => (typeof w === 'string' ? new RegExp(`\\b${w}\\b`).test(s) : w.test(s)));
const listJoin = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

const CAREER_START = new Date(2021, 9, 1); // Oct 2021, first role
function yearsOfExperience() {
  const months = (new Date().getFullYear() - CAREER_START.getFullYear()) * 12 + new Date().getMonth() - CAREER_START.getMonth();
  return `${Math.floor(months / 6) / 2}+`;
}

const firstName = site.firstName;
const go = (id: SectionId, label: string): BotAction => ({ kind: 'section', id, label });

const COMPANY_KEYS: [RegExp, number][] = [
  [/\biqvia\b/, 0],
  [/\banthology\b|\bblackboard\b/, 1],
  [/\brockwell\b/, 2],
  [/\baccenture\b/, 3],
];

/** Tech the visitor might ask about → how it appears in the skills list */
const TECH_ALIASES: [RegExp, string][] = [
  [/\breact\s*query\b|\btanstack\b/, 'React Query'],
  [/\breact testing library\b|\brtl\b/, 'React Testing Library'],
  [/\breact(\.?js)?\b/, 'React 18'],
  [/\btypescript\b|\bts\b/, 'TypeScript'],
  [/\bjavascript\b|\bjs\b|\bes6\b/, 'JavaScript (ES6+)'],
  [/\bangular(js)?\b/, 'Angular 15+'],
  [/\brxjs\b|\bobservables?\b/, 'RxJS'],
  [/\bredux\b/, 'Redux Toolkit'],
  [/\bhtml5?\b/, 'HTML5'],
  [/\bcss3?\b|\bscss\b|\bsass\b/, 'CSS3'],
  [/\btailwind\b/, 'Tailwind CSS'],
  [/\bdesign systems?\b/, 'Design Systems'],
  [/\bwcag\b|\ba11y\b|\baccessib/, 'WCAG 2.1'],
  [/\bnode(\.?js)?\b/, 'Node.js'],
  [/\brest(ful)?\b/, 'REST'],
  [/\bgraphql\b/, 'GraphQL'],
  [/\bmicroservices?\b/, 'Microservices'],
  [/\baws\b|\blambda\b|\bs3\b|\bstep functions\b|\beventbridge\b/, 'AWS (Lambda, S3, Step Functions, EventBridge)'],
  [/\bsql\b|\bpostgres|\bmysql\b/, 'SQL'],
  [/\bjest\b/, 'Jest'],
  [/\bstorybook\b/, 'Storybook'],
  [/\bvite\b/, 'Vite'],
  [/\bwebpack\b/, 'Webpack 5'],
  [/\bmodule federation\b|\bmicro.?frontends?\b/, 'Module Federation'],
  [/\bnx\b|\bmonorepo/, 'Nx'],
  [/\bgithub actions\b|\bci\b/, 'GitHub Actions'],
  [/\bag.?grid\b/, 'Ag Grid'],
  [/\bgrafana\b/, 'Grafana'],
  [/\bcopilot\b|\bclaude\b|\bai tools?\b/, 'Copilot & Claude Code'],
];

const NOT_LISTED = /\b(vue|svelte|solid|next(\.?js)?|nuxt|remix|gatsby|python|java|kotlin|swift|flutter|dart|react native|go(lang)?|rust|php|ruby|rails|django|flask|\.net|c#|c\+\+|mongodb|firebase|docker|kubernetes|terraform|azure|gcp|figma|three\.?js|webgl|jquery|vue\.?js)\b/;

function groupOf(skill: string) {
  return skills.find((g) => g.items.includes(skill))?.title ?? '';
}

function companyReply(i: number, ctx: BotContext): BotReply {
  const c = companies[i];
  ctx.lastCompany = i;
  const current = /present/i.test(c.dates);
  const text = current
    ? `I'm currently at ${c.company} as a ${c.role}, working in ${c.domain} (${c.dates.replace(' – Present', '')} onwards).`
    : `At ${c.company} I was a ${c.role}, working in ${c.domain}, from ${c.dates.replace(' – ', ' to ')}.`;
  const prev = companies[i + 1];
  return {
    text,
    actions: [go('companies', 'See all companies')],
    suggestions: prev ? ['And before that?', "What's your tech stack?"] : ['Where did you study?', 'Where do you work now?'],
  };
}

/* ---------- main entry ---------- */

export function reply(raw: string, ctx: BotContext): BotReply {
  const text = raw.trim();
  const s = text.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');

  if (!s) return { text: 'Ask me anything, or try one of these.', suggestions: starterSuggestions };

  /* Maths first: only when the message is essentially a sum ("what's 5+7?", "12 times 4") */
  const expr = extractExpression(s);
  if (expr) {
    const filler = s
      .replace(/\b(what'?s|what is|whats|calculate|compute|solve|how much is|can you|could you|please|tell me|work out|equals?|is)\b/g, '')
      .replace(/[?=!.]/g, '');
    // Anything wordy left over means this is a sentence that happens to contain numbers (e.g. "2021-2024")
    const leftover = filler.replace(/\b(plus|minus|less|times|x|multiplied|divided|by|over|mod|modulo|to|the|power|of|squared|cubed|and|percent|zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|hundred|another|now|then|what about|how about|ok|okay)\b/g, '');
    if (!/[a-z]{2,}/.test(leftover)) {
      try {
        const v = evaluate(expr);
        const shown = expr.replace(/\s+/g, ' ').replace(/\*/g, '×').replace(/\//g, '÷');
        return {
          text: pick([`${shown} = ${formatNumber(v)}`, `That's ${formatNumber(v)}.`, `${formatNumber(v)}. Maths is easier than CSS centering.`]),
          suggestions: ['What do you do?', 'Another one: 12 × 12'],
        };
      } catch (e) {
        if (e instanceof RangeError && /zero/.test(e.message)) return { text: "Dividing by zero? Even a well-built UI can't render that one." };
        // fall through to normal intents
      }
    }
  }

  /* Visitor introduces themselves */
  const nameMatch = text.match(/\b(?:my name is|i am|i'm|im|call me)\s+([A-Z][a-zA-Z'-]{1,20})\b/);
  if (nameMatch && !/\b(fine|good|great|ok|okay|well|doing|bored|from|here|a|an|the|looking|hiring|interested)\b/i.test(nameMatch[1])) {
    ctx.visitorName = nameMatch[1];
    return { text: `Nice to meet you, ${nameMatch[1]}! What would you like to know about me?`, suggestions: starterSuggestions.slice(0, 3) };
  }

  /* Follow-up: "and before that?" */
  if (ctx.lastCompany !== undefined && has(s, /\b(before that|previous(ly)?|prior|earlier|then\??$|next one)\b/)) {
    const i = ctx.lastCompany + 1;
    if (i < companies.length) return companyReply(i, ctx);
    return { text: `Before ${companies[companies.length - 1].company}, I was studying: ${education.degree} at ${education.school} (${education.years}).`, suggestions: ['What are your skills?', 'Do you paint?'] };
  }

  /* Specific company */
  for (const [re, i] of COMPANY_KEYS) if (re.test(s)) return companyReply(i, ctx);

  /* ---------- small talk ---------- */
  if (has(s, /^(hi+|hello+|hey+|hiya|yo|hola|namaste|good (morning|afternoon|evening)|greetings)\b/)) {
    const who = ctx.visitorName ? `, ${ctx.visitorName}` : '';
    return { text: pick([`Hi${who}! I can tell you about my work, skills and paintings. What are you curious about?`, `Hello${who}! Ask me about my experience, my stack, or even a quick sum.`]), suggestions: starterSuggestions.slice(0, 3) };
  }
  if (has(s, /how (are|r) (you|u)|how'?s it going|how do you do|how have you been|what'?s up|wassup|sup\b/)) {
    return { text: pick(["I'm doing well, thanks for asking! Quiet day on the portfolio. How are you?", "All good here, the waves are drifting and the paint is dry. How about you?"]), suggestions: ["I'm good", 'What do you do?'] };
  }
  if (has(s, /^(i'?m |i am )?(good|great|fine|well|okay|ok|not bad|doing (good|well|great))\b/)) {
    return { text: 'Glad to hear it! Anything you want to know about me?', suggestions: starterSuggestions.slice(0, 3) };
  }
  if (has(s, /\b(not (so )?(good|great)|sad|tired|bad day|stressed)\b/)) {
    return { text: "Sorry to hear that. Maybe a slow scroll through the paintings helps. They're calm on purpose.", actions: [go('paintings', 'See the paintings')] };
  }
  if (has(s, /\b(thank(s| you)|thx|ty|cheers|appreciate)\b/)) return { text: pick(['You’re welcome!', 'Happy to help.', 'Any time!']) };
  if (has(s, /^(bye|goodbye|see (you|ya)|cya|good ?night|later)\b/)) return { text: `Bye! If you'd like to reach me, the email is ${site.email}.`, actions: [{ kind: 'copy-email', label: 'Copy email' }] };
  if (has(s, /\b(are you (a )?(bot|ai|robot|human|real|chatgpt|gpt)|who are you|what are you|your name)\b/)) {
    return { text: `I'm a small scripted assistant built into my site, answering in my voice. There's no AI model and no server: it only knows what's on this page, plus some small talk and maths.` };
  }
  if (has(s, /\b(joke|make me laugh|something funny)\b/)) {
    return { text: pick(['Why do frontend devs paint? Because the backend never gives them enough colour.', 'I asked a div to centre itself. It said it needed some space. Flex space.', 'There are two hard things in frontend: naming things, cache invalidation, and off-by-one errors.']) };
  }
  if (has(s, /\b(what time|the time|today'?s date|what day|what'?s the date)\b/)) {
    const now = new Date();
    return { text: `It's ${now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} on ${now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}, by your device's clock.` };
  }
  if (has(s, /\bweather\b/)) return { text: `I can't check the weather, but in ${site.location} it's usually pleasant enough to paint outside.` };
  if (has(s, /\b(help|what can (you|i) (do|ask)|options|menu)\b/)) {
    return { text: `I can tell you about my current role and past companies, my tech stack, education, paintings and how to reach me. I also do small talk and arithmetic.`, suggestions: starterSuggestions };
  }

  /* ---------- about me ---------- */
  if (has(s, /\b(dog|puppy|pup|doggo|golden retriever|retriever|pet)\b/)) {
    return { text: "That's the pixel golden retriever napping under my desk in the illustration up top. It sleeps by day and wakes up when the lamp goes on. Try saying Lumos, or just give it a pat.", actions: [go('about', 'Go say hi')] };
  }
  if (has(s, /\b(favou?rite colou?r|colou?r)\b/)) return { text: 'Look around this site: periwinkle by day, deep indigo by night. Very calm, a little dreamy.' };

  if (has(s, /\b(paint(s|ing|ings|er)?|art(ist|work)?|canvas|watercolou?r|gouache|acrylic|hobb(y|ies)|free time|outside work)\b/)) {
    const media = [...new Set(paintings.map((p) => p.medium.split(' on ')[0].toLowerCase()))];
    return {
      text: `Off the screen, I paint. There are ${paintings.length} pieces on the site, in ${listJoin(media)}. I think both crafts come down to the same thing: care for detail, colour and how things feel.`,
      actions: [go('paintings', 'See the paintings'), go('canvas', 'Paint something yourself')],
      suggestions: ['What do you do for work?'],
    };
  }

  if (has(s, /\b(how many years|years of experience|how long|how experienced|experience level|seniority|senior)\b/)) {
    return { text: `About ${yearsOfExperience()} years, starting at ${companies[companies.length - 1].company} in ${CAREER_START.getFullYear()}, across healthcare, edtech, industrial automation and IT services.`, actions: [go('companies', 'See the timeline')] };
  }

  if (has(s, /\b(current(ly)?|now|today|present|these days)\b/) && has(s, /\b(work|job|role|company|doing|employ|position)\w*/)) return companyReply(0, ctx);
  if (has(s, /\bwhere (do|does) (you|she|he|they) work\b|\bwho (do|does) (you|she|he|they) work for\b|\bemployer\b/)) return companyReply(0, ctx);

  if (has(s, /\b(experience|companies|career|work history|worked|jobs?|background|timeline)\b|what did you do/)) {
    const list = companies.map((c) => `${c.company} (${c.role})`);
    ctx.lastCompany = 0;
    return {
      text: `I have about ${yearsOfExperience()} years in frontend: ${listJoin(list)}. Most recent first.`,
      actions: [go('companies', 'See companies')],
      suggestions: ['Tell me about IQVIA', 'Tell me about Rockwell', "What's your tech stack?"],
    };
  }

  if (has(s, /\b(resume|cv|pdf)\b/)) {
    return { text: 'Here’s the resume to download.', actions: [{ kind: 'link', href: site.resume, label: 'Download resume', download: true }] };
  }

  /* Specific technology */
  const tech = TECH_ALIASES.find(([re]) => re.test(s));
  if (tech) {
    const [, skill] = tech;
    return {
      text: `Yes, ${skill} is part of my ${groupOf(skill)} toolkit.${skill === 'WCAG 2.1' ? ' Accessibility is a big focus for me: this site works fully by keyboard and screen reader.' : ''}`,
      actions: [go('stack', 'See full stack')],
      suggestions: ['What else is in the stack?', 'Where do you work now?'],
    };
  }
  const missing = s.match(NOT_LISTED);
  if (missing) {
    return { text: `${missing[0].replace(/^\w/, (c) => c.toUpperCase())} isn't on my listed stack. I work mostly with React, TypeScript and Angular. Email me if it matters for your project.`, actions: [go('stack', 'See full stack')] };
  }

  if (has(s, /\b(skills?|stack|tech(nologies|nology)?|tools?|languages?|frameworks?|what else)\b/)) {
    const lines = skills.map((g) => `${g.title}: ${g.items.slice(0, 5).join(', ')}${g.items.length > 5 ? '…' : ''}`);
    return { text: `My stack, by area:\n${lines.join('\n')}`, actions: [go('stack', 'See full stack')], suggestions: ['Do you know GraphQL?', 'Where do you work now?'] };
  }

  if (has(s, /\b(study|studied|education|degree|college|university|graduat\w*|school)\b/)) {
    return { text: `I studied ${education.degree} at ${education.school}, ${education.years}.` };
  }

  if (has(s, /\b(where|location|live|based|city|from|relocat\w*|remote)\b/)) {
    return { text: `I'm based in ${site.location}, India.${has(s, /relocat|remote/) ? ' For remote or relocation questions, best to email me.' : ''}` };
  }

  if (has(s, /\b(contact|email|e-mail|mail|reach|touch|hire|hiring|available|availability|open to work|looking for|opportunit\w*|job offer|role for|linkedin|connect|freelance|collaborat\w*)\b/)) {
    return {
      text: `The best way to reach me is by email at ${site.email}, or on LinkedIn.`,
      actions: [{ kind: 'copy-email', label: 'Copy email' }, { kind: 'link', href: site.linkedin, label: 'LinkedIn', external: true }],
    };
  }

  if (has(s, /\b(who is|about (her|him|them|you|rakshitha)|tell me about (her|him|them|yourself|rakshitha)|what (does|do) (she|he|they|you) do|introduce|summary)\b/) || s.includes(firstName.toLowerCase())) {
    return {
      text: `I'm ${site.name}, a ${site.role.toLowerCase()} in ${site.location}. I build accessible, fast web interfaces with React, TypeScript and Angular, currently as ${companies[0].role} at ${companies[0].company}.`,
      suggestions: ['How many years of experience?', "What's your tech stack?", 'Do you paint?'],
    };
  }

  if (has(s, /\b(age|old|married|salary|ctc|pay|phone|number|address|religion|family)\b/)) {
    return { text: "That's not something I share here. For anything personal or about compensation, it's best to email me directly.", actions: [{ kind: 'copy-email', label: 'Copy email' }] };
  }

  /* ---------- fallback ---------- */
  ctx.fallbacks += 1;
  return {
    text: pick([
      `Hmm, I'm not sure about that one. I'm a simple helper: I know about my work, skills and paintings.`,
      "I didn't quite catch that. Try asking about my experience, stack or paintings.",
      `That one's beyond this little assistant. Email me and I'll answer properly: ${site.email}.`,
    ]),
    suggestions: starterSuggestions.slice(0, 4),
  };
}
