export type Project = {
  id: string
  name: string
  sub: string
  year: string
  kind: string
  status: 'Live' | 'In build' | 'Prototype' | 'Client work' | 'Shipped'
  accent: 'water' | 'clay'
  blurb: string
  /** The one engineering decision worth reading. */
  problem: string
  solution: string
  highlights: string[]
  stack: string[]
  metrics?: { value: string; label: string }[]
  href?: string
  shot?: string
}

export const projects: Project[] = [
  {
    id: 'paylez',
    name: 'Paylez',
    sub: 'Co-founder · loyalty and rewards platform, Kraków',
    year: '2025 — now',
    kind: 'Platform · Web · Mobile · Backend',
    status: 'Live',
    accent: 'water',
    blurb:
      'A rewards platform for migrants and residents in Poland: play games, earn points, ' +
      'redeem them at the counter of a local business. I co-founded it and build its three ' +
      'surfaces — the live web app, a ground-up React rebuild with its own Node backend, and ' +
      'a Flutter client for both sides of the till.',
    problem:
      'A till and a ledger have to agree to the grosz, over flaky phone connections, while a ' +
      'customer stands waiting at a counter.',
    solution:
      'Money is an integer in minor units end to end — there is no path from a floating-point ' +
      'number to the wire. Every value-moving request carries an idempotency key generated once ' +
      'per attempt and reused on every retry, and an outbox replays queued redemptions stamped ' +
      'with when the person acted, not when the request left the phone.',
    highlights: [
      'Backend with zero runtime dependencies — 112 API paths on node:sqlite, node:http and node:crypto, with a generated OpenAPI spec that cannot drift from the route table',
      'Points ledger where the balance is derived and reversals are compensating entries, never mutations — plus FIFO point expiry and a three-state budget pool',
      'The device never holds an answer: a quiz round arrives as questions without answers, each move judged server-side, with a test asserting there is nowhere for an answer to live',
      'A textureless hero globe in three draw calls — coastlines meshed from Natural Earth polygons, the whole route network merged into one animated strip, no models and no image assets',
      'Seven locales — English, Polish, Russian, Ukrainian, Uzbek, Turkish, Azerbaijani — each pricing the B2B page in its own currency',
    ],
    stack: ['React 19', 'TypeScript', 'Flutter / Dart', 'Node 22', 'SQLite', 'Three.js', 'GLSL'],
    metrics: [
      { value: '112', label: 'API paths' },
      { value: '0', label: 'runtime deps' },
      { value: '7', label: 'languages' },
    ],
    href: 'https://pay-lez.com',
    shot: './shots/paylez-b2b.webp',
  },
  {
    id: 'lumea',
    name: 'Lumea',
    sub: 'SAT & IELTS preparation platform',
    year: '2025',
    kind: 'Platform · EdTech',
    status: 'Live',
    accent: 'clay',
    blurb:
      'The platform I wish had existed while I was studying for my own 1510. A Bluebook-style ' +
      'digital test runner, lessons, progress tracking, a leaderboard and direct chat with a ' +
      'teacher — with an admin panel behind it and a trilingual landing site in front.',
    problem:
      'Practising for the digital SAT on paper teaches you the wrong muscle memory.',
    solution:
      'A test runner that behaves like the real thing: per-module timers, passage highlighter, ' +
      'question review grid and score submission. Including a graphing calculator built from ' +
      'scratch — a custom expression parser, multi-expression plotting, pan and zoom, and an ' +
      'on-screen maths keypad — because the real exam ships one and no library matched it.',
    highlights: [
      'Desmos-style graphing calculator written from zero, no third-party maths library',
      'Role-aware REST API across student, teacher and admin — 25 endpoints, JWT, bcrypt, Helmet and rate limiting',
      'Trilingual EN / UZ / RU throughout, plus standalone IELTS reading and listening papers',
    ],
    stack: ['React', 'Express', 'JWT', 'Tailwind', 'Vercel'],
    metrics: [
      { value: '46', label: 'students taught' },
      { value: '760+', label: 'their SAT Math' },
    ],
    href: 'https://lumea-nu.vercel.app',
    shot: './shots/lumea-chat.webp',
  },
  {
    id: 'framespace',
    name: 'FrameSpace',
    sub: 'Design your room before you buy the furniture',
    year: '2025',
    kind: '3D · Full-stack',
    status: 'Live',
    accent: 'water',
    blurb:
      'Set your room’s dimensions, windows and doors, then drag furniture into a live 3D ' +
      'viewport, recolour it, rotate it, and export the result — with a shopping list — to PDF.',
    problem:
      'Every 3D furniture tool starts by downloading a hundred megabytes of models.',
    solution:
      'Nothing is downloaded. Every piece of furniture is generated procedurally in code — ' +
      'geometry and materials both — so the catalogue loads instantly and a colour or material ' +
      'change is a parameter, not a new asset. Recommendations are honest rule-based scoring over ' +
      'room area, window count, style tags and budget, and each one explains itself in a sentence.',
    highlights: [
      'Hand-written Three.js renderer with all scene lifecycle isolated from React components',
      'A database guard returns a clean 503 instead of hanging, and the furniture route sits deliberately outside it so a bundled fallback catalogue keeps the app usable offline',
      'Design versioning, shareable read-only pages and PDF export',
    ],
    stack: ['React', 'TypeScript', 'Three.js', 'Zustand', 'Express', 'MongoDB'],
    href: 'https://framespace-org.vercel.app',
  },
  {
    id: 'aisnackhub',
    name: 'AI Snack Hub',
    sub: 'The InnoWeek project — nutrition for Uzbekistan',
    year: '2025',
    kind: 'AI · Health',
    status: 'Shipped',
    accent: 'clay',
    blurb:
      'A vending concept turned health app: thirty-day training and diet plans, BMI and calorie ' +
      'tools built over a food table that actually contains Uzbek dishes, and a map of nearby ' +
      'stores stocking each product.',
    problem:
      'Every fitness app assumes you eat like an American and read English.',
    solution:
      'A food dataset with local dishes in it, three full locales where product names themselves ' +
      'are stored as objects rather than strings, and generated plans that make an optimisation ' +
      'problem feel like a single question. Computational design means hiding complexity, not showcasing it.',
    highlights: [
      'Weight chart with a goal line, moving average and target-date projection — drawn as raw SVG, no charting library',
      'Every colour flows through CSS custom properties, with theme resolved before first paint so dark-mode users never see a white flash',
      'Full EN / RU / UZ coverage down to the data layer',
    ],
    stack: ['React 19', 'Vite', 'Tailwind', 'i18next', 'Leaflet', 'Claude API'],
  },
]

