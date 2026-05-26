module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: { ecmaVersion: 2022, sourceType: 'module', ecmaFeatures: { jsx: true } },
  plugins: ['@typescript-eslint', 'react', 'react-hooks'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'prettier',
  ],
  settings: { react: { version: 'detect' } },
  rules: {
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: ['**/dist/*', '**/src/*'],
            message: 'Import from package root only — no reaching into package internals.',
          },
        ],
      },
    ],
    'no-restricted-globals': [
      'error',
      {
        name: 'fetch',
        message: 'Use generated clients/hooks from @ginja/api-clients, not raw fetch.',
      },
    ],
  },
  ignorePatterns: [
    'dist',
    'node_modules',
    '*.config.*',
    '*.cjs',
    'packages/api-clients/src/*/schemas.ts',
    'packages/api-clients/src/*/services.ts',
    'packages/api-clients/src/*/types.ts',
  ],
};
