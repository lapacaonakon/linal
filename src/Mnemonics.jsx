import React,{useState} from 'react'
import {Model} from './Model'
import {Hub} from './Hub'
import {Fabric} from './Fabric'
import {Cake} from './Cake'
import square from './associations/square-cow.png'
import marble from './associations/marble-cow.png'
import croc from './associations/crocodile.svg'
import {GeneralFormula} from './Flow'
import {quote} from './quotes'
import {CurveKey,Recall} from './Recall'

// Общие формулы меняются вместе с ассоциацией. Числовой пример разбирается в другом слое.
const captions={
  squareCow:[quote(4,15),quote(4,16,17),'Квадратная мраморная корова.'],
  marble:[quote('associations',653),quote('associations',654),'Мраморная корова.'],
  crocodile:['Крокодил и течение','Течение сносит крокодила вдоль берега. Убери снос — останется путь прямо поперёк реки.', 'Крокодил плывёт поперёк реки.'],
  bulldog:['Полка — бульдог — чек',quote(2,242,243), 'Мерки на полке, бульдог и чек.'],
  bulk:[quote(2,1251),quote(2,1252),'Одинаковый товар продаётся оптом.'],
  holes:[quote(2,467),quote(2,468),'Дырки в разъёмах.'],
  zero:[quote(4,117),quote(4,118),'Корова у пустой тарелки.'],
  dolls4:[quote(4,41),quote(4,42,57),'Четыре матрёшки.'],
  dolls3:[quote(4,41),quote(4,42,57,58),'Три матрёшки.'],
  laplace:[quote(4,65,66),quote(4,77,78),'На шахматной доске вырезан крест.'],
  herd:[quote(4,82),quote(4,84),'Четыре матрёшки по возрастанию размера и номера определителя.'],
  tail:[quote(4,101),quote(4,113),'Коровий хвост перелезает через две перекладины.'],
  wedding:[quote(4,126),'','Два обручальных кольца и пара квадратов.'],
  fence:[quote(4,134),quote(4,135),'Три кола разделяют четыре поля, в каждом по корове.'],
  waist:[quote(4,182),'','Градирня, два рожка вершинами и две раздельные чашки.'],
  printer:['Бесконечная печать', 'Если буква исчезла целиком, принтер печатает одну и ту же плоскую фигуру.', 'Принтер печатает трубу кольцо за кольцом.'],
  cakes:[quote('associations',618),quote('associations',619),'Один плоский корж.'],
}
function Curves() {
  const green='var(--basis-y)',rose='var(--basis-x)',gold='var(--or)',blue='var(--basis-z)'
  const images=[
    ['Два плюса замкнули овал','M12 50a48 30 0 1 0 96 0a48 30 0 1 0-96 0',green,'X^2+Y^2=1'],
    ['Минус разорвал овал','M15 14Q78 49 15 86M105 14Q42 49 105 86',rose,'X^2-Y^2=1'],
    ['Один квадрат согнул прямую','M12 12Q60 165 108 12',gold,'X^2=2Y'],
    ['Разность квадратов — крест из двух прямых','M16 15L104 85M16 85L104 15',blue,'X^2-Y^2=0'],
  ]
  return <figure className="curve-memories">{images.map(([caption,d,color,formula])=><div key={caption}>
    <svg viewBox="0 0 120 100" aria-hidden="true"><path d={d} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"/></svg>
    <GeneralFormula formulas={[formula]}/>
    <strong>{caption}</strong>
  </div>)}</figure>
}

