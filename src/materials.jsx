import React, { useMemo } from 'react'
import { FileQuestion, Image as ImageIcon } from 'lucide-react'
import { extract, indexLectures, typeset } from './notes'

const pages = indexLectures(
  import.meta.glob('../lectures/*/notes.md', { eager: true, query: '?raw', import: 'default' }),
  import.meta.glob('../lectures/*/assets/*.jpg', { eager: true, import: 'default' })
)

export function Missing({ label }) {
  return <div className="missing"><FileQuestion size={17}/>{label && label + ' · '}Объект не найден</div>
}

// Только доверенные фрагменты локальных лекций. Пользовательские записи
// отображаются обычными текстовыми узлами React.
export const Markdown = React.memo(function Markdown({ text }) {
  const html = useMemo(() => typeset(text), [text])
  return <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
})

export function Excerpts({ refs, view, clean = false }) {
  if (!refs) return <Missing/>
  const parts = extract(pages, refs)
  const groups = []
  for (const part of parts) {
    if (groups.at(-1)?.page === part.page) groups.at(-1).text += '\n\n' + part.text
    else groups.push(part)
  }
  return groups.map(({ page, text }, i) => (
    <div key={i} className="excerpt">
      <Markdown text={clean ? text.replace(/^\*\*(Определение|Доказательство)\.\*\*\s*/, '') : text}/>
      {page.image ? <button className="source" onClick={() => view(page)} title="Посмотреть снимок доски">
        <ImageIcon size={15}/> {page.label}
      </button> : <span className="source">{page.label}</span>}
    </div>
  ))
}
