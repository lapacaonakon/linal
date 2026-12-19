import { test } from 'node:test'
import assert from 'node:assert/strict'
import { polynomial, presets, formula } from '../src/quadric.js'
import { axes, cube, roots, section, surface } from '../src/conics.js'

test('Оба корня, двойной корень, линейное уравнение и пустое сечение',()=>{
  assert.deepEqual(roots(1,0,-4).sort((a,b)=>a-b),[-2,2])
  assert.deepEqual(roots(-1,0,4).sort((a,b)=>a-b),[-2,2])
  assert.deepEqual(roots(1,-4,4),[2])
  assert.deepEqual(roots(0,2,-3),[1.5])
  assert.deepEqual(roots(1,0,1),[])
})
test('Точки из канонических уравнений удовлетворяют формулам графиков', () => {
  for (const [id,i,x,y,z] of [
    [34,0,1,0,0], [34,1,2,2,0], [34,2,1,0,0], [34,3,1,-1,0],
    [34,4,-1,2,0], [34,5,0,1,0], [34,6,0,0,0],
    [35,0,2,1,1.5], [35,1,1,1,0], [35,4,0,1,1], [36,0,1,0,Math.sqrt(2)/2],
  ]) assert.ok(Math.abs(polynomial(presets[id][i][1],x,y,z))<1e-10)
  assert.equal(formula(presets[35][0][1]),'x² − y² − 2z = 0')
})

test('Плоские ветви не склеиваются при переходе через асимптоту, точку или пару прямых',()=>{
  const lines=i=>section(presets[34][i][1],axes[2],0).map(part=>part.points)
  const hyperbola=lines(2)
  assert.equal(hyperbola.length,2)
  for(const arc of hyperbola) assert.ok(arc.every(p=>Math.sign(p[0])===Math.sign(arc[0][0])))
  assert.equal(lines(3).length,2)
  assert.equal(lines(4).length,2)
  assert.equal(lines(5).length,1)
  assert.equal(lines(6).length,1)
  assert.equal(lines(6)[0].length,1)
  assert.deepEqual(lines(7),[])
  assert.deepEqual(lines(8),[])
})

test('Все сечения на трёх осях лежат в области и удовлетворяют уравнению',()=>{
  for(const [id,sets] of Object.entries(presets))for(const [name,coeff] of sets){
    const c=coeff.slice()
    if(id==='34') c[8]=-1
    for(let i=0;i<3;i++)for(const h of [-3,-.45,0,1.25,3]){
      for(const {points} of section(c,axes[i],h)){
        for(let k=0;k<points.length;k+=3){
          const p=points[k]
          assert.ok(p.every(t=>Math.abs(t)<3.00001),name)
          assert.ok(Math.abs(p[i]-h)<1e-6,name)
          assert.ok(Math.abs(polynomial(c,...p))<1e-5,name)
          if(k===0)continue
          const mid=p.map((x,j)=>(x+3*points[k-1][j]+3*points[k-2][j]+points[k-3][j])/8)
          assert.ok(Math.abs(polynomial(c,...mid))<.02,name)
        }
      }
    }
  }
})

test('Оба листа замыкаются вдоль видимого края и плоскости отсечения',()=>{
  for(const [id,sets] of Object.entries(presets))for(const [name,coeff] of sets){
    const c=coeff.slice()
    if(id==='34') c[8]=-1
    for(const view of [axes[1],[.48,-.64,.6],[-.8,0,.6]]){
      for(const axis of [-1,0,1,2]) {
        const bounds=cube.map(p=>p.slice())
        if(axis>=0) bounds[1][axis]=.35
        const layers=surface(c,view,bounds)
        const segments=arcs=>arcs.reduce((n,a)=>n+a.length-1,0)
        for(const layer of layers){
          assert.equal(segments(layer.loops),segments(layer.edge),name+' '+axis+' '+view)
          for(const arc of layer.loops)assert.ok(arc[0].every((x,i)=>Math.abs(x-arc.at(-1)[i])<1e-5))
        }
      }
    }
  }
})

test('При касании и совпадении границ остаётся только один контур заливки',()=>{
  const c=presets[34][4][1].slice()
  c[8]=-1
  const view=[.48,-.64,.6]
  for(const min of [[-3,-3,-1],[-2,-3,-3]]) {
    const layers=surface(c,view,[min,[3,3,3]])
    for(const layer of layers){
      assert.equal(layer.loops.length,1)
      const loop=layer.loops[0]
      assert.ok(loop.some(p=>p[2]>2.9))
      assert.ok(loop.some(p=>p[2]<0))
    }
  }
  const tangent=section(c,axes[2],-1)
  assert.equal(tangent.length,1)
  assert.ok(tangent[0].points.every(p=>Math.abs(p[0])<1e-8))
})