const images={squareCow:square,marble,crocodile:croc}
export function Mnemonic({picture,caption,check,formulas,mode,variant,onVariant,overview,slots}) {
  const [photo,set]=useState(false)
  if(picture==='fabric')return <Fabric/>
  if(picture==='ports') return <Hub mode={mode} onVariant={onVariant}/>
  if(picture==='curves') return <Curves/>
  if(picture==='curveKey')return <CurveKey formulas={formulas}/>
  if(picture==='cake'||picture==='cakeTwo'||picture==='height'||(picture==='cakes' && mode!==undefined))
    return <Cake stage={picture} inverse={picture==='cakeTwo'||mode===2} variant={variant} onVariant={onVariant}/>
  const [title,verse,alt]=captions[picture] || [caption,'',caption]
  const dolls=picture==='dolls3'?3:picture==='herd'||picture==='dolls4'?4:0
  const tags=picture==='waist' ? ['+1','0','−1'].map((text,i)=>({
    at:[(i-1)*2.5,-1.25,.75],text:'c = '+text,tone:['basis-y','or','basis-x'][i]
  })) : dolls ? Array.from({length:dolls},(_,i)=>({
    at:[(i-(dolls-1)/2)*1.63,-1.46,.86],tone:['basis-x','or','basis-z','basis-y'][i],text:'Δ'+'₁₂₃₄'[i],
  })) : picture==='bulldog' ? [
    {text:'F',at:[-2.32,-.49,.43],tone:'basis-z'},
    {text:'C',at:[0,-.38,.56],tone:'basis-x'},
    {text:'x′',at:[1.89,.12,.44],tone:'pu'},
  ] : picture==='holes' ? [
    {text:'C ↓',at:[-1.12,0,.57],tone:'basis-x'},
    {text:'D →',at:[1.12,0,.57],tone:'basis-z'},
    {text:slots[0],at:[-1.12,-.95,.4],tone:'basis-x'},
    {text:slots[1],at:[1.12,.95,.4],tone:'basis-x'},
  ] : picture==='cakes' ? [
    {text:'i ↓',at:[-1.39,.25,0],tone:'pu'},
    {text:'j →',at:[0,.25,-1.38],tone:'or'},
  ] : picture==='bulk' ? [
    {text:'C ↓',at:[0,1,.54],tone:'basis-x'},
    {text:'D →',at:[-.97,0,.54],tone:'basis-z'},
  ] : undefined
  const empty=['noHall','empty','noPipe'].includes(picture)
  const isSurface=formulas?.[0]?.includes('Z^2')
  return <><figure className={`mnemonic ${picture}`} data-picture={picture}>
    <div className="figure-art">
      {empty ? <div className="empty-set">∅</div> : photo ?
        <img src={images[picture]} alt={alt} draggable={false}/> :
        <Model kind={picture==='herd'?'dolls4':picture} label={alt} check={check} tags={tags}/>}
      {picture==='herd' && <GeneralFormula formulas={[String.raw`1\quad\R{\Delta_1}\quad\O{\Delta_2}\quad\B{\Delta_3}\quad\G{\Delta_4}`]}/>}
      {picture==='squareCow' && <div className="matrix-key"><b>Коэффициенты</b><GeneralFormula formulas={isSurface?[
        String.raw`\bar A=[{x^2} p{xy/2} p{xz/2} : b{x/2};p{xy/2} y^2 p{yz/2} : b{y/2};p{xz/2} p{yz/2} z^2 : b{z/2};b{x/2} b{y/2} b{z/2} : g{\text{число}}]`
      ]:[String.raw`\bar A=[ra pb : bd;pb oc : be;bd be : gf]`]}/></div>}
      {images[picture] && <button className="toggle-art" aria-pressed={photo} onClick={()=>set(!photo)}>{photo?'3D':'Иллюстрация'}</button>}
    </div>
    <figcaption>
        <strong>{title}</strong>
        {verse && <p>{verse}</p>}
        {slots?<><GeneralFormula formulas={formulas.slice(0,2)}/><GeneralFormula formulas={formulas.slice(2)}/></>:<GeneralFormula formulas={formulas}/>}
        {picture==='holes' && <p>{quote(2,527)}<br/>{quote(2,528)}</p>}
    </figcaption>
  </figure>
  {overview && <Recall size={isSurface||picture==='zero'?4:3} withCow={picture==='zero'}/>}</>
}
