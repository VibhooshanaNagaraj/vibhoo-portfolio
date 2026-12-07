/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        pureblack: '#0A0A0A',
        darkgrey: '#191919',
        electricred: '#FF1744',
        icewhite: '#F5F5F5',
        // Semantic aliases mapped strictly to the 4-color palette
        charcoal: 'var(--bg-main)',
        'charcoal-deep': 'var(--bg-elevated)',
        lavender: '#FF1744',
        silver: 'rgba(245, 245, 245, 0.72)',
        softwhite: '#F5F5F5',
        'sec-light-bg': 'var(--sec-alt-bg)',
        'sec-light-card': 'var(--sec-alt-card)',
        'sec-light-text': '#F5F5F5',
        'sec-light-muted': 'rgba(245, 245, 245, 0.72)',
        'sec-light-border': 'rgba(245, 245, 245, 0.14)'
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace']
      },
      boxShadow: {
        editorial: '0 24px 60px -18px rgba(0, 0, 0, 0.85)',
        subtle: '0 10px 30px -12px rgba(0, 0, 0, 0.7)',
        'lavender-glow': '0 0 32px -6px rgba(255, 23, 68, 0.34)',
        'red-glow': '0 0 28px -4px rgba(255, 23, 68, 0.42)'
      }
    }
  },
  plugins: []
};
