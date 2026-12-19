import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, globSync, readFileSync } from 'node:fs'
import { indexLectures, extract, typeset } from '../src/notes.js'
import { questions } from '../src/questions.js'
import { practice } from '../src/practice.js'
import {fragment, handoutHTML} from '../src/handout.js'
import {renderPart} from '../src/flows.js'

const entries = (mask, fn) => Object.fromEntries(globSync(mask).map(f => [f, fn(f)]))
const notes = entries('lectures/*/notes.md', f => readFileSync(f, 'utf8'))
const images = entries('lectures/*/assets/*.jpg', f => f)
const pages = indexLectures(notes, images)

test('Нумерация и текст страниц одинаковы с локальными снимками и без них', () => {
  assert.equal(Object.keys(pages).length, 75)
  assert.equal(Object.values(pages).filter(p=>p.date).length,70)
  const published = indexLectures(notes,{})
  for (const page of Object.values(pages)) {
    assert.deepEqual(published[page.id],{...page,image:undefined})
    assert.doesNotMatch(page.blocks.join('\n'),/!\[.*\]\(assets\//)
    if (page.image) assert.ok(page.image.endsWith('/'+page.number.padStart(4,'0')+'.jpg'))
  }
})
test('36 вопросов, все ссылки и формулы разрешаются', () => {
  assert.deepEqual(questions.map(q => q.id), Array.from({length: 36}, (_, i) => i + 1))
  const used = new Set()
  for (const q of questions) {
    for (const ref of [q.definitions, q.statement, q.proof, q.examples]) {
      for (const {page, text} of extract(pages, ref)) {
        used.add(page.id)
        const html = typeset(text)
        assert.ok(!html.includes('MATHPLACEHOLDER'), ref)
        assert.ok(!html.includes('$'), ref)
      }
    }
  }
  assert.equal(used.size,57)
  for (let n=1; n<=5; n++) assert.ok(used.has('orthogonal.'+n))
  for (const page of Object.values(pages)) assert.doesNotThrow(()=>typeset(page.blocks.join('\n\n')))
})

const original=existsSync('practice/chapter2.md') && Object.fromEntries([2,4,'associations'].map(ch=>[ch,
  readFileSync('practice/'+(typeof ch==='number'?'chapter'+ch:ch)+'.md','utf8')
]))

test('Целые главы сохраняют все формулы и таблицы исходников',{skip:!original},()=>{
  for (const [chapter,count,tables] of [[2,262,15],[4,261,22],['associations',105,13]]){
    const html=handoutHTML(original[chapter])
    assert.equal(html.match(/class="katex"/g).length,count)
    assert.equal(html.match(/<table>/g).length,tables)
    assert.doesNotMatch(html,/FORMULAINHANDOUT|katex-error|\\\[|\\\]/)
  }
})

test('Ассоциации и алгоритмы привязаны к фрагментам присланных глав',()=>{
  assert.equal(practice[31],undefined)
  for (const [id,examples] of Object.entries(practice)){
    for (const {chapter,parts} of examples) for (const part of parts){
      if(id==='5'){assert.equal(part.picture,'crocodile');continue}
      if(chapter==='operators'){
        assert.ok(part.steps.length && part.formulas.length && part.caption)
        continue
      }
      assert.ok(part.association)
      if(id!=='36')assert.ok(part.algorithm)
      for (const key of ['association','algorithm','extra']){
        if(!original || !part[key])continue
        const doc=original[key==='extra'?'associations':chapter]
        const text=fragment(doc,part[key])
        assert.ok(text.length>0)
        assert.equal(text.split('```').length%2,1)
        assert.doesNotMatch(handoutHTML(text,key==='algorithm' && chapter===2),/FORMULAINHANDOUT|katex-error|\\\[|\\\]/)
      }
      part.formulas?.forEach(renderPart)
    }
  }
})

test('В формулах Якоби свободное слагаемое следует за последним квадратом',()=>{
  for(const [id,n] of [[34,2],[35,3]]){
    const [sum,condition]=practice[id][0].parts[0].formulas
    assert.equal(sum.split('dfrac').length-1,n+1)
    assert.equal(sum.split('^2').length-1,n)
    assert.ok(sum.includes('Delta_'+(n+1)))
    assert.ok(condition.includes('Delta_0=1'))
    assert.ok(condition.includes('ne 0'))
  }
})

test('Индексы задают минор и знак, значение элемента умножает алгебраическое дополнение', async()=>{
  const {minorStep,parseFlows,renderPart}=await import('../src/flows.js')
  const m=[[1,2,-5],[2,4,-10],[-5,-10,16]]
  const step=minorStep(m,1,2,'G')
  assert.equal(step.parts[0].formula,'[x1 h2 x-5;g2 x4 g-10;g-5 x-10 g16]')
  assert.equal(step.parts[1].formula,'M_{12}=v[g2 g-10;g-5 g16]=\\G{32-50}')
  assert.equal(step.term,'-\\H{2}\\cdot\\G{(32-50)}')
  assert.equal(step.contribution,36)
  assert.match(renderPart(step.parts[0].formula),/enclosing trace-h/)
  const changed=minorStep([[1,3,-5],...m.slice(1)],1,2,'G')
  assert.deepEqual(changed.parts[1],step.parts[1])
  assert.equal(changed.contribution,54)
  const moved=minorStep(m,2,2,'G')
  assert.equal(moved.parts[1].formula,'M_{22}=v[g1 g-5;g-5 g16]=\\G{16-25}')
  assert.equal(moved.term,'+\\H{4}\\cdot\\G{(16-25)}')
  assert.equal(moved.contribution,-36)
  const expansion=parseFlows('@1214.2\n@minors')['1214.2']
  assert.match(expansion[3].parts[0].formula,/=0$/)
})

test('Все тензорные схемы используют числа и цвета, КО и КОНТРА относятся к меркам',async()=>{
  const {tensorSteps}=await import('../src/tensorSteps.js')
  const {tensorVariant,fabricTable}=await import('../src/chapter2.js')
  for(const [name,steps] of Object.entries(tensorSteps)){
    const html=steps.flatMap(({parts})=>parts.map(p=>renderPart(p.formula))).join('')
    assert.match(html,/trace-[rgbpo]/,name)
    assert.match(html,/\d/,name)
  }
  for(const {parts} of practice[27].filter(item=>item.id!=='cell')){
    const [ports,coop]=parts
    const source=fabricTable
    if(original) assert.equal(fragment(original[2],coop.algorithm),source)
    assert.match(source,/Количество мерок \| 200 \| 2/)
    assert.match(source,/Цена одной мерки \| 5 ₽ \| 500 ₽/)
    assert.doesNotMatch(source,/корж|торт/iu)
    for(const i of [0,1,2])assert.equal(tensorVariant(ports,i).steps,tensorSteps['ports'+i])
    for(const [i,key] of [[3,'cut'],[4,'layers'],[5,'height']]){
      if(!parts[i])continue
      assert.equal(tensorVariant(parts[i],0).steps,tensorSteps[key+'1'])
      assert.equal(tensorVariant(parts[i],2).steps,tensorSteps[key+'2'])
      const side=tensorVariant(parts[i],1)
      assert.equal(side.steps,tensorSteps.side)
      if(original) assert.match(fragment(original[side.source],side.algorithm),/вертикальный кусок/)
    }
  }
})
