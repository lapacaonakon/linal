import katex from 'katex'
import {marked} from 'marked'

// Сохраняем исходную нумерацию строк, в том числе внутри цитат и блоков ASCII.
export function fragment(text,[first,last]) {
  return text.split(/\r?\n/).slice(first-1,last).join('\n').trim()
}

// Дополнительная разметка при проверке тензорных примеров, без изменений в исходном Markdown.
function tensorColors(tex) {
  if(tex.includes('\\color')||tex.includes('\\text')) return tex
  const mark=(value,color)=>'\\textcolor{'+color+'}{'+value+'}'
  const old=['red','green'],next=['#8052a7','#af5c0d']
  if(tex.includes('\\boxed') && tex.includes('\\begin{pmatrix}')){
    return tex.replace(/\\boxed(\{[^{}]*\}|\d)/g,(_,cell)=>'\\boxed{'+mark(cell,'red')+'}')
  }
  const vectors=tex.replace(/(e'_([12])|e_([12]))=\(([-\d,]+)\)/g,
    (v,_,a,b)=>mark(v,(a?next:old)[(a||b)-1]))
  if(vectors!==tex)return vectors
  if(/^(?:\\tilde )?F=/.test(tex)){
    const palette=tex.startsWith('F')?old:next
    return tex.replace(/(-?\d+)&(-?\d+)/g,(_,a,b)=>mark(a,palette[0])+'&'+mark(b,palette[1]))
  }
  if(tex.startsWith('C=') && tex.match(/\\begin{pmatrix}/g)?.length===2){
    let i=0
    return tex.replace(/(-?\d+)&(-?\d+)/g,(_,a,b)=>{
      const palette=i++<2?old:next
      return mark(a,palette[0])+'&'+mark(b,palette[1])
    })
  }
  if(/^[CD](?:\^T)?=/.test(tex))return mark(tex,tex[0]==='C'?'red':'blue')
  if(/^H_\d=/.test(tex))return tex.replace(/[CD](?:\^T)?/g,v=>mark(v,v[0]==='C'?'red':'blue'))
  if(tex.includes('\\begin{pmatrix}') && !tex.includes('^')){
    return tex.replace(/\\begin{pmatrix}\s*(-?\d+(?:&-?\d+)+)\\\\\s*(-?\d+(?:&-?\d+)+)\s*\\end{pmatrix}/g,(_,a,b)=>
      '\\begin{pmatrix}'+[a,b].map((row,i)=>row.split('&').map(value=>mark(value,old[i])).join('&')).join('\\\\')+'\\end{pmatrix}')
  }
  return tex
}


export function handoutHTML(text,highlight=false) {
  const formulas=[]
  const source=text.replace(/```[\s\S]*?```|\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)/g,(whole,display,inline)=>{
    if (whole.startsWith('```')) return whole
    const tex=(display??inline).replace(/^> ?/gm,'').trim()
    const html=katex.renderToString(highlight?tensorColors(tex):tex,{
      displayMode:display!==undefined,strict:'ignore',colorIsTextColor:true,trust:false,
    })
    return 'FORMULAINHANDOUT'+(formulas.push(html)-1)+'END'
  })
  return marked.parse(source).replace(/FORMULAINHANDOUT(\d+)END/g,(_,i)=>formulas[i])
}
