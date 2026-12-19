import React, { useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { axes, cube, dot, mul, roots, section, surface } from './conics'
import { polynomial } from './quadric'

const names=['x','y','z']
const axisColor=i=>'var(--basis-'+names[i]+')'
const round=n=>Math.round(n*100)/100

function plane(axis,value){
  return [[-3,-3],[3,-3],[3,3],[-3,3]].map(([u,v])=>{
    const p=mul(axes[axis],value)
    p[(axis+1)%3]=u
    p[(axis+2)%3]=v
    return p
  })
}

function scene(state,width,height) {
  const {coeffs,angle,tilt,zoom,cut,offset,side,flat,curve}=state
  const c=coeffs.slice()
  if(curve && !flat) c[8]=-1
  const cos=Math.cos(flat?0:angle),sin=Math.sin(flat?0:angle)
  const ct=flat?0:Math.cos(tilt),st=flat?1:Math.sin(tilt)
  const right=[cos,sin,0], up=[-sin*st,cos*st,ct], view=[sin*ct,-cos*ct,st]
  const size=flat?6.7:9.8
  const scale=zoom*Math.min((width-16)/(flat?size:8.6),(height-16)/size)
  const project=p=>[round(dot(p,right)*scale),round(-dot(p,up)*scale)]
  const line=(a,b)=>'M'+project(a)+'L'+project(b)
  const path=(arcs,closed=false)=>arcs.map(points=>'M'+project(points[0])+
    'C'+points.slice(1).map(project).join(' ')+(closed?'Z':'')).join('')
  const bounds=cube.map(p=>p.slice())
  const dots=[]
  if(side && cut>=0 && !flat) bounds[+(side>0)][cut]=offset
  const tolerance=Math.min(.00035,.05/scale)
  const trace=(i,h,box)=>{
    const lines=[]
    for(const {points} of section(c,axes[i],h,box,null,tolerance)) {
      if(points.length===1) dots.push(project(points[0]))
      else lines.push(points)
    }
    return path(lines)
  }
  const layers=flat?[]:surface(c,view,bounds,tolerance).map(layer=>({
    fill:path(layer.loops,true),edge:path(layer.edge),grid:path(layer.grid),levels:path(layer.levels)
  }))
  let base='',slice='',outline='',grid=''
  for(let i=-3;i<=3;i+=.5) grid+=line([i,-3,0],[i,3,0])+line([-3,i,0],[3,i,0])
  if(curve && (flat || cut!==2 || offset!==0) &&
    (flat || cut!==2 || !side || side*offset>=0)) base=trace(2,0,bounds)
  if(cut>=0) {
    if(flat) {
      const i=1-cut, p=mul(axes[cut],offset)
      const constant=polynomial(c,...p)
      p[i]=1
      const b=polynomial(c,...p)-constant-c[i]
      for(const r of roots(c[i],b,constant)) {
        if(Math.abs(r)>3) continue
        p[i]=r
        dots.push(project(p))
      }
      p[i]=-3
      const q=p.slice()
      q[i]=3
      outline=line(p,q)
    } else {
      outline='M'+plane(cut,offset).map(project).join('L')+'Z'
      slice=trace(cut,offset,cube)
    }
  }
  const visible=base || slice || dots.length || layers.some(l=>l.edge || l.grid || l.levels)
  const note=visible?'':c.every(k=>!k)?'Равенство верно во всей области':'Нет видимых точек в этой области'
  const directions=axes.slice(0,flat?2:3).map((axis,i)=>({
    line:line(mul(axis,-3.13),mul(axis,3.13)),
    end:project(mul(axis,3.28)), dx:right[i],dy:-up[i],
    ticks:flat || i===2?[-2,-1,1,2].map(n=>[n,...project(mul(axis,n))]):[]
  }))
  return {directions,grid,layers,outline,slice,base,dots,note}
}

export function Plot({state,letters=names,...handlers}){
  const ref=useRef(null)
  const id=useId()
  const [[w,h],setSize]=useState([0,0])
  useLayoutEffect(()=>{
    const obs=new ResizeObserver(([entry])=>{
      const {width,height}=entry.contentRect
      setSize([width,height])
    })
    obs.observe(ref.current)
    return ()=>obs.disconnect()
  },[])
  const plot=useMemo(()=>w>20 && h>20?scene(state,w,h):null,[w,h,state])
  const {flat}=state
  return <svg ref={ref} className={'quadric'+(flat?' flat':'')} tabIndex={0} role="img"
    viewBox={plot?[-w/2,-h/2,w,h].join(' '):undefined}
    aria-label={flat?'Плоская кривая':'График уравнения. Для поворота перетаскивайте мышью или используйте стрелки'} {...handlers}>
    {plot && <>
      <defs>
        <linearGradient id={id+'surface'} x1=".35" y1="0" x2=".65" y2="1">
          <stop stopColor="var(--plot-light)"/>
          <stop offset=".5" stopColor="var(--plot-mid)"/>
          <stop offset="1" stopColor="var(--plot-deep)"/>
        </linearGradient>
      </defs>
      <path d={plot.grid} className="grid-floor"/>
      {plot.directions.map(({line,end,ticks},i)=><g key={i} color={axisColor(i)}>
        <path d={line} stroke="currentColor" strokeWidth="1.15" opacity=".78"/>
        <text x={end[0]} y={end[1]+5}>{letters[i]}</text>
        {ticks.map(([n,x,y])=><text key={n} x={x+(i===0?0:-11)} y={y+(i===0?14:4)} className="tick">{n}</text>)}
      </g>)}
      {plot.layers.map(({fill,edge,grid,levels},i)=><g key={i} className={i?'near':'far'}>
        <path className="skin" d={fill} fill={'url(#'+id+'surface)'} fillRule="evenodd"/>
        {!i && <path d={fill} fillRule="evenodd" fill="var(--plot-shade)" opacity=".33"/>}
        <path className="mesh" d={grid}/>
        <path className="mesh levels" d={levels}/>
        <path className="rim" d={edge}/>
      </g>)}
      <path className="base-curve" d={plot.base}/>
      <path className="slice-plane" d={plot.outline}/>
      <path className="slice-curve" d={plot.slice}/>
      {plot.dots.map(([cx,cy],i)=><circle key={i} cx={cx} cy={cy} r={4.3} fill="var(--plot-cut)"/>)}
      {!flat && w>170 && <g transform={'translate('+(44-w/2)+' '+(h/2-43)+')'}>
        {plot.directions.map(({dx,dy},i)=><g key={i} color={axisColor(i)}>
          <path d={'M0 0L'+dx*24+' '+dy*24} stroke="currentColor" strokeWidth="2"/>
          <text x={dx*34} y={dy*34+4}>{letters[i]}</text>
        </g>)}
      </g>}
      {plot.note && <text className="plot-note" y={h/2-16}>{plot.note}</text>}
    </>}
  </svg>
}
