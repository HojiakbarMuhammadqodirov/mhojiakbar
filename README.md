# Hojiakbar Muhammadkodirov — personal site

A 3D personal CV for Hojiakbar Muhammadkodirov — co-founder and CTO of Paylez, research
assistant, and co-author of three papers. Dark and editorial.

---

## Running it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # -> dist/
npm run preview    # serve the production build locally
npm run typecheck  # tsc, no emit
```

Node 18+. No environment variables, no backend, no database — it is a static
site and `dist/` can be dropped on any host.

## Deploying

The build uses **relative asset paths** (`base: './'` in `vite.config.ts`), so
it works from a domain root *or* a subfolder without changes.

| Host | What to do |
| --- | --- |
| **Vercel** | Import the repo. Framework preset *Vite*. Build `npm run build`, output `dist`. |
| **Netlify** | Build `npm run build`, publish directory `dist`. |
| **GitHub Pages** | `npm run build`, then publish `dist/` to the `gh-pages` branch. Relative paths mean `user.github.io/repo/` works as-is. |
| **Cloudflare Pages** | Build `npm run build`, output `dist`. |

Live at <https://hojiakbar.me> on Vercel, which deploys every push to `main`. If
the domain changes, update `index.html`: `<link rel="canonical">`, `og:url`,
`og:image` and the JSON-LD `url`.

---

## How it is put together

```
src/
├── data/            ← all content lives here, nothing is hard-coded in a component
│   ├── profile.ts       name, the dated path, languages, contact
│   ├── credentials.ts   the ten offers (with lat/lon), test scores, honours
│   └── projects.ts      featured projects (with live URLs), side work, research, papers, experience
├── three/
│   ├── land.ts          rasterises Natural Earth polygons → land-only point cloud
│   ├── Globe.tsx        the dot globe: shaders, great-circle arcs, markers
│   ├── Portrait.tsx     particle portrait sampled from a luminance mask
│   ├── GlobeStage.tsx   canvas + postprocessing for the globe
│   ├── Lazy.tsx         capability gate + code-splitting for both scenes
│   └── webgl.ts         capability checks, with no three.js import
├── sections/        ← Hero · Work · Research · Story (path) · Record · Contact
├── components/
│   ├── Chrome.tsx       nav, magnetic buttons, film grain
│   └── Reveal.tsx       one shared IntersectionObserver for every entrance
└── lib/motion.ts    Lenis smooth scroll + GSAP ticker
```

**To change content, edit `src/data/`.** Every figure on the page is read from
there, so nothing has to be hunted down inside JSX.

### The globe

No texture, no model file, no image download. `world-atlas`'s 110m land
polygons are drawn once into an offscreen canvas in equirectangular space, and
a Fibonacci sphere of ~92,000 candidate points is filtered against that mask.
About 29% survive — which is how much of Earth is land — giving ~26,000 evenly
spaced dots that sit only on land.

The ten arcs are real great circles from Tashkent (41.30°N, 69.24°E) to each
university's actual coordinates, lifted on a sine profile so they don't collapse
into each other. UK offers run cyan, US offers clay.

(The same technique, refined, is the hero globe on Paylez — which is why that is
listed as a Paylez highlight rather than as a project of its own.)

The camera distance is derived from the viewport aspect at runtime, so the globe
is framed rather than cropped on a portrait phone, and the dot size scales with
that distance so a dot is the same number of pixels everywhere.

### The portrait

`public/portrait-mask.png` is a greyscale seed map: the studio wall behind him
is flood-filled to pure black while his own tonality is preserved, so particle
brightness follows real lighting instead of a photographic negative. Regenerate
it with:

```bash
node scripts/build-mask.mjs
node scripts/trim-mask.mjs     # removes the loose strand of hair at the top
```

### Performance

three.js is 176 KB gzipped, and nothing above the fold needs it. Both scenes are
code-split behind a capability check (`shouldRender3D`) *and* an
IntersectionObserver, so the critical path is ~87 KB gzipped and the shaders only
load on a machine that can run them, when they are about to be looked at.

Every scene stops rendering (`frameloop="never"`) the moment it leaves the
viewport. Every animation is `transform`/`opacity` only. `backdrop-blur` appears
only on the fixed nav.

### Graceful degradation

The page stays coherent without WebGL, under `prefers-reduced-motion`, on a
2-core device, with Save-Data on, or with JavaScript off entirely:

- no WebGL / reduced motion → the globe becomes a drawn set of orbit rings, and
  the particle portrait becomes the photograph
- reduced motion → Lenis is bypassed for native scrolling, the marquee stops,
  and every entrance transition collapses to ~0ms
- no JavaScript → `index.html` carries a readable fallback with his email

---

## A note on accuracy

Every figure was read out of the source document in the admissions folder —
except the St. John's and University at Buffalo awards, which are recorded as
Hojiakbar stated them because no letter is in the folder yet. No duration is
claimed for either. The copy is deliberately careful about three more things:

1. The six UK offers are **foundation-year entry routes**, not direct Year 1
   entry. Each row prints the route exactly as the university wrote it.
2. The GPA is **4.576 out of 5.0**, on the school's own scale where A = 5. It is
   never shown as if it were out of 4.0.
3. The Guinness item is a **contribution to a record attempt** run by Almalyk
   State Technical Institute — not a personal world record.

`honours` in `src/data/credentials.ts` carries a `kind` field (`Participation`,
`Contribution`, `Appreciation`, `Selection`) that mirrors what each certificate
actually says, and a `verified` flag for whether a document is on file. Two
entries — InnoWeek and Taekwondo — are marked `verified: false` because no
certificate for them was in the folder. They are listed plainly, with no claim
the paperwork doesn't support.

**The research images are illustrations.** `scripts/build-research.mjs` compiles
`scripts/research/salinity.cpp`, runs it on a synthetic field, and draws the two
3D views and two code shots from it. They are not the laboratory's code or data,
and the section says so. To show real material, replace the files in
`public/research/` and remove that note from `Research.tsx`.

**The three papers** are transcribed from the certificates in the admissions
folder and from the published records their QR codes open (authors, pages, DOIs).
The English titles are translations; the published Uzbek title is under each.

---

## Regenerating assets

Image processing is done once, at authoring time, with `sharp`
(`npm i -D sharp` if it isn't already installed):

```bash
node scripts/build-portrait.mjs    # public/portrait.webp + @2x
node scripts/build-mask.mjs        # public/portrait-mask.png (particle seed)
node scripts/trim-mask.mjs         # takes the loose hair strand off the mask
node scripts/build-research.mjs    # public/research/*.webp (needs a C++17 compiler)
node scripts/build-signature.mjs   # public/signature.png (white on transparent)
node scripts/build-shots.mjs       # public/shots/*.webp
node scripts/og-image.mjs          # public/og.png social card
```

Sources live in `assets-source/`, which is gitignored — it holds the original
photograph and the signature scan. Hojiakbar's own screenshots, three for each
project, live in `Projects/`, also gitignored; `build-shots.mjs` makes the web
copies. Only images the page actually references are
kept in `public/`, so the deploy stays lean.

---

## Content notes

- **Section order** puts the work first: Hero → Work → Research → Path → Record →
  Contact. The nav mirrors it.
- **Project copy is checked against the live sites, not the READMEs.** In
  September 2026 every claim in `src/data/projects.ts` was read against the
  deployed page and then the source. A 200 is not enough: an old link can return
  200 while serving somebody else's site. Links now point at `pay-lez.com` and
  `ai-snack-hub.vercel.app`.
  FrameSpace was rewritten in December 2026 from the `framespace-org` code.
  It has no `href` because its URL now serves a different app, and
  CounterAtack has none because it isn't deployed. Add one to
  `src/data/projects.ts` and the card picks it up automatically.
- **No vanity counts.** Route totals, dependency counts and figures a site
  hard-codes for marketing (user numbers, partner counts) stay off the page.
  A project is described by what it does, who it is for, and one engineering
  decision.
- **The path section carries dates, not anecdotes** — Namangan 2008, Tashkent
  2010, Fergana 2014, School №9 from 2015, and the Specialized Muhammad
  al-Khwarizmi School from 2021.
