import { polynomial } from './quadric.js'

export const axes=[[1,0,0],[0,1,0],[0,0,1]]
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k]
const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>mul(a,1/Math.sqrt(dot(a,a)))
const zero=[0,0,0], eps=1e-9
export const cube=[[-3,-3,-3],[3,3,3]]
const inside=(p,bounds)=>p.every((x,i)=>x>=bounds[0][i]-eps && x<=bounds[1][i]+eps)

export function roots(a,b,c) {
  if(Math.abs(a)<1e-12) return Math.abs(b)<1e-12?[]:[-c/b]
  const d=b*b-4*a*c
  if(Math.abs(d)<=1e-13*(b*b+Math.abs(4*a*c))) return [-b/(2*a)]
  if(d<0) return []
  const q=-.5*(b+Math.sign(b||1)*Math.sqrt(d))
  return [q/a,c/q]
}

// Произведение симметричной матрицы квадратичной части на вектор.
function product(c,[x,y,z]) {
  return [c[0]*x+(c[3]*y+c[4]*z)/2,
          c[1]*y+(c[3]*x+c[5]*z)/2,
          c[2]*z+(c[4]*x+c[5]*y)/2]
}

function line(p,d) {
  const dir=unit(d)
  return [add(p,dir,-dot(p,dir)), dir,zero,0]
}

// Сечение плоскостью n·p = h. В её собственных осях смешанный член
// исчезает. Каждая ветвь имеет вид (P + Qt + Rt²) / (1 + wt²).
function branches(c,n,h) {
  const origin=mul(n,h)
  const i=Math.abs(n[2])<.8?2:0
  const ex=unit(cross(n,axes[i])), ey=cross(n,ex)
  const column=product(c,ex)
  const angle=.5*Math.atan2(2*dot(column,ey),dot(column,ex)-dot(product(c,ey),ey))
  let u=add(mul(ex,Math.cos(angle)),ey,Math.sin(angle)), v=cross(n,u)
  let a=dot(product(c,u),u), b=dot(product(c,v),v)
  if(Math.abs(a)<Math.abs(b)) {
    ;[a,b]=[b,a]
    ;[u,v]=[v,u]
  }
  const g=add(mul(product(c,origin),2),c.slice(6,9))
  const d=dot(g,u), e=dot(g,v), f=polynomial(c,...origin)
  if(Math.abs(a)<eps) {
    const l=d*d+e*e
    if(l<eps*eps) return []
    return [line(add(origin,add(mul(u,d),v,e),-f/l),add(mul(u,e),v,-d))]
  }
  if(Math.abs(b)<eps) {
    if(Math.abs(e)<eps) return roots(a,d,f).map(x=>line(add(origin,u,x),v))
    return [[add(origin,v,-f/e), add(u,v,-d/e),mul(v,-a/e),0]]
  }
  const center=add(add(origin,u,-d/(2*a)),v,-e/(2*b))
  const level=d*d/(4*a)+e*e/(4*b)-f
  if(Math.abs(level)<eps) {
    if(a*b<0) return [-1,1].map(s=>line(center,add(u,v,s*Math.sqrt(-a/b))))
    return [[center,zero,zero,0]]
  }
  if(level/a<0) {
    if(level/b<0) return []
    ;[a,b]=[b,a]
    ;[u,v]=[v,u]
  }
  const w=a*b>0?1:-1
  const x=mul(u,Math.sqrt(level/a)), y=mul(v,2*Math.sqrt(Math.abs(level/b)))
  return [-1,1].map(s=>[add(center,x,s),y,mul(add(center,x,-s),w),w])
}

// Кубические кривые Безье с точными касательными. При большой кривизне
// делим дугу, пока погрешность не станет меньше допуска в единицах модели.
function bezier(point,velocity,lo,hi,tolerance) {
  const result=[point(lo)]
  function append(t0,t1,p,q,depth) {
    const dt=(t1-t0)/3
    const a=add(p,velocity(t0),dt), b=add(q,velocity(t1),-dt)
    const mid=(t0+t1)/2, r=point(mid)
    const error=r.some((x,i)=>Math.abs(x-(p[i]+3*a[i]+3*b[i]+q[i])/8)>tolerance)
    if(error && depth<18) {
      append(t0,mid,p,r,depth+1)
      append(mid,t1,r,q,depth+1)
    } else result.push(a,b,q)
  }
  append(lo,hi,result[0],point(hi),0)
  return result
}

