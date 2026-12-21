# a11yHub

Hands-on, visual explainers for WCAG 2.2 success criteria. Each criterion gets a bench where you break the rule, feel the effect, then fix it.

## Pages

- `index.html`: hub for the four principles
- `perceivable.html`: Principle 1, all 29 criteria
- `operable.html`: Principle 2, all 34 criteria
- `understandable.html`: Principle 3, all 21 criteria
- `robust.html`: Principle 4, 4.1.2 and 4.1.3, plus a note on obsolete 4.1.1
- `sampler.html`: the original four-criterion lab (contrast, keyboard, focus visible, target size)

Shared styles are in `css/lab.css`, with the site-wide look (header, full-screen menu, colours, type, dashed cards, dotted bands, banner, footer) layered on top in `css/theme.css`; `js/site.js` runs the menu, the banner's pause button and the scroll reveal. Each principle has its own script in `js/` and, where needed, its own stylesheet in `css/`.

The brief each principle agent follows is in `docs/agent-brief.md`.

**Live site:** <https://liamok19.github.io/a11yHub/>

## Run locally

No build step. From the repo folder, start any static server, for example:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. You can also open `index.html` directly in a browser.

## Analytics

The site uses [Umami](https://umami.is), which is free on the Hobby plan, cookieless and collects no personal data, so no cookie banner is needed. Visitors with Do Not Track on are not counted, and only the live site at `liamok19.github.io` is counted.

To switch it on, create a free Umami Cloud account, add the website, and paste its Website ID into `WEBSITE_ID` at the top of `js/analytics.js`. Until then the script does nothing and makes no requests.

Besides page views, `js/analytics.js` sends three custom events, each with `page`, `sc` (for example `2.5.8`) and `name`:

- `bench-toggle`: a visitor switched a bench option (also sends `choice`, the button label)
- `bench-use`: a visitor used a bench in any way, once per bench per visit
- `section-view`: a section reached the middle of the screen, once per section per visit

In Umami, open **Events** to compare them, and filter by the `sc` or `name` property to see one criterion, such as Target Size.

## Roadmap

- [x] Perceivable
- [x] Operable
- [x] Understandable
- [x] Robust
- [x] Add pass vs fail code snippets to Perceivable, to match the other principles
