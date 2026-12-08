import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
    projects: [
    {
        test: {
            name: 'unit',
            include: ['src/**/*.test.ts'],
            exclude: [...configDefaults.exclude, 'src/**/*.integration.test.ts', '**/dist/**'],
        },
        },
        {
        test: {
            name: 'integration',
            include: ['src/**/*.integration.test.ts'],
            exclude: [...configDefaults.exclude, '**/dist/**'],
            setupFiles: ['src/test/setup.integration.ts'],
        },
        },
    ],
    },
});