/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void:    '#05060A',
        ground:  '#08090E',
        surface: '#0D0F16',
        raised:  '#141821',
        ink:     '#F4F3EF',
        muted:   '#9AA0AC',
        dim:     '#7E8595',
        hairline:'#5F6675',
        clay:    '#E5A063',
        ember:   '#FF9556',
        water:   '#63D3DE',
        depth:   '#2E8CA3',
      },
      fontFamily: {
        sans:    ['Geist', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
        serif:   ['"Instrument Serif"', 'Georgia', 'serif'],
        mono:    ['"Geist Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        'micro': ['0.6875rem', { lineHeight: '1', letterSpacing: '0.18em' }],
        'd1': ['clamp(3rem, 11vw, 10.5rem)',  { lineHeight: '0.86', letterSpacing: '-0.045em' }],
        'd2': ['clamp(2.5rem, 7vw, 6rem)',    { lineHeight: '0.94', letterSpacing: '-0.035em' }],
        'd3': ['clamp(1.9rem, 4.2vw, 3.5rem)',{ lineHeight: '1.04', letterSpacing: '-0.025em' }],
        'lede': ['clamp(1.05rem, 1.65vw, 1.45rem)', { lineHeight: '1.55', letterSpacing: '-0.011em' }],
      },
      spacing: { '18': '4.5rem', '30': '7.5rem', '42': '10.5rem', '54': '13.5rem' },
      borderRadius: { 'xl2': '1.5rem', 'xl3': '2rem', 'xl4': '2.75rem' },
      transitionTimingFunction: {
        'out-expo':  'cubic-bezier(0.16, 1, 0.3, 1)',
        'swift':     'cubic-bezier(0.32, 0.72, 0, 1)',
        'in-out-cubic': 'cubic-bezier(0.65, 0, 0.35, 1)',
      },
      keyframes: {
        drift:   { '0%,100%': { transform: 'translate3d(0,0,0)' }, '50%': { transform: 'translate3d(0,-10px,0)' } },
        sheen:   { '0%': { backgroundPosition: '-120% 0' }, '100%': { backgroundPosition: '220% 0' } },
        pulseDot:{ '0%,100%': { opacity: '1', transform: 'scale(1)' }, '50%': { opacity: '.35', transform: 'scale(.8)' } },
        marquee: { from: { transform: 'translate3d(0,0,0)' }, to: { transform: 'translate3d(-50%,0,0)' } },
      },
      animation: {
        drift:  'drift 7s cubic-bezier(0.45,0,0.55,1) infinite',
        sheen:  'sheen 4.5s cubic-bezier(0.16,1,0.3,1) infinite',
        pulseDot: 'pulseDot 2.4s cubic-bezier(0.45,0,0.55,1) infinite',
        marquee: 'marquee 48s linear infinite',
      },
    },
  },
  plugins: [],
}
