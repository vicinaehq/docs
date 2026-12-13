import type { Config } from 'tailwindcss'

// Colors come from the semantic tokens in src/styles/tailwind.css, which
// switch between light and dark, so nothing here is theme-specific.
export default {
	theme: {
		typography: ({ theme }) => ({
			DEFAULT: {
				css: {
					'--tw-prose-body': 'var(--color-body)',
					'--tw-prose-headings': 'var(--color-ink)',
					'--tw-prose-links': 'var(--color-ink)',
					'--tw-prose-bold': 'var(--color-ink)',
					'--tw-prose-counters': 'var(--color-muted)',
					'--tw-prose-bullets': 'var(--color-muted)',
					'--tw-prose-hr': 'var(--color-line)',
					'--tw-prose-quotes': 'var(--color-body)',
					'--tw-prose-quote-borders': 'var(--color-line)',
					'--tw-prose-captions': 'var(--color-muted)',
					'--tw-prose-code': 'var(--color-ink)',
					'--tw-prose-code-bg': 'var(--color-hover)',
					'--tw-prose-th-borders': 'var(--color-line)',
					'--tw-prose-td-borders': 'var(--color-line)',

					color: 'var(--tw-prose-body)',
					fontSize: '1rem',
					lineHeight: '1.6875rem',

					p: {
						marginTop: theme('spacing.4'),
						marginBottom: theme('spacing.4'),
						textWrap: 'pretty',
					},

					ol: {
						listStyleType: 'decimal',
						marginTop: theme('spacing.4'),
						marginBottom: theme('spacing.4'),
						paddingLeft: '1.375rem',
					},
					ul: {
						listStyleType: 'disc',
						marginTop: theme('spacing.4'),
						marginBottom: theme('spacing.4'),
						paddingLeft: '1.375rem',
					},
					li: {
						marginTop: theme('spacing[1.5]'),
						marginBottom: theme('spacing[1.5]'),
					},
					':is(ol, ul) > li': {
						paddingLeft: theme('spacing.1'),
					},
					'ol > li::marker': {
						fontWeight: '400',
						color: 'var(--tw-prose-counters)',
					},
					'ul > li::marker': {
						color: 'var(--tw-prose-bullets)',
					},
					'li p': {
						marginTop: theme('spacing.2'),
						marginBottom: theme('spacing.2'),
					},
					'ul ul, ul ol, ol ul, ol ol': {
						marginTop: theme('spacing[1.5]'),
						marginBottom: theme('spacing[1.5]'),
					},

					hr: {
						borderColor: 'var(--tw-prose-hr)',
						borderTopWidth: 1,
						marginTop: theme('spacing.12'),
						marginBottom: theme('spacing.12'),
					},

					blockquote: {
						color: 'var(--tw-prose-quotes)',
						borderLeftWidth: '2px',
						borderLeftColor: 'var(--tw-prose-quote-borders)',
						marginTop: theme('spacing.6'),
						marginBottom: theme('spacing.6'),
						paddingLeft: theme('spacing.4'),
					},

					h1: {
						color: 'var(--tw-prose-headings)',
						fontWeight: '600',
						fontSize: '2rem',
						lineHeight: '2.5rem',
						letterSpacing: '-0.02em',
						marginBottom: theme('spacing.3'),
					},
					// Each h2 opens a section: a hairline above it separates it from the last.
					h2: {
						color: 'var(--tw-prose-headings)',
						fontWeight: '600',
						fontSize: '1.375rem',
						lineHeight: '1.875rem',
						letterSpacing: '-0.012em',
						marginTop: theme('spacing.12'),
						marginBottom: theme('spacing.3'),
						paddingTop: theme('spacing.8'),
						borderTop: '1px solid var(--color-line)',
					},
					h3: {
						color: 'var(--tw-prose-headings)',
						fontWeight: '600',
						fontSize: '1.0625rem',
						lineHeight: '1.625rem',
						marginTop: theme('spacing.9'),
						marginBottom: theme('spacing.2'),
					},
					h4: {
						color: 'var(--tw-prose-headings)',
						fontWeight: '600',
						fontSize: '0.9375rem',
						lineHeight: '1.5rem',
						marginTop: theme('spacing.7'),
						marginBottom: theme('spacing.2'),
					},

					'img, video, figure': {
						marginTop: theme('spacing.6'),
						marginBottom: theme('spacing.6'),
					},
					'img, video': {
						borderRadius: '0.625rem',
					},
					'figure > *': { marginTop: '0', marginBottom: '0' },
					figcaption: {
						color: 'var(--tw-prose-captions)',
						fontSize: '0.8125rem',
						lineHeight: '1.5rem',
						marginTop: theme('spacing.2'),
					},

					// Row lines only: no outer box, no zebra.
					table: {
						width: '100%',
						tableLayout: 'auto',
						textAlign: 'left',
						marginTop: theme('spacing.4'),
						marginBottom: theme('spacing.5'),
						fontSize: '0.9375rem',
						lineHeight: '1.5rem',
						borderCollapse: 'separate',
						borderSpacing: '0',
					},
					'thead th': {
						color: 'var(--color-muted)',
						fontWeight: '500',
						fontSize: '0.8125rem',
						verticalAlign: 'bottom',
						borderBottom: '1px solid var(--tw-prose-th-borders)',
					},
					'tbody tr:not(:last-child) td': {
						borderBottom: '1px solid var(--tw-prose-td-borders)',
					},
					'tbody td': { verticalAlign: 'top' },
					':is(thead, tbody) :is(th, td)': {
						paddingTop: theme('spacing[2.5]'),
						paddingRight: theme('spacing.4'),
						paddingBottom: theme('spacing[2.5]'),
						paddingLeft: '0',
					},
					':is(thead, tbody) :is(th, td):last-child': {
						paddingRight: '0',
					},

					// Ink text with a sand underline: the accent carries no text on its
					// own, since sand on cream is too low-contrast to read.
					a: {
						color: 'var(--tw-prose-links)',
						fontWeight: 'inherit',
						textDecorationLine: 'underline',
						textDecorationColor: 'var(--color-accent)',
						textDecorationThickness: '1.5px',
						textUnderlineOffset: '3px',
						transitionProperty: 'text-decoration-color',
						transitionDuration: '150ms',
						'&:hover': {
							textDecorationColor: 'var(--color-ink)',
						},
					},
					strong: {
						color: 'var(--tw-prose-bold)',
						fontWeight: '600',
					},
					':is(a, blockquote, thead th) strong': { color: 'inherit' },
					code: {
						color: 'var(--tw-prose-code)',
						borderRadius: '0.3125rem',
						padding: '0.125rem 0.3125rem',
						backgroundColor: 'var(--tw-prose-code-bg)',
						fontSize: '0.84em',
					},
					':is(a, h1, h2, h3, h4, blockquote, thead th) code': {
						color: 'inherit',
					},

					':is(h1, h2, h3, h4) + *': { marginTop: '0' },
					'> :first-child': { marginTop: '0 !important' },
					'> :last-child': { marginBottom: '0 !important' },
				},
			},
		}),
	},
} satisfies Config
