import path from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
    css: true,
    include: ['tests/unit/**/*.test.{ts,tsx}', 'tests/integration/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary'],
      reportsDirectory: './coverage',
      include: [
        'src/admin/components/AdminStates.tsx',
        'src/admin/components/ProtectedRoute.tsx',
        'src/admin/components/Sidebar.tsx',
        'src/admin/components/Topbar.tsx',
        'src/admin/context/AuthContext.tsx',
        'src/admin/lib/utils.ts',
        'src/admin/pages/Courses/CourseList.tsx',
        'src/lib/firestore.ts',
        'src/pages/Home.tsx',
      ],
      thresholds: {
        lines: 75,
        functions: 60,
        statements: 75,
        branches: 65,
      },
    },
  },
});
