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
  /** Screenshots, the first one shown large. Built by scripts/build-shots.mjs. */
  shots?: { src: string; alt: string }[]
}

export const projects: Project[] = [
  {
    id: 'paylez',
    name: 'Paylez',
    sub: 'Co-founder & CTO · play-and-earn rewards app',
    year: '2025 — now',
    kind: 'Platform · Web · Backend · Mobile',
    status: 'Live',
    accent: 'water',
    blurb:
      'Short daily games earn points, and the points become vouchers scanned at a partner ' +
      'business’s till. It launched in Tashkent and was tested at four venues in Poland. Around ' +
      'the games sit a relocation guide to banks, clinics, housing and paperwork, a currency ' +
      'converter, and a dashboard for the businesses that fund the vouchers. As co-founder and ' +
      'CTO I led the React rebuild of the web app, wrote most of the Node backend it runs on, ' +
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
    shots: [
      { src: './shots/paylez-1.webp', alt: 'Paylez home page: Play & Earn, exclusive deals' },
      { src: './shots/paylez-2.webp', alt: 'Paylez Earn page: daily questions that earn points' },
      { src: './shots/paylez-3.webp', alt: 'Paylez Wallet page: vouchers bought with points' },
    ],
  },
  {
    id: 'framespace',
    name: 'FrameSpace',
    sub: 'See a store’s furniture in a photo of your own room',
    year: '2026',
    kind: 'AI · 3D · Full-stack',
    status: 'Prototype',
    accent: 'clay',
    blurb:
      'A web app for furniture stores and their customers, in Uzbek, Russian and English. A ' +
      'shopper uploads one photo of a room and picks a style, a budget and the light they want. ' +
      'The same photo comes back furnished with real products from the catalogue, each listed ' +
      'with its price, its store and an order button. Stores get a storefront, their orders and ' +
      'analytics. Online payment is not connected yet.',
    problem:
      'An image model will happily furnish a room with a sofa nobody sells, at a price nobody set.',
    solution:
      'The models choose and draw; the server decides what is real. Claude reads the photo and ' +
      'picks three to six pieces, but only by ID from the catalogue, so it cannot invent one. ' +
      'Prices come from the server’s own catalogue, never from the model or the browser, and if ' +
      'the total is over budget the dearest optional pieces are dropped. Gemini then edits the ' +
      'shopper’s photo using each product’s reference picture and real dimensions.',
    highlights: [
      'Relight: the same room and furniture drawn again for another time of day, weather or mood, without choosing the products a second time',
      'A 3D room builder with plan, orbit and eye-level views, where every piece can be moved, turned, resized and refinished, with undo and redo; weaker devices get simpler models',
      'Without AI keys the whole flow still runs in a demo mode: a rule-based picker chooses by style and budget, and the product pictures are laid into the photo at their real size',
    ],
    stack: ['React 19', 'TypeScript', 'Three.js', 'Zustand', 'Express', 'Claude API', 'Gemini API'],
    shots: [
      { src: './shots/framespace-1.webp', alt: 'FrameSpace home page: a furnished living room in live 3D' },
      { src: './shots/framespace-2.webp', alt: 'FrameSpace how-it-works page: from one photo to a furnished room' },
      { src: './shots/framespace-3.webp', alt: 'FrameSpace catalogue: furniture with dimensions and prices' },
    ],
  },
  {
    id: 'aisnackhub',
    name: 'AI Snack Hub',
    sub: 'Nutrition and fitness web app for Uzbekistan',
    year: '2026',
    kind: 'Web app · Health',
    status: 'Prototype',
    accent: 'water',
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
    shots: [
      { src: './shots/aisnackhub-1.webp', alt: 'AI Snack Hub home page: Your Smart Health & Fitness Companion' },
      { src: './shots/aisnackhub-2.webp', alt: 'AI Snack Hub product catalogue with filters by goal and category' },
      { src: './shots/aisnackhub-3.webp', alt: 'AI Snack Hub store finder: a map of Tashkent' },
    ],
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
    role: 'Research Assistant — Computer Science',
    org: 'Tashkent University of Information Technologies',
    orgShort: 'TUIT · named after Muhammad al-Khwarizmi',
    topic: 'Mathematical and software support for estimating land productivity using Z-numbers',
  },
  {
    role: 'Research Assistant',
    org: 'Tashkent State Pedagogical University',
    orgShort: 'named after Nizami',
    topic: 'Assessing the functional literacy of students in chemistry classes',
  },
]

