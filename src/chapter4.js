// Примеры и контрольные ответы из присланной главы 4. Нумерация лекционных задач независима.
import {minorParts, minorStep, parseFlows} from './flows.js'
import {quadricRules as rules} from './review.js'

const tex=String.raw
const rows=text=>parseFlows('@example\n'+text.trim()).example
const part=(label,picture,rule,calculations)=>({label,picture,formulas:rule?.formulas,steps:typeof calculations==='string'?rows(calculations):calculations})
const matrix=[[4,1,3,0],[1,0,0,1],[3,0,1,2],[0,1,2,5]]
const terms=[minorStep(matrix,2,1,'R'),minorStep(matrix,2,4,'B')]
const surface=[
  part('Матрица','squareCow',rules.surface,tex`
Квадраты и число | \R{4}y^2+\O{1}z^2+\G{5} | a_{22}=\R4,\ a_{33}=\O1 | a_{44}=\G5
Смешанные члены | \B2xy+\P6yz | a_{12}=a_{21}=\B{\tfrac22}=\B1 & a_{23}=a_{32}=\P{\tfrac62}=\P3
Линейные члены | \B2x+\O4z | a_{14}=a_{41}=\B1 & a_{34}=a_{43}=\O2
Порядок x, y, z, 1 | \bar A=[h0 b1 0 : b1;b1 r4 p3 : 0;0 p3 o1 : o2;b1 0 o2 : g5] | \Delta_1=\H0`),
  part('Смена осей','zero',rules.swap,tex`
Меняем строки | [h0 1 0 : 1;1 g4 3 : 0;0 3 1 : 2;1 0 2 : 5] | R_1\leftrightarrow R_2 | [1 g4 3 : 0;h0 1 0 : 1;0 3 1 : 2;1 0 2 : 5]
Меняем столбцы | C_1\leftrightarrow C_2 | [g4 1 3 : 0;1 h0 0 : 1;3 0 1 : 2;0 1 2 : 5] | \Delta_1=\G4
Новый порядок | (\R x,\G y,z,1) | (\G y,\R x,z,1)`),
  part('Миноры','dolls4',rules.dolls4,tex`
Первый угол | \Delta_1=v[r4]=\R4
Второй угол | \Delta_2=v[o4 o1;o1 o0] | 4\cdot0-1\cdot1=\O{-1}
Третий угол | \Delta_3=v[x4 b1 b3;h1 x0 x0;x3 b0 b1] | \H1\cdot(-1)^{2+1}v[b1 b3;b0 b1]=\B{-1}
Вся матрица | \Delta_4=v[4 1 3 0;g1 0 0 g1;3 0 1 2;0 1 2 5] | \G{a_{21}}=1,\quad \G{a_{24}}=1`),
  part('Лаплас','laplace',rules.laplace,[
    ...terms,
    ...rows(tex`Вторая строка | \Delta_4=${terms.map(t=>t.term).join('')} | \R{-7}\B{-1}=\G{${terms.reduce((sum,t)=>sum+t.contribution,0)}}`)
  ]),
  part('Якоби','herd',rules.surface,tex`
Начинаем с единицы | 1,\quad\R4,\quad\O{-1},\quad\B{-1},\quad\G{-8}
Делим на соседа слева | \dfrac{\R4}{1}=\R4 & \dfrac{\O{-1}}{\R4}=\O{-\tfrac14} & \dfrac{\B{-1}}{\O{-1}}=\B1 & \dfrac{\G{-8}}{\B{-1}}=\G8
Три квадрата и число | \R4u^2\O{-\tfrac14}v^2+\B1w^2+\G8=0
Квадратичная часть | A\colon(\R+,\O-,\B+) | r=3,\ \delta_+=2,\ \delta_-=1
Расширенная матрица | \bar A\colon(\R+,\O-,\B+,\G+) | R=4,\ \delta_+=3,\ \delta_-=1`),
  part('Приведение','tail',rules.tail,tex`
Переносим число | \R4u^2+\B1w^2\O{-\tfrac14}v^2+\G8=0 | \R4u^2+\B1w^2\O{-\tfrac14}v^2=\G{-8}
Делим на восемь | \R{\dfrac{u^2}{2}}+\B{\dfrac{w^2}{8}}-\O{\dfrac{v^2}{32}}=\G{-1}
Масштабируем | X=\R{\tfrac u{\sqrt2}},\ Y=\B{\tfrac w{\sqrt8}},\ Z=\O{\tfrac v{\sqrt{32}}} | \R{X^2}+\B{Y^2}-\O{Z^2}=\G{-1}`),
  part('Ответ','waist',rules.waist,tex`
Ранги и знаки | (\R+,\O-,\B+)\quad r=3 | (\R+,\O-,\B+,\G+)\quad R=4
Добавился плюс | \R{X^2}+\B{Y^2}-\O{Z^2}=\G{-1}
Сечение при Z = 0 | X^2+Y^2=\G{-1} | \varnothing
Двуполостный гиперболоид | X^2+Y^2=Z^2\G{-1} | \B{Z\le-1}\quad\text{или}\quad\B{Z\ge1}`),
]

