export const profile = {
  name: 'Hojiakbar Muhammadkodirov',
  firstName: 'Hojiakbar',
  lastName: 'Muhammadkodirov',
  role: 'World Economics & Software',
  tagline: 'I build systems that survive contact with the real world.',
  location: 'Tashkent, Uzbekistan',
  email: 'hmuhammadqodirov23@gmail.com',
  phone: '+998 88 101 51 00',
  cvUrl: './Hojiakbar-Muhammadkodirov-CV.pdf',

  university: {
    name: 'University of World Economy and Diplomacy',
    short: 'UWED',
    major: 'World Economics and International Economic Relations',
    from: 2026,
  },

  /** Hero sub-copy. Three facts, no narrative. */
  intro:
    'Co-founder at Paylez, a rewards platform live in Poland. Research assistant on ' +
    'land-productivity modelling under uncertainty. Studying world economics at UWED ' +
    'in Tashkent, and writing the software for everything I work on.',

  /** A plain record of where and when. No anecdotes. */
  path: [
    { year: '2008', place: 'Namangan', line: 'Born.' },
    { year: '2010', place: 'Tashkent', line: 'The family moves to the capital.' },
    { year: '2014', place: 'Fergana', line: 'Moved again.' },
    { year: '2015', place: 'Fergana', line: 'Started at School №9.' },
    {
      year: '2020',
      place: 'Tashkent',
      line: 'Returned for the Specialized Muhammad al-Khwarizmi School.',
    },
    {
      year: '2026',
      place: 'Tashkent',
      line: 'University of World Economy and Diplomacy — World Economics and International Economic Relations.',
    },
  ],

  /** Short creed lines used in the footer marquee. */
  creed: [
    'Test the idea, not the ego',
    'Hide complexity, don’t showcase it',
    'Good code accounts for variables you didn’t know existed',
    'If a human made it, age and money shouldn’t gate it',
    'Ship it where the people actually are',
  ],

  languages: [
    { name: 'Uzbek', level: 'Native', pct: 100 },
    { name: 'Russian', level: 'Fluent', pct: 92 },
    { name: 'English', level: 'C1 Advanced · IELTS 7.0', pct: 84 },
  ],

  socials: [
    { label: 'Email', href: 'mailto:hmuhammadqodirov23@gmail.com', handle: 'hmuhammadqodirov23@gmail.com' },
    { label: 'GitHub', href: 'https://github.com/HojiakbarMuhammadqodirov', handle: 'HojiakbarMuhammadqodirov' },
    { label: 'Paylez', href: 'https://pay-lez.com', handle: 'pay-lez.com' },
    { label: 'Telegram', href: 'https://t.me/+998881015100', handle: '+998 88 101 51 00' },
  ],
} as const
