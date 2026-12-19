import { defineConfig } from 'vite'

// При встраивании скрипта в HTML каталог для import.meta.url не меняется.
// Снимки открываются и с диска, и в подпапке статического хостинга.
export default defineConfig({
  base: './',
  build: {
    rolldownOptions: { output: { entryFileNames: 'reader.js' } },
    assetsInlineLimit: path => !/\.(jpg|png)$/i.test(path),
    cssCodeSplit: false,
    modulePreload: false,
  },
  plugins: [{
    name: 'offline-reader',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const html = bundle['index.html']
        const script = bundle['reader.js']
        const tag = /<script type="module"[^>]+src="\.\/reader.js"><\/script>/
        if (!script || !html || !tag.test(html.source)) throw Error('Не удалось встроить скрипт читалки')
        const code = script.code.replace(/<\/script/gi, '<\\/script')
        html.source = html.source
          .replace(tag, () => '<script type="module">' + code + '</script>')
          .replace('rel="stylesheet" crossorigin', 'rel="stylesheet"')
        delete bundle['reader.js']
      },
    },
  }],
})
