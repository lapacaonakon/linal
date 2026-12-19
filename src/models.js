import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {ParametricGeometry} from 'three/addons/geometries/ParametricGeometry.js'

const ink=0x283342,red=0xf25a5f,blue=0x488ff6,gold=0xfdb945,cream=0xffebc4,mint=0x3fb699,white=0xfff9ed
const v=(x,y,z)=>new T.Vector3(x,y,z)
const tau=2*Math.PI
const pair=[-1,1]
export function sculpture(kind,check) {
  const root=new T.Group()
  const materials=new Map()
  let parent=root
  function item(shape,color,x,y,z) {
    if(!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({
      color,roughness:color===gold?.38:.68,metalness:color===gold?.3:0,side:T.DoubleSide,
    }))
    const mesh=new T.Mesh(shape,materials.get(color))
    mesh.position.set(x,y,z)
    parent.add(mesh)
    return mesh
  }
  function box(x,y,z,w,h,d,color,r=.055) {
    return item(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),color,x,y,z)
  }
  function ball(x,y,z,w,h,d,c){
    const b=item(new T.SphereGeometry(1,18,12),c,x,y,z)
    b.scale.set(w,h,d)
    return b
  }
  function tube(points,r,c) {
    const path=new T.CatmullRomCurve3(points.map(p=>v(...p)))
    return item(new T.TubeGeometry(path,points.length*5,r,8),c,0,0,0)
  }
  const ring=(x,y,z,r,t,c)=>item(new T.TorusGeometry(r,t,10,48),c,x,y,z)
  function group(x,y,z,scale,fn){
    const old=parent
    parent=new T.Group()
    old.add(parent)
    parent.scale.setScalar(scale)
    parent.position.set(x,y,z)
    fn()
    parent=old
  }
  function cow(stone=false,smooth=false,tail=true) {
    const body=stone?0xe4e3e2:cream,accent=stone?0xbabdc3:ink
    const block=(x,y,z,w,h,d,c)=>smooth?ball(x,y,z,w*.62,h*.62,d*.62,c):box(x,y,z,w,h,d,c,.095)
    if(stone) {
      box(0,-1.12,0,3.8,.23,1.85,0xb8b9bc)
      box(0,-.98,0,3.67,.14,1.76,body)
    }
    block(-.24,.15,0,2.36,1.26,1.24,body)
    if(!stone) for(const side of pair)for(const x of [-.8,.36])ball(x,.27,side*.61,.32,.37,.04,ink)
    for(const z of [-.41,.41])for(const x of [-1.02,.53]){
      block(x,-.6,z,.34,.69,.33,body)
      box(x+.03,-.84,z,.37,.22,.36,accent)
    }
    ball(-.7,-.43,0,.47,.25,.47,stone?body:0xffb9a2)
    if(tail) {
      tube([[-1.3,.56,0],[-1.62,.33,.06],[-1.65,-.37,.14]],.064,accent)
      ball(-1.65,-.39,.14,.12,.19,.11,accent)
    }
    group(1.03,.68,.12,1,()=>{
      parent.rotation.y=-.62
      block(0,0,0,1.08,1.12,1.19,body)
      block(.56,-.21,0,.54,.55,1.08,stone?0xd0ceca:0xff9e93)
      for(const s of pair){
        ball(.84,-.15,s*.26,.031,.09,.057,stone?0x777573:ink)
        const eye=smooth?.135:s===1?.22:.181
        ball(.545,.208,s*.33,eye,eye,eye,white)
        ball(.545+eye,.22,s*.315,.04,eye*.56,eye*.53,stone?0x6b6b70:ink)
        ball(.02,.25,s*.7,.17,.175,.34,accent).rotation.x=-s*.38
        const horn=item(new T.ConeGeometry(.153,.49,9),stone?0xc8c4bc:gold,.03,.74,s*.43)
        horn.rotation.x=s*.51
      }
      box(.59,-.492,0,.38,.096,.78,stone?0x676568:ink)
      block(.54,-.57,0,.45,.132,.84,body)
    })
  }
  function quadric(type,scale=1) {
    const skin=(fn,color=0x4aaccf)=>item(new ParametricGeometry((a,b,p)=>p.set(...fn(tau*a,2*b-1).map(x=>x*scale)),54,30),color,0,0,0)
    const cyl=(radius,y,c)=>skin((a,t)=>[radius(t)*Math.sin(a),y(t),radius(t)*Math.cos(a)],c)
    if(type==='tower')cyl(t=>Math.hypot(.57,t),t=>1.44*t)
    if(type==='cones')cyl(t=>Math.abs(t),t=>1.44*t)
    if(type==='cups')for(const s of pair)cyl(t=>(t+1)/2,t=>s*Math.hypot(.37,(t+1)*.6))
    if(type==='pipe')cyl(()=>.83,t=>t*1.3,mint)
    if(type==='dish')cyl(t=>(t+1)*.61,t=>(t+1)**2*.42-.85)
    if(type==='melon')ball(0,0,0,1.48,.86,1,mint)
    if(type==='point')ball(0,0,0,.25,.25,.25,mint)
    if(type==='line')tube([[0,-1,0],[0,1,0]],.032,mint)
    if(type==='walls')for(const s of pair)skin((a,t)=>[s*Math.hypot(.5,a/Math.PI-1),t*1.3,a/Math.PI-1])
    if(type==='chip')skin((a,t)=>[a/Math.PI-1,(a/Math.PI-1)**2-t*t,t],gold)
    if(type==='gutter')skin((a,t)=>[t,t*t-.5,a/Math.PI-1],gold)
    if(type==='book'||type==='hall'||type==='wall')for(const s of type==='wall'?[0]:pair)
      box(type==='hall'?s*.62:0,0,0,.036,2.2,2.3,s<0?mint:blue,0).rotation.y=type==='book'?s*.8:0
  }

  if(kind==='squareCow'||kind==='marble') cow(true,kind==='marble')
  else if(kind==='zero'||kind==='tail') {
    group(-.88,0,0,.73,()=>cow(false,false,kind==='zero'))
    if(kind==='zero'){
      ball(1.34,-.56,.22,.87,.083,.75,white)
      ring(1.34,-.54,.22,.75,.06,gold).rotation.x=Math.PI/2
    } else{
      for(const s of pair)box(1.33,.26+s*.21,.28,1.6,.12,.19,gold)
      tube([[-1.8,.32,0],[-.88,1.49,.16],[.53,1.15,.43],[1.36,.28,.47],[2.21,-.13,.48]],.065,ink)
      ball(2.18,-.14,.48,.14,.21,.13,ink)
    }
  } else if(kind==='fence'){
    box(0,-.58,0,7.78,.16,1.86,mint)
    for(let i=0;i<4;i++) {
      const x=(i-1.5)*1.88
      group(x,-.06,0,.46,()=>{parent.scale.x*=-1;cow()})
      if(i<3){
        box(x+.94,.27,.58,.135,1.55,.14,check===i*2+1?gold:0xb57548)
        item(new T.ConeGeometry(.11,.23,4),gold,x+.94,1.1,.58)
      }
      if(check===2*i)ring(x,-.45,0,.84,.07,gold).rotation.x=Math.PI/2
    }
  } else if(kind==='laplace') {
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const cross=j===1||i===2
      box(i-1.5,1.5-j,cross?.35:0,.97,.97,.25,j===1&&i===2?0xde509c:cross?0xb0afb5:(i+j)%2?ink:cream)
    }
  } else if(kind==='dolls3'||kind==='dolls4'){
    const n=kind==='dolls4'?4:3
    for(let i=0;i<n;i++)group((i-(n-1)/2)*1.63,-1.52,0,.52+i*.18,()=>{
      const c=[red,gold,blue,mint][i]
      const radii=[.58,.69,.77,.8,.78,.71,.6,.46,.51,.53,.48,.37,.21,0]
      item(new T.LatheGeometry(radii.map((r,j)=>new T.Vector2(r,j*.227)),28),c,0,0,0)
      ball(0,2.11,.389,.39,.39,.155,cream)
      for(const s of pair)ball(s*.133,2.18,.536,.045,.057,.033,ink)
      tube([[-.124,2,.53],[0,1.954,.555],[.124,2,.53]],.02,red)
      for(const y of [.36,1.19])ring(0,y,0,y>.8?.704:.744,.038,cream).rotation.x=Math.PI/2
      for(let j=0;j<6;j++)ball(.224*Math.sin(j*tau/6),.8+.224*Math.cos(j*tau/6),.765,.103,.106,.071,white)
      ball(0,.8,.811,.117,.117,.083,gold)
    })
  } else if(kind==='wedding'){
    for(const s of pair){
      box(.96*s,0,0,1.7,1.7,.3,s>0?red:blue)
      ring(s*.41,0,.54,.76,.085,gold).rotation.y=s>.1?.57:0
    }
  } else if(kind==='waist'){
    ;['tower','cones','cups'].forEach((type,i)=>group((i-1)*2.5,0,0,1,()=>quadric(type)))
  } else if(kind==='printer'){
    box(0,-1.4,0,3.6,.22,2.8,ink)
    for(const s of pair)box(s*1.44,0,-.9,.15,3,.15,ink)
    box(0,1.46,-.9,3,.27,.28,ink)
    box(0,1.4,-.42,.55,.35,1.3,gold)
    for(let i=0;i<15;i++)ring(0,-1.17+i*.135,0,.89,.07,mint).rotation.x=Math.PI/2
  } else if(kind==='bulldog'){
    box(-1.51,-.99,0,3.55,.17,1.59,0xaa6639)
    for(const s of pair){
      box(-2.28,-.57+s*.134,0,1.67,.154,.38,s>0?blue:red)
      ball(.46*s,-.61,.17,.23,.39,.32,cream)
      ball(.65*s,.97,0,.24,.41,.19,0x825142).rotation.z=-s*.39
    }
    ball(0,-.24,0,.67,.54,.56,0xce8851)
    box(0,.43,.09,1.63,1.41,1.18,0xbf8151,.43)
    for(const s of pair){
      ball(.36*s,.57,.68,.12,.13,.085,ink)
      ball(.23*s,.21,.71,.36,.34,.24,cream)
      ball(.39*s,.99,.49,.23,.13,.12,0x825142)
    }
    ball(0,.365,.98,.217,.15,.088,ink)
    box(1.86,.17,.32,1.21,2.02,.12,white)
    for(let i=0;i<6;i++)box(1.79,.84-i*.26,.4,i%2?.6:.84,.06,.04,i===1?red:ink)
  } else if(kind==='fabric'){
    const fabric=item(new T.CylinderGeometry(.66,.66,2.45,48),blue,-.63,.35,-.4)
    fabric.rotation.z=Math.PI/2
    box(-.64,-.28,.38,2.4,.07,1.57,blue)
    box(-.64,-.18,1,2.56,.105,.42,gold)
    const ticks=check?2:200
    for(let i=0;i<=ticks;i++)box(-1.84+i*2.4/ticks,-.118,1.08,check?.032:i%10?.003:.012,.017,i%10?.127:.27,ink,0)
    box(1.32,.35,.36,1.08,1.49,.16,red).rotation.z=.13
    tube([[.37,.87,-.38],[1.04,1.32,-.13],[1.2,.94,.5]],.036,cream)
    box(1.31,.32,.52,.082,.76,.09,cream)
    ring(1.48,.49,.52,.205,.043,cream)
    box(1.36,.16,.52,.5,.076,.09,cream)
  } else if(kind==='cakes'){
    for(const x of pair)for(const z of pair){
      box(x*.55,0,z*.55,1.04,.45,1.04,0xb26544)
      box(x*.55,.02,z*.55,1.05,.09,1.05,cream)
      box(x*.55,.24,z*.55,1.04,.09,1.04,0xf8bda7)
      ball(x*.55,.36,z*.55,.1,.115,.1,red)
    }
  } else if(kind==='bulk'){
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      box(i-1,1-j,0,.94,.92,.94,0xd69a62)
      box(i-1,1-j,.485,.83,.25,.045,j===1?blue:cream)
      box(i-1,1-j,.515,.18,.91,.051,i===1?red:gold)
    }
  } else if(kind==='holes'){
    for(const s of pair){
      box(1.12*s,0,0,1.83,1.56,.87,ink)
      box(1.12*s,0,.46,1.46,1.2,.06,s<0?red:blue)
      box(1.12*s,0,.51,1.22,.92,.08,0x17191c)
      for(let i=0;i<8;i++)box(1.12*s-.47+i*.134,-.29,.57,.062,.25,.061,gold)
      box(1.12*s,s*.95,.19,1.15,.31,.4,red)
    }
  } else if(kind==='crocodile'){
    box(0,-.59,0,5,.13,2.96,0x4786bd)
    for(const s of pair){
      ball(s*.26,-.32,s*.82,.22,.06,.23,0x9bc78e)
      ball(.8,.36,s*.34,.27,.25,.234,mint)
      ball(.85,.42,s*.49,.106,.142,.11,ink)
    }
    ball(-.31,-.07,0,1.34,.49,.56,0x439d7e)
    box(1.23,-.03,0,1.52,.53,.95,mint,.2)
    for(let i=0;i<6;i++)item(new T.ConeGeometry(.153,.33,4),0xb8d661,-1.16+.26*i,.37,0)
    tube([[-1.26,.02,0],[-1.75,0,.23],[-2.25,-.13,.01]],.152,mint)
  } else quadric(kind)
  return root
}