const zeros=[
  part('В углу','zero',rules.swap,tex`
Первый минор | [h0 1 2;1 g3 4;2 4 5] | \Delta_1=\H0
Строки 1 и 2 | R_1\leftrightarrow R_2 | [1 g3 4;h0 1 2;2 4 5]
Столбцы 1 и 2 | C_1\leftrightarrow C_2 | [g3 1 4;1 h0 2;4 2 5]
Новые миноры | \Delta_1=\G3 & \Delta_2=v[o3 o1;o1 o0]=\O{-1} & \Delta_3=\B{-1}`),
  part('На диагонали','wedding',rules.wedding,tex`
Все три нуля | \R2xy+\B4xz+\G6yz+2x+1=0 | A=[h0 r1 b2;r1 h0 g3;b2 g3 h0]
Замена x и y | x=\P{u+v},\quad y=\O{u-v} | \R2\cdot\P{(u+v)}\O{(u-v)}=\R{2u^2-2v^2}
Остальные члены | \B4\P{(u+v)}z+\G6\O{(u-v)}z | \B{10}uz\G{-2}vz & 2x=2\P{(u+v)}
Новая матрица | \R{2u^2-2v^2}+\B{10}uz\G{-2}vz & {}+2u+2v+1=0 | [r2 0 b5 : 1;0 r-2 g-1 : 1;b5 g-1 0 : 0;1 1 0 : 1]`),
  part('В числителе','waist',rules.numerator,tex`
Последний минор | 1,\quad\R2,\quad\O6,\quad\B{-12},\quad\G0
Делим соседей | \dfrac{\R2}1=\R2 & \dfrac{\O6}{\R2}=\O3 & \dfrac{\B{-12}}{\O6}=\B{-2} & \dfrac{\G0}{\B{-12}}=\G0
Квадраты | \R2u^2+\O3v^2\B{-2}w^2=\G0 | \R{X^2}+\O{Y^2}-\B{Z^2}=\G0
Конус | Z=0 | X^2+Y^2=\G0 | X=Y=0`),
  part('В знаменателе','zero',rules.gauss,tex`
Деление невозможно | 1,\ 2,\ 6,\ \H0,\ \G{-12} | \dfrac{\G{-12}}{\H0}\ \text{не определено}
Пример симметричного Гаусса | [g1 g2 0;r2 r3 0;0 0 0] | R_2\gets\R{R_2}-2\G{R_1} | [1 2 0;r0 r-1 r0;0 0 0]
Повторяем со столбцом | [g1 b2 0;g0 b-1 0;g0 b0 0] | C_2\gets\B{C_2}-2\G{C_1} | [1 b0 0;0 b-1 0;0 b0 0]
Ранг | (\G1,\R{-1},0) | r=2,\ \delta_+=\G1,\ \delta_-=\R1`),
  part('Ранги','tail',rules.ranks,tex`
Эллипсоид | (\R+,\R+,\R+)\ \to\ (\R+,\R+,\R+,\G-) | X^2+Y^2+Z^2=\G1
Две полости | (\R+,\R+,\B-)\ \to\ (\R+,\R+,\B-,\G+) | X^2+Y^2-Z^2=\G{-1}
Эллиптический параболоид | (\R+,\R+)\ \to\ (\R+,\R+,\G+,\G-) | X^2+Y^2=\G{2Z}
Гиперболический параболоид | (\R+,\B-)\ \to\ (\R+,\B-,\G+,\G-) | X^2-Y^2=\G{2Z}
Прямая в пространстве | (\R+,\R+)\ \to\ (\R+,\R+) | X^2+Y^2=\G0
Парабола на плоскости | (\R+)\ \to\ (\R+,\G+,\G-) | X^2=\G{2Y}`)
]

