import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, BookOpen, ChevronDown, ChevronLeft, ChevronRight,
  CircleCheck, Columns2, FileText, Lightbulb,
  Image as ImageIcon, Maximize2, PenLine, Sigma, SquareFunction, X
} from 'lucide-react'
import { Excerpts, Missing } from './materials'
import { practice, taskTitle, findExample } from './practice'
import { BasisArt } from './Diagrams'
import { Formula } from './Flow'
import { ChapterPractice } from './ChapterPractice'
import { Lab, initialLab } from './Lab'

export const modes = {
  theory: { label: 'Теория', icon: BookOpen },
  spread: { label: 'Разворот', icon: Columns2 },
  practice: { label: 'Практика', icon: PenLine },
}

export function Modal({ title, close, children, image }) {
  const dialog = useRef(null)
  useEffect(() => {
    const node = dialog.current
    node.showModal()
    return () => node.close()
  }, [])
  return <dialog ref={dialog} className={image?'viewer':''} aria-label={title}
    onCancel={close} onClick={e=>{ if(e.target===dialog.current) close() }}>
    <div className="modal-inner">
      <div className="modal-heading"><h2>{title}</h2><button aria-label="Закрыть" className="icon" onClick={close}><X size={20}/></button></div>
      {children}
    </div>
  </dialog>
}

function Board({ page, close }) {
  const [zoom,setZoom] = useState(false)
  return <Modal image title={page.date?'Конспект от '+page.date+' · Страница '+page.number:page.label} close={close}>
    <div className="board"><img className={zoom?'zoomed':''} onClick={()=>setZoom(!zoom)} src={page.image} alt="Нажмите для изменения масштаба"/></div>
    <button className="text-action" onClick={()=>setZoom(!zoom)}><Maximize2 size={16}/> {zoom?'Вписать в окно':'Увеличить'}</button>
  </Modal>
}

function Section({ title, icon:Icon, color, children }) {
  const [open,setOpen]=useState(true)
  return <section className={'section '+color}>
    <div className="section-title">
      <h2><button onClick={()=>setOpen(!open)} aria-expanded={open}>
        <span className="symbol"><Icon size={20}/></span>{title}<ChevronDown size={18} className="caret"/>
      </button></h2>
    </div>
    <div hidden={!open} className="section-content">{children}</div>
  </section>
}

const solutions=import.meta.glob('../practice/orthogonal/*.jpg',{eager:true,import:'default'})

function OperatorProblem({example,view}) {
  const {short,matrix,goal}=example
  const image=solutions['../practice/orthogonal/'+short+'.jpg']
  return <div className="operator-problem">
    <div className="flow"><Formula formula={'A='+matrix}/></div>
    <div>
      <p>{goal}</p>
      {image && <button className="text-action" onClick={()=>view({image,label:'Задача № '+short+' · исходный разбор'})}>
        <ImageIcon size={16}/>Снимок решения № {short}
      </button>}
    </div>
  </div>
}

const sections = [
  ['definitions','Определения',BookOpen,'blue','Ассоциации к определениям'],
  ['statement','Утверждение',Sigma,'purple'],
  ['proof','Доказательство',FileText,'green','Ассоциации к доказательству'],
  ['examples','Примеры',SquareFunction,'amber'],
]

function Theory({ q, view, lab }) {
  return <>
    {lab && <div className="theory-lab">{lab}</div>}
    {sections.map(([key,title,icon,tint,association])=>(
      <Section key={key} title={title} icon={icon} color={tint}>
        <Excerpts refs={q[key]} view={view} clean/>
        {q.gaps?.[key] && <Missing label={q.gaps[key]}/>}
        {association && <div className="association">
          <Lightbulb size={19}/><span>{association}</span><span className="empty-note">Объект не найден</span>
        </div>}
      </Section>
    ))}
  </>
}

