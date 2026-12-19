import katex from 'katex'

// Макросы доступны только схемам из комплекта сайта. Текст пользователя сюда не попадает.
const macros=Object.fromEntries([...('RGBPOXH')].map(c=>['\\'+c,'\\htmlClass{trace-'+c.toLowerCase()+'}{#1}']))

function matrix(_, determinant, body) {
  const rows=body.split(';').map(row=>row.trim().split(/\s+/))
  const spec=rows[0].map(v=>v===':'?'|':'c').join('')
  const content=rows.map(cells=>{
    if (cells.map(v=>v===':'?'|':'c').join('')!==spec) throw Error('Разная ширина строк '+body)
    return cells.filter(v=>v!==':').map(v=>{
      if (!/^[rgbpoxh]./.test(v)) return v
      return '\\'+v[0].toUpperCase()+'{'+v.slice(1)+'}'
    }).join('&')
  }).join('\\\\')
  const fence=determinant?'|':'('
  return '\\left'+fence+'\\begin{array}{'+spec+'}'+content+'\\end{array}\\right'+(determinant?'|':')')
}

export function renderPart(formula) {
  const tex=formula.replace(/(v?)\[([^\]]+)\]/g,matrix)
  return katex.renderToString(tex,{
    displayMode:false,strict:'ignore',throwOnError:true,macros:{...macros},
    trust:ctx=>ctx.command==='\\htmlClass' && /^trace-[rgbpoxh]$/.test(ctx.class)
  })
}

// Индексы в формулах считаются с единицы. Разметка едина для чисел и параметров.
export function minorParts(matrix,i,j,color) {
  const pivot=matrix[i-1][j-1]
  const rest=matrix.filter((_,r)=>r!==i-1).map(row=>row.filter((_,c)=>c!==j-1))
  const mark=color.toLowerCase()
  const display=matrix.map((row,r)=>row.map((v,c)=>{
    const skipRow=r===i-1,skipColumn=c===j-1
    return (skipRow && skipColumn ? 'h' : skipRow || skipColumn ? 'x' : mark)+v
  }).join(' ')).join(';')
  const minor=rest.map(row=>row.map(v=>mark+v).join(' ')).join(';')
  const sign=(i+j)%2===0 ? '+' : '-'
  const coefficient=pivot<0?'('+pivot+')':String(pivot)
  return {display,minor,rest,sign,coefficient,pivot}
}

function det2([[a,b],[c,d]]) { return a*d-b*c }

export function minorStep(matrix,i,j,color) {
  const {display,minor,rest,sign,coefficient,pivot}=minorParts(matrix,i,j,color)
  const [[a,b],[c,d]]=rest
  const value=rest.length===2 ? det2(rest) : rest[0].reduce((sum,n,k)=>
    sum+(-1)**k*n*det2(rest.slice(1).map(row=>row.filter((_,l)=>l!==k))),0)
  const det=rest.length===2 ? a*d+(b*c<0?'+':'-')+Math.abs(b*c) : String(value)
  const term=sign+'\\H{'+coefficient+'}\\cdot\\'+color+'{('+det+')}'
  const contribution=(sign==='+'?1:-1)*pivot*value
  return {
    title:'Минор элемента ('+i+', '+j+')',
    contribution,
    term,
    parts:[
      {formula:'['+display+']'},
      {formula:'M_{'+i+j+'}=v['+minor+']=\\'+color+'{'+det+'}',arrow:true},
      {formula:'\\H{'+coefficient+'}\\cdot(-1)^{'+i+'+'+j+'}\\cdot\\'+color+'{M_{'+i+j+'}}',arrow:true},
      {formula:term+'='+contribution,arrow:true},
    ],
  }
}

export function parseFlows(text) {
  const lookup={}
  for (const block of text.trim().split(/\n\s*\n/)) {
    const [keys,...lines]=block.trim().split(/\r?\n/)
    const steps=lines.flatMap(line=>{
      if (line==='@minors') {
        const matrix=[[1,2,-5],[2,4,-10],[-5,-10,16]]
        const minors=['R','G','B'].map((color,j)=>minorStep(matrix,1,j+1,color))
        const expansion=minors.map(m=>m.term).join('').replace(/^\+/,'')
        const det=minors.reduce((sum,m)=>sum+m.contribution,0)
        return [...minors, {
          title:'Разложение по первой строке',
          parts:[{formula:'\\Delta_3='+expansion+'='+det}]
        }]
      }
      const [title,...pieces]=line.trim().split(/\s+\|\s+/)
      if (!pieces.length) throw Error('Нет выражений в '+line)
      const parts=pieces.flatMap((part,j)=>part.split(/\s+&\s+/).map((formula,i)=>({
        formula,arrow:j>0 && i===0
      })))
      return {title,parts}
    })
    for(const key of keys.split(/\s+/)){
      const ref=key.slice(1)
      if(!key.startsWith('@') || lookup[ref]) throw Error('Неверная ссылка '+key)
      lookup[ref]=steps
    }
  }
  return lookup
}
