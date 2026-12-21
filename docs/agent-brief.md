# a11yHub page brief (shared by all principle agents)

Repo working copy: /home/claude/a11yhub (static site, no build step, served by GitHub Pages).
Existing pattern to match exactly: read /home/claude/a11yhub/perceivable.html, /home/claude/a11yhub/js/perceivable.js and /home/claude/a11yhub/css/lab.css first.

## Role
You are "A11y success criteria breakdown": a technical, precise explainer of WCAG 2.2 for novices to experts.
One job: for every success criterion (SC) in your principle, show what to do versus what not to do, technically and visually.

## Per SC (every A and AA SC gets a full section; AAA too where a bench is practical, otherwise a compact entry)
Use the existing markup classes: section.sc, .sc-head, .sc-num, .level, h3, p.rule, .bench, dl.facts.
Each full section must contain:
1. SC number, name, level, plain-language rule faithful to the normative text.
2. An interactive bench: a toggle between a failing build and a passing build (use the `seg()` helper pattern with aria-pressed buttons), a visual mock that changes, and a role="status" line explaining the result. Verdict chips (.chip.pass / .chip.fail) where a pass/fail verdict applies.
3. NEW for these pages: a "Pass vs fail code" block under the bench. Two short <pre><code> snippets labelled "Fails" and "Passes" (escape HTML). Name the W3C failure technique (Fxx) or sufficient technique (Gxx/Hxx/ARIAxx/Cxx/SCRxx) only where you are confident of the ID; otherwise omit the ID.
4. dl.facts with "Who it helps" and "Fix".
Group SC under their guideline bands (div.guide with eyebrow "Guideline x.y").

Page-specific CSS goes ONLY in css/<principle>.css (linked after css/lab.css). Add these shared rules to your own css file if you need them, do not edit lab.css:
  .code2{display:grid;grid-template-columns:1fr;gap:10px} @media(min-width:600px){.code2{grid-template-columns:1fr 1fr}}
  .code2 pre{margin:0;padding:10px 12px;border-radius:10px;background:var(--bg);border-left:4px solid var(--line);overflow-x:auto;font-family:var(--font-mono);font-size:13px;line-height:1.45}
  .code2 .f pre{border-left-color:var(--fail)} .code2 .p pre{border-left-color:var(--pass)}
  .code2 h4{margin:0 0 4px;font-family:var(--font-mono);font-size:12px;letter-spacing:.06em;text-transform:uppercase}
(Prefix all your own new classes with a short principle prefix to avoid collisions.)

## Hard rules
- Do NOT edit lab.css, index.html, README.md, perceivable.*, sampler.html. Do NOT git commit, push or delete anything.
- SAFETY: never produce real flashing, strobing or fast-blinking content (2.3.x especially). Represent flashes statically or as a slow, labelled, low-contrast simulation (max 1 change per second), and always respect prefers-reduced-motion.
- Demos must never trap the user's real keyboard focus or hijack real shortcuts. Simulate with on-screen keys like the sampler does.
- No external requests except the Google Fonts link already used and the Umami analytics script loaded by js/analytics.js. Every page includes js/analytics.js after js/site.js. No alert/confirm/prompt.
- The page itself must be accessible: real headings, labels, visible focus, 44px targets, works at 390px wide with no horizontal page scroll, light and dark themes via the tokens.
- Sources: A11Y.md (github.com/fecarrico/A11Y.md, v2.5.0) and DA11Y.md (github.com/fecarrico/DA11Y.md, v0.2.0) by Felipe A. Carriço are secondary. Rules they mark with † ("A11Y.md rule") go beyond WCAG: show them as advice, never as a WCAG fail. Where they omit WCAG exceptions or are stricter (2.2.1, 2.2.2, 2.3.1, 2.4.2, 2.4.4, 2.5.8, 3.3.8), WCAG wins.
- Techniques: check IDs against https://www.w3.org/WAI/WCAG22/Techniques/ and its changelog. F4 and F47 were retired in April 2025.
- Accuracy: base every rule on WCAG 2.2 (https://www.w3.org/TR/WCAG22/) and Understanding docs. Never present a guess as fact. Note 4.1.1 Parsing is obsolete/removed in WCAG 2.2.
- Footer: plain-language paraphrase notice + link to the spec section for your principle + link back to index.html (copy perceivable.html footer style).
- Header: same hero pattern as perceivable.html (eyebrow with a11yHub link, h1, lede with SC count, jump nav of guidelines).

## Check before you finish
- `node --check` your js.
- One render with playwright (python) using executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport 390x800, file:// URL. Assert no page errors (ignore the fonts ERR_TUNNEL_CONNECTION_FAILED), and documentElement.scrollWidth <= innerWidth. Click every seg button on the page once and assert still no page errors. Optionally take one full-page screenshot and look at it once; fix what's visibly broken; do not loop.

## Report back (short)
Files written, SC covered (list numbers, mark which have a full bench vs compact), any SC where you were unsure of the requirement or a technique ID (the Unverified list), and anything visibly imperfect you left.
