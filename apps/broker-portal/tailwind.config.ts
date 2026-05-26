import type { Config } from 'tailwindcss';
import preset from '@ginja/design-system/tailwind-preset';

export default {
  presets: [preset],
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
    '../../packages/design-system/src/**/*.{ts,tsx}',
    '../../packages/auth/src/**/*.{ts,tsx}',
    '../../packages/app-registry/src/**/*.{ts,tsx}',
    '../../features/*/src/**/*.{ts,tsx}',
  ],
} satisfies Config;
