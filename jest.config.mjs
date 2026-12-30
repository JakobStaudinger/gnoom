export default {
  testEnvironment: 'node',
  testMatch: ['**/*.spec.ts'],
  transform: {
    '\\.ts$': [
      'ts-jest',
      { tsconfig: './tsconfig.spec.json', diagnostics: { warnOnly: false } }
    ]
  },
  extensionsToTreatAsEsm: ['.ts'],
  moduleNameMapper: {
    '^(.*)\\.js$': '$1'
  }
};