export type SideItem = {
  name: string
  note: string
  stack: string
  year: string
  href?: string
}

/** Smaller work — shown as a compact ledger rather than full cards. */
export const sideWork: SideItem[] = [
  {
    name: 'Learnova German',
    note: '150-day A1→B1 German course. Runtime translation engine keyed by the English original, so a missing string costs one line, never a page.',
    stack: 'Vanilla JS · Web Speech',
    year: '2025',
    href: 'https://german-learnova.vercel.app',
  },
  {
    name: 'Cadrien',
    note: 'Haute-horlogerie brand page. Everything in one 45 KB HTML file plus media, with Lenis inertial scroll.',
    stack: 'GSAP · Lenis',
    year: '2025',
    href: 'https://cadrien.vercel.app',
  },
  {
    name: 'John Tamo',
    note: 'Barbershop one-pager with a Three.js golden-scissors hero and GSAP scroll choreography. Every library vendored locally — no CDN calls at runtime.',
    stack: 'Three.js · GSAP',
    year: '2025',
    href: 'https://barbershop-one-iota.vercel.app',
  },
  {
    name: 'Ember Café',
    note: 'One-page café site — menu, gallery, map and a reservation form that degrades to a pre-filled email when no form service is configured.',
    stack: 'Vanilla JS',
    year: '2025',
    href: 'https://caffee-omega.vercel.app',
  },
  {
    name: 'CounterAtack',
    note: 'Browser bomb-defusal FPS. Bots across four difficulty tiers, full round economy, every model and sound generated at runtime — zero external assets.',
    stack: 'Three.js · WebAudio',
    year: '2025',
  },
]