/**
 * Built by scripts/build-research.mjs from scripts/research/salinity.cpp.
 * They illustrate the method on a synthetic field, and the section says so.
 * To show real material, replace the files in public/research and drop the note.
 */
export const researchShots = [
  {
    src: './research/code-salinity.webp',
    caption: 'C++ — salinity inside the yield estimate',
    alt: 'C++ code: a salinity response function for wheat, and a yield estimate that applies it to three soil layers.',
  },
  {
    src: './research/soil-layers.webp',
    caption: '3D — soil salinity by depth',
    alt: 'Three stacked 3D soil layers, 0 to 90 cm deep, coloured by salinity. Three saline patches are strongest at the surface and fade with depth.',
  },
  {
    src: './research/code-znumber.webp',
    caption: 'C++ — a Z-number, and its conversion',
    alt: 'C++ code: a Z-number structure holding a yield and its reliability, and the function that folds one into the other.',
  },
  {
    src: './research/yield-surface.webp',
    caption: '3D — estimated yield over the same field',
    alt: 'A 3D block whose height is estimated yield, coloured by salinity. The surface drops into three pits where the soil is most saline.',
  },
]

export type Paper = {
  /** English rendering of the title; the papers themselves are in Uzbek. */
  title: string
  /** As published, in sentence case. */
  original: string
  authors: string[]
  pages: string
  doi: string
}

/** Certificates 1–3 on file; authors, pages and DOIs from the published records. */
export const papers: Paper[] = [
  {
    title: 'Reducing the state budget deficit and optimising fiscal policy with digital technologies',
    original:
      'Davlat byudjeti taqçilligini kamaytiriş va soliq-byudjet siyosatini raqamli texnologiyalar asosida optimallaştiriş yöllari',
    authors: ['Kudratjon Yusupov', 'Malika Xakimova', 'Hojiakbar Muhammadqodirov'],
    pages: '1556–1561',
    doi: '10.5281/zenodo.25555870',
  },
  {
    title: 'Improving public services for business-infrastructure entities',
    original:
      'Tadbirkorlik infratuzilmasi subyektlariga davlat xizmatlarini körsatişni takomillaştiriş',
    authors: ['Kudratjon Yusupov', 'Elnur Urinbayev', 'Hojiakbar Muhammadqodirov'],
    pages: '1562–1567',
    doi: '10.5281/zenodo.25555890',
  },
  {
    title: 'Computer simulation models in teaching informatics: possibilities and methodology',
    original:
      'Informatika va axborot texnologiyalari fanini o‘qitishda kompyuter imitatsion modellarining imkoniyatlari va metodologiyasi',
    authors: ['Nargiza Yusupova', 'Nozima Mo‘minova', 'Hojiakbar Muhammadqodirov'],
    pages: '1568–1573',
    doi: '10.5281/zenodo.25555905',
  },
]

export const conference = {
  name: 'Development of Digital and Innovative Technologies in the Republic of Uzbekistan: Prospects of Artificial Intelligence',
  host: 'Silk Road University of Innovations',
  place: 'Almalyk',
  date: '18 December 2026',
}

export const experience = [
  {
    role: 'Co-Founder & CTO',
    org: 'Paylez — play-and-earn platform',
    period: '2025 — now',
    body:
      'A rewards app launched in Tashkent and tested at four venues in Poland. Led the React ' +
      'rebuild of its web app, wrote most of the Node and PostgreSQL backend it runs on, and am ' +
      'building its Flutter app.',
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
