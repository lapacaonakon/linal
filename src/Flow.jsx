import React, {useMemo, useState} from 'react'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { renderPart } from './flows'
import './flow.css'


export const Formula=React.memo(function Formula({formula}) {
  const html=useMemo(()=>renderPart(formula),[formula])
  return <span className="formula-piece" dangerouslySetInnerHTML={{__html:html}}/>
})

export function GeneralFormula({formulas}) {
  if (!formulas?.length) return null
  return <div role="group" aria-label="Общая формула" className="general-formula">
    {formulas.map(formula=><Formula key={formula} formula={formula}/>)}
  </div>
}

function Step({step,index}) {
  return <li className={step.contribution===undefined?'flow-row':'flow-row minor-step'}>
    <div className="flow-label"><span>{index+1}</span>{step.title}</div>
    <div className="flow-math">
      {step.parts.map(({formula,arrow},i)=>
        <div className="flow-term" key={i}>
          {arrow && <ArrowRight size={17} aria-hidden="true"/>}
          <Formula formula={formula}/>
        </div>)}
    </div>
  </li>
}

export function Flow({steps,player=false}) {
  const [index,setIndex]=useState(0)
  const [focus,setFocus]=useState(null)
  function pin(e) {
    const mark=e.target.closest('.enclosing')
    const tone=mark && [...mark.classList].find(c=>/^trace-[rgbpoh]$/.test(c))
    setFocus(tone && tone!==focus?tone:null)
  }
  return <div className={player?'flow player':'flow'} data-focus={focus}>
    {player && <div className="player-nav">
      <button aria-label="Предыдущий шаг" disabled={!index} onClick={()=>setIndex(index-1)}><ChevronLeft size={18}/></button>
      <span>Шаг {index+1} из {steps.length}</span>
      <button aria-label="Следующий шаг" disabled={index===steps.length-1} onClick={()=>setIndex(index+1)}><ChevronRight size={18}/></button>
    </div>}
    <ol onClick={pin} className="flow-list" aria-label="Схема решения" aria-live={player?'polite':undefined}>
      {steps.map((step,i)=>(!player || i===index) && <Step step={step} index={i} key={i}/>)}
    </ol>
    {focus && <button className="text-action unpin" onClick={()=>setFocus(null)}>Все цвета</button>}
  </div>
}
