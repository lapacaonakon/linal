import test from 'node:test'
import assert from 'node:assert/strict'
import { blocks, criteria, parseStatus, applyChanges, average } from '../src/progress.js'

test('Все вопросы встречаются по одному разу, коды критериев уникальны',()=>{
  assert.equal(blocks.length,17)
  assert.deepEqual(blocks.flatMap(b=>b[2]).sort((a,b)=>a-b),Array.from({length:36},(_,i)=>i+1))
  assert.equal(new Set(criteria.map(c=>c[0])).size,10)
})

test('Текст тетради отделяется от команды, пропуски не равны нулю',()=>{
  const draft='Конспект\nОбычный / текст'
  assert.equal(parseStatus(draft),null)
  const cmd=parseStatus(draft+'\n/ status\n- 05 П2 80/60\n- 05 статус Решено\n- 16 Д2 0%\n')
  assert.equal(cmd.notes,draft)
  const before={5:{О1:[10,null]},16:{Д2:[99,37]}}
  const report=applyChanges(before,cmd.changes)
  assert.deepEqual(report,{5:{О1:[10,null],П2:[80,60],note:'Решено'},16:{Д2:[0,37]}})
  assert.deepEqual(before,{5:{О1:[10,null]},16:{Д2:[99,37]}})
  assert.equal(average([null,undefined]),null)
  assert.equal(average([null,0,80]),40)
  const patch=parseStatus('/status\n- 05 П2 -/20\n- 05 статус ?\n- 16 Д2 ?/?')
  assert.deepEqual(applyChanges(report,patch.changes),{5:{О1:[10,null],П2:[80,20]}})
  assert.deepEqual(applyChanges({},parseStatus('/ status\n- 36 П3 -/42').changes),{36:{П3:[null,42]}})
})

test('При любой ошибке команда не выдаёт частичных изменений',()=>{
  for (const bad of ['- 00 П2 33','- 37 П2 33','- 02 П2 101','- 03 П1 0/0/0',
      '- 01 п2 44','- 02 Д5 0','- 02 П1 -/-','текст','- 02 П3 1.5','- 02 П3 1/']){
    const cmd=parseStatus('/status\n- 01 П2 0/0\n'+bad)
    assert.match(cmd.error,/Строка 3/)
    assert.equal(cmd.changes,undefined)
  }
})
