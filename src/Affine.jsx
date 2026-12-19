import React,{useRef,useState} from 'react'
import {Plot} from './Plot'
import {formula} from './quadric'
import {ArrowRight} from 'lucide-react'
import {quote} from './quotes'
import {GeneralFormula} from './Flow'

// Подстановка X=x+ay+b, Y=y, Z=z в каноническое уравнение из шпаргалки.
export function Affine(){
  const [a,shear]=useState(.7)
  const [b,shift]=useState(.5)
  const [c,right]=useState(1)
  const [camera,move]=useState({angle:.5,tilt:.32})
  const drag=useRef()
  function pane(after){
    const coeffs=after?[1,1,-1,0,0,0,0,0,0,c]:[1,1+a*a,-1,2*a,0,0,2*b,2*a*b,0,+(c-b*b).toFixed(4)]
    const state={...camera,cut:-1,zoom:1.13,coeffs}
    return <div className="affine-pane">
      <b>{after?'После · новые оси':'До · исходные оси'}</b>
      <Plot state={state} letters={after?'XYZ':'xyz'} onPointerDown={e=>{
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current={...camera,x:e.clientX,y:e.clientY}
      }} onPointerMove={e=>{
        if(!e.currentTarget.hasPointerCapture(e.pointerId))return
        const {x,y,angle,tilt}=drag.current
        move({angle:angle+(e.clientX-x)/105,tilt:Math.max(-1.55,Math.min(1.55,tilt+(e.clientY-y)/105))})
      }} onKeyDown={e=>{
        if(!e.key.startsWith('Arrow'))return
        e.preventDefault();e.stopPropagation()
        move({angle:camera.angle+({ArrowRight:.13,ArrowLeft:-.13}[e.key]||0),tilt:Math.min(1.55,Math.max(-1.55,camera.tilt+({ArrowUp:.13,ArrowDown:-.13}[e.key]||0)))})
      }}/>
      <output>{after?formula(coeffs).toUpperCase():formula(coeffs)}</output>
    </div>
  }
  return <section className="affine" aria-label="Аффинные преобразования 3D-квадрик">
    <h2>Аффинные преобразования 3D-квадрик</h2>
    <div className="affine-memory"><b>{quote('associations',649)}</b>
      <GeneralFormula formulas={[String.raw`x=Qx'+q`,String.raw`\det Q\ne 0`]}/>
    </div>
    <div className="affine-views">
      {pane(false)}
      <div className="affine-control">
        <div className="model-modes">{[-1,0,1].map(n=>
          <button key={n} aria-pressed={n===c} onClick={()=>right(n)}>{n===1?'+1':n}</button>)}</div>
        <ArrowRight size={24}/>
        <label>Перекос <b>{a}</b><input type="range" min="-1" max="1" step=".05" value={a} onChange={e=>shear(+e.target.value)}/></label>
        <label>Сдвиг <b>{b}</b><input type="range" min="-1" max="1" step=".05" value={b} onChange={e=>shift(+e.target.value)}/></label>
      </div>
      {pane(true)}
    </div>
    <div className="affine-rule"><span>Могут измениться длины, углы и собственные значения.</span>
      <strong>Сохраняется количество независимых положительных и отрицательных квадратов.</strong></div>
  </section>
}
