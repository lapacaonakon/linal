import React, {useId, useRef, useState} from 'react'
import {Rotate3d, RotateCcw} from 'lucide-react'
import {GeneralFormula} from './Flow'
import {quote} from './quotes'

const tex=String.raw
const modes=[
  ['1 → 1',1,1,tex`a^{\B i}_{\R j}`],
  ['2 → 1',2,1,tex`a^{\B k}_{\R{ij}}`],
  ['1 → 2',1,2,tex`b^{\B{ij}}_{\R k}`],
]
const red='#fc827e',blue='#78b9ff'
const grey=['#525967','#323640','#222630']
function Socket({x,label,color,id}) {
  return <g transform={`translate(${x} 0)`} data-jack={label}>
    <rect x="-44" y="-37" width="88" height="76" rx="4" fill="#0e1016"/>
    <rect x="-42" y="-36" width="84" height="72" rx="3" fill={`url(#${id}-metal)`}/>
    <path d="M-36 28V-13H-26V-21H-14V-30H14V-21H26V-13H36V28Z" fill="#0a0b10" stroke="#272d39" strokeWidth="2"/>
    <path d="M-36 28L-24 7H24L36 28" fill="#30333d"/>
    <path d="M-36 28V-13L-24-6V7M36 28V-13L24-6V7" fill="#1c202a"/>
    {Array.from({length:8},(_,i)=><path key={i} d={`M${(i-3.5)*7} 25l${(3.5-i)*1.6} -17`}
      stroke={`url(#${id}-gold)`} strokeWidth="3" strokeLinecap="round"/>)}
    <path d="M-33 2l6-3v8l-6 3M33 2l-6-3v8l6 3" fill="#838998"/>
    <text y="-39" fontSize="18" textAnchor="middle" fontWeight="900" fill={color}>
      {color===red?'IN':'OUT'} {+label.at(-1)+1}
    </text>
  </g>
}
const positions=(count,space)=>count===2?[-space,space]:[0]
const initial=[.62,.53]
function Signals({lower,upper}){
  const [levels,set]=useState(Array(lower+upper).fill(1))
  return <div className="signals" aria-label="Полилинейность">
    {levels.map((value,i)=><button key={i} className={i<lower?'input':'meter'}
      aria-label={(i<lower?'Вектор '+(i+1):'Измеритель '+(i-lower+1))+', сигнал ×'+value}
      title="×1 → ×2 → 0"
      onClick={()=>set(levels.map((v,j)=>i===j?(v+1)%3:v))}>
      {i<lower?'IN '+(i+1):'OUT '+(i-lower+1)} <b>×{value}</b></button>)}
    <span>→</span><output>×{levels.reduce((a,b)=>a*b,1)}</output>
  </div>
}
export function Hub({mode=1,onVariant}) {
  const id='hub'+useId().replace(/[^a-z0-9]/gi,'')
  const [local,choose]=useState(mode)
  const current=onVariant?mode:local
  const [[yaw,pitch],angle]=useState(initial)
  const drag=useRef()
  const [,lower,upper,formula]=modes[current]
  const straight=current===0
  const w=straight?75:118,h=64,d=straight?117:100
  const tilt=(a,b)=>angle([a,Math.max(.07,Math.min(1.45,b))])
  // Ортографическая камера. Оси каждой грани задаются в трёхмерных координатах.
  const s=Math.sin(yaw),c=Math.cos(yaw),t=Math.sin(pitch),u=Math.cos(pitch)
  const project=([x,y,z])=>[x*c-y*s,t*(x*s+y*c)-z*u]
  function face(origin,right,down,visible,content) {
    if(visible<.0001) return null
    return <g transform={`matrix(${[...project(right),...project(down),...project(origin)].join(' ')})`}>{content}</g>
  }
  const surface=(x,y,kind)=><rect x={-x} y={-y} width={2*x} height={2*y}
    fill={`url(#${id}-${kind})`} stroke={grey[kind]} strokeWidth="1.3"/>
  const lowerSlots=positions(lower,55), upperSlots=positions(upper,48)
  const wall=(width,kind)=><>{surface(width,h,kind)}
    <path d={`M${-width} -62h${2*width}M${-width} 1h${2*width}`} stroke="#fff" opacity=".15" strokeWidth="2"/>
    <path d={`M${-width} -1h${2*width}`} stroke="#101219" strokeWidth="2"/>
    {[-1,1].map(k=><path key={k} d={`M${k*(width-3)} -54v108`} stroke="#12131b" opacity=".2" strokeWidth="4"/>)}
  </>
  const dot=(x,y,letter,color)=><g key={letter} transform={`translate(${x} ${y})`}>
    <circle r="16" fill={color}/><text y="8" fontSize="27" fontFamily="serif" fill="#17202c" fontStyle="italic" textAnchor="middle">{letter}</text>
  </g>
  const vents=Array.from({length:4},(_,i)=><path key={i} d={`M${-w+18+i*14} ${-d+44}l17 -27`}
    stroke="#191c23" strokeWidth="6" strokeLinecap="round"/>)
  return <figure className="mnemonic hub" data-picture="ports">
    <div className="model">
      <svg viewBox="-192 -185 384 370" data-rotate="" tabIndex={0} role="img"
        aria-label={`RJ45, векторов ${lower}, ковекторов ${upper}. Вращение мышью или стрелками`}
        onPointerDown={e=>{drag.current=[e.clientX,e.clientY,yaw,pitch];e.currentTarget.setPointerCapture(e.pointerId)}}
        onPointerMove={e=>{
          if(!e.currentTarget.hasPointerCapture(e.pointerId))return
          const [x,y,a,b]=drag.current
          tilt(a+(e.clientX-x)/90,b-(e.clientY-y)/120)
        }}
        onKeyDown={e=>{
          if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home'].includes(e.key))return
          e.stopPropagation();e.preventDefault()
          if(e.key==='Home')angle(initial)
          else tilt(yaw+(e.key==='ArrowRight'?.15:e.key==='ArrowLeft'?-.15:0),pitch+(e.key==='ArrowUp'?.1:e.key==='ArrowDown'?-.1:0))
        }}>
        <defs>
          {[['0','#656d7a','#333946'],['1','#474d59','#242935'],['2','#333743','#171b22'],['metal','#fff','#878e98','#f9faff'],['gold','#9d6d39','#ffe2a0','#d7a14e']].map(([key,...colors])=>
            <linearGradient key={key} id={id+'-'+key} x2={key==='gold'?0:1} y2={1}>
              {colors.map((color,i)=><stop key={i} offset={i/(colors.length-1)} stopColor={color}/>)}
            </linearGradient>)}
          <radialGradient id={id+'-shadow'}><stop stopOpacity=".27"/><stop offset="1" stopOpacity="0"/></radialGradient>
        </defs>
        <ellipse rx="190" ry="48" cy={110*u+44} fill={`url(#${id}-shadow)`}/>
        {face([0,d,0],[1,0,0],[0,0,-1],c,<>{wall(w,1)}
          {lowerSlots.map((x,i)=><Socket key={i} {...{x,id}} color={red} label={'lower'+i}/>)}</>)}
        {face([0,-d,0],[-1,0,0],[0,0,-1],-c,<>{wall(w,2)}
          {straight && <Socket x={0} id={id} color={blue} label="upper0"/>}</>)}
        {face([w,0,0],[0,-1,0],[0,0,-1],s,<>{wall(d,2)}
          {!straight && upperSlots.map((x,i)=><Socket key={i} {...{x,id}} color={blue} label={'upper'+i}/>)}</>)}
        {face([-w,0,0],[0,1,0],[0,0,-1],-s,wall(d,1))}
        {face([0,0,h],[1,0,0],[0,1,0],t,<>
          {surface(w,d,0)}
          <rect x={-w+2} y={-d+2} width={2*w-4} height={2*d-4} fill="none" stroke="#a6afbd" opacity=".46" strokeWidth="2"/>
          {vents}
          {lowerSlots.map(x=><path key={x} d={`M${x} ${d-22}V32H0V0`} stroke={red} strokeWidth="4" fill="none"/>)}
          {upperSlots.map(y=><path key={y} d={straight?`M0 0V${24-d}`:`M0 0H68V${y}H${w-22}`} stroke={blue} strokeWidth="4" fill="none"/>)}
          <rect x="-45" y="-18" width="90" height="36" rx="6" fill="#272c35" stroke="#777f8b"/>
          <text textAnchor="middle" y="7" fontWeight="800" fontSize="20" fill="#ecf0f6">RJ45</text>
          {lowerSlots.map(x=><path key={x} d={`M${x} ${d-60}l-9 15h18Z`} fill={red}/>)}
          {upperSlots.map(y=><path key={y} d={straight?'M0 -65l-10 17h20Z':`M82 ${y}l-13 -9v18Z`} fill={blue}/>)}
          {lowerSlots.map((x,i)=>dot(x,d-24,lower===2?'ij'[i]:straight?'j':'k',red))}
          {upperSlots.map((y,i)=>dot(straight?0:w-24,straight?24-d:y,upper===2?'ij'[i]:straight?'i':'k',blue))}
        </>)}
      </svg>
      <div className="hub-turn">
        <button onClick={()=>angle([0,.18])}>IN</button>
        <button className="model-reset" onClick={()=>angle(initial)} title="Сбросить поворот"><Rotate3d size={17}/> Вращать <RotateCcw size={14}/></button>
        <button onClick={()=>angle([straight?Math.PI:Math.PI/2,.18])}>OUT</button>
      </div>
      <Signals key={current} lower={lower} upper={upper}/>
    </div>
    <figcaption>
      <small>RJ45</small>
      <strong>{straight?'Удлинитель':current===1?'Два входа → один выход':'Разветвитель вместо удлинителя'}</strong>
      <div className="model-modes" role="group" aria-label="Разъёмы RJ45">
        {modes.map(([name],i)=><button key={name} aria-pressed={current===i} onClick={()=>(onVariant??choose)(i)}>{name}</button>)}
      </div>
      <div className="signal">
        <div><b>IN</b><span>{lower===2?'Два вектора':'Вектор'}</span></div>
        <i>→</i><GeneralFormula formulas={[formula]}/><i>→</i>
        <div><b>OUT</b><span>{upper===1?'Вектор':'Два верхних индекса'}</span></div>
      </div>
      <b>OUT → {upper===1?'измеритель':'два измерителя'} → число</b>
      <GeneralFormula formulas={[[tex`\B D A\R C`],[tex`\R{C^T}A_k\R C`,tex`\B{k\to D}`],[tex`\B D B_k\B{D^T}`,tex`\R{k\to C^T}`]][current]}/>
      <p>{quote(2,52)}<br/>{quote(2,53)}</p>
    </figcaption>
  </figure>
}
