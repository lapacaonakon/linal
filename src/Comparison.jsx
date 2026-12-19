import './comparison.css'
import React, { useRef, useState } from 'react'
import { ArrowLeftRight, GalleryHorizontalEnd, ListChecks, ChevronsLeftRight } from 'lucide-react'

export function Comparison({illustration,calculation,stage,demoLabel='Графическая демонстрация'}) {
  const [position,setPosition]=useState(illustration ? 100 : 0)
  const [swapped,setSwapped]=useState(false)
  const frame=useRef(null)
  const demoWidth=swapped ? 100-position : position

  function move(e) {
    const { left, width }=frame.current.getBoundingClientRect()
    setPosition(Math.max(0, Math.min(100, Math.round(100*(e.clientX-left)/width))))
  }
  function grab(e) {
    if (!e.isPrimary || e.button!==0 || e.target.closest('input,button,select,textarea,a,[data-rotate],.flow .enclosing')) return
    if (demoWidth===0 && e.target.closest('.steps-window')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    if (!e.target.closest('.separator')) move(e)
  }
  const showDemo=()=>setPosition(swapped?0:100)
  const showSteps=()=>setPosition(swapped?100:0)
  const demoButton=<button aria-pressed={demoWidth===100} onClick={showDemo}>
    <GalleryHorizontalEnd size={16}/>{demoLabel}
  </button>
  const stepsButton=<button aria-pressed={demoWidth===0} onClick={showSteps}>
    <ListChecks size={17}/>Алгоритм
  </button>

  return <div className="comparison">
    <div className="compare-tabs">
      {swapped ? stepsButton : demoButton}
      <div className="compare-actions">
        <button aria-pressed={position===50} onClick={()=>setPosition(50)} aria-label="Показать обе части" title="По центру">50 / 50</button>
        <button title="Поменять местами" aria-label="Поменять местами" onClick={()=>setSwapped(!swapped)}>
          <ArrowLeftRight size={16}/>
        </button>
      </div>
      {swapped ? demoButton : stepsButton}
    </div>
    <div ref={frame} className="comparison-frame" style={{'--pos':position+'%'}}
      onPointerDown={grab}
      onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)) move(e)}}>
      <div className={'demo-window '+(swapped?'clip-right':'clip-left')} inert={demoWidth===0}>
        <div className="demo-content">{illustration}</div>
      </div>
      <div key={stage} className={'steps-window '+(swapped?'clip-left':'clip-right')} inert={demoWidth===100}>
        {calculation}
      </div>
      <div className="separator" role="slider" tabIndex={0} aria-label="Граница сравнения"
        aria-valuenow={position} aria-valuemin={0} aria-valuemax={100}
        aria-valuetext={demoWidth+'% демонстрации, '+(100-demoWidth)+'% алгоритма'}
        onKeyDown={e=>{
          if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return
          e.preventDefault()
          e.stopPropagation()
          setPosition(e.key==='Home'?0:e.key==='End'?100:Math.max(0,Math.min(100,position+(e.key==='ArrowLeft'?-5:5))))
        }}>
        <span><ChevronsLeftRight size={22}/></span>
      </div>
    </div>
  </div>
}
