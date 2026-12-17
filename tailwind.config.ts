import type { Config } from 'tailwindcss';

// Design tokens copied 1:1 from the approved POS design (green / white, compact cards).
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    // Same breakpoints as the design: <=1100 tablet, <=900 mobile, <=380 small phones.
    screens: { tab: { max: '1100px' }, mob: { max: '900px' }, tiny: { max: '380px' } },
    extend: {
      colors: {
        bg: '#f1f6f4', line: '#e1ebe6', ink: '#10231b', mute: '#6a8077',
        g: '#0a8f5d', g2: '#087a50', gl: '#e6f7ef', gb: '#bfe8d5',
        danger: '#e11d2e', warn: '#f59e0b', info: '#3b82f6'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"Courier Prime"', 'monospace']
      },
      keyframes: {
        pl: { '50%': { opacity: '.3', transform: 'scale(1.5)' } },
        ticketIn: { from: { transform: 'translateY(-14px)', opacity: '0' } },
        feed: { to: { transform: 'none' } }
      },
      animation: {
        pl: 'pl 1.6s infinite',
        'ticket-in': 'ticketIn .4s',
        feed: 'feed 2s steps(20) forwards'
      }
    }
  },
  plugins: []
};
export default config;
