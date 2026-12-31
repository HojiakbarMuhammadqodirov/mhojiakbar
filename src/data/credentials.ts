/**
 * Figures come from the source PDF in the Admissions folder wherever one exists.
 * The St. John's and Buffalo awards are recorded as stated by Hojiakbar — their
 * letters are not in the folder yet — so no duration is claimed for either.
 * `verified: true` means the claim is backed by a document on file.
 * Nothing is rounded up and no placement is claimed that a certificate doesn't state.
 */

export type Offer = {
  id: string
  university: string
  city: string
  country: 'UK' | 'US'
  lat: number
  lon: number
  degree: string
  route: string
  intake: string
  scholarship?: { label: string; amount: string; detail: string }
  /** Whether the offer letter itself is in the admissions folder. */
  verified: boolean
}

/** Home. Every arc on the globe starts here. */
export const origin = { city: 'Tashkent', country: 'Uzbekistan', lat: 41.2995, lon: 69.2401 }

export const offers: Offer[] = [
  {
    id: 'manchester',
    verified: true,
    university: 'The University of Manchester',
    city: 'Manchester',
    country: 'UK',
    lat: 53.4808,
    lon: -2.2426,
    degree: 'Computer Science',
    route: 'Integrated Foundation Year · UCAS H114',
    intake: 'September 2026',
  },
  {
    id: 'bristol',
    verified: true,
    university: 'University of Bristol',
    city: 'Bristol',
    country: 'UK',
    lat: 51.4545,
    lon: -2.5879,
    degree: 'BSc (Hons) Computer Science',
    route: 'International Foundation Programme · STEM',
    intake: 'Foundation Sep 2026 · degree Sep 2027',
  },
  {
    id: 'glasgow',
    verified: true,
    university: 'University of Glasgow',
    city: 'Glasgow',
    country: 'UK',
    lat: 55.8642,
    lon: -4.2518,
    degree: 'BSc (Hons) Computing Science',
    route: 'Foundation Certificate · Science & Engineering',
    intake: 'Foundation Sep 2026 · degree Sep 2027',
  },
  {
    id: 'leeds',
    verified: true,
    university: 'University of Leeds',
    city: 'Leeds',
    country: 'UK',
    lat: 53.8008,
    lon: -1.5491,
    degree: 'BSc Computer Science',
    route: 'Integrated International Foundation Year',
    intake: 'Sep 2026 — Jul 2030',
  },
  {
    id: 'birmingham',
    verified: true,
    university: 'University of Birmingham',
    city: 'Birmingham',
    country: 'UK',
    lat: 52.4862,
    lon: -1.8904,
    degree: 'BSc (Hons) Computer Science',
    route: 'Integrated Foundation Year · Engineering & Physical Sciences',
    intake: 'Sep 2026 — Jun 2030',
  },
  {
    id: 'southampton',
    verified: true,
    university: 'University of Southampton',
    city: 'Southampton',
    country: 'UK',
    lat: 50.9097,
    lon: -1.4044,
    degree: 'BSc Computer Science',
    route: 'Foundation Year · Engineering / Physics / Maths · UCAS I100',
    intake: 'Sep 2026 — Jun 2030',
  },
  {
    id: 'stjohns',
    verified: false,
    university: 'St. John’s University',
    city: 'Queens, NY',
    country: 'US',
    lat: 40.7229,
    lon: -73.7948,
    degree: 'Computer Science',
    route: 'Direct entry',
    intake: 'Fall 2026',
    scholarship: {
      label: 'Merit scholarship',
      amount: '$168,000',
      detail: 'The largest of the three awards, and the largest single figure on this page.',
    },
  },
  {
    id: 'buffalo',
    verified: false,
    university: 'University at Buffalo',
    city: 'Buffalo, NY',
    country: 'US',
    lat: 43.0008,
    lon: -78.789,
    degree: 'Computer Science',
    route: 'SUNY · direct entry',
    intake: 'Fall 2026',
    scholarship: {
      label: 'Merit scholarship',
      amount: '$60,000',
      detail: 'Awarded on the application, before any interview.',
    },
  },
  {
    id: 'pennstate',
    verified: true,
    university: 'Penn State',
    city: 'University Park, PA',
    country: 'US',
    lat: 40.7982,
    lon: -77.8599,
    degree: 'Computer Science',
    route: 'College of Engineering · direct entry',
    intake: 'Fall 2026',
  },
  {
    id: 'minnesota',
    verified: true,
    university: 'University of Minnesota',
    city: 'Twin Cities, MN',
    country: 'US',
    lat: 44.974,
    lon: -93.2277,
    degree: 'Undergraduate admission',
    route: 'Twin Cities campus · direct entry',
    intake: 'Fall 2026',
    scholarship: {
      label: 'Global Excellence Scholarship',
      amount: '$40,000',
      detail: '$10,000 per year for up to four years — a non-resident tuition waiver.',
    },
  },
]