export function section(c,n,h,bounds=cube,divide=null,tolerance=.0001) {
  const parts=[]
  for(const [P,Q,R,w] of branches(c,n,h)) {
    if(!dot(Q,Q) && !dot(R,R)) {
      if(inside(P,bounds)) parts.push({points:[P],front:true})
      continue
    }
    const point=t=>mul(add(add(P,Q,t),R,t*t),1/(1+w*t*t))
    const velocity=t=>mul(add(add(Q,R,2*t),point(t),-2*w*t),1/(1+w*t*t))
    // У эллипса и гиперболы берём две половины на [-1,1].
    // Для прямой и параболы |t| не превосходит радиуса описанной сферы.
    const limit=w?1:6
    const ticks=[-limit,limit]
    function split(a,b,c) {
      for(const t of roots(a,b,c)) if(t>-limit && t<limit) ticks.push(t)
    }
    for(const face of bounds) for(let i=0;i<3;i++) split(R[i]-w*face[i],Q[i],P[i]-face[i])
    if(divide) {
      const {normal,offset}=divide
      split(dot(normal,R)-w*offset,dot(normal,Q),dot(normal,P)-offset)
    }
    ticks.sort((a,b)=>a-b)
    for(let j=1;j<ticks.length;j++) {
      const lo=ticks[j-1],hi=ticks[j]
      if(hi-lo<1e-11) continue
      const mid=point((lo+hi)/2)
      if(!inside(mid,bounds)) continue
      const front=!divide || dot(divide.normal,mid)>=divide.offset-eps
      const points=bezier(point,velocity,lo,hi,tolerance)
      parts.push({points,front})
    }
  }
  return parts
}

const same=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<1e-5)

// Если плоскость касается поверхности вдоль прямой, эта прямая
// остаётся линией сечения, но не разрезает заливку поверхности.
function tangent(c,p,i) {
  const g=add(mul(product(c,p),2),c.slice(6,9))
  return Math.abs(g[i])>eps && g.every((v,j)=>j===i || Math.abs(v)<eps)
}

function sameEdge(a,b) {
  if(a.length!==b.length) return false
  return a.every((p,i)=>same(p,b[i])) || a.every((p,i)=>same(p,b.at(-1-i)))
}

// Граница листа состоит из сечений шестью гранями и линии касания
// лучей зрения. Соединяем концы в пространстве до проецирования в SVG.
export function joinEdges(edges) {
  const pending=edges.filter(e=>e.length>1)
  const loops=[]
  while(pending.length) {
    const loop=pending.pop().slice()
    while(!same(loop[0],loop.at(-1))) {
      const p=loop.at(-1)
      const i=pending.findIndex(e=>same(p,e[0]) || same(p,e.at(-1)))
      if(i<0) break
      const [next]=pending.splice(i,1)
      if(same(p,next[0])) loop.push(...next.slice(1))
      else loop.push(...next.slice(0,-1).reverse())
    }
    if(same(loop[0],loop.at(-1))) loops.push(loop)
  }
  return loops
}

export function surface(c,view,bounds=cube,tolerance=.0001) {
  const layers=[0,1].map(()=>({edge:[],grid:[],levels:[]}))
  if(bounds[0].some((a,i)=>a>=bounds[1][i])) return []
  // Из двух корней на луче ближний имеет производную того же знака,
  // что и старший коэффициент. Так скрытые линии уходят под передний лист.
  const an=product(c,view), sign=dot(an,view)<0?-1:1
  const normal=mul(an,2*sign), offset=-sign*dot(c.slice(6,9),view)
  const length=Math.sqrt(dot(normal,normal))
  // При касании грани куба её дуга уже входит в контур. Повторная
  // отрисовка той же дуги могла бы оставить незамкнутый путь.
  let low=0, high=0
  for(let i=0;i<3;i++){
    low+=normal[i]*bounds[+(normal[i]<0)][i]
    high+=normal[i]*bounds[+(normal[i]>0)][i]
  }
  const divide=length>eps && low+eps<offset && high-eps>offset ? {normal,offset}:null
  if(divide) {
    for(const {points} of section(c,mul(normal,1/length),offset/length,bounds,null,tolerance)) {
      if(points.length===1) continue
      for(const layer of layers) layer.edge.push(points)
    }
  }
  for(let i=0;i<3;i++) {
    const min=bounds[0][i], max=bounds[1][i]
    const cuts=[min,max]
    for(let k=-5;k<=5;k++) if(k/2>min && k/2<max) cuts.push(k/2)
    for(const value of cuts) {
      const type=value===min || value===max?'edge':i===2?'levels':'grid'
      for(const {points,front} of section(c,axes[i],value,bounds,divide,tolerance)) {
        if(points.length===1) continue
        const paths=layers[+front][type]
        if(type==='edge') {
          if(points.every(p=>tangent(c,p,i))) continue
          // Две грани могут содержать одну и ту же образующую.
          if(paths.some(other=>sameEdge(points,other))) continue
        }
        paths.push(points)
      }
    }
  }
  return layers.map(layer=>({...layer,loops:joinEdges(layer.edge)}))
}
