// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://aurema.pl',
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
});