export const scores = {
  sat: {
    total: 1510,
    outOf: 1600,
    percentile: '98th',
    date: 'December 2025',
    sections: [
      { label: 'Math', score: 800, outOf: 800, percentile: '99th+' },
      { label: 'Reading & Writing', score: 710, outOf: 800, percentile: '94th' },
    ],
  },
  ielts: {
    overall: 7.0,
    outOf: 9,
    date: 'October 2025',
    cefr: 'C1',
    sections: [
      { label: 'Reading', score: 8.5 },
      { label: 'Listening', score: 6.5 },
      { label: 'Writing', score: 6.5 },
      { label: 'Speaking', score: 6.0 },
    ],
  },
  gpa: {
    value: 4.576,
    outOf: 5,
    display: '4.58',
    school: 'Specialized Muhammad al-Khwarizmi School',
    note: 'Grades 8–11 · A = 5 on the school’s scale',
  },
}

export type Honour = {
  title: string
  issuer: string
  year: string
  /** How the certificate itself describes it — never inflated. */
  kind: 'Participation' | 'Contribution' | 'Appreciation' | 'Selection'
  detail: string
  verified: boolean
}

export const honours: Honour[] = [
  {
    title: 'Guinness World Record attempt — engineering mission',
    issuer: 'Almalyk State Technical Institute',
    year: '2025',
    kind: 'Contribution',
    detail:
      'One of sixty young people selected from the region for a national record attempt. ' +
      'Two thousand people, twenty minutes to assemble a robot. Mine was done in five, ' +
      'and the rest of the twenty went into getting my team over the line.',
    verified: true,
  },
  {
    title: 'CodeFest hackathon — 1st of 600, regional stage',
    issuer: 'IT-Park Tashkent Region',
    year: '2025',
    kind: 'Participation',
    detail:
      'Regional hackathon run under the Tashkent Region Governor’s Office. The certificate on ' +
      'file records participation; the placing is from my CV.',
    verified: true,
  },
  {
    title: 'UN Public Service Forum 2025',
    issuer: 'United Nations · IT Park Uzbekistan · Ministry of Digital Technologies',
    year: 'June 2025',
    kind: 'Participation',
    detail: 'Three days in Samarkand at the UN’s global public-service forum.',
    verified: true,
  },
  {
    title: 'Republican Robotics Competition — IT Week',
    issuer: 'Digital Generation Uzbekistan',
    year: 'December 2025',
    kind: 'Participation',
    detail: 'National robotics competition across three days, including the Robo Sumo bracket.',
    verified: true,
  },
  {
    title: 'Useful Inventions competition',
    issuer: 'Digital Generation Uzbekistan',
    year: 'December 2025',
    kind: 'Participation',
    detail: 'Invention track of the national Digital Generation IT Week.',
    verified: true,
  },
  {
    title: 'SATashkent Football Cup 3.0 — volunteer',
    issuer: 'Tashkent Sport Community × SATashkent',
    year: 'April 2025',
    kind: 'Appreciation',
    detail: 'Volunteer appreciation certificate from the organisers.',
    verified: true,
  },
  {
    title: 'InnoWeek — regional winner, national participant',
    issuer: 'Ministry of Higher Education, Science and Innovations',
    year: '2025',
    kind: 'Selection',
    detail:
      'Led the regional-winning team with AI Snack Hub and represented the region at the national InnoWeek.',
    verified: false,
  },
  {
    title: 'Taekwondo WTF / ITF',
    issuer: 'Regional & national championships',
    year: '—',
    kind: 'Selection',
    detail: 'Regional gold; bronze at national qualification.',
    verified: false,
  },
]
