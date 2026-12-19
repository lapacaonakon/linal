import {searchQuotes} from './quotes'
import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleCheck,
  Moon, PanelLeftClose, PanelLeftOpen, Search, Sun, X
} from 'lucide-react'
import { questions, chapters } from './questions'
import { Progress, useReport } from './Progress'
import { Notebook } from './Notebook'
import { practice, taskTitle, findExample } from './practice'
import { Reader, modes } from './Reader'
import { BasisArt } from './Diagrams'
import logo from './logo.svg'
import 'katex/dist/katex.min.css'
import '@fontsource-variable/manrope'
import '@fontsource-variable/source-serif-4'
import './style.css'

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem('linal:'+key)) ?? fallback } catch { return fallback }
}
function remember(key,value) {
  try { localStorage.setItem('linal:'+key,JSON.stringify(value)) } catch { /* Без доступа к хранилищу */ }
}
function useSaved(key, initial) {
  const [value,set] = useState(()=>load(key,initial))
  useEffect(()=>remember(key,value),[value])
  return [value,set]
}
function currentLocation() {
  const match = /^#\/(?:(\d+)\/)?(theory|spread|practice)(?:\/(\d+|[a-z]+(?:-\d+)?))?$/.exec(location.hash)
  const id = Number(match?.[1])
  const mode = match?.[2] || 'theory'
  const [key,n]=(match?.[3] || '').split('-')
  const example=findExample(id,key)
  const taskIndex=mode==='theory' || !example ? 0 :
    example.id===key && example.parts[n] ? match[3] : example.id
  return { id: questions[id-1] ? id : null, mode, taskIndex }
}
const pad = n => String(n).padStart(2,'0')
const normalize = str => str.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9ατ]/g,'')

function ModePicker({ mode, choose }) {
  return <nav className="island modes" aria-label="Режим чтения">
    {Object.entries(modes).map(([key,{label,icon:Icon}])=>
      <button key={key} title={label} aria-label={label} onClick={()=>choose(key)} aria-pressed={mode===key}><Icon size={18}/><span>{label}</span></button>)}
  </nav>
}

const keywords={
  fabric:'CS:GO Counter-Strike CO-OP магазин тканей',ports:'RJ45 удлинитель разветвитель',
  bulldog:'полка бульдог чек',height:'смешивание',herd:'коровий обед',squareCow:'Якоби Лагранж Афина',
  bulk:'одинаковые координаты',holes:'дырки в разъёмах',
}
// В практике одна задача может относиться к нескольким вопросам раздела.
function topicRows(mode, text) {
  const query=normalize(text)
  const exercise=/^\d+\.\d+/.exec(text.trim())?.[0]
  const number = /^\d+$/.test(text.trim()) && +query<=36 ? +query : null
  const rows = new Map()
  for (const item of questions) {
    const {id,chapter} = item
    if (number!==null && id!==number) continue
    const tasks=(practice[id] || []).map(example=>{
      const labels=example.parts.map(p=>[p.label,keywords[p.picture],searchQuotes(example.chapter,p.association)].join(' '))
      const n=query && !number?labels.findIndex(label=>normalize(label).includes(query)):-1
      const target=n<0?example.id:example.id+'-'+n
      return [example.name,example.id,target,example.short,labels.join(' ')]
    })
    const topicMatch=normalize([item.short,item.title,chapter.name].join(' ')).includes(query)
    const matches=([name,,,short='',labels])=>(!exercise || name.startsWith(exercise) || labels.includes(exercise)) &&
      (normalize(name).includes(query) || normalize(short).includes(query) || normalize(labels).includes(query))
    if (mode!=='practice') {
      if (number || topicMatch || tasks.some(matches))
        rows.set(id,{key:id,chapter,item})
      continue
    }
    if (number && !tasks.length) rows.set(id,{key:id,chapter,item,missing:true})
    tasks.forEach(task=>{
      if (!number && !topicMatch && !matches(task)) return
      const [name,ref,index]=task
      const key=chapter.start+'-'+ref
      if (!rows.has(key)) rows.set(key,{key,chapter,name,links:[]})
      rows.get(key).links.push({id,index})
    })
  }
  return [...rows.values()]
}

