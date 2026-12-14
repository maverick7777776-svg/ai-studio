import globals from 'globals';
export default [
  {
    files: ['dashboard/relay/*.js', 'dashboard/yuyu-office/astra/*.js', 'tools/astra/*.mjs', 'tests/office*.test.js'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': ['error', { args: 'none' }],
      'no-dupe-keys': 'error',
      'no-unreachable': 'error',
      'no-constant-condition': 'error',
      'no-unsafe-finally': 'error',
      'no-self-assign': 'error',
      'no-fallthrough': 'error',
      'no-duplicate-case': 'error',
      'no-unused-expressions': 'error',
      'no-redeclare': 'error',
      'no-async-promise-executor': 'error',
      'no-cond-assign': 'error',
      'no-sparse-arrays': 'error'
    }
  }
];
