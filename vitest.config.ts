import { defineConfig } from 'vitest/config';

// The server's tests run in Node: the application is plain Hono, so a test
// builds it with createApp and calls app.request (see src/server/app.test.ts).
export default defineConfig({
  test: { include: ['src/**/*.test.ts'], environment: 'node' },
});
