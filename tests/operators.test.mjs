import test from 'node:test'
import assert from 'node:assert/strict'
import {practice,findExample} from '../src/practice.js'
import {renderPart} from '../src/flows.js'

// Читаем A, Q и B из тех же формул, которые видны на странице.
function matrix(formula){
  const [prefix,body]=formula.split(/[\[\]]/)
  const factor=prefix.endsWith('\\tfrac12')?.5:prefix.endsWith('\\tfrac1{\\sqrt2}')?1/Math.SQRT2:1
  return body.split(';').map(row=>row.split(' ').map(cell=>{
    const number=cell.replace(/^[rgbpo]/,'').replace('\\sqrt2',Math.SQRT2)
    return factor*Number(number)
  }))
}
const transpose=a=>a[0].map((_,j)=>a.map(row=>row[j]))
const multiply=(a,b)=>a.map(row=>transpose(b).map(col=>row.reduce((s,x,i)=>s+x*col[i],0)))
const identity=n=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>Number(i===j)))
function close(a,b){
  assert.deepEqual(a.map(row=>row.length),b.map(row=>row.length))
  a.forEach((row,i)=>row.forEach((x,j)=>assert.ok(Math.abs(x-b[i][j])<1e-12,
    '('+(i+1)+', '+(j+1)+') '+x+' ≠ '+b[i][j])))
}
function det(a){
  if(a.length===1)return a[0][0]
  return a[0].reduce((sum,x,j)=>sum+(-1)**j*x*det(a.slice(1).map(row=>row.filter((_,k)=>j!==k))),0)
}

test('Задачи по ортогональным операторам доступны по темам',()=>{
  for(const id of [17,18,19,20]){
    assert.deepEqual(practice[id].map(item=>item.short).sort(),id===19?['1572']:['1572','1577'])
    for(const item of practice[id]){
      assert.equal(findExample(id,item.id+'-2'),item)
      assert.ok(item.name.startsWith(item.short))
      renderPart(item.matrix)
      for(const part of item.parts){
        part.formulas.forEach(renderPart)
        for(const step of part.steps) for(const {formula} of step.parts) renderPart(formula)
      }
    }
  }
})
for(const item of practice[17]){
  test('№ '+item.short+' · ортогональность, спектр, образы всех векторов и угол поворота',()=>{
    const a=matrix(item.matrix)
    const formulas=item.parts.at(-1).steps.flatMap(s=>s.parts.map(p=>p.formula))
    const q=matrix(formulas.find(f=>f.startsWith('Q=')&&f.includes('[')))
    const b=matrix(formulas.find(f=>f.startsWith('B=[')))
    const n=item.short==='1572'?3:4
    const e=identity(n)
    close(multiply(transpose(a),a),e)
    close(multiply(transpose(q),q),e)
    close(multiply(a,q),multiply(q,b))
    close(multiply(transpose(q),multiply(a,q)),b)
    const [i,j]=item.plane.map(k=>k-1)
    close([[b[i][i],b[i][j]],[b[j][i],b[j][j]]],[[0,1],[-1,0]])
    for(const t of [-2,-1,0,1,2]){
      const value=det(a.map((row,i)=>row.map((x,j)=>x-t*e[i][j])))
      const expected=n===3?(1-t)*(t*t+1):t**4-1
      assert.ok(Math.abs(value-expected)<1e-12)
    }
  })
}
