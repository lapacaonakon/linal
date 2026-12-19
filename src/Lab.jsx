import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Axis3d, Maximize2, Minimize2, Minus, Plus, RotateCcw, Rotate3d, SlidersHorizontal } from 'lucide-react'
import { presets, terms, formula } from './quadric'
import { Plot } from './Plot'
import './lab.css'

export function initialLab(id, preset = 0, options=presets[id]) {
  const curve = id === 34
  return {
    preset, coeffs: options[preset][1], curve, flat: false,
    cut: curve ? 2 : -1, offset: 0, side: 0,
    angle: 0.6, tilt: 0.51, zoom: 1,
  }
}

export function Lab({ id, state, change, options=presets[id] }) {
  const drag = useRef(null)
  const [full, setFull] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const { preset, coeffs, cut, offset, side, zoom, curve, flat } = state
  const update = props => change(prev => ({ ...prev, ...props }))
  const magnify = step => update({zoom: Math.max(0.5, Math.min(4,zoom*step))})
  const select = n => { setExpanded(false); change(initialLab(id,n,options)) }
  const edit = (i, value) => {
    if (!Number.isFinite(value)) return
    const next = [...coeffs]
    next[i] = Math.min(100,Math.max(-100,Math.round(value*10000)/10000))
    update({coeffs:next})
  }
  useEffect(() => {
    if (!full) return
    const close = e => { if (e.key === 'Escape') setFull(false) }
    window.addEventListener('keydown',close)
    return () => window.removeEventListener('keydown',close)
  }, [full])
  function rotate(e) {
    if (!drag.current) return
    const {x,y,a,b}=drag.current
    update({angle:a+(e.clientX-x)/110, tilt:Math.max(-1.56,Math.min(1.56,b+(e.clientY-y)/110))})
  }
  const active = curve ? [3,0,1,6,7,9] : [0,1,2,3,4,5,6,7,8,9]
  const parameter=curve && preset===0 && (options[preset][2] || 'α')
  const defaultSet = active.filter(i => coeffs[i] !== 0 || options[preset][1][i] !== 0 || (parameter && i===3))
  const visible = expanded ? active : defaultSet
  const customized = coeffs.some((n,i) => n!==options[preset][1][i])
  const content = <div className={'lab' + (full ? ' lab-full' : '')}>
    <div className="lab-bar">
      <Axis3d size={21}/>
      <select value={preset} aria-label="Выбрать уравнение" onChange={e=>select(+e.target.value)}>
        {options.map(([label],i)=><option key={label} value={i}>{label}{customized && i===preset ? ' · изменено' : ''}</option>)}
      </select>
      <button aria-label="Сбросить параметры" title="Сбросить параметры" onClick={()=>select(preset)}><RotateCcw size={18}/></button>
      <button title={full?'Свернуть':'На весь экран'} aria-label={full?'Свернуть график':'Развернуть график'} onClick={()=>setFull(!full)}>
        {full?<Minimize2 size={18}/>:<Maximize2 size={18}/>}
      </button>
    </div>
    <div className="lab-grid">
      <div className="plot">
        <output className="formula">{formula(coeffs)}</output>
        <Plot state={state}
          onPointerDown={e => {
            if (flat || !e.isPrimary || e.button!==0) return
            e.currentTarget.setPointerCapture(e.pointerId)
            drag.current={x:e.clientX,y:e.clientY,a:state.angle,b:state.tilt}
          }}
          onPointerMove={rotate} onLostPointerCapture={()=>{drag.current=null}}
          onKeyDown={e=>{
            if (flat || !e.key.startsWith('Arrow')) return
            e.preventDefault()
            e.stopPropagation()
            update({angle:state.angle+({ArrowLeft:-.12,ArrowRight:.12}[e.key]||0),
              tilt:Math.max(-1.56,Math.min(1.56,state.tilt+({ArrowUp:.12,ArrowDown:-.12}[e.key]||0)))})
          }}/>
        <div className="plot-footer">
          {curve && <button className="switch-view" onClick={()=>update({flat:!flat,cut:flat?2:-1,side:0,offset:0})}>{flat?'В 3D':'На плоскости'}</button>}
          {!flat && <span><Rotate3d size={16}/> Вращайте мышью или пальцем</span>}
          <button title="Уменьшить" aria-label="Уменьшить" onClick={()=>magnify(1/1.2)}><Minus size={16}/></button>
          <button title="Увеличить" aria-label="Увеличить" onClick={()=>magnify(1.2)}><Plus size={16}/></button>
        </div>
      </div>
      <div className="lab-settings">
        {curve && !flat && <small>Левая часть минус правая задаёт высоту z. Сечение z = 0 показывает кривую.</small>}
        {parameter && <small>Коэффициент при xy равен 2{parameter}.</small>}
        <div className="setting-title">Сечение</div>
        <div className="choice">
          {(flat?['Нет','X','Y']:['Нет','X','Y','Z']).map((label,i)=><button key={label} aria-pressed={cut===i-1}
            onClick={()=>update({cut:i-1,offset:0,side:0})}>{label}</button>)}
        </div>
        {cut>=0 && <>
          <label className="param plane"><b>{'xyz'[cut]}</b>
            <input type="range" value={offset} min="-3" max="3" step=".05" aria-label="Положение сечения" onChange={e=>update({offset:+e.target.value})}/>
            <output>{offset}</output>
          </label>
          {!flat && <div className="choice clipping">
            {['Целиком','xyz'[cut]+' ≤ '+offset,'xyz'[cut]+' ≥ '+offset].map((label,i) => <button aria-pressed={side===[0,1,-1][i]} key={i}
              onClick={()=>update({side:[0,1,-1][i]})}>{label}</button>)}
          </div>}
        </>}
        <div className="setting-title"><SlidersHorizontal size={15}/> Коэффициенты</div>
        <div className="params">
          {visible.map(i=>{
            const param=parameter && i===3
            const label=param?parameter:terms[i]
            const value=coeffs[i]/(param?2:1)
            const bound=param?(options[preset][2]?5:3):Math.max(10,Math.ceil(Math.abs(value)))
            return <label className="param" key={i} title={param?'Коэффициент при xy равен 2'+parameter:label}>
              <b>{label}</b>
              <input type="range" min={-bound} max={bound} step={param?0.05:0.1} value={value}
                aria-label={'Коэффициент '+label} onChange={e=>edit(i,+e.target.value*(param?2:1))}/>
              <input type="number" aria-label={'Значение '+label} step="any" key={value}
                defaultValue={+value.toFixed(4)} onKeyDown={e=>{ if(e.key==='Enter') e.target.blur() }}
                onBlur={e=>{ if(e.target.value!=='' && +e.target.value!==+value.toFixed(4)) edit(i,+e.target.value*(param?2:1))
                  e.target.value=+value.toFixed(4) }}/>
            </label>
          })}
        </div>
        <button className="all-params" onClick={()=>setExpanded(!expanded)}>{expanded?'Только основные':'Все коэффициенты'}</button>
      </div>
    </div>
  </div>
  return full ? createPortal(content,document.body) : content
}
