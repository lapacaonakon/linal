import React, { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { GripHorizontal, NotebookPen, X } from 'lucide-react'
import { parseStatus } from './progress'
import { questions } from './questions'

const storageKey = 'linal:notebook'
function readText() {
  try {
    const text = localStorage.getItem(storageKey)
    if (text !== null) return text
    // Оставляем старые записи на месте и переносим их текст в общую тетрадь.
    const entries = []
    for (const {id} of questions) {
      const saved = localStorage.getItem('linal:note:'+id)
      if (!saved) continue
      let note
      try { note = JSON.parse(saved) } catch { continue }
      const lines = [note?.definitions, note?.proof, note?.algorithm, note?.task].filter(Boolean)
      if (lines.length) entries.push(['Вопрос '+id,...lines].join('\n'))
    }
    return entries.join('\n\n')
  } catch { return '' }
}

export function Notebook({commit}) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState(readText)
  const [failed, setFailed] = useState(false)
  const button = useRef(null)
  const panel = useRef(null)
  const position = useRef(null)
  const drag = useRef(null)

  const [message,setMessage]=useState('')
  const command=parseStatus(text)
  function apply(){
    if(!command?.changes) return
    if(!commit(command.changes)){
      setMessage('Не удалось сохранить отчёт')
      return
    }
    save(command.notes)
    setMessage('Прогресс обновлён · '+command.changes.length)
  }
  function save(value) {
    setText(value)
    try { localStorage.setItem(storageKey, value); setFailed(false) }
    catch { setFailed(true) }
  }
  function close() {
    setOpen(false)
    button.current.focus()
  }
  function place(x,y) {
    const el = panel.current
    const top = document.querySelector('.top').offsetHeight + 8
    const left = Math.max(8, Math.min(x, window.innerWidth-el.offsetWidth-8))
    const bottom = (window.visualViewport?.height ?? window.innerHeight) - 8
    const height = Math.max(110, bottom-top)
    el.style.maxHeight = height+'px'
    const bounded = Math.max(top, Math.min(y,bottom-el.offsetHeight))
    el.style.left = left+'px'
    el.style.top = bounded+'px'
    position.current = [left,bounded]
  }
  useLayoutEffect(()=>{
    if (!open) return
    const el = panel.current
    const fit = () => place(...(position.current || [innerWidth-el.offsetWidth-(innerWidth<=700?12:24),innerHeight-el.offsetHeight-20]))
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(el)
    window.addEventListener('resize', fit)
    window.visualViewport?.addEventListener('resize',fit)
    return ()=>{
      observer.disconnect()
      window.removeEventListener('resize',fit)
      window.visualViewport?.removeEventListener('resize',fit)
    }
  },[open])
  return <>
    <button ref={button} className="icon notebook-toggle" aria-label="Тетрадь" title="Тетрадь"
      aria-expanded={open} aria-controls="notebook" onClick={()=>setOpen(!open)}>
      <NotebookPen size={19}/><span>Тетрадь</span>
    </button>
    {open && createPortal(
      <aside id="notebook" ref={panel} aria-label="Тетрадь" onKeyDown={e=>{
        e.stopPropagation()
        if(e.key==='Escape') close()
      }}>
        <div className="notebook-bar"
          onPointerDown={e=>{
            if (e.button!==0 || !e.isPrimary || e.target.closest('button')) return
            const rect=panel.current.getBoundingClientRect()
            drag.current = [e.clientX-rect.left, e.clientY-rect.top]
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={e=>{
            if (drag.current && e.currentTarget.hasPointerCapture(e.pointerId))
              place(e.clientX-drag.current[0], e.clientY-drag.current[1])
          }}
          onLostPointerCapture={()=>{drag.current=null}}>
          <NotebookPen size={18}/>Тетрадь<GripHorizontal size={19}/>
          <button className="icon" onClick={close} aria-label="Закрыть тетрадь"><X size={18}/></button>
        </div>
        <textarea autoFocus aria-label="Текст тетради" placeholder="Ваши записи…" value={text} onChange={e=>{setMessage('');save(e.target.value)}}
          onKeyDown={e=>{
            if((e.ctrlKey||e.metaKey) && e.key==='Enter' && command?.changes) {e.preventDefault();apply()}
          }}/>
        {command && <div className="command-preview">
          {command.error || <>
            <span>Прогресс · {command.changes.length} изм.</span>
            <button className="save-metric" title="Ctrl + Enter" onClick={apply}>Применить</button>
          </>}
        </div>}
        {message && <div className="command-preview" role="status">{message}</div>}
        {failed && <p role="alert">Браузер не смог сохранить запись. Скопируйте текст перед выходом.</p>}
      </aside>,document.body)}
  </>
}
