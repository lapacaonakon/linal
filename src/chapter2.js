import {tensorSteps as steps} from './tensorSteps.js'
// Пары из одного источника. В каждом диапазоне обе границы включены.
const tex=String.raw
const transition=[tex`F\R C=\tilde F`,tex`\R{C}=F^{-1}\tilde F`,tex`x=\R Cx'`,tex`x'=\B Dx`,tex`\B D=C^{-1}`]
export const indexFormulas=[tex`\B{x'=C^{-1}x=Dx}`,tex`\R{f'=fC}`,tex`\R{f'=C^Tf}`]
export const fabricTable=`| | Было | Стало |
|---|---:|---:|
| Размер мерки | 1 см | 100 см |
| 🔵 Количество мерок | 200 | 2 |
| 🔴 Цена одной мерки | 5 ₽ | 500 ₽ |
| Итоговая стоимость | 1000 ₽ | 1000 ₽ |`
const coop={label:'КО и КОНТРА',picture:'fabric',formulas:indexFormulas,association:[76,139],extra:[66,127],algorithm:[84,89]}
const cakes=[
  [tex`a^{\B k}_{\R{ij}}`,tex`H_k=\R{C^T}A_k\R C`,tex`\B D\cdot\text{коржи строками}`],
  [tex`b^{\B{ij}}_{\R k}`,tex`H_k=\B D B_k\B{D^T}`,tex`\R{C^T}\cdot\text{коржи строками}`],
]
const plugs=[tex`e^i\to C^i_{\R\square}`,tex`e_i\to D^{\R\square}_i`]
const sums=[tex`\R{c_j=\sum_i C^i_j}`,tex`\B{d_i=\sum_j D^i_j}`,tex`\tilde t^I_J=t\prod_{j\in J}\R{c_j}\prod_{i\in I}\B{d_i}`]
function full(inverse){
  const k=Number(inverse), layers=cakes[k], n=k+1
  return {
    id:inverse?'double':'single',short:inverse?'2.2':'2.1',chapter:2,
    name:inverse?'2.2 · Перевёрнутый тензор — два верхних, один нижний':'2.1 · Тензор — один верхний, два нижних',
    parts:[
      {label:'RJ45',picture:'ports',steps:steps['ports'+n],mode:k+1,association:[20,73],extra:[5,64],algorithm:inverse?[774,807]:[592,622]},
      coop,
      {label:'Полка — бульдог — чек',picture:'bulldog',steps:steps['basis'+n],formulas:transition,association:[142,244],algorithm:inverse?[819,857]:[634,662]},
      {label:'Торт №'+(k+1),picture:k?'cakeTwo':'cake',steps:steps['cut'+n],intro:k?[808,818]:[623,633],formulas:layers,association:k?[322,368]:[247,318],extra:k?[266,299]:[130,264],algorithm:k?[859,881]:[664,685]},
      {label:'Коржи',picture:'cakes',mode:k+1,steps:steps['layers'+n],formulas:layers,association:[371,460],extra:[300,484],algorithm:k?[882,927]:[687,734]},
      {label:'Высота',picture:'height',mode:k+1,steps:steps['height'+n],formulas:layers,association:[1556,1575],extra:[533,637],algorithm:k?[928,996]:[735,771]},
    ]
  }
}
const coordinate={
  chapter:2,id:'cell',short:'2.3',name:'2.3 · Одна координата произвольной валентности',
  parts:[
    {label:'Три индекса',steps:steps.three,picture:'holes',slots:['2','1, 2'],association:[463,531],algorithm:[998,1142],
      formulas:[...plugs,tex`\tilde t^{\R{12}}_{\R2}=`,tex`2C^1_{\R2}D^{\R1}_2D^{\R2}_3-C^2_{\R2}D^{\R1}_1D^{\R2}_2`]},
    {label:'47.7 в)',steps:steps.four,picture:'holes',slots:['3, 1','1, 2'],association:[463,531],algorithm:[1145,1242],
      formulas:[...plugs,tex`\tilde t^{\R{12}}_{\R{31}}=`,tex`C^2_{\R3}C^1_{\R1}D^{\R1}_3D^{\R2}_1`,tex`{}+C^3_{\R3}C^3_{\R1}D^{\R1}_1D^{\R2}_2`]},
    {label:'Все равны 3',steps:steps.bulk3,picture:'bulk',association:[1249,1262],algorithm:[1264,1373],
      formulas:[...sums,tex`\tilde t^{\R{21}}_{\R2}=3\,\R{c_2}\B{d_2d_1}`]},
    {label:'47.5',steps:steps.bulk5,picture:'bulk',association:[1249,1262],algorithm:[1376,1446],
      formulas:[...sums,tex`\tilde t^{\R{12}}_{\R{123}}=2\,\R{c_1c_2c_3}\B{d_1d_2}`]},
  ]
}
const pair={
  chapter:2,id:'pair',short:'Два индекса',name:'Если дали только два индекса',
  parts:[
    {label:'Удлинитель',picture:'ports',steps:steps.ports0,mode:0,association:[20,28],extra:[5,64],algorithm:[1449,1485]},
    coop,
    {label:'Один корж',steps:steps.flat,picture:'cakes',association:[371,460],extra:[603,637],algorithm:[1449,1485],
      formulas:[tex`a_{\R{ij}}\to \R{C^T}A\R C`,tex`a^{\B i}_{\R j}\to \B D A\R C`,tex`a^{\B{ij}}\to \B D A\B{D^T}`]},
  ]
}
const first=full(false), second=full(true)
export const chapter2={
  22:[{...first,initial:2},second,coordinate,pair],
  24:[pair,first,second,coordinate],
  25:[first,second,coordinate,pair],
  26:[coordinate,first,second,pair],
  27:[first,second,coordinate,pair],
}

// Переключатели внутри изображения меняют и расчёт. Положение разделителя остаётся прежним.
export function tensorVariant(part,mode){
  if(mode==null) return part
  if(part.picture==='ports')return [pair,first,second][mode].parts[0]
  if(mode===1)return {...part,source:'associations',algorithm:[211,262],intro:null,steps:steps.side}
  const target=mode===2?second:first
  const picture=['cake','cakeTwo'].includes(part.picture)?(mode===2?'cakeTwo':'cake'):part.picture
  return target.parts.find(p=>p.picture===picture)
}
