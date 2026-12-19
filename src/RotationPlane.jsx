import React,{useState} from 'react'
import {GeneralFormula} from './Flow'
import './operators.css'

const label=i=>'e'+'₀₁₂₃'[i]
const number=x=>String(Math.round(x*100)/100).replace('-','−')
const pair=(x,y)=>'('+number(x)+', '+number(y)+')'

function Vector({angle,name,color}) {
  return <g transform={`rotate(${-angle})`} fill={color}>
    <path d="M0 0H93" stroke={color} strokeWidth="3.5"/>
    <path d="M105 0 89 -6 92 0 89 6Z"/>
    <text transform={`translate(74 -14) rotate(${angle})`}>{name}</text>
  </g>
}

// В упорядоченной паре из снимка обе задачи дают один и тот же блок.
// Меняется направление входного вектора, угол оператора остаётся постоянным.
export function RotationPlane({plane,part}) {
  const [i,j]=plane
  const [angle,setAngle]=useState(30)
  const x=Math.cos(angle*Math.PI/180), y=Math.sin(angle*Math.PI/180)
  function turn(e) {
    const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(e.currentTarget.getScreenCTM().inverse())
    if(Math.hypot(point.x,point.y)>5)
      setAngle((Math.round(Math.atan2(-point.y,point.x)*180/Math.PI)+360)%360)
  }
  function onKeyDown(e){
    const increment={ArrowUp:5,ArrowRight:5,ArrowDown:-5,ArrowLeft:-5}[e.key]
    if(!increment)return
    e.stopPropagation()
    e.preventDefault()
    setAngle((angle+increment+360)%360)
  }
  return <figure className="rotation-plane">
    <div className="turn-controls">
      <svg data-rotate="" viewBox="-155 -145 310 290" tabIndex={0} role="slider"
        aria-label="Направление вектора v в плоскости поворота" aria-valuenow={angle}
        aria-valuemin={0} aria-valuemax={359} aria-valuetext={angle+'°'}
        onPointerDown={e=>{
          if(!e.isPrimary || e.button!==0)return
          e.currentTarget.setPointerCapture(e.pointerId)
          turn(e)
        }}
        onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))turn(e)}}
        onKeyDown={onKeyDown}>
        <circle r="105" fill="var(--bluebg)" fillOpacity=".55" stroke="var(--dots)"/>
        <path d="M-119 0H119" stroke="var(--pu)" strokeWidth="1.8" strokeDasharray="5 4"/>
        <path d="M0 119V-119" stroke="var(--or)" strokeWidth="1.8" strokeDasharray="5 4"/>
        <text x="135" y="0" fill="var(--pu)">{label(i)}</text>
        <text x="0" y="-131" fill="var(--or)">{label(j)}</text>
        <g transform={`rotate(${-angle})`}>
          <path d="M0 0H105A105 105 0 0 1 0 105Z" fill="var(--accent)" opacity=".08"/>
          <path d="M18 0V18H0" fill="none" stroke="var(--muted)" strokeWidth="1.5"/>
          <path d="M48 0A48 48 0 0 1 6 47.62" fill="none" stroke="var(--muted)" strokeWidth="2"/>
          <path d="M2 48 11 43 12 52Z" fill="var(--muted)"/>
        </g>
        <Vector angle={angle} name="v" color="var(--accent)"/>
        <Vector angle={angle-90} name="Av" color="var(--basis-y)"/>
        <circle r="3.5" fill="var(--ink)"/>
      </svg>
      <div className="model-modes" role="group" aria-label="Выбрать вектор">
        {plane.map((axis,k)=><button key={axis} aria-pressed={angle===k*90}
          onClick={()=>setAngle(k*90)}>v = {label(axis)}</button>)}
        <button onClick={()=>setAngle(30)}>Сбросить</button>
      </div>
      <output><b>v = {pair(x,y)}</b> → <b>Av = {pair(y,-x)}</b></output>
      <small>Потяните вектор или нажмите ← →</small>
    </div>
    <figcaption>
      <strong>{part.caption}</strong>
      <GeneralFormula formulas={part.formulas}/>
      <p>В плоскости (<b>{label(i)}</b>, <b>{label(j)}</b>) оператор поворачивает любой вектор на 90° по часовой стрелке, сохраняя его длину.</p>
    </figcaption>
  </figure>
}
