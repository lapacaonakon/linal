import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chapter4, exampleFor} from '../src/chapter4.js'
import {renderPart} from '../src/flows.js'

test('Все примеры главы оформлены цветом и разбираются KaTeX',()=>{
  for(const example of Object.values(chapter4).flat()){
    if (example.equation) assert.match(renderPart(example.equation),/trace-/)
    for(const part of example.parts){
      if (part.table) {
        assert.equal(part.table.length,7)
        for(const item of part.table) renderPart(item.range)
        continue
      }
      for (const item of part.checks||part.choices||[part]){
        assert.ok(item.picture||part.picture)
        if (item.picture!=='curves') {
          assert.ok(item.formulas.length)
          item.formulas.forEach(renderPart)
        }
        const html=item.steps.flatMap(step=>step.parts.map(piece=>renderPart(piece.formula))).join('')
        assert.match(html,/enclosing trace-[rgbpo]/)
        assert.doesNotMatch(html,/katex-error|#cc0000/)
      }
    }
  }
})

test('3.1. Множители второй строки и знаки разложения',()=>{
  const surface=exampleFor(35,'surface')
  const [a,b,sum]=surface.parts.find(p=>p.label==='Лаплас').steps
  assert.deepEqual([a.contribution,b.contribution],[-7,-1])
  assert.match(a.parts[0].formula,/;h1 x0 x0 x1;/)
  assert.match(b.parts[0].formula,/;x1 x0 x0 h1;/)
  assert.equal(a.parts[1].formula,'M_{21}=v[r1 r3 r0;r0 r1 r2;r1 r2 r5]=\\R{7}')
  assert.equal(b.parts[1].formula,'M_{24}=v[b4 b1 b3;b3 b0 b1;b0 b1 b2]=\\B{-1}')
  assert.match(sum.parts.at(-1).formula,/\\G{-8}/)
  const types=surface.parts.find(p=>p.choices).choices
  assert.equal(new Set(types.map(t=>t.name)).size,17)
  assert.deepEqual(types[5].plot,[1,1,-1,0,0,0,0,0,0,-1])
  assert.deepEqual(types[11].plot,[1,1,0,0,0,0,0,0,-2,0])
  assert.deepEqual(types[13].plot,[1,0,0,0,0,0,0,-2,0,0])
})

test('3.2. Для каждого варианта совпадают корни, подстановки, определители и интервалы',()=>{
  for(const [key,samples] of [['alpha',[-5,-4,-2,0,2,4,5]],['tau',[-5,-4,0,2,3,4,5]]]){
    const {parts}=exampleFor(34,key)
    const {checks}=parts.find(p=>p.checks)
    const {table}=parts.find(p=>p.table)
    assert.deepEqual(checks.map(c=>c.value),samples)
    assert.equal(parts.find(p=>p.label==='9 типов').steps.length,9)
    assert.deepEqual(table.map(c=>c.name),['Гипербола','Мнимые параллельные прямые','Мнимый эллипс','Точка','Эллипс','Парабола','Гипербола'])
    for(const [index,{value:v,d2,d3,range,steps,name}] of checks.entries()){
      assert.equal(d2,16-v*v)
      assert.equal(d3,key==='alpha'?-v*(v+4)||0:-4*(v+4)*(v-2)||0)
      assert.equal(!!(index%2),d2===0||d3===0)
      assert.equal(range.includes('='),!!(index%2))
      assert.equal(steps.at(-1).title,name)
      assert.equal(steps.some(s=>s.title.includes('Якоби')),d2!==0)
      assert.equal(steps.some(s=>s.title.includes('Проверка по K')),v===-4)
    }
  }
})
