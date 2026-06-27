import tsParser from '@typescript-eslint/parser';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import reactPlugin from 'eslint-plugin-react';

export default [({
  ignores: ['node_modules/**'],
  languageOptions: {
    parser: tsParser,
    parserOptions: {
      ecmaVersion: 2020,
      sourceType: 'module',
      ecmaFeatures: { jsx: true },
    },
  },
  plugins: {
    '@typescript-eslint': tsPlugin,
    react: reactPlugin,
  },
  linterOptions: {
    reportUnusedDisableDirectives: 'off',
  },
  settings: {
    react: {
      version: 'detect', // Tự động phát hiện version React
    },
  },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended', 
    'plugin:react/recommended',
  ],
  rules: {
    'react/jsx-no-literals': ['warn', { noStrings: true }],
  },
})];
