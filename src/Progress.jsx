import React,{ useEffect, useState, useLayoutEffect, useRef } from 'react'
import { ChartNoAxesColumn, CircleHelp, ChevronLeft, ChevronRight, Maximize2, Minimize2 } from 'lucide-react'
import { questions } from './questions'
import { blocks, criteria, groups, average, progressKey, readReport, applyChanges } from './progress'
import { Modal } from './Reader'
import './progress.css'

function loadReport(){
  try{return readReport()}catch{return null}
}

export function useReport(){
  const [report,setReport]=useState(loadReport)
  useEffect(()=>{
    function sync(e){
      if(e.key===progressKey || !e.key) setReport(loadReport())
    }
    window.addEventListener('storage',sync)
    return ()=>window.removeEventListener('storage',sync)
  },[])
  function commit(changes){
    try {
      const next=applyChanges(readReport(),changes)
      localStorage.setItem(progressKey,JSON.stringify(next))
      setReport(next)
      return true
    } catch {return false}
  }
  return {report:report??{},unavailable:report===null,commit}
}

const pct=n=>n==null?'—':n+'%'
const pad=id=>String(id).padStart(2,'0')
function metrics(report,ids,cols=criteria) {
  const pairs=ids.flatMap(id=>cols.map(([key])=>report[id]?.[key]).filter(Boolean))
  return [0,1].map(i=>average(pairs.map(pair=>pair[i])))
}

function Cell({pair,label,action,selected}){
  const [ready,exam]=pair
  const title=label+' · готовность '+pct(ready)+' · шанс '+pct(exam)
  return <td><button className="split-score" title={title} aria-label={title} onClick={action} aria-pressed={selected}
    style={{'--a':ready==null?0:0.07+ready*.004,'--b':exam==null?0:0.07+exam*.004}}>
    <span>{ready??''}</span><span>{exam??''}</span>
  </button></td>
}

function EditMetric({editing,report,commit,select,close,go}){
  const {id,key}=editing
  const [a,b]=report[id]?.[key]||[]
  const [error,setError]=useState('')
  return <form className="metric-editor" onSubmit={e=>{
    e.preventDefault()
    const data=new FormData(e.currentTarget)
    const value=['ready','exam'].map(k=>data.get(k)===''?null:Number(data.get(k)))
    const changes=[{id,key,value}]
    const note=data.get('note').trim()
    if(note!==(report[id]?.note||'')) changes.push({id,key:'note',value:note})
    if(commit(changes)) close()
    else setError('Браузер не смог сохранить изменения')
  }}>
    <div className="editor-title">
      <button type="button" className="text-action" title="Открыть вопрос" onClick={()=>go(id)}>
        {pad(id)} · {questions[id-1].short}<ChevronRight size={15}/>
      </button>

    </div>
    <label>Критерий<select value={key} onChange={e=>select({id,key:e.target.value})}>
      {groups.map(([name,...cols])=><optgroup key={name} label={name}>
        {cols.map(([code,,long])=><option key={code} value={code}>{code} · {long}</option>)}
      </optgroup>)}
    </select></label>
    <label>Готовность, %<input name="ready" type="number" min="0" max="100" step="1" placeholder="—" defaultValue={a??''}/></label>
    <label>Шанс, %<input name="exam" type="number" min="0" max="100" step="1" placeholder="—" defaultValue={b??''}/></label>
    <label className="metric-note">Статус темы<input name="note" defaultValue={report[id]?.note || ''} placeholder="Комментарий"/></label>
    <button className="save-metric">Сохранить оценку</button>
    {error && <p role="alert">{error}</p>}
  </form>
}