// Отдельная лаборатория с уравнениями шпаргалки. Теория использует свои пресеты.
const surfaces=practice[35][0].parts.find(part=>part.choices).choices.map(({name,plot})=>[name,plot])
function Practice({example,taskIndex}) {
  const [state,change]=useState(()=>example?.id==='orthogonal'?initialLab(36,0,surfaces):null)
  return <>
    {example ? <ChapterPractice key={String(taskIndex).replace(/^tau/,'alpha')} example={example} start={String(taskIndex).split('-')[1]}/>
      : <div className="no-tasks"><Missing label="Практика"/></div>}
    {state && <div className="practice-lab"><Lab id={36} options={surfaces} state={state} change={change}/></div>}
  </>
}

export function Reader({q, mode, go, done, toggleDone, taskIndex}) {
  const [board,view] = useState(null)
  const [labState,change]=useState(()=> q.id>=34 ? initialLab(q.id) : null)
  const lab = labState && <Lab state={labState} change={change} id={q.id}/>
  const spread = mode==='spread'
  const props={q,view}
  return <>
    <div className={'book '+mode} data-id={q.id}>
      {['theory','practice'].map(side=>{
        const Icon = modes[side].icon
        if (!spread && mode!==side) return null
        const examples=side==='practice' && practice[q.id]
        const example=examples && findExample(q.id,taskIndex)
        const title = side==='practice' ? example?.name || taskTitle(q.id) : q.title
        const taskNumber = side==='practice' && title.match(/^(\d[\d.]+(?: \(.*?\))?) · /)
        return <article className={'leaf '+side+'-leaf'} key={side} aria-label={modes[side].label}>
          <div className="sheet">
            <div className={examples?'chapter-head with-variants':'chapter-head'}>
              <div className="eyebrow">
                <span>{spread ? <><Icon size={16}/>{modes[side].label}</> : (side==='practice'?'Практика · ':'Вопрос ')+String(q.id).padStart(2,'0')}</span>
                {examples?.length>1 ? <div className="variants" role="group" aria-label="Материал практики">
                  {examples.map(item=><button key={item.id} aria-pressed={example===item}
                    onClick={()=>go(q.id,mode,item.id)}>{item.short}</button>)}
                </div> : taskNumber && <small>Задача {taskNumber[1]}</small>}
                {spread && <button title="Открыть страницу отдельно" aria-label={modes[side].label+' отдельно'} onClick={()=>go(q.id,side)}><Maximize2 size={17}/></button>}
              </div>
              <h1 aria-label={title}>{side==='theory' && q.id===26 ? <>{q.title.split('T_')[0]}<math>
                <msubsup><mi>T</mi><mi>p</mi><mi>q</mi></msubsup><mo>(</mo><mi>V</mi><mo>)</mo>
              </math></> : taskNumber ? title.slice(taskNumber[0].length) : title}</h1>
              {example?.equation && <div className="flow example-equation"><Formula formula={example.equation}/></div>}
              {example?.matrix && <OperatorProblem example={example} view={view}/>}
              {!spread && side==='theory' && q.id<34 && <BasisArt/>}
            </div>
            {side==='theory' ? <Theory {...props} lab={spread?null:lab}/> : <Practice example={example} taskIndex={taskIndex}/>}
            <footer className="pager">
              <button disabled={q.id===1} onClick={()=>go(q.id-1)}><ArrowLeft size={17}/>Назад</button>
              <button onClick={toggleDone} aria-pressed={done}><CircleCheck size={18}/>{done?'Изучено':'Отметить изученным'}</button>
              <button disabled={q.id===36} onClick={()=>go(q.id+1)}>Далее<ArrowRight size={17}/></button>
            </footer>
          </div>
        </article>
      })}
    </div>
    {['theory','practice'].map(side=>{
      if (side===mode) return null
      const {icon: Icon,label}=modes[side]
      const other=side==='theory'?'practice':'theory'
      const Chevron=(side==='theory')!==spread ? ChevronRight : ChevronLeft
      const action=(spread?'Свернуть':'Развернуть рядом')+' · '+label
      return <button key={side} className={'rail '+side+'-rail'} aria-label={action}
        title={action} aria-expanded={spread} onClick={()=>go(q.id,spread?other:'spread')}>
        <Chevron size={16}/><Icon size={15}/><span>{label}</span>
      </button>
    })}
    {board && <Board page={board} close={()=>view(null)}/>}
  </>
}
