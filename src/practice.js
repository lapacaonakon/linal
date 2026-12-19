import {chapter2} from './chapter2.js'
import {chapter4} from './chapter4.js'
import {operators} from './orthogonal.js'

// Отдельные фрагменты для ассоциации и вычислений каждого алгоритма из главы 4.
const source={
  zeros:[
    [[115,124],[641,661]],[[115,130],[663,689]],[[99,113],[691,716]],[[115,130],[718,779]],[[99,113],[781,817]],
  ],
  surface:[
    [[13,37],[498,520]],[[115,130],[522,542]],[[39,61],[544,562]],[[63,78],[372,430]],
    [[80,97],[564,607]],[[99,113],[609,621]],[[160,182],[623,635]],[[149,195],[819,853]],[[184,195],[819,853]],
  ],
  alpha:[
    [[13,37],[855,879]],[[39,61],[881,920]],[[63,78],[881,940]],[[132,147],[942,982]],
    [[132,147],[984,1126]],[[149,158],[1128,1142]],[[149,158],[1144,1223]],
  ],
  tau:[
    [[13,37],[1225,1242]],[[39,61],[1243,1253]],[[63,78],[1225,1253]],[[132,147],[1255,1265]],
    [[132,147],[1225,1276]],[[149,158],[1266,1276]],[[149,158],[1144,1223]],
  ],
}
function quadric(example) {
  return {...example,chapter:4,parts:example.parts.map((part,i)=>{
    const [association,algorithm]=source[example.id][i]
    return {...part,association,algorithm}
  })}
}

export const practice={
  ...operators,
  ...chapter2,
  ...Object.fromEntries(Object.entries(chapter4).map(([id,examples])=>[id,examples.map(quadric)])),
  5:[{id:'crocodile',name:'Крокодил и течение',parts:[{
    picture:'crocodile',formulas:[String.raw`b_k=a_k-\sum_{i=1}^{k-1}\frac{(b_i,a_k)}{(b_i,b_i)}b_i`],
  }]}],
  36:[{id:'orthogonal',name:'Ортогональное приведение в ПСК',chapter:'associations',parts:[{
    picture:'marble',formulas:[String.raw`x=Qx'+q`,String.raw`Q^TQ=I`],association:[639,678],
  }]}],
}
export const findExample=(id,key)=>practice[id]?.find(item=>item.id===String(key).split('-')[0]) ?? practice[id]?.[0]
export const taskTitle=id=>findExample(id)?.name || 'Задачи к вопросу '+id
