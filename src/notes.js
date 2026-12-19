import katex from 'katex'
import { marked } from 'marked'

export function indexLectures(markdown, images) {
  const pages = {}
  for (const [path, content] of Object.entries(markdown)) {
    const folder = path.split('/').at(-2)
    const dated = /^\d{4}-\d{4}$/.test(folder)
    const key = dated ? folder.slice(0, 4) : folder
    const date = dated ? key.slice(2) + '.' + key.slice(0, 2) : null
    const parts = content.replaceAll('\r', '').split(/^## Страница (\d+)(?: · .*)?$/m)
    for (let i = 1; i < parts.length; i += 2) {
      const n = parts[i]
      const id = key + '.' + n
      const filename = path.replace('notes.md', 'assets/' + n.padStart(4, '0') + '.jpg')
      const blocks = parts[i + 1].trim().split(/\n\s*\n/).filter(text => !/^(<a id=|!\[)/.test(text))
      if (!blocks.length || blocks[0].startsWith('Пустая страница')) continue
      pages[id] = {
        id, blocks, number: n, image: images[filename],
        date, label: (date ? 'Конспект ' + date : 'Дополнение') + ' · с. ' + n,
      }
    }
  }
  return pages
}

export function extract(pages, refs) {
  if (!refs) return []
  return refs.split(' ').map(ref => {
    const [id, range] = ref.split(':')
    const page = pages[id]
    if (!page) throw Error('Нет страницы ' + id)
    const [start, end = start] = range ? range.split('-').map(Number) : [1, page.blocks.length]
    if (start < 1 || end > page.blocks.length || end < start) throw Error('Проверьте диапазон ' + ref)
    return { page, text: page.blocks.slice(start - 1, end).join('\n\n') }
  })
}

// Markdown разбирается после извлечения формул, чтобы индексы, звёздочки
// и вертикальные черты в матрицах не стали разметкой Markdown.
export function typeset(text) {
  const math = []
  const source = text.replace(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g, (_, block, inline) => {
    const html = katex.renderToString(block ?? inline, {
      displayMode: block !== undefined,
      strict: 'ignore',
      trust: false,
    })
    return 'MATHPLACEHOLDER' + (math.push(html) - 1) + 'END'
  })
  return marked.parse(source).replace(/MATHPLACEHOLDER(\d+)END/g, (_, index) => math[index])
}