const curveTypes=['Гипербола','Мнимые параллельные прямые','Мнимый эллипс','Точка','Эллипс','Парабола','Гипербола']
const forms=[tex`X^2-Y^2=1`,'X^2=-1','X^2+Y^2=-1','X^2+Y^2=0','X^2+Y^2=1','X^2=2Y','X^2-Y^2=1']
const alphaWork=[
  tex`\R2u^2\O{-\tfrac92}v^2+\B{\tfrac59}=0`,
  tex`2\P{(x-2y)^2}-2\P{(x-2y)}+1=0`,
  tex`\R2u^2+\O6v^2+\B{\tfrac13}=0`,
  tex`\R2u^2+\O8v^2=\B0`,
  tex`\R2u^2+\O6v^2\B{-1}=0`,
  tex`\R2\P{(x+2y)^2}-2x+4y+1=0`,
  tex`\R2u^2\O{-\tfrac92}v^2+\B5=0`,
]

function curveLaplace(t,alpha) {
  const m=alpha ? [[2,t,-1],[t,8,2],[-1,2,1]] : [[1,t,-1],[t,16,4],[-1,4,4]]
  const results=alpha ? ['8-4',t+'+2','2'+t+'+8'] : ['64-16','4'+t+'+4','4'+t+'+16']
  return ['R','O','B'].map((color,index)=>{
    const j=index+1
    const {display,minor,coefficient}=minorParts(m,1,j,color)
    const result='\\'+color+'{('+results[index]+')}'
    return {
      title:'Элемент (1, '+j+')',
      parts:[
        {formula:'['+display+']'},
        {formula:tex`M_{1${j}}=v[${minor}]`,arrow:true},
        {formula:tex`\H{${coefficient}}\cdot(-1)^{1+${j}}\cdot${result}`,arrow:true},
      ],
    }
  })
}

