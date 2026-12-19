import React,{useRef,useState} from 'react'
import {ArrowUpRight,X} from 'lucide-react'
import {Lab,initialLab} from './Lab'
import {Plot} from './Plot'
import {GeneralFormula} from './Flow'
import {quadricRules} from './review'

// Часть III, «Восстановление фигуры». Подпись и рисунок строятся по одним коэффициентам.
function shape(name,curve,a,b,c,rhs,linear=0) {
  const left=[a,b,c].map((n,i)=>n?(i&&n===1?'+':n===-1?'-':'')+'XYZ'[i]+'^2':'').join('')
  const right=linear?'2'+(curve?'Y':'Z'):String(rhs)
  const coeffs=[a,b,c,0,0,0,0,curve?-linear:0,curve?0:-linear,rhs]
  return {name,curve,coeffs,formula:left+'='+right,empty:name==='Пусто'}
}
function row(names,curve,a,b=0,c=0) {
  return names.map((name,i)=>shape(name,curve,a,b,c,1-i))
}
const rows=[
  row(['Эллипсоид','Точка','Пусто'],false,1,1,1),
  row(['Однополостный гиперболоид','Конус','Двуполостный гиперболоид'],false,1,1,-1),
  row(['Эллипс','Точка','Пусто'],true,1,1),
  row(['Гипербола','Крест','Гипербола'],true,1,-1),
  row(['Две прямые','Одна двойная','Пусто'],true,1),
  [shape('Парабола',true,1,0,0,0,2),shape('Чаша',false,1,1,0,0,2),shape('Седло',false,1,-1,0,0,2)],
]
function MiniPlot({item}){
  const {name,curve,coeffs,empty}=item
  const drag=useRef()
  const [state,set]=useState(()=>({
    ...initialLab(curve?34:35,0,[[name,coeffs]]),cut:-1,flat:curve,
    zoom:name==='Эллипсоид'?3.35:curve?1.45:1.24,
  }))
  if(empty)return <div className="no-points" aria-label="Нет действительных точек">∅</div>
  if(name==='Точка')return <div className="point-plot"><svg viewBox="-65 -55 130 110" role="img" aria-label="Точка в начале координат">
    <path d={curve?'M-54 0H54':'M-52 23L52 -23'} stroke="var(--basis-x)"/>
    <path d={curve?'M0 46V-46':'M-52 -23L52 23'} stroke="var(--basis-y)"/>
    {!curve && <path d="M0 -48V48" stroke="var(--basis-z)"/>}
    <circle r="4" fill="var(--accent)"/>
  </svg></div>
  return <Plot state={state} letters={['X','Y','Z']} aria-label={name} tabIndex={curve?-1:0}
    onPointerDown={e=>{
      if(curve||e.button!==0)return
      e.currentTarget.setPointerCapture(e.pointerId)
      drag.current={x:e.clientX,y:e.clientY,angle:state.angle,tilt:state.tilt}
    }}
    onPointerMove={e=>{
      if(!e.currentTarget.hasPointerCapture(e.pointerId))return
      const {x,y,angle,tilt}=drag.current
      set({...state,angle:angle+(e.clientX-x)/70,tilt:Math.min(1.55,Math.max(-1.55,tilt+(e.clientY-y)/70))})
    }}
    onKeyDown={e=>{
      if(curve||!e.key.startsWith('Arrow'))return
      e.stopPropagation();e.preventDefault()
      set({...state,angle:state.angle+({ArrowLeft:-.2,ArrowRight:.2}[e.key]||0),tilt:state.tilt+({ArrowUp:.2,ArrowDown:-.2}[e.key]||0)})
    }}/>
}

function Expanded({item,close}) {
  const {curve,name,coeffs}=item
  const options=[[name,coeffs]]
  const [flat,plane]=useState(curve)
  const init=planar=>({...initialLab(planar?34:35,0,options),flat:planar,cut:-1})
  const [state,change]=useState(()=>init(curve))
  return <div className="atlas-expanded">
    <header><b>{name}</b>
      {curve && <button onClick={()=>{plane(!flat);change(init(!flat))}}>{flat?'Вытянуть вдоль Z':'Вернуться на плоскость'}</button>}
      <button aria-label="Закрыть график" onClick={close}><X size={18}/></button>
    </header>
    <Lab id={flat?34:35} options={options} state={state} change={change}/>
  </div>
}

export const ShapeAtlas=React.memo(function ShapeAtlas(){
  const [selected,select]=useState(null)
  return <section className="shape-atlas">
    <h2>Восстановление фигуры</h2>
    {rows.map((row,i)=><React.Fragment key={i}>
      {i%2===0 && i<4 && <div className="atlas-title">
        <h3>{i===0?'Поверхность':'Кривая'}</h3>
        <GeneralFormula formulas={(i===0?quadricRules.surface:quadricRules.curve).formulas}/>
      </div>}
      {i===5 && <div className="atlas-title"><h3>Линейный хвост</h3></div>}
      <div className="shape-row">
        {row.map(item=><figure key={item.formula} className={selected===item?'selected':''}>
          <MiniPlot item={item}/>
          <figcaption><button aria-pressed={selected===item} onClick={()=>select(item===selected?null:item)}>
            <GeneralFormula formulas={[item.formula]}/>
            <span>{item.name} <ArrowUpRight size={14}/></span>
          </button></figcaption>
        </figure>)}
      </div>
      {row.includes(selected) && <Expanded key={selected.formula} item={selected} close={()=>select(null)}/>}
    </React.Fragment>)}
  </section>
})
