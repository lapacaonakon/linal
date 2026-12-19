import React,{useEffect,useRef,useState} from 'react'
import {GeneralFormula} from './Flow'
import {RotateCcw} from 'lucide-react'
import {quote} from './quotes'

const t=String.raw
const red='#ed7476',blue='#6ca6ef'
const recipes=[
  [t`a_{\R{ij}}^{\B k}`,t`\R{C^T} A_k \R C`,t`\B D\cdot\text{коржи строками}`],
  [t`a_{\R{ij}}^{\B k}`,t`\B D A_{\text{кусок}}\R C`,t`\R{C^T}\cdot\text{куски строками}`],
  [t`b^{\B{ij}}_{\R k}`,t`\B D B_k\B{D^T}`,t`\R{C^T}\cdot\text{коржи строками}`],
]
const initial=[-.42,.49]
const signs=[-1,1]
// Каждая четвёрка — один корж в порядке ij. В разрезе по i берём по строке из двух коржей.
const slices=[
  [[-1,1,1,0],[1,0,-1,1]],
  [[1,2,3,4],[5,6,7,8]],
  [[1,-1,1,0],[-1,0,1,1]],
]
const transformed=[
  [[-3,1,1,0],[3,-1,-2,1]],
  slices[1],
  [[10,6,7,4],[26,14,15,8]],
]
function Layers({mode,scale,gapSize,onGap,mixing,cutting}){
  const [[a,b],rotate]=useState(initial)
  const start=useRef()
  const tilt=mode===1
  const [turn,setTurn]=useState(tilt?1:0)
  useEffect(()=>{
    const end=tilt?1:0
    if(turn===end)return
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){setTurn(end);return}
    let frame
    const then=performance.now()
    function animate(now){
      const f=Math.min(1,(now-then)/480)
      setTurn(turn+(end-turn)*(.5-.5*Math.cos(Math.PI*f)))
      if(f<1)frame=requestAnimationFrame(animate)
    }
    frame=requestAnimationFrame(animate)
    return ()=>cancelAnimationFrame(frame)
  },[tilt])
  const axes=mode===2?[blue,red,blue]:[red,blue,red]
  const len=axes.map(c=>40*(c===red?Math.pow(scale,.24):Math.pow(scale,-.24)))
  const gap=[2,tilt?2:gapSize,tilt?gapSize:2]
  const ct=Math.cos(turn*Math.PI/2),st=Math.sin(turn*Math.PI/2)
  const project=([x,q,r])=>{
    const y=q*ct+r*st,z=-q*st+r*ct
    const u=x*Math.cos(a)-z*Math.sin(a), v=x*Math.sin(a)+z*Math.cos(a)
    return [u,y*Math.cos(b)+v*Math.sin(b),v*Math.cos(b)-y*Math.sin(b)]
  }
  const faces=[]
  for(const y of signs)for(const z of signs)for(const x of signs) {
    const center=[x,y,z].map((k,i)=>k*(len[i]+gap[i])/2)
    for(let i=0;i<3;i++)for(const k of signs){
      if(project([0,1,2].map(j=>j===i?k:0))[2]<=0)continue
      const poly=(bottom,top)=>[[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>project(center.map((c,j)=>{
        const m=i===j?k:(j===(i+1)%3?u:v)*2-1
        return c+len[j]/2*(j===1?(m<0?bottom:top):m)
      }))).map(p=>p.slice(0,2).join(',')).join(' ')
      const shade=y===-1?['#d45a6b','#ffb79a','#f48779']:tilt?['#4263ad','#97c6fd','#5488cd']:['#43896b','#a7d884','#6fbc91']
      const digits=(mixing?transformed:slices)[cutting||(!mixing&&mode===2)?1:mode][y===-1?0:1]
      const number=digits[(z===-1?0:2)+(x===-1?0:1)]
      const [tx,ty]=project(center.map((c,j)=>i===j?c+k*len[i]/2:c))
      faces.push({depth:project(center)[2],content:<g key={[x,y,z,i].join('-')}>
        <polygon points={poly(-1,1)} stroke="#753e3233" strokeWidth=".75" fill={shade[i]}/>
        {i!==1 && <polygon points={poly(-.23,.13)} fill="#fff4d4"/>}
        {i===(tilt?2:1) && <g transform={`translate(${tx} ${ty})`}>
          <circle r="9.3" fill="#181c29" opacity=".84"/>
          <text y="4.3" fontSize="12" fontWeight="750" fill="white" textAnchor="middle">{number}</text>
        </g>}
      </g>})
    }
  }
  const corner=len.map((n,i)=>-n-gap[i]/2-(i===0||tilt&&i===1?18:7))
  return <div className="model cake-model">
    <svg tabIndex={0} role="img" aria-label="Два коржа, оси i, j, k. Вращайте стрелками" data-rotate="" viewBox="-148 -141 296 282"
      onPointerDown={e=>{start.current=[e.clientX,e.clientY,a,b];e.currentTarget.setPointerCapture(e.pointerId)}}
      onPointerMove={e=>{
        if(!e.currentTarget.hasPointerCapture(e.pointerId))return
        const [x,y,u,v]=start.current
        rotate([u-(e.clientX-x)/95,v+(e.clientY-y)/95])
      }}
      onKeyDown={e=>{
        if(!e.key.startsWith('Arrow'))return
        e.preventDefault();e.stopPropagation()
        rotate([a+({ArrowRight:-.14,ArrowLeft:.14}[e.key]||0),b+({ArrowUp:.14,ArrowDown:-.14}[e.key]||0)])
      }}>
      {faces.sort((a,b)=>a.depth-b.depth).map(f=>f.content)}
      {axes.map((c,i)=>{
        const [x,y]=project(corner),[u,v]=project(corner.map((n,j)=>j===i?-n:n))
        return <g key={i}>
          <line x1={x} y1={y} x2={u} y2={v} stroke={c} strokeWidth="4" strokeLinecap="round"/>
          <circle cx={u} cy={v} r="11" fill={c} stroke="var(--paper)"/>
          <text x={u} y={v+5} fontSize="17" textAnchor="middle" fontStyle="italic" fontFamily="serif" fontWeight="bold" fill="#172031">{'jki'[i]}</text>
        </g>
      })}
    </svg>
    <label className="scale-check slice-control">Раздвинуть срезы
      <input aria-label="Раздвинуть срезы" type="range" min="0" max="62" step="2" value={gapSize} onChange={e=>onGap(+e.target.value)}/>
    </label>
    <button className="model-reset" onClick={()=>rotate(initial)}><RotateCcw size={15}/> Сбросить поворот</button>
  </div>
}