function TopicList({ q, go, done, search, mode, taskIndex=0 }) {
  const [query,setQuery] = useState('')
  const [folded,setFolded] = useState([])
  const results = topicRows(mode,query)
  function visit(row) {
    if (row.item) return go(row.item.id)
    const target=row.links.find(link=>link.id===q?.id) || row.links.find(link=>!link.index) || row.links[0]
    go(target.id,mode,target.index)
  }
  useEffect(()=>{
    if (!q) return
    setFolded(old=>old.filter(n=>n!==q.chapter.start))
    const frame=requestAnimationFrame(()=>document.querySelector('.toc-current')?.scrollIntoView({block:'nearest'}))
    return ()=>cancelAnimationFrame(frame)
  },[q,mode,taskIndex])
  return <>
    <div className="search">
      <Search size={18}/><input ref={search} type="search" placeholder="Поиск по темам и задачам" aria-label="Поиск по темам" value={query}
        onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{
          if(e.key==='Enter' && results.length) visit(results[0])
          if(e.key==='Escape' && query){e.preventDefault();e.stopPropagation();setQuery('')}
        }}/>
      {query ? <button onClick={()=>{setQuery('');search.current.focus()}} aria-label="Очистить поиск"><X size={15}/></button>:<kbd>/</kbd>}
    </div>
    <nav className="groups" aria-label="Вопросы по темам">
      {!results.length && <div className="empty-results">По вашему запросу ничего не найдено.</div>}
      {chapters.map(c=>{
        const items=results.filter(item=>item.chapter===c)
        if (!items.length) return null
        const closed=folded.includes(c.start) && !query
        return <div className="group" key={c.start}>
          <button className="group-name" aria-expanded={!closed} disabled={!!query}
            onClick={()=>setFolded(closed?folded.filter(n=>n!==c.start):[...folded,c.start])}>
            {c.name}<ChevronDown size={15} className="caret"/>
          </button>
          {!closed && items.map(row=>{
            const {item,key,links}=row
            if (item) return <button key={key} className={item===q?'topic toc-current':'topic'}
              onClick={()=>visit(row)} aria-current={item===q?'page':undefined} title={row.missing?taskTitle(item.id):item.title}>
              <span className="topic-no">{pad(item.id)}</span>
              <span>{row.missing?'Объект не найден':item.short}</span>
              {done.includes(item.id) && <Check className="topic-tag learned" size={16}/>}
            </button>
            const current=links.find(link=>link.id===q?.id && String(link.index).split('-')[0]===String(taskIndex).split('-')[0])
            return <div key={key} className={'exercise-row'+(current?' toc-current':'')}>
              <button className="topic" onClick={()=>visit(row)} aria-current={current?'page':undefined}>{row.name}</button>
              <div className="related">
                {links.map(link=><button key={link.id} aria-label={'К вопросу '+link.id+' · '+row.name}
                  title={'К вопросу '+pad(link.id)} aria-current={current===link?'page':undefined}
                  onClick={()=>go(link.id,mode,link.index)}>{pad(link.id)}</button>)}
              </div>
            </div>
          })}
        </div>
      })}
    </nav>
  </>
}

function Contents({ q, go, search, close, done, mode, taskIndex }) {
  return <aside className="sidebar" id="contents" aria-label="Содержание">
    <div className="toc-title">
      <h2>Содержание</h2>
      <button className="icon" onClick={close} aria-label="Скрыть содержание"><X size={18}/></button>
    </div>
    <TopicList {...{q,go,done,search,mode,taskIndex}}/>
    <div className="progress">
      <div><span><CircleCheck size={17}/> Изучено</span><span>{done.length} из {questions.length}</span></div>
      <progress aria-label="Изучено вопросов" max={questions.length} value={done.length}/>
    </div>
  </aside>
}