export function Progress({report,commit,go,unavailable,shown,setShown}) {
  const [flat,setFlat]=useState(false)
  const [expanded,setExpanded]=useState([])
  const [filter,setFilter]=useState('Все')
  const [sort,setSort]=useState('По номеру')
  const [edit,setEdit]=useState(null)
  const [help,setHelp]=useState(false)
  const [start,setStart]=useState(0)
  const [groupIndex,setGroupIndex]=useState(0)
  const viewport=useRef(null)
  const [[width,height],setSize]=useState([innerWidth,innerHeight-215])
  useLayoutEffect(()=>{
    if(!shown) return
    const observer=new ResizeObserver(([{contentRect:r}])=>setSize([r.width,r.height]))
    observer.observe(viewport.current)
    return ()=>observer.disconnect()
  },[shown])

  const ids=questions.map(q=>q.id)
  const sections=blocks.filter(([,category])=>filter==='Все'||category===filter)
  const entries=flat ? sections.flatMap(([,category,items])=>items.map(id=>[questions[id-1].short,category,[id]])) : sections
  function score(items) {
    if(sort==='По номеру') return -items[0]
    const [a,b]=metrics(report,items)
    if(sort==='По готовности') return a??-1
    if(sort==='По шансу') return b??-1
    return average(items.flatMap(id=>criteria.map(([key])=>{
      const [r,e]=report[id]?.[key]||[]
      return r==null || e==null ? null : r*e
    })))??-1
  }
  const rows=entries.sort((a,b)=>score(b[2])-score(a[2])).flatMap(([title,,items])=>{
    const parent={title,items,group:!flat}
    if(flat || !expanded.includes(title)) return [parent]
    return [parent,...items.map(id=>({title:questions[id-1].short,items:[id],group:false}))]
  })
  // Раскладываем строки по доступной площади. На телефоне переключаем
  // группы столбцов, сохраняя текущие строки и весь текст оценок.
  const narrow=width<700
  const bands=narrow?[groups[groupIndex]]:groups
  const cols=bands.flatMap(g=>g.slice(1))
  const panels=width>=1700 && rows.length>40 ? 3 : width>=950 && rows.length>23 ? 2 : 1
  const compact=width/panels<840
  const head=narrow?36:compact?43:56
  const capacity=Math.max(1,Math.floor((height-head)/(narrow?29:22)))
  const perPanel=Math.min(capacity,Math.ceil(rows.length/panels))
  const perPage=perPanel*panels
  const pages=Math.ceil(rows.length/perPage)
  const page=Math.min(pages-1,Math.floor(start/perPage))
  const first=page*perPage
  const rowHeight=Math.floor((height-head)/perPanel*10)/10
  function toggle(title){
    const opened=expanded.includes(title)
    setExpanded(prev=>opened?prev.filter(t=>t!==title):[...prev,title])
    const index=rows.findIndex(row=>row.title===title)
    setStart(opened?index:index+1)
  }
  const all=sections.every(([title])=>expanded.includes(title))
  const summary=[['Общая готовность',criteria],...groups.map(([name,...cols])=>[name,cols])]
  const count=ids.filter(id=>report[id]).length
  function row({title,items,group}) {
    const id=items[0]
    const opened=expanded.includes(title)
    const choose=key=>{
      if(group && items.length>1) return toggle(title)
      setEdit({id,key})
    }
    const note=!group && report[id]?.note
    return <tr className={group?'block-row':'question-row'} key={group?title:id}>
      <th scope="row"><button title={note?title+' · '+note:title}
        onClick={()=>group?toggle(title):choose(cols[0][0])} aria-expanded={group?opened:undefined}>
        {group ? <ChevronRight size={14}/> : <b>{pad(id)}</b>}
        <span>{title}{note && rowHeight>=44 && <small>{note}</small>}</span>
        {note && rowHeight<44 && <i className="has-note"/>}
        {group && <small>{items.length}</small>}
      </button></th>
      {cols.map(([key,,label])=><Cell key={key} pair={metrics(report,items,[[key]])}
        selected={group?undefined:edit?.id===id && edit?.key===key}
        label={(group?title:'Вопрос '+id)+' · '+key+' '+label} action={()=>choose(key)}/>)}
    </tr>
  }
  return <section className="report" aria-label="Матрица готовности">
    <div className="report-heading">
      <button className="report-toggle" aria-expanded={shown} onClick={()=>setShown(!shown)}>
        <ChartNoAxesColumn size={20}/>Прогресс <span>{count} из 36 тем</span>
        {!shown && <Maximize2 size={16}/>}
      </button>
      {shown && <>
        <button className="icon" onClick={()=>setHelp(true)} aria-label="Как обновить прогресс" title="Как обновить прогресс"><CircleHelp size={18}/></button>
        <button className="to-list" onClick={()=>setShown(false)} aria-label="К списку тем"><Minimize2 size={16}/>К темам</button>
      </>}
    </div>
    {shown && <>
      {unavailable && <p role="alert">Не удалось прочитать сохранённый отчёт в этом браузере. Данные остались без изменений.</p>}
      <div className="report-summary">
        {summary.map(([name,cols])=><div key={name}><span>{name}</span><b>{pct(metrics(report,ids,cols)[0])}</b></div>)}
      </div>
      <div className="report-controls">
        <button aria-pressed={!flat} onClick={()=>{setFlat(false);setStart(0)}}>17 блоков</button>
        <button aria-pressed={flat} onClick={()=>{setFlat(true);setStart(0)}}>36 тем</button>
        {!flat && <button onClick={()=>{setExpanded(all?[]:sections.map(([title])=>title));setStart(0)}}>{all?'Свернуть все':'Раскрыть все'}</button>}
        <select aria-label="Категория" value={filter} onChange={e=>{setFilter(e.target.value);setStart(0)}}>
          {['Все','КР2','Модуль 1','Модуль 2'].map(t=><option key={t}>{t}</option>)}
        </select>
        <select aria-label="Сортировка" value={sort} onChange={e=>{setSort(e.target.value);setStart(0)}}>
          {['По номеру','По готовности','По шансу','По приоритету'].map(t=><option key={t}>{t}</option>)}
        </select>
      </div>
      {narrow && <div className="report-bands">
        {groups.map(([name],i)=><button key={name} aria-pressed={i===groupIndex}
          onClick={()=>setGroupIndex(i)}>{name}</button>)}
      </div>}
      <div className={'matrix-viewport'+(compact?' compact':'')+(narrow?' narrow':'')} ref={viewport}
        style={{'--panels':panels,'--rh':rowHeight+'px','--head':head+'px','--lines':rowHeight>=(compact?26:28)?2:1}}>
        {Array.from({length:panels},(_,i)=>{
          const from=first+i*perPanel
          if(from>=rows.length) return null
          return <table key={i} aria-label="Готовность по критериям">
            <thead>
              {!narrow && <tr><th rowSpan="2">{flat?'Вопрос':'Блок и вопросы'}</th>{bands.map(([name,...items])=><th key={name} scope="colgroup" colSpan={items.length}>{name}</th>)}</tr>}
              <tr>{narrow && <th>{flat?'Вопрос':'Блок и вопросы'}</th>}
                {cols.map(([code,short,long])=><th scope="col" key={code} title={long} aria-label={code+' '+long}>
                  <small>{code}</small>{(!compact || narrow) && <span>{short}</span>}
                </th>)}
              </tr>
            </thead>
            <tbody>{rows.slice(from,from+perPanel).map(row)}</tbody>
          </table>
        })}
      </div>
      <div className="report-hint">
        <span>◤ Готовность, %</span><span>◢ Шанс на экзамене, %</span>
        {pages>1 && <nav aria-label="Страницы прогресса">
          <button disabled={!page} onClick={()=>setStart(first-perPage)} aria-label="Предыдущая страница прогресса"><ChevronLeft size={16}/></button>
          <b>{page+1} / {pages}</b>
          <button disabled={page+1===pages} onClick={()=>setStart(first+perPage)} aria-label="Следующая страница прогресса"><ChevronRight size={16}/></button>
        </nav>}
        <span>Среднее по заполненным ячейкам</span>
      </div>
      {edit && <Modal title="Оценка готовности" close={()=>setEdit(null)}>
        <EditMetric key={edit.id+edit.key} editing={edit} {...{report,commit,go}} select={setEdit} close={()=>setEdit(null)}/>
      </Modal>}
      {help && <Modal title="Как обновить прогресс" close={()=>setHelp(false)}>
        <div className="report-help">
          <p>Раскройте блок и выберите ячейку нужного вопроса. Верхняя половина показывает готовность, нижняя — шанс на экзамене. В среднее входят только заполненные поля.</p>
          <p>Для пакетного обновления вставьте команду в конец тетради и нажмите «Применить» или Ctrl + Enter. В каждой строке укажите номер вопроса, код критерия и готовность / шанс. Дефис сохраняет прежнее значение, знак вопроса очищает его. Команда «статус» заменяет комментарий к теме.</p>
          <pre>{'/ status\n- 05 П2 80/60\n- 05 Д2 50/-\n- 05 статус Повторить шаг 2'}</pre>
          <p>Пример не меняет данные. Отчёт хранится в этом браузере. Приоритет рассчитывается по произведению двух оценок.</p>
          {groups.map(([name,...fields])=><p key={name}><b>{name}</b>{fields.map(([k,,text])=><span key={k}>{k} · {text}</span>)}</p>)}
        </div>
      </Modal>}
    </>}
  </section>
}