const wrong=[t`D A_k D^T`,t`D A_{\text{кусок}}D^T`,t`DB_kD`]
const inside=[
  t`\R{C^T}A_k(\R{C^T})^T=\R{C^T}A_k\R C`,
  t`\B D A_{\text{кусок}}(\R{C^T})^T=\B D A_{\text{кусок}}\R C`,
  t`\B D B_k\B{D^T}`,
]
export function Cake({inverse,stage='cake',variant,onVariant}){
  const [local,set]=useState(inverse?2:0)
  const mode=variant??local
  const mixing=stage==='height'
  const [gap,setGap]=useState(60)
  const [k,change]=useState(2)
  const factor=mode===2?1/k:k
  const [indices,layer,vertical]=recipes[mode]
  const matrix=mode===0?t`\B D`:t`\R{C^T}`
  return <figure className="mnemonic cake-view" data-picture="cake">
    <div className="cake-art">
      <Layers mode={mode} scale={k} gapSize={gap} onGap={setGap} mixing={mixing} cutting={stage==='cake'||stage==='cakeTwo'}/>
      <div className="slice-roles">
        {(mode===1?[['k','D'],['j','C'],['i','Cᵀ']]:mode===0?[['i','Cᵀ'],['j','C'],['k','D']]:[['i','D'],['j','Dᵀ'],['k','Cᵀ']]).map(([index,m],i)=>
          <span key={i}>{['Строки','Столбцы','Высота'][i]}<b style={{color:m[0]==='D'?'var(--basis-z)':'var(--basis-x)'}}>{index} → {m}</b></span>)}
      </div>
      <label className="scale-check">C = kI
        <input aria-label="Масштаб линейки" type="range" min=".5" max="3" step=".1" value={k} onChange={e=>change(+e.target.value)}/>
        <span>k = {k.toFixed(1)}</span>
      </label>
      <div className="scale-result">
        {(mode===1?['B','R','R']:mode===2?['B','B','R']:['R','R','B']).map((c,i)=>
          <span key={i} style={{color:c==='R'?'var(--basis-x)':'var(--basis-z)'}}>{c==='R'?'×':'÷'}{k}</span>)}
        <b> → ×{+factor.toFixed(3)}</b>
      </div>
    </div>
    <figcaption>
      <strong>{quote(2,mixing?993:stage==='cakes'?373:367)}</strong>
      <div className="model-modes">
        {['Торт №1','На бок','Торт №2'].map((name,i)=><button key={name} onClick={()=>(onVariant??set)(i)} aria-pressed={mode===i}>{name}</button>)}
      </div>
      <GeneralFormula formulas={[indices,layer,vertical]}/>
      <div className="mistake">
        <b>×</b><GeneralFormula formulas={[mixing?t`${matrix}(H_1\mid H_2)`:wrong[mode]]}/>
      </div>
      <p>{mixing?quote(2,994):mode===1?quote('associations',262):
        stage==='cakes'?quote(2,374):mode===2?quote('associations',619):quote(2,1559)}</p>
      <div className="correct">
        <b>✓</b><GeneralFormula formulas={[mixing?t`${matrix}[\operatorname{row}(H_1);\operatorname{row}(H_2)]`:inside[mode]]}/>
      </div>
    </figcaption>
  </figure>
}