function FirstPage({done, go, mode, search, progress, shown, setShown}) {
  const last = load('last',null)
  return <div className={shown?'book cover show-report':'book cover'}>
    <div className="leaf">
      <div className="sheet">
        <div className="chapter-head">
          <div className="eyebrow"><span>6 разделов · 36 вопросов</span></div>
          <h1>{mode==='practice'?'Задачи к экзамену':'Вопросы к экзамену'}</h1>
          {last && questions[last.id-1] && <button className="text-action resume" onClick={()=>go(last.id,mode,mode==='practice'?last.taskIndex:0)}>
            Продолжить с вопроса {pad(last.id)}<ArrowRight size={16}/>
          </button>}
          <BasisArt/>
        </div>
        <Progress {...progress} {...{go,shown,setShown}}/>
        <TopicList {...{go,done,mode,search}}/>
      </div>
    </div>
  </div>
}

function App() {
  const [{id,mode,taskIndex},setRoute]=useState(currentLocation)
  const q=questions[id-1]
  const progress=useReport()
  const [shown,setShown]=useState(!location.hash)
  const [dark,setDark]=useSaved('dark',false)
  const [font,setFont]=useSaved('font',1)
  const [done,setDone]=useSaved('done',[])
  const [open,setOpen]=useState(false)
  const [mobile,setMobile]=useState(()=>window.innerWidth<=1020)
  const search = useRef()
  const coverSearch = useRef()
  const main = useRef()
  const toggle = useRef()
  const revealPage = useRef(null)
  function toggleDone(){setDone(done.includes(id)?done.filter(n=>n!==id):[...done,id])}
  function closeContents() {
    setOpen(false)
    toggle.current.focus()
  }
  function go(next,view=mode,index) {
    if (next!==null && !questions[next-1]) return
    revealPage.current=null
    if (view==='spread' && next===id) {
      if (mode!=='spread') revealPage.current=mode==='theory' ? 'practice' : 'theory'
      else if (index!==undefined) revealPage.current='practice'
    }
    if (view!=='theory' && next===id && index===undefined && mode!=='theory') index=taskIndex
    const suffix=typeof index==='string' ? index : ''
    const hash='#/'+(next ? next+'/' : '')+view+(suffix?'/'+suffix:'')
    if (hash===location.hash) {
      if (view!=='spread' || !revealPage.current) revealTask(index??0)
      revealPage.current=null
    }
    else location.hash=hash
    setOpen(false)
  }
  function revealTask() {
    main.current.scrollTop=0
    const leaf=main.current.querySelector('.practice-leaf')
    if (leaf) leaf.scrollTop=0
  }
  function chooseMode(view) {
    if(!id) setShown(false)
    location.hash='/'+(id ? id+'/' : '')+view
  }
  useEffect(()=>{
    function route(){ setRoute(currentLocation()) }
    const media=matchMedia('(max-width:1020px)')
    function responsive() {setMobile(media.matches)}
    media.addEventListener('change',responsive)
    window.addEventListener('hashchange',route)
    return ()=>{window.removeEventListener('hashchange',route);media.removeEventListener('change',responsive)}
  },[])
  useEffect(()=>{
    if (id) remember('last',{id,mode,taskIndex})
    const name = mode==='practice'
      ? (q ? findExample(id,taskIndex)?.name || taskTitle(id) : 'Задачи к экзамену')
      : (q ? q.short : 'Вопросы к экзамену')
    document.title = name+' · '+modes[mode].label+' · Линейная алгебра'
    const reveal = revealPage.current
    revealPage.current=null
    if (reveal && mode==='spread' && matchMedia('(max-width:810px)').matches) {
      main.current.querySelector('.'+reveal+'-leaf')?.scrollIntoView({block:'start'})
    } else {
      revealTask(taskIndex)
    }
  },[id,mode,q,taskIndex])
  useEffect(()=>{
    document.documentElement.dataset.theme=dark?'dark':'light'
  },[dark])
  useEffect(()=>{
    const onKey = e=>{
      if (e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open], .lab-full')) return
      if (e.key==='Escape' && open) { closeContents(); return }
      if (e.target.closest('input,textarea,select,.quadric,[role=slider]')) return
      if (e.key==='/') {
        e.preventDefault()
        if(!id && !open) {
          setShown(false)
          requestAnimationFrame(()=>coverSearch.current?.focus())
          return
        }
        setOpen(true)
        requestAnimationFrame(()=>search.current?.focus())
      } else if (id && !open && (e.key==='ArrowLeft'||e.key==='ArrowRight')) go(id+(e.key==='ArrowLeft'?-1:1))
    }
    window.addEventListener('keydown',onKey)
    return ()=>window.removeEventListener('keydown',onKey)
  })
  const learned=done.includes(id)
  const showPicker=!q || open
  const PanelIcon=open ? PanelLeftClose : PanelLeftOpen
  return <div className="app" style={{'--text-size':[16,18,20,22][font]+'px'}}>
    <div className="top">
      <div className="island library">
        <button className="icon contents-toggle" ref={toggle} onClick={()=>setOpen(!open)}
          aria-label="Содержание" aria-controls="contents" aria-expanded={open} title="Содержание">
          <PanelIcon size={19}/>
        </button>
        <button className="brand" onClick={()=>{setShown(!q && !shown);go(null)}} title="На первую страницу" aria-label="На первую страницу">
          <img src={logo} alt=""/><span>Линейная алгебра</span>
        </button>
      </div>
      {showPicker ? <ModePicker mode={mode} choose={chooseMode}/> :
        <nav className="island counter" aria-label="Переход по вопросам">
          <button className="icon" title="Предыдущий вопрос" aria-label="Предыдущий вопрос" disabled={id===1} onClick={()=>go(id-1)}><ChevronLeft size={18}/></button>
          <button className="current-topic" onClick={()=>setOpen(true)} title="Показать содержание">
            <span className="crumb">{q.chapter.name}</span><span><b>{pad(id)}</b> / 36</span>
          </button>
          <button className="icon" title="Следующий вопрос" aria-label="Следующий вопрос" disabled={id===36} onClick={()=>go(id+1)}><ChevronRight size={18}/></button>
          <button className="icon mark-done" aria-label="Отметить изученным" aria-pressed={learned} title={learned?'Снять отметку':'Отметить изученным'} onClick={toggleDone}>
            <CheckCircle2 size={19}/>
          </button>
        </nav>}
      <div className="island tools">
        <Notebook commit={progress.commit}/>
        <button className="icon font" title={'Размер текста · '+[16,18,20,22][font]+' px'} aria-label="Изменить размер текста" onClick={()=>setFont((font+1)%4)}>Aa</button>
        <button className="icon" title={dark?'Светлая тема':'Тёмная тема'} aria-label={dark?'Светлая тема':'Тёмная тема'} onClick={()=>setDark(!dark)}>
          {dark?<Sun size={21}/>:<Moon size={20}/>}
        </button>
      </div>
    </div>
    <div className="workspace">
      {mobile && open && <button className="shade" aria-label="Закрыть содержание" onClick={closeContents}/>}
      {open && <Contents {...{q,go,search,done,mode,taskIndex}} close={closeContents}/>}
      <main ref={main} inert={mobile && open}>
        <div className={'reading '+(q && mode==='spread'?'wide':'')}>
          {!q ? <FirstPage {...{done,go,mode,progress,shown,setShown}} search={coverSearch}/>
            : <Reader key={id} {...{q,mode,go,toggleDone,taskIndex}} done={learned}/>}
        </div>
      </main>
    </div>
  </div>
}

createRoot(document.getElementById('root')).render(<App/>)
