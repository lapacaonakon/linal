import React,{useState} from 'react'
import {GeneralFormula} from './Flow'
import {Model} from './Model'
import {quote} from './quotes'
import {fabricTable,indexFormulas} from './chapter2'
import fighters from './associations/counter-strike.png'
import {Markdown} from './materials'

const tex=String.raw
function Team({contra=false}) {
  return <div className={'team '+(contra?'contra':'coop')}>
    <span className="fighter"><img src={fighters} draggable={false} alt={contra?'Спецназ Counter-Strike':'Боец в красном'}/></span>
    <div>
      <small>{contra?'Counter-Strike':'CO-OP'}</small>
      <b>{quote(2,contra?131:132)}</b>
      <GeneralFormula formulas={contra?[tex`\B{t^i\to D=C^{-1}}`]:[tex`\R{t_j\to C^T}`]}/>
      <GeneralFormula formulas={contra?indexFormulas.slice(0,1):indexFormulas.slice(1)}/>
    </div>
  </div>
}

export function Fabric(){
  const [metre,set]=useState(true)
  const tags=[
    {at:[-.67,.57,.14],tone:'basis-z',text:metre?'x′ = Dx = 2 мерки':'x = 200 мерок'},
    {at:[1.4,.22,.67],tone:'basis-x',text:metre?'f′ = fC = 500 ₽':'f = 5 ₽'},
    {at:[-.62,-.34,1.21],tone:'or',text:metre?'e′ = eC = 100 см':'e = 1 см'},
  ]
  return <figure className="mnemonic fabric" data-picture="fabric">
    <figcaption><Team contra/><Team/></figcaption>
    <div className="swatch">
      <strong>{quote(2,133)}</strong>
      <div className="model-modes" role="group" aria-label="Мерка">
        <button aria-pressed={!metre} onClick={()=>set(false)}>1 см</button>
        <button aria-label="Изменить мерку" onClick={()=>set(!metre)}>C = 100 →</button>
        <button aria-pressed={metre} onClick={()=>set(true)}>1 м</button>
      </div>
      <Model kind="fabric" label="Рулон ткани, мерка и ценник" check={metre} tags={tags}/>
      <output>{metre?'2 × 500 ₽':'200 × 5 ₽'} = 1000 ₽</output>
    </div>
  </figure>
}

export function FabricExample(){
  return <div className="fabric-example">
    <div className="bill">
      <GeneralFormula formulas={[tex`e'=e\O C`,tex`\O{C=100}`,tex`\B{D=\tfrac1{100}}`]}/>
      <Markdown text={fabricTable}/>
      <GeneralFormula formulas={[tex`\B{200}\cdot\R5=\B2\cdot\R{500}=1000\ \text{₽}`]}/>
    </div>
    <div className="bill-rules">
      <div className="contra">
        <b>Количество мерок</b>
        <GeneralFormula formulas={[...indexFormulas.slice(0,1),tex`x'=\dfrac{200}{\O{100}}=\B2`]}/>
      </div>
      <div className="coop">
        <b>Цена одной мерки</b>
        <GeneralFormula formulas={[...indexFormulas.slice(1),tex`f'=5\cdot\O{100}=\R{500}\ \text{₽}`]}/>
      </div>
    </div>
  </div>
}
