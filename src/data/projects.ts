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
    sub: 'CTO · rewards and relocation app for newcomers to Poland, Kraków',
    year: '2025 — now',
    kind: 'Platform · Web · Backend · Mobile',
    status: 'Live',
    accent: 'water',
    blurb:
      'An app for people who have just moved to Poland. Short daily games earn points, and the ' +
      'points become vouchers scanned at a partner business’s till. Around that sit a guide to ' +
      'banks, clinics, housing and paperwork, a currency converter, and a dashboard for the ' +
      'businesses that fund the vouchers. I joined as project manager in 2025 and became CTO in ' +
      '2026; I led the React rebuild of the web app, wrote most of the Node backend it runs on, ' +
      'and am building the Flutter app.',
    problem:
      'Points here turn into real discounts at a shop counter, so anything the phone is trusted ' +
      'to decide is something a user can cheat — and a retry on a weak connection must never pay ' +
      'out twice.',
    solution:
      'The server decides everything of value. A game round that can earn points reaches the ' +
      'phone without its answers, and every move is judged server-side. The points balance is ' +
      'derived from an append-only ledger, where a reversal is a new entry and never an edit. ' +
      'Money travels as whole grosz, never a float, and every request that moves value carries ' +
      'an idempotency key made once, when the person acts — so a retry is recorded once.',
    highlights: [
      'Redeeming at the till is a single database transaction — points, stamp and discount are all written or none are — with the check inside the write itself, so two tills confirming the same code at the same moment cannot pay it out twice',
      'A Flutter app with a customer side and a venue-owner side on one account; a scan or game move made without signal waits in a queue with the moment it happened, and is sent once the phone reconnects',
      'Five languages — English, Polish, Uzbek, Russian and Ukrainian — with the business page priced in each reader’s own currency, from złoty to so’m',
    ],
    stack: ['React 19', 'TypeScript', 'Node 22', 'PostgreSQL', 'Flutter / Dart', 'Three.js'],
    href: 'https://pay-lez.com',
    shot: './shots/paylez.webp',
  },
  {
    id: 'lumea',
    name: 'Lumea',
    sub: 'SAT & IELTS prep for students in Uzbekistan',
    year: '2026',
    kind: 'Full-stack · EdTech',
    status: 'Prototype',
    accent: 'clay',
    blurb:
      'The platform I wish had existed while I was studying for my own 1510. The public site, ' +
      'in Uzbek and English, explains both exams, walks through a sample SAT and IELTS topic, ' +
      'and turns a self-assessment into a week-by-week study plan. Behind the login are a ' +
      'student dashboard, a Bluebook-style test screen, chat with an assigned teacher, and ' +
      'panels for teachers and admins.',
    problem:
      'Practising for the digital SAT on paper teaches you the wrong muscle memory.',
    solution:
      'A test screen with Bluebook’s tools: a resizable passage pane, a highlighter with three ' +
      'colours and underline, an answer eliminator, mark-for-review, a question navigator that ' +
      'shows what is unanswered or flagged, a line reader and a timer you can hide. The fiddly ' +
      'part was the highlighter — a selection that crosses element boundaries cannot simply be ' +
      'wrapped, so it falls back to extracting and re-inserting the range, and each question ' +
      'keeps its own marked-up passage so highlights survive moving between questions.',
    highlights: [
      'Student, teacher and admin workspaces on one Express API, with roles enforced by the server rather than hidden in the interface — a teacher sees and messages only their own students, and no request can change anyone’s role',
      'Built for Uzbek students first: Uzbek by default with an English switch, prices in so’m, exam countdowns in Tashkent time, and step-by-step registration guides for the College Board and British Council / IDP',
      'A study planner anyone can use without signing up: rate yourself on the eight SAT skill areas, or enter four IELTS band scores and an exam date, and it lays out up to eight weeks, weakest areas first',
    ],
    stack: ['React', 'Vite', 'Tailwind', 'Express', 'JWT', 'bcrypt'],
    href: 'https://lumea-tawny.vercel.app',
    shot: './shots/lumea.webp',
  },
  {
    id: 'framespace',
    name: 'FrameSpace',
    sub: 'Plan a room in 3D before you buy the furniture',
    year: '2026',
    kind: '3D · Full-stack',
    status: 'Prototype',
    accent: 'water',
    blurb:
      'A room planner in Uzbek and English. Enter the room’s size, add its windows and doors, ' +
      'then drag furniture onto the floor of a 3D view, turn it, resize it and change its ' +
      'colour. A cart adds up what you placed and exports the list as a PDF, and a finished ' +
      'design can be shared as a read-only page.',
    problem:
      'Every piece in the planner has to match its product’s real dimensions and change colour ' +
      'on the spot, without a 3D model file for every item in the catalogue.',
    solution:
      'Furniture is built in code, not loaded. Nine builders — sofa, chair, table, bed, ' +
      'shelving, TV stand, lamp, rug and plant — assemble each piece from its catalogue ' +
      'dimensions, and wood grain and fabric weave are drawn onto a canvas at runtime. A colour ' +
      'change rebuilds one mesh; turning and resizing are just transforms. Recommendations are ' +
      'rule-based: each item is scored on style, room type, floor space, windows, budget and ' +
      'rating, and comes back with the reasons it scored well.',
    highlights: [
      'Drag-to-place by casting the cursor onto the floor plane, with optional grid snap, undo and redo, a first-person walk mode and a time-of-day lighting slider',
      'If the database is unreachable the API still starts: routes that need it return a clean 503, while the catalogue route sits outside that guard and serves a bundled copy, so the shop stays browsable',
      'Shared designs sit behind a random 128-bit link, and every save keeps a snapshot of the previous layout on the server',
    ],
    stack: ['React', 'TypeScript', 'Three.js', 'Zustand', 'Express', 'MongoDB'],
    shot: './shots/framespace.webp',
  },
  {
    id: 'aisnackhub',
    name: 'AI Snack Hub',
    sub: 'Nutrition and fitness web app for Uzbekistan',
    year: '2026',
    kind: 'Web app · Health',
    status: 'Prototype',
    accent: 'clay',
    blurb:
      'A web app for people in Uzbekistan who want to lose weight, gain weight or improve their ' +
      'height, in English, Russian and Uzbek. It has a catalogue of 24 foods and supplements ' +
      'sold locally, a map of Tashkent shops likely to stock each one, a calorie counter that ' +
      'includes plov, samsa and manti, a BMI calculator, and a personal dashboard for logging ' +
      'weight and water. Its Claude-backed features — 30-day workout and diet plans, a chat ' +
      'coach and a recipe generator — are built but not switched on in the public demo.',
    problem:
      'No shop publishes its stock, so “where can I buy this near me” cannot be a simple lookup.',
    solution:
      'It estimates instead, and says so. Each product has a likelihood of being on the shelf ' +
      'at six kinds of store — supermarket, hypermarket, bazaar, sports shop, pharmacy and local ' +
      'grocery. The map takes the visitor’s location, measures the distance to 25 mapped ' +
      'Tashkent stores, keeps those inside the chosen radius, and labels each from “very likely” ' +
      'to “unlikely”, with directions through Google or Yandex Maps.',
    highlights: [
      'Weight chart drawn in plain SVG with no charting library — a goal line, a moving average over the last seven entries, and the date you reach your goal at your current rate',
      'Food and product names are stored in all three languages, not only the interface — plov reads Плов in Russian and Palov in Uzbek',
      'The Claude prompts fix the headings of every reply, so a generated plan splits into week-by-week tabs and a recipe into ingredients, steps and nutrition',
    ],
    stack: ['React 19', 'Vite', 'Tailwind', 'React Router', 'i18next', 'Leaflet', 'Claude API'],
    href: 'https://ai-snack-hub.vercel.app',
    shot: './shots/aisnackhub.webp',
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
    note: 'Self-study German from A1 to B1: 20 weekly units laid out as 150 daily lessons, with every word and phrase read aloud by the browser’s speech engine. The whole site switches between English and Uzbek, translated in the browser from one dictionary keyed by the English text.',
    stack: 'Vanilla JS · Web Speech',
    year: '2026',
    href: 'https://german-learnova.vercel.app',
  },
  {
    name: 'Cadrien',
    note: 'Scroll-driven brand page for a concept Geneva watch house — a video hero, GSAP ScrollTrigger reveals, Lenis smooth scrolling and a canvas gold-dust layer, with all of its own code in one 45 KB HTML file.',
    stack: 'GSAP · Lenis',
    year: '2026',
    href: 'https://cadrien.vercel.app',
  },
  {
    name: 'John Tamo',
    note: 'One-page barbershop site in Uzbek and English. The hero is a pair of gold scissors modelled in Three.js from basic shapes; they follow the scroll, take a new pose in every section and snip shut at the booking form.',
    stack: 'Three.js · GSAP',
    year: '2026',
    href: 'https://barbershop-one-iota.vercel.app',
  },
  {
    name: 'Ember Café',
    note: 'One-page café site with a menu, drag-to-scroll photo gallery, map and table-booking form. With no form service connected, a booking opens the visitor’s email app with the request already written.',
    stack: 'Vanilla JS',
    year: '2026',
    href: 'https://caffee-omega.vercel.app',
  },
  {
    name: 'CounterAtack',
    note: 'Counter-Strike-style bomb-defusal shooter in the browser, against bots on four difficulty levels, with a round-by-round money economy. Every model is built in code from pixel-art grids and every sound is synthesised live, so it ships with no asset files.',
    stack: 'Three.js · Web Audio',
    year: '2026',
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
    role: 'CTO',
    org: 'Paylez — Kraków, Poland',
    period: '2025 — now',
    body:
      'Joined a rewards and relocation app for newcomers to Poland as project manager in June ' +
      '2025, and became CTO in May 2026. Led the React rebuild of its web app, wrote most of the ' +
      'Node and PostgreSQL backend it runs on, and am building its Flutter app.',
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
