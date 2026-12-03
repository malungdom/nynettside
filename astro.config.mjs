// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

import react from '@astrojs/react';
import remarkBreaks from 'remark-breaks';
import { readFileSync } from 'node:fs';

// Old addresses of pages that have moved into /arkiv (e.g. /2018/landsmote → /arkiv/landsmote-2018)
const arkivOmdirigeringar = JSON.parse(readFileSync(new URL('./src/arkiv-omdirigeringar.json', import.meta.url), 'utf-8'));
// Other addresses from the old Lektor site (its own redirect pages, and pages whose content now lives elsewhere)
const andreOmdirigeringar = JSON.parse(readFileSync(new URL('./src/omdirigeringar.json', import.meta.url), 'utf-8'));

// https://astro.build/config
export default defineConfig({
  redirects: { ...arkivOmdirigeringar, ...andreOmdirigeringar },

  prefetch: {
    defaultStrategy: 'viewport'
  },

  vite: {
      plugins: [tailwindcss(),
        {
          name: 'fix-ordinals',
          transform(code, id) {
            if (id.endsWith('.md')) {
              //return code.replace(/^(\d{1,2})\.(\s)/gm, '$1\\.$2')
              return code.replace('har', 'hev')
            }
          }
        }
      ],
      server: {
        watch: {
          usePolling: true,
          interval: 300
        }
      }
  },

  markdown: {
    remarkPlugins: [remarkBreaks],
  },

  integrations: [react()]
});