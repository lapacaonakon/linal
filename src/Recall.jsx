import React from 'react'
import {GeneralFormula} from './Flow'
import {quote} from './quotes'
import square from './associations/square-cow.png'

const tex=String.raw
const colors=['var(--basis-x)','var(--or)','var(--basis-z)','var(--basis-y)']
function Corners({size=4,cross=false}) {
  return <svg viewBox={`0 0 ${size*19} ${size*19}`} role="img" aria-label={cross?'Строка и столбец, исключаемые при вычислении минора':'Вложенные угловые миноры'}>
    {Array.from({length:size*size},(_,n)=>{
      const x=n%size,y=Math.floor(n/size)
      const skip=x===2||y===1
      const pivot=x===2&&y===1
      const color=cross?(pivot?'var(--pink,#db538b)':skip?'var(--muted)':'var(--basis-z)'):colors[Math.max(x,y)]
      return <g key={n} transform={`translate(${x*19} ${y*19})`}>
        <rect width="16" height="16" x="1.5" y="1.5" rx="3" fill={color} opacity={pivot?1:cross&&skip?.18:.25}/>
        <text x="9.5" y="13.5" textAnchor="middle" fontSize="12" fontWeight="bold" fill={pivot?'white':color}>{cross?((x+y)%2?'−':'+'):Math.max(x,y)+1}</text>
      </g>
    })}
  </svg>
}

export function Recall({size,withCow=false}){
  return <div className={'recall'+(withCow?' with-cow':'')}>
    {withCow && <div><img src={square} alt="Квадратная корова"/><b>{quote(4,15)}</b><span>{quote(4,16,17)}</span></div>}
    <div><Corners size={size}/><b>{quote(4,41)}</b><span>{quote(4,42)}</span></div>
    <div><Corners cross size={size}/><b>{quote(4,65,66)}</b>
      <GeneralFormula formulas={[tex`\H{a_{ij}}(-1)^{i+j}\B{M_{ij}}`]}/>
    </div>
    <div><GeneralFormula formulas={[
      tex`\dfrac{\R{\Delta_1}}{1}`,tex`\dfrac{\O{\Delta_2}}{\R{\Delta_1}}`,tex`\dfrac{\B{\Delta_3}}{\O{\Delta_2}}`,
      ...(size===4?[tex`\dfrac{\G{\Delta_4}}{\B{\Delta_3}}`]:[]),
    ]}/><b>{quote(4,1290)}</b><span>{quote(4,1291)}</span></div>
  </div>
}

export function CurveKey({formulas}){
  const groups=[
    [tex`\G{\Delta_2>0}`,[
      ['\\Delta_1\\Delta_3<0','Эллипс','oval'],
      ['\\Delta_1\\Delta_3>0','Мнимый эллипс','empty'],
      ['\\Delta_3=0','Точка','point']]],
    [tex`\R{\Delta_2<0}`,[
      ['\\Delta_3\\ne0','Гипербола','crossed'],
      ['\\Delta_3=0','Пересекающиеся прямые','cross']]],
    [tex`\O{\Delta_2=0}`,[
      ['\\Delta_3\\ne0','Парабола','parabola'],
      ['\\Delta_3=0,\\ K<0','Параллельные прямые','pair'],
      ['\\Delta_3=0,\\ K>0','Мнимые параллельные','empty'],
      ['\\Delta_3=0,\\ K=0','Совпавшие прямые','line']]],
  ]
  const drawings={
    oval:'M3 20a21 14 0 1 0 42 0a21 14 0 1 0-42 0',
    empty:'M9 20a15 15 0 1 0 30 0a15 15 0 1 0-30 0M10 36L38 4',
    point:'M23 20h2',crossed:'M4 2Q30 20 4 38M44 2Q18 20 44 38',
    cross:'M5 3L43 37M5 37L43 3',parabola:'M6 3Q24 72 42 3',
    pair:'M14 3V37M34 3V37',line:'M24 3V37',
  }
  return <figure className="curve-key">
    {groups.map(([condition,list],i)=><div key={condition} style={{'--tone':[colors[3],colors[0],colors[1]][i]}}>
      <GeneralFormula formulas={[condition]}/>
      {list.map(([test,label,d])=><div key={label}>
        <svg viewBox="0 0 48 40" aria-hidden="true"><path d={drawings[d]} stroke="currentColor" strokeWidth={d==='point'?7:3} fill="none" strokeLinecap="round"/></svg>
        <GeneralFormula formulas={[test]}/><b>{label}</b>
      </div>)}
    </div>)}
    <figcaption><GeneralFormula formulas={formulas}/></figcaption>
  </figure>
}
