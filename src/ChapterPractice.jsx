import React, {useState} from 'react'
import {ChevronLeft, ChevronRight} from 'lucide-react'
import {Comparison} from './Comparison'
import {Flow, Formula} from './Flow'
import {Mnemonic} from './Mnemonics'
import {FabricExample} from './Fabric'
import {tensorVariant} from './chapter2'
import {Affine} from './Affine'
import {ShapeAtlas} from './ShapeAtlas'
import {RotationPlane} from './RotationPlane'
import {Missing} from './materials'
import {Lab,initialLab} from './Lab'
import {presets} from './quadric'
import './chapter4.css'

function ChapterLab({example,check,choice}) {
  const id=example.id==='surface'?35:34
  const alpha=example.id==='alpha'
  const options=id===35 ? [
    ...(choice.plot?[[choice.name,choice.plot]]:[]),
    ['3.1 · Простейший вид',[1,1,-1,0,0,0,0,0,0,-1]],
    ['3.1 · Исходное уравнение',[0,4,1,2,0,6,2,0,4,-5]],
  ] : [
    [example.name,alpha?[2,8,0,2*check,0,0,-2,4,0,-1]:[1,16,0,2*check,0,0,-2,8,0,-4],alpha?'α':'τ'],
    ...presets[34].slice(1),
  ]
  const [state,change]=useState(()=>initialLab(id,0,options))
  return <div className="practice-lab"><Lab {...{id,options,state,change}}/></div>
}

function Answers({table,variable}) {
  return <div className="flow">
    <table className="curve-answers">
      <thead><tr><th>Условие</th><th><Formula formula={variable}/></th><th>Δ₂</th><th>Δ₃</th><th>Тип кривой</th></tr></thead>
      <tbody>{table.map(({value,name,d2,d3,range},i)=>
        <tr key={value}>
          <th scope="row"><Formula formula={range}/></th>
          <td className={i%2?'post':'field'}>{value}</td>
          <td className="second">{d2}</td><td className="third">{d3}</td>
          <td>{name}</td>
        </tr>)}</tbody>
    </table>
  </div>
}

export function ChapterPractice({example,start}) {
  const {parts,id}=example
  const [index,pick]=useState(Number(start ?? example.initial ?? 0))
  const [variant,selectVariant]=useState(null)
  function setIndex(next){
    pick(next)
    selectVariant(null)
  }
  const [display,show]=useState('Схема')
  const {chapter}=example
  const [check,setCheck]=useState(0)
  const [type,setType]=useState(0)
  const base=parts[index]
  const part=chapter===2?tensorVariant(base,variant):base
  const choice=part.choices?.[type] || part
  const value=parts.find(item=>item.checks)?.checks[check].value
  const steps=part.checks?.[check].steps || choice.steps
  return <><div className="chapter-practice" data-example={id} data-stage={index}>
    {parts.length>1 && <nav aria-label="Этапы решения"  className="stages">
      <button aria-label="Предыдущий этап" disabled={!index} onClick={()=>setIndex(index-1)}><ChevronLeft size={18}/></button>
      <div>{parts.map(({label},i)=>
        <button key={label} onClick={()=>setIndex(i)} aria-current={index===i?'step':undefined}>
          <span>{i+1}</span>{label}
        </button>)}</div>
      <select aria-label="Этап решения" value={index} onChange={e=>setIndex(+e.target.value)}>
        {parts.map(({label},i)=><option key={label} value={i}>{i+1} / {parts.length} · {label}</option>)}
      </select>
      <button aria-label="Следующий этап" disabled={index===parts.length-1} onClick={()=>setIndex(index+1)}><ChevronRight size={18}/></button>
    </nav>}
    {part.checks && <div className="checks" role="group" aria-label="Проверочное значение">
      <Formula formula={part.variable+'='}/>
      {part.checks.map(({value},i)=><button key={value} onClick={()=>setCheck(i)}
        aria-pressed={check===i} className={i%2?'post':'field'}>{value}</button>)}
    </div>}
    {part.choices && <div className="types">
      <select aria-label="Тип поверхности" value={type} onChange={e=>setType(+e.target.value)}>
        {part.choices.map(({name},i)=><option key={name} value={i}>{i+1} · {name}</option>)}
      </select>
    </div>}
    <Comparison stage={[id,index,check,type,variant].join('-')} demoLabel={chapter?'Шпаргалка':undefined}
      illustration={example.plane ? <RotationPlane plane={example.plane} part={part}/> :
        <Mnemonic key={index+'-'+(base.picture || choice.picture)} picture={choice.picture} mode={choice.mode} caption={choice.caption}
        variant={variant} onVariant={selectVariant} slots={choice.slots} overview={chapter===4 && index===0}
        check={part.checks?check:undefined} formulas={part.checks?.[check].formulas || choice.formulas}/>}
      calculation={<div className={'steps'+(part.picture==='fabric'?' cloth':'')}>
        {steps && <div className="algorithm-modes" role="group" aria-label="Вид алгоритма">
          {['Схема','По шагам'].map(label=>
            <button key={label} aria-pressed={display===label}
              onClick={()=>show(label)}>{label}</button>)}
        </div>}
        {part.picture==='fabric'? <FabricExample/> :
          part.table ? <Answers {...part}/> :
          steps ? <Flow steps={steps} player={display==='По шагам'}/> : <Missing label="Алгоритм"/>}
      </div>}/>
    {(id==='surface' && [0,5,6].includes(index) || id==='zeros' && index===4) && <Affine/>}
  </div>
  {example.equation && <ChapterLab key={[id,value,choice.plot].join(':')} {...{example,choice}} check={value}/>}
  {chapter===4 && <ShapeAtlas/>}
  </>
}
