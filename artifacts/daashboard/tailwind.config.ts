import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
  	container: {
  		center: true,
  		padding: '2rem',
  		screens: {
  			'2xl': '1400px'
  		}
  	},
  	extend: {
  		colors: {
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  			,
  			// Admin-editable category tokens (see src/lib/colorTokens.ts)
  			'brand-primary':  'hsl(var(--brand-primary))',
  			'brand-accent':   'hsl(var(--brand-accent))',
  			'tab-myinfo':     'hsl(var(--tab-myinfo))',
  			'tab-vehicle':    'hsl(var(--tab-vehicle))',
  			'tab-dealership': 'hsl(var(--tab-dealership))',
  			'tab-pricing':    'hsl(var(--tab-pricing))',
  			'tab-deal':       'hsl(var(--tab-deal))',
  			'cat-selling':    'hsl(var(--cat-selling))',
  			'cat-discount':   'hsl(var(--cat-discount))',
  			'cat-rebate':     'hsl(var(--cat-rebate))',
  			'cat-trade':      'hsl(var(--cat-trade))',
  			'cat-doc':        'hsl(var(--cat-doc))',
  			'cat-addon':      'hsl(var(--cat-addon))',
  			'cat-tax':        'hsl(var(--cat-tax))',
  			'cat-title':      'hsl(var(--cat-title))',
  			'cat-reg':        'hsl(var(--cat-reg))',
  			'cat-other':      'hsl(var(--cat-other))',
  			'cat-total':      'hsl(var(--cat-total))',
  			'deal-scenario':    'hsl(var(--deal-scenario))',
  			'deal-tradein':     'hsl(var(--deal-tradein))',
  			'deal-acquisition': 'hsl(var(--deal-acquisition))',
  			'deal-summary':     'hsl(var(--deal-summary))',
  			'deal-breakdown':   'hsl(var(--deal-breakdown))',
  			'deal-comparison':  'hsl(var(--deal-comparison))',
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			},
  			'pulse-once': {
  				'0%, 100%': { transform: 'scale(1)', opacity: '1' },
  				'50%': { transform: 'scale(1.06)', opacity: '0.9' }
  			},
  			'dropdown-down': {
  				'0%': { opacity: '0', transform: 'translateY(-10px) scaleY(0.96)' },
  				'100%': { opacity: '1', transform: 'translateY(0) scaleY(1)' }
  			},
  			'dropdown-up': {
  				'0%': { opacity: '1', transform: 'translateY(0) scaleY(1)' },
  				'100%': { opacity: '0', transform: 'translateY(-6px) scaleY(0.98)' }
  			},
  			'float-drift': {
  				'0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
  				'50%': { transform: 'translateY(-8px) rotate(-0.35deg)' }
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
  			'pulse-once': 'pulse-once 0.6s ease-in-out 2',
  			'dropdown-down': 'dropdown-down 0.2s ease-out',
  			'dropdown-up': 'dropdown-up 0.15s ease-in',
  			'float-drift': 'float-drift 5.5s ease-in-out infinite'
  		},
		fontFamily: {
			sans: [
				'Inter',
				'ui-sans-serif',
				'system-ui',
				'-apple-system',
				'BlinkMacSystemFont',
				'Segoe UI',
				'Roboto',
				'Helvetica Neue',
				'Arial',
				'sans-serif'
			],
			display: [
				'Space Grotesk',
				'Inter',
				'ui-sans-serif',
				'system-ui',
				'sans-serif'
			],
			mono: [
				'JetBrains Mono',
				'ui-monospace',
				'SFMono-Regular',
				'Menlo',
				'Monaco',
				'Consolas',
				'Liberation Mono',
				'Courier New',
				'monospace'
			]
		},
  		boxShadow: {
  			'2xs': 'var(--shadow-2xs)',
  			xs: 'var(--shadow-xs)',
  			sm: 'var(--shadow-sm)',
  			md: 'var(--shadow-md)',
  			lg: 'var(--shadow-lg)',
  			xl: 'var(--shadow-xl)',
  			'2xl': 'var(--shadow-2xl)'
  		}
  	}
  },
  plugins: [tailwindcssAnimate],
} satisfies Config;
