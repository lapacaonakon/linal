import React, { useId, useState } from 'react'

export function BasisArt() {
  return <svg aria-hidden="true" className="basis-art" viewBox="0 0 340 190" fill="none">
    <defs>
      <pattern id="paperDots" width="13" height="13" patternUnits="userSpaceOnUse">
        <circle cx="4" cy="4" r=".95" fill="var(--dots)"/>
      </pattern>
      <radialGradient id="artFade"><stop offset="40%" stopColor="white"/><stop offset="100%" stopColor="white" stopOpacity="0"/></radialGradient>
      <mask id="fadeDots"><rect width="340" height="190" fill="url(#artFade)"/></mask>
      <linearGradient id="plane" x1="0" y1="0.25" x2="1" y2=".85">
        <stop stopColor="var(--art-blue,#abcaff)" stopOpacity=".12"/><stop offset=".6" stopColor="var(--art-blue,#6592ff)" stopOpacity=".34"/><stop offset="1" stopColor="var(--art-blue,#3961ff)" stopOpacity=".12"/>
      </linearGradient>
    </defs>
    <rect width="340" height="190" fill="url(#paperDots)" mask="url(#fadeDots)"/>
    <g strokeLinejoin="round">
      <path d="m38 113 114-53 152 38-114 62Z" fill="url(#plane)" stroke="var(--art-blue,#749bfe)" strokeWidth="1" strokeOpacity=".68"/>
      <g stroke="var(--art-blue,#749bfe)" strokeWidth=".7" opacity=".5">
        {Array.from({length:7},(_,i)=>{
          const t=(i+1)/8
          return <g key={i}><path d={`M${38+114*t} ${113-53*t}L${190+114*t} ${160-62*t}`}/>
            <path d={`M${38+152*t} ${113+47*t}L${152+152*t} ${60+38*t}`}/></g>
        })}
      </g>
      <path d="M171 107V37l77 20v72Z" fill="var(--art-blue,#6089fa)" fillOpacity=".10"/>
      <path d="m171 107-59 30V66l59-29Z" fill="var(--art-second,#9673ef)" fillOpacity=".12"/>
      <g strokeDasharray="4 4" strokeWidth="1.1">
        <path d="M171 107V176M171 107 79 82M171 107l83-42" stroke="var(--art-blue,#708ed5)"/>
        <path d="M112 137V66l59-29 77 20v72l-59 31-77-23M112 66l77 22 59-31M189 88v72" stroke="var(--art-blue,#5681ef)"/>
      </g>
      <path d="m159 113 16 5 8-7M171 95l13 4v12" stroke="var(--art-blue,#5376c9)" strokeWidth="1.4"/>
      <g strokeWidth="2.6" strokeLinecap="round">
        <path d="M171 107V19" stroke="var(--basis-z)"/>
        <path d="m171 107 105 30" stroke="var(--basis-x)"/>
        <path d="m171 107-88 45" stroke="var(--basis-y)"/>
      </g>
      <path d="m171 13 5 13-5-2-5 2Z" fill="var(--basis-z)"/>
      <path d="m283 139-15 1 4-4-1-6Z" fill="var(--basis-x)"/>
      <path d="m76 156 10-11v6l6 3Z" fill="var(--basis-y)"/>
      <circle cx="171" cy="107" r="3.6" fill="var(--art-blue,#294fcc)"/>
    </g>
    <g fontFamily="KaTeX_Math,serif" fontSize="20">
      <text x="285" y="137" fill="var(--basis-x)">e₁</text>
      <text x="56" y="164" fill="var(--basis-y)">e₂</text>
      <text x="183" y="23" fill="var(--basis-z)">e₃</text>
      <text x="149" y="103" fontSize="14" fill="var(--muted)">O</text>
    </g>
  </svg>
}

const red='var(--basis-x)', green='var(--basis-y)', blue='var(--basis-z)'
const purple='var(--pu)', orange='var(--or)'
function Key({ colors, children }) {
  return <span><i aria-hidden="true">{colors.map(color=><b key={color} style={{background:color}}/>)}</i>{children}</span>
}

