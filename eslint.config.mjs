// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs';

export default withNuxt({
  rules: {
    '@stylistic/quote-props': 'off',
    '@stylistic/quotes': ['error', 'single', { avoidEscape: true }],
    '@stylistic/semi': ['error', 'always'],
    '@stylistic/operator-linebreak': 'off',
    'vue/operator-linebreak': 'off',
    '@stylistic/member-delimiter-style': [
      'error',
      {
        multiline: {
          delimiter: 'semi',
          requireLast: true
        },
        singleline: {
          delimiter: 'semi',
          requireLast: false
        }
      }
    ],
    '@stylistic/arrow-parens': ['error', 'always'],
    '@stylistic/indent': 'off',

    'better-tailwindcss/no-unknown-classes': 'off',

    'vue/html-self-closing': 'off'
  }
});
