module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    'react-hooks/exhaustive-deps': 'error',
    'react-hooks/rules-of-hooks': 'error',
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    'no-unused-vars': 'off',
    '@typescript-eslint/no-unused-vars': [
      'error',
      { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
    ],
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/no-shadow': 'error',
    'no-shadow': 'off',
    'prefer-const': 'error',
    eqeqeq: ['error', 'smart'],
    curly: ['error', 'multi-line'],
    'no-var': 'error',
    'no-throw-literal': 'error',

    'react-native/no-inline-styles': 'warn',
    'react-native/no-unused-styles': 'error',
    'react-native/no-color-literals': 'off',
    'react-native/no-raw-text': 'off',

    'no-void': ['error', { allowAsStatement: true }],

    'dot-notation': 'off',
  },
};