export function Diagram({ type }) {
  const uid = useId()
  const [value, setValue] = useState(type==='rotation' ? 30 : 55)
  const angle=value*Math.PI/180
  const rotation=type==='rotation'
  const x=90+value*1.7
  const arrow = (color, endX, endY, label, tx, ty, isDashed=false) => <g>
    <line x1="0" y1="0" x2={endX} y2={endY} stroke={color} strokeWidth={isDashed?2.4:3} strokeDasharray={isDashed?'7 5':''}/>
    <path d="M0 0l-11-4 2 4-2 4Z" fill={color} transform={`translate(${endX},${endY}) rotate(${Math.atan2(endY,endX)*180/Math.PI})`}/>
    <text x={tx} y={ty} style={{paintOrder:"stroke",stroke:"var(--soft)",strokeWidth:3}} textAnchor="middle" fill={color}>{label}</text>
  </g>
  const rotated = (color,dx,dy,label) => arrow(color,97*dx,97*dy,label,117*dx,117*dy+6,true)
  return <div className="diagram">
    <div className="diagram-key">
      {rotation ? <>
        <Key colors={[red,green]}>Исходный базис</Key>
        <Key colors={[purple,orange]}>После поворота</Key>
      </> : <>
        <Key colors={[purple]}>Вектор</Key>
        <Key colors={[red]}>Проекция</Key>
      </>}
    </div>
    <svg viewBox="0 0 340 275" fontSize="17" fontFamily="KaTeX_Math,serif" role="img" aria-label={rotation?'Поворот базиса':'Проекция на прямую'}>
      <pattern id={uid} width="20" height="20" x="10" y="16" patternUnits="userSpaceOnUse">
        <path d="M20 0H0V20" fill="none" stroke="var(--line)" strokeWidth="1.2"/>
      </pattern>
      <rect width="340" height="275" fill={`url(#${uid})`}/>
      {rotation ? <g transform="translate(170,136)">
        <path d="M-143 0H143M0-124V124" stroke="var(--dots)" strokeWidth="1.5"/>
        <circle r="97" fill="var(--bluebg)" fillOpacity=".5" stroke="var(--dots)" strokeDasharray="5 4"/>
        <path d={`M0 0H44 A44 44 0 0 0 ${44*Math.cos(angle)} ${-44*Math.sin(angle)}Z`} fill="var(--art-second,#8a6cf1)" fillOpacity=".18" stroke="var(--art-second,#8a6cf1)"/>
        {arrow(red,97,0,'e₁',79,22)}{arrow(green,0,-97,'e₂',17,-73)}
        {rotated(purple,Math.cos(angle),-Math.sin(angle),'e₁′')}
        {rotated(orange,-Math.sin(angle),-Math.cos(angle),'e₂′')}
      </g> : <g transform="translate(50,216)">
        <path d="M-26 0H270" stroke="var(--muted)" strokeWidth="1.3"/>
        <path d={`M${x} 0v-140`} stroke="var(--faint)" strokeDasharray="5 4" strokeWidth="2"/>
        <path d={`M${x-12} 0v-12h12`} stroke="var(--muted)" fill="none"/>
        {arrow(purple,x,-140,'a',x+8,-149)}
        {arrow(red,x,0,'pr',x,22)}
        <text x="258" y="-8" fill="var(--muted)">L</text>
      </g>}
    </svg>
    <label>{rotation?'α = '+value+'°':'Положение вектора'}
      <input type="range" min={rotation?0:5} max={rotation?180:85} value={value} onChange={e=>setValue(+e.target.value)}/>
    </label>
  </div>
}

// Задача 26.44 (2), 28.09, с. 6. Рисуем в ортонормированных осях bᵢ/‖bᵢ‖
// для данного скалярного произведения, поэтому длины берём из конспекта.
export function GramDemo() {
  const [step,setStep] = useState(2)
  const third=step===3
  const length1=Math.sqrt(14), length2=Math.sqrt(12), length3=Math.sqrt(42)
  const x=third?268:208
  const y=third?x*length3/(4*length1):x*length2/length1
  const depth=third?x*(2*length2)/(4*length1):0
  const v=[x,0]
  const w=[-0.63*depth,0.43*depth]
  const p=[x+w[0],w[1]]
  const top=[p[0],p[1]-y]
  const line=([a,b],[c,d])=><path d={`M${a} ${b}L${c} ${d}`} fill="none" stroke="var(--faint)" strokeDasharray="5 5" strokeWidth="1.6"/>
  const arrow=([a,b],[c,d],label,color,tx,ty)=><g fill={color}>
    <line x1={a} y1={b} x2={c} y2={d} stroke={color} strokeWidth="3"/>
    <path d="M0 0l-13-5 3 5-3 5Z" transform={`translate(${c} ${d}) rotate(${Math.atan2(d-b,c-a)*180/Math.PI})`}/>
    <text x={c+tx} y={d+ty} textAnchor="middle">{label}</text>
  </g>
  return <div className="gram">
    <div className="gram-options">
      {[1,2,3].map(n=><button key={n} aria-pressed={step===n} onClick={()=>setStep(n)}>Шаг {n}</button>)}
    </div>
    <svg viewBox={third?'34 8 452 280':'90 0 340 290'} role="img" aria-label={'Ортогонализация Грама — Шмидта. Шаг '+step}>
      <g transform={third?'translate(142 180)':step===2?'translate(150 245)':'translate(150 145)'} fontFamily="KaTeX_Math,serif" fontSize="21">
        {third && <>
          <polygon points={`0,0 ${v} ${p} ${w}`} fill="var(--accent)" opacity=".09"/>
          {line(v,p)}{line(w,p)}
          {arrow([0,0],w,'2b₂',green,-12,18)}
        </>}
        {step>1 && <>
          {line([0,-y],top)}{line(p,top)}
          <path d="M0 -15H15V0" fill="none" stroke="var(--muted)" strokeWidth="1.5"/>
          {arrow([0,0],top,third?'a₃':'a₂',third?purple:orange,12,-7)}
          {arrow([0,0],[0,-y],third?'b₃':'b₂',third?blue:green,-17,0)}
        </>}
        {arrow([0,0],v,third?'4b₁':'b₁',red,16,17)}
        <circle r="4" fill="var(--ink)"/>
      </g>
    </svg>
    <div className="diagram-key">
      {step===1 ? <Key colors={[red]}>Первый вектор базиса</Key> : <>
        <Key colors={[third?purple:orange]}>{third?'Вектор a₃':'Вектор a₂'}</Key>
        <Key colors={third?[red,green,blue]:[red,green]}>{third?'Ортогональный базис':'Ортогональные b₁, b₂'}</Key>
      </>}
    </div>
    <output>{['b₁ = a₁','b₂ = a₂ − b₁','b₃ = a₃ − 4b₁ − 2b₂'][step-1]}</output>
  </div>
}
