import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      include: ['src/**/*.ts'],
      // cli.ts はサブプロセスで実行する統合テスト（cli.integration.test.ts）で
      // E2E検証しており、V8カバレッジでは計測できないため除外する
      exclude: ['src/**/*.test.ts', 'src/commands/test-helpers.ts', 'src/cli.ts'],
      thresholds: {
        lines: 80,
        branches: 80,
        functions: 80,
        statements: 80,
      },
    },
  },
});