function curve(alpha) {
  const t=alpha?'\\alpha':'\\tau'
  const [a,c,e,f]=alpha?[2,8,2,1]:[1,16,4,4]
  const middle=alpha?0:2
  const polynomial=alpha?tex`-\alpha(\alpha+4)`:tex`-4(\tau+4)(\tau-2)`
  const checks=(alpha?[-5,-4,-2,0,2,4,5]:[-5,-4,0,2,3,4,5]).map((value,i)=>{
    const d2=16-value**2
    const d3=f*d2-2*value*e-a*e**2-c
    const range=[t+'<-4',t+'=-4','-4<'+t+'<'+middle,t+'='+middle,middle+'<'+t+'<4',t+'=4',t+'>4'][i]
    const n=value<0?'('+value+')':value
    const d3Calc=alpha ? '-'+n+'('+value+'+4)' : '-4('+value+'+4)('+value+'-2)'
    const steps=rows(tex`
Подстановка | ${t}=\P{${value}} | \Delta_2=16-\P{${n}}^2=\O{${d2}} & \Delta_3=\B{${d3Calc}}=\B{${d3}}
${d2===0?'Деление невозможно':'Коэффициенты по Якоби'} | 1,\ \R{${a}},\ \O{${d2}},\ \B{${d3}} | ${d2===0 ? tex`\O{\Delta_2}=0,\quad\B{\Delta_3}=${d3}` : tex`\dfrac{\R{${a}}}1,\quad\dfrac{\O{${d2}}}{\R{${a}}},\quad\dfrac{\B{${d3}}}{\O{${d2}}}`}`)
    if (alpha) {
      const work=alphaWork[i]
      if (i===1) steps.push(...rows(tex`
Полный квадрат | 2x^2\O{-8}xy+8y^2-2x+4y+1=0 | ${work} | 2(\G{x-2y-\tfrac12})^2+\tfrac12=0`))
      else steps.push(...rows(tex`Уравнение | ${work}`))
    }
    if (i===1) steps.push(...rows(tex`
Проверка по K | K=(${a}+${c})\cdot ${f}-(-1)^2-${e}^2 | K=\G{${(a+c)*f-1-e*e}}>0`))
    steps.push(...rows(tex`${curveTypes[i]} | \G{${forms[i]}} | \P{${range}}`))
    const {formulas}=d2!==0 ? rules.curve : d3===0 ? rules.parallel : rules.determinants
    return {value,d2,d3,range,name:curveTypes[i],formulas,steps}
  })
  return [
    part('Матрица','squareCow',rules.curve,tex`
Квадраты и число | \R{${a}}x^2+\O{${c}}y^2+\G{${f}} | a_{11}=\R{${a}},\ a_{22}=\O{${c}},\ a_{33}=\G{${f}}
Смешанный член | 2\P{${t}}xy | a_{12}=a_{21}=\P{${t}}
Линейные члены | \B{-2}x+\B{${2*e}}y | a_{13}=a_{31}=\B{-1} & a_{23}=a_{32}=\B{${e}}
Порядок x, y, 1 | \bar A=[r${a} p${t} : b-1;p${t} o${c} : b${e};b-1 b${e} : g${f}]`),
    part('Миноры','dolls3',rules.dolls3,tex`
Первый угол | \Delta_1=v[r${a}]=\R{${a}}
Второй угол | \Delta_2=v[o${a} o${t};o${t} o${c}] | ${a}\cdot ${c}-${t}^2=\O{16-${t}^2}
Вся матрица | \Delta_3=v[b${a} b${t} b-1;b${t} b${c} b${e};b-1 b${e} b${f}] | \B{${polynomial}}`),
    part('Лаплас','laplace',rules.laplace,[
      ...curveLaplace(t,alpha),
      ...rows(tex`
Сумма по первой строке | ${alpha?tex`\R{2(8-4)}-\O{\alpha(\alpha+2)}-\B{(2\alpha+8)}`:tex`\R{(64-16)}-\O{\tau(4\tau+4)}-\B{(4\tau+16)}`} | \Delta_3=\B{${polynomial}}
Проверка по симметрии | ${f}\cdot\O{(16-${t}^2)}+2${t}(-1)\cdot ${e} & {}-${a}\cdot ${e}^2-${c}\cdot(-1)^2 | \B{${polynomial}}`),
    ]),
    part('Корни','fence',rules.roots(t),tex`
Второй определитель | \O{16-${t}^2}=0 | ${t}=\O{-4},\ \O4
Третий определитель | \B{${polynomial}}=0 | ${t}=\B{-4},\ \B{${middle}}
Три разных корня | \P{-4}<\P{${middle}}<\P4
Семь проверок | ${checks.map(({value},i)=>(i%2?'\\P':'\\G')+'{'+value+'}').join('\\quad ')}`),
    {label:'Подстановка',picture:'fence',checks,variable:t},
    {label:'Ответ',picture:'curves',table:checks,variable:t},
    part('9 типов','curveKey',rules.parallel,tex`
Эллипс | X^2+Y^2=\G1 | \G{\Delta_2=1},\ \Delta_1\Delta_3=-1<0
Мнимый эллипс | X^2+Y^2=\G{-1} | \G{\Delta_2=1},\ \Delta_1\Delta_3=1>0
Точка | X^2+Y^2=\G0 | \G{\Delta_2=1},\ \Delta_3=0
Гипербола | X^2-Y^2=\R1 | \R{\Delta_2=-1},\ \Delta_3=1
Пересекающиеся прямые | X^2-Y^2=\R0 | \R{\Delta_2=-1},\ \Delta_3=0
Парабола | X^2=\O{2Y} | \O{\Delta_2=0},\ \Delta_3=-1
Параллельные прямые | X^2=\O1 | \O{\Delta_2=\Delta_3=0},\ K=-1
Мнимые параллельные прямые | X^2=\O{-1} | \O{\Delta_2=\Delta_3=0},\ K=1
Совпавшие прямые | X^2=\O0 | \O{\Delta_2=\Delta_3=0},\ K=0`),
  ]
}

