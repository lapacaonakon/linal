import React,{useLayoutEffect,useRef} from 'react'
import {RotateCcw} from 'lucide-react'
import * as T from 'three'
import {SVGRenderer} from 'three/addons/renderers/SVGRenderer.js'
import {sculpture} from './models'

// На странице открыт один алгоритм. Один контекст на все ракурсы и темы.
let renderer
function getRenderer(){
  if(!renderer){
    const canvas=document.createElement('canvas')
    const context=canvas.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true})
    renderer=context?new T.WebGLRenderer({canvas,context,alpha:true,antialias:true}):new SVGRenderer()
    if(!context)renderer.setPrecision(2)
  }
  return renderer
}

export function Model({kind,label,check,tags=[]}){
  const host=useRef(),reset=useRef(),pins=useRef()
  useLayoutEffect(()=>{
    const node=host.current,render=getRenderer()
    const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,80)
    const model=sculpture(kind,check)
    const bounds=new T.Box3().setFromObject(model)
    const size=bounds.getSize(new T.Vector3())
    const center=bounds.getCenter(new T.Vector3())
    model.position.sub(center)
    const targets=tags.map(({at})=>new T.Vector3(...at).sub(center))
    const pivot=new T.Group()
    pivot.add(model)
    scene.add(pivot)
    const key=new T.DirectionalLight(0xfff5e7,2.22)
    key.position.set(3,7,5)
    const rim=new T.DirectionalLight(0xcdeaff,1.7)
    rim.position.set(-5,2,-3)
    scene.add(new T.HemisphereLight(0xffffff,0xb3b0c8,1.66),key,rim)
    node.append(render.domElement)
    camera.position.z=30
    let yaw,pitch,start,frame
    function draw(){
      const {clientWidth:w,clientHeight:h}=node
      if(!w||!h)return
      pivot.rotation.set(pitch,yaw,0,'XYZ')
      pivot.updateMatrix()
      const r=pivot.matrix.elements
      const span=i=>Math.abs(r[i])*size.x+Math.abs(r[4+i])*size.y+Math.abs(r[8+i])*size.z
      const half=.535*Math.max(size.x*h/w,size.y+size.z*.35,span(0)*h/w,span(1))
      camera.left=-half*w/h;camera.right=-camera.left
      camera.top=half;camera.bottom=-half
      camera.updateProjectionMatrix()
      render.render(scene,camera)
      targets.forEach((p,i)=>{
        const pin=pins.current.children[i]
        const {x,y}=p.clone().applyMatrix4(pivot.matrix).project(camera)
        const keep=(n,r,limit)=>Math.max(r,Math.min(limit-r,n))
        pin.style.left=keep((1+x)*w/2,pin.offsetWidth/2,w)+'px'
        pin.style.top=keep((1-y)*h/2,pin.offsetHeight/2,h)+'px'
      })
    }
    function resize(){
      const ratio=render.isWebGLRenderer?Math.max(2,Math.min(3,devicePixelRatio)):1
      render.setSize(node.clientWidth*ratio,node.clientHeight*ratio,false)
      draw()
    }
    const observer=new ResizeObserver(resize)
    const spin=(a,b)=>{
      yaw=a;pitch=Math.max(-1.5,Math.min(1.5,b))
      cancelAnimationFrame(frame)
      frame=requestAnimationFrame(draw)
    }
    reset.current=()=>spin(['marble','squareCow'].includes(kind)?-.4:-.27,kind==='crocodile'?.62:.25)
    reset.current()
    observer.observe(node)
    node.onpointerdown=e=>{
      start=[e.clientX,e.clientY,yaw,pitch]
      node.setPointerCapture(e.pointerId)
    }
    node.onpointermove=e=>{
      if(!node.hasPointerCapture(e.pointerId))return
      spin(start[2]+(e.clientX-start[0])*.013,start[3]+(e.clientY-start[1])*.011)
    }
    node.onkeydown=e=>{
      if(!e.key.startsWith('Arrow'))return
      e.preventDefault();e.stopPropagation()
      spin(yaw+({ArrowRight:.16,ArrowLeft:-.16}[e.key]||0),pitch+({ArrowUp:.14,ArrowDown:-.14}[e.key]||0))
    }
    return ()=>{
      cancelAnimationFrame(frame);observer.disconnect()
      node.onpointermove=node.onpointerdown=node.onkeydown=null
      render.domElement.remove()
      model.traverse(obj=>{obj.geometry?.dispose();obj.material?.dispose()})
    }
  },[kind,check])
  return <div className="model">
    <div className="model-view">
      <div ref={host} role="img" data-rotate="" aria-label={label+' · вращение мышью или стрелками'} tabIndex={0}/>
      <div ref={pins} className="model-tags">
        {tags.map(({text,tone},i)=><span key={i} style={{color:'var(--'+tone+')'}}>{text}</span>)}
      </div>
    </div>
    <button className="model-reset" onClick={()=>reset.current()} title="Сбросить поворот"><RotateCcw size={15}/> Сбросить поворот</button>
  </div>
}
