export const profile = {
  name: 'Hojiakbar Muhammadkodirov',
  firstName: 'Hojiakbar',
  lastName: 'Muhammadkodirov',
  role: 'Software & Research',
  tagline: 'I build systems that survive contact with the real world.',
  location: 'Tashkent, Uzbekistan',
  email: 'hmuhammadqodirov23@gmail.com',
  phone: '+998 88 101 51 00',
  cvUrl: './Hojiakbar-Muhammadkodirov-CV.pdf',

  /** Hero sub-copy. Three facts, no narrative. */
  intro:
    'Co-founder and CTO of Paylez, a rewards app launched in Tashkent. Research assistant on ' +
    'land-productivity modelling, and co-author of three papers published in 2026. ' +
    'I write the software for everything I work on.',

  /** A plain record of where and when. No anecdotes. */
  path: [
    { year: '2008', place: 'Namangan', line: 'Born.' },
    { year: '2010', place: 'Tashkent', line: 'The family moves to the capital.' },
    { year: '2014', place: 'Fergana', line: 'Moved again.' },
    { year: '2015', place: 'Fergana', line: 'Started at School №9.' },
    {
      year: '2021',
      place: 'Tashkent',
      line: 'Returned for the Specialized Muhammad al-Khwarizmi School.',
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