// Из таблицы главы. Число, цвет и подпись берутся из одной записи в обоих слоях.
const types=[
  ['X^2+Y^2+Z^2','1','Эллипсоид','Дыня','melon'],
  ['X^2+Y^2+Z^2','0','Мнимый конус (точка)','Схлопнутая дыня','point'],
  ['X^2+Y^2+Z^2','-1','Мнимый эллипсоид','Пустота','empty'],
  ['X^2+Y^2-Z^2','1','Однополостный гиперболоид','Градирня','tower'],
  ['X^2+Y^2-Z^2','0','Конус','Два рожка вершинами','cones'],
  ['X^2+Y^2-Z^2','-1','Двуполостный гиперболоид','Две раздельные чашки','cups'],
  ['X^2+Y^2','1','Эллиптический цилиндр','Труба','pipe'],
  ['X^2+Y^2','-1','Мнимый эллиптический цилиндр','Пустая труба, которой нет','noPipe'],
  ['X^2+Y^2','0','Прямая (пара мнимых пересекающихся плоскостей)','Труба нулевого радиуса','line'],
  ['X^2-Y^2','\\pm1','Гиперболический цилиндр','Две изогнутые стены','walls'],
  ['X^2-Y^2','0','Пара пересекающихся плоскостей','Раскрытая книга','book'],
  ['X^2+Y^2','2Z','Эллиптический параболоид','Спутниковая тарелка','dish'],
  ['X^2-Y^2','2Z','Гиперболический параболоид','Чипсина Pringles','chip'],
  ['X^2','2Y','Параболический цилиндр','Жёлоб','gutter'],
  ['X^2','1','Пара параллельных плоскостей','Коридор','hall'],
  ['X^2','-1','Пара мнимых параллельных плоскостей','Несуществующий коридор','noHall'],
  ['X^2','0','Пара совпавших плоскостей','Одна двойная стена','wall'],
]
surface.push({
  label:'17 типов',
  choices:types.map(([lhs,rhs,name,caption,picture],index)=>{
    const count=index<6?3:index<13?2:1
    const color={'1':'G','0':'O','-1':'R'}[rhs]||'B'
    const tone="\\"+color
    const left=lhs.replaceAll('X^2','\\P{X^2}').replaceAll('Y^2','\\P{Y^2}').replaceAll('Z^2','\\P{Z^2}')
    const linear=rhs==='2Y'||rhs==='2Z'
    const plot=[1,count>1?(lhs.includes('-Y')?-1:1):0,count>2?(lhs.includes('-Z')?-1:1):0,
      0,0,0,0,rhs==='2Y'?-2:0,rhs==='2Z'?-2:0,rhs==='\\pm1'?1:Number(rhs)||0]
    const signs=plot.slice(0,3).filter(Boolean).map(n=>n>0?'\\P+':'\\P-')
    const extra=linear ? '+,-' : rhs==='\\pm1'?'\\mp':rhs==='1'?'-':rhs==='-1'?'+':''
    const full=extra?[...signs,tone+'{'+extra+'}']:signs
    const rank=count+(linear?2:Number(!!extra))
    return {name,picture,caption,plot,formulas:[lhs+"="+rhs],steps:rows(tex`
Пример в пространстве | ${left}=${tone}{${rhs}}
Квадратичная часть | A\colon(${signs.join(',')}) | r=\P{${count}}
Расширенная матрица | \bar A\colon(${full.join(',')}) | R=${tone}{${rank}}
${name} | R-r=${tone}{${rank}}-\P{${count}}=${rank-count} | ${lhs}=${tone}{${rhs}}`)}
  })
})
surface.push(part('Свободная ось','printer',rules.printer,tex`
Эллипс | \P{X^2+Y^2}=1 | Z=\G t | \text{Эллиптический цилиндр}
Гипербола | \P{X^2-Y^2}=1 | Z=\G t | \text{Гиперболический цилиндр}
Парабола | \P{X^2}=2Y | Z=\G t | \text{Параболический цилиндр}
Прямая | \P{X}=0 | Z=\G t | \text{Плоскость}
Точка | \P{X^2+Y^2}=0 | X=Y=0,\ Z=\G t | \text{Прямая}`))

export const chapter4={
  33:[{id:'zeros',name:'Нулевые миноры и ранги квадрик',short:'Нулевые миноры',parts:zeros}],
  34:[
    {id:'alpha',name:'3.2 · Кривая с параметром α',short:'3.2 · α',parts:curve(true),
      equation:tex`\R2x^2+\O8y^2+2\P{\alpha}xy\B{-2}x+\B4y+\G1=0`},
    {id:'tau',name:'3.2 · Кривая с параметром τ',short:'3.2 · τ',parts:curve(false),
      equation:tex`x^2+\O{16}y^2+2\P{\tau}xy\B{-2}x+\B8y+\G4=0`},
  ],
  35:[{id:'surface',name:'3.1 · Поверхность по аффинным инвариантам',short:'Задача 3.1',parts:surface,
    equation:tex`\R4y^2+z^2+\B2xy+\P6yz+\B2x+\O4z+\G5=0`}],
}
export const exampleFor=(id,key)=>chapter4[id]?.find(example=>example.id===key)