export const research = [
  {
    org: 'Tashkent University of Information Technologies',
    orgShort: 'TUIT · named after Muhammad al-Khwarizmi',
    role: 'Research Assistant — Computer Science',
    topic: 'Mathematical and software support for estimating land productivity using Z-numbers',
    body:
      'Contributed to a PhD project modelling land productivity under uncertainty, and wrote the ' +
      'C++ formula implementations. Then I tested it against the Fergana Valley’s saline soil and ' +
      'the outputs were significantly off. I had to rebuild the algorithm with regional salinity ' +
      'coefficients embedded in the calculation itself.',
    lesson: 'Good code has to account for variables you didn’t know existed.',
  },
  {
    org: 'Tashkent State Pedagogical University',
    orgShort: 'named after Nizami',
    role: 'Research Assistant',
    topic: 'Assessing the functional literacy of students in chemistry classes',
    body:
      'Built the web platform the study ran on, curated its media, and supported the research ' +
      'design behind how functional literacy was measured.',
    lesson: 'The instrument shapes the measurement. Build it carefully.',
  },
]

export const experience = [
  {
    role: 'Co-founder',
    org: 'Paylez — Kraków, Poland',
    period: '2025 — now',
    body:
      'Co-founded a loyalty and rewards platform for migrants and residents in Poland, and build ' +
      'its web app, its Flutter client and a Node backend with no runtime dependencies.',
  },
  {
    role: 'Head of Media — China delegation',
    org: 'Agriculture Knowledge and Innovation System (AKIS)',
    period: '2025',
    body:
      'Media lead for the Uzbek AKIS delegation to China; filmed and documented an agricultural ' +
      'technology exchange. When the translator became unavailable mid-negotiation, I stepped in ' +
      'so the meeting could continue.',
  },
  {
    role: 'Frontend Developer',
    org: 'IT Park — Tashkent Region',
    period: '2024 — 2025',
    body: 'Built user interfaces and interactive components for university-facing projects.',
  },
  {
    role: 'SAT Math Instructor',
    org: 'Private tutoring',
    period: '2024 — now',
    body:
      'Taught SAT Math to 46 students, designed the problem sets and tracked their progress. ' +
      'Students reached 760+.',
  },
  {
    role: 'Coordinator',
    org: 'Kitobxonlik — Regional Volunteering Association',
    period: '2024',
    body:
      'Coordinated national reading campaigns: managed volunteers, organised book drives and ' +
      'promoted literacy across schools.',
  },
]

export const skills = [
  { group: 'Languages', items: ['JavaScript', 'TypeScript', 'Python', 'Dart', 'C++', 'PHP', 'SQL'] },
  { group: 'Frontend', items: ['React', 'Next.js', 'SvelteKit', 'Flutter', 'Tailwind', 'HTML/CSS'] },
  { group: 'Graphics', items: ['Three.js', 'React Three Fiber', 'GLSL', 'WebXR', 'GSAP', 'Canvas'] },
  { group: 'Backend', items: ['Node', 'Express', 'Django', 'Firebase', 'MongoDB', 'SQLite'] },
  { group: 'Applied AI', items: ['Claude API', 'Vision models', 'Structured outputs', 'Prompt safety'] },
  { group: 'Craft', items: ['Photoshop', 'After Effects', 'CapCut', 'Figma'] },
]
