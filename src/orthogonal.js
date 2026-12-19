import {parseFlows} from './flows.js'

// Нумерация и порядок векторов повторяют снимки из practice/orthogonal.
// Цвета пунктирных осей сохраняются в собственном векторе, Q и блоке поворота.
const tex=String.raw
const stage=(label,caption,formulas,work)=>({
  label,caption,formulas,steps:parseFlows('@work\n'+work.trim()).work,
})
const A3=tex`\tfrac12[r1 g1 b-\sqrt2;r1 g1 b\sqrt2;r\sqrt2 g-\sqrt2 b0]`
const A4=tex`\tfrac12[r1 g1 b1 1;r1 g1 b-1 -1;r-1 g1 b-1 1;r-1 g1 b1 -1]`
const Q3=tex`\tfrac1{\sqrt2}[1 p-1 o0;1 p1 o0;0 p0 o\sqrt2]`
const Q4=tex`\tfrac1{\sqrt2}[p0 o-1 1 0;p0 o1 1 0;p1 o0 0 1;p1 o0 0 -1]`
const B3='[1 0 0;0 p0 o1;0 p-1 o0]'
const B4='[p0 o1 0 0;p-1 o0 0 0;p0 o0 1 0;p0 o0 0 -1]'
const block=tex`R(-\tfrac{\pi}2)=[p0 o1;p-1 o0]`
const complex=[tex`z=\P a+i\O b`,tex`Az=iz=-\O b+i\P a`,tex`A\P a=-\O b,\quad A\O b=\P a`]
const angle=tex`\alpha=-\tfrac{\pi}2\equiv\tfrac{3\pi}2\pmod{2\pi}`

const axis={
  id:'axis',short:'1572',name:'1572 · Ось и угол поворота в ℝ³',chapter:'operators',
  matrix:A3,plane:[2,3],
  goal:'Определите ось и угол поворота. Найдите ортонормированный базис и запишите в нём матрицу оператора.',
  parts:[
    stage('Спектр','Одна ось и плоскость поворота',[
      tex`A^TA=E,\quad\det A=1`,tex`\det(A-\lambda E)=(1-\lambda)(\lambda^2+1)`,
      tex`\lambda=1,\ i,\ -i`,
    ],tex`
Проверяем столбцы матрицы 2A | (2A)^T(2A)=[4 0 0;0 4 0;0 0 4] | A^TA=E
Вычитаем λ на диагонали | \chi(\lambda)=\det(A-\lambda E) | v[\tfrac12-\lambda \tfrac12 -\tfrac{\sqrt2}2;\tfrac12 \tfrac12-\lambda \tfrac{\sqrt2}2;\tfrac{\sqrt2}2 -\tfrac{\sqrt2}2 -\lambda]
Складываем первые две строки | R_1\gets R_1+R_2 | v[p1-\lambda p1-\lambda 0;\tfrac12 \tfrac12-\lambda \tfrac{\sqrt2}2;\tfrac{\sqrt2}2 -\tfrac{\sqrt2}2 -\lambda]
Выносим общий множитель | \P{(1-\lambda)}v[1 1 0;\tfrac12 \tfrac12-\lambda \tfrac{\sqrt2}2;\tfrac{\sqrt2}2 -\tfrac{\sqrt2}2 -\lambda]
Вычитаем первый столбец из второго | C_2\gets C_2-C_1 | \P{(1-\lambda)}v[h1 x0 x0;x\tfrac12 o-\lambda o\tfrac{\sqrt2}2;x\tfrac{\sqrt2}2 o-\sqrt2 o-\lambda]
Раскрываем по первой строке | \P{(1-\lambda)}v[o-\lambda o\tfrac{\sqrt2}2;o-\sqrt2 o-\lambda] | \P{(1-\lambda)}\O{(\lambda^2+1)}
Собственные значения | \lambda=1,\ \pm i & \det A=\chi(0)=1`),
    stage('Ось','Направление оси не меняется',[
      tex`L=\ker(A-E)`,tex`e_1=\tfrac1{\sqrt2}(1,1,0)^T`,tex`Ae_1=e_1`,
    ],tex`
Подставляем λ = 1 | (A-E)x=0 | 2(A-E)=[-1 1 -\sqrt2;1 -1 \sqrt2;\sqrt2 -\sqrt2 -2]
Складываем строки и меняем местами | R_1\gets R_1+R_2 | R_1\leftrightarrow R_2 | [1 -1 \sqrt2;0 0 0;\sqrt2 -\sqrt2 -2]
Убираем x из третьей строки | R_3\gets R_3-\sqrt2 R_1 | [1 -1 \sqrt2;0 0 0;0 0 -4]
Решаем систему | x-y+\sqrt2 z=0,\quad -4z=0 | z=0,\quad \R x=\G y
Нормируем направляющий вектор | u=[r1;g1;b0],\quad\|u\|=\sqrt2 | e_1=\tfrac1{\sqrt2}[r1;g1;b0]
Неподвижная ось | L=\langle e_1\rangle=\{(t,t,0)\mid t\in\mathbb R\} | L^\perp=\{x+y=0\}`),
    stage('Плоскость','Из одного комплексного вектора получаем два вещественных',complex,tex`
Подставляем λ = i | A-iE=[\tfrac12-i \tfrac12 -\tfrac{\sqrt2}2;\tfrac12 \tfrac12-i \tfrac{\sqrt2}2;\tfrac{\sqrt2}2 -\tfrac{\sqrt2}2 -i]
Складываем и делим | R_1\gets(R_1+R_2)/(1-i) | [1 1 0;\tfrac12 \tfrac12-i \tfrac{\sqrt2}2;\tfrac{\sqrt2}2 -\tfrac{\sqrt2}2 -i]
Убираем первый столбец под единицей | R_2\gets 2R_2-R_1 & R_3\gets R_3-\tfrac{\sqrt2}2 R_1 | [1 1 0;0 -2i \sqrt2;0 -\sqrt2 -i]
Последняя строка зависима | R_3\gets R_3+\tfrac{i}{\sqrt2}R_2 | [1 1 0;0 -2i \sqrt2;0 0 0]
Полагаем y = 1 | x+y=0,\quad -2iy+\sqrt2 z=0 | x=-1,\quad z=\sqrt2 i
Отделяем действительную и мнимую части | v=[-1;1;\sqrt2i] | \P a=[p-1;p1;p0] & \O b=[o0;o0;o\sqrt2]
Нормируем оба вектора | \|a\|=\|b\|=\sqrt2,\quad(a,b)=0 | \P{e_2}=\tfrac1{\sqrt2}[p-1;p1;p0] & \O{e_3}=[o0;o0;o1]
Сравниваем части Av и iv | A\P a+iA\O b=-\O b+i\P a | A\P{e_2}=-\O{e_3},\quad A\O{e_3}=\P{e_2}`),
    stage('Ответ','Поворот вокруг прямой x = y, z = 0',[
      tex`B=Q^TAQ=${B3}`,angle,
    ],tex`
Ставим векторы в столбцы | Q=(e_1\ \P{e_2}\ \O{e_3}) | Q=${Q3} | Q^TQ=E
Первый столбец | Ae_1=\tfrac1{2\sqrt2}[2;2;0]=e_1 | [1;0;0]
Второй столбец | A\P{e_2}=\tfrac1{2\sqrt2}[0;0;-2\sqrt2]=-\O{e_3} | [p0;p0;p-1]
Третий столбец | A\O{e_3}=\tfrac12[-\sqrt2;\sqrt2;0]=\P{e_2} | [o0;o1;o0]
Матрица в новом базисе | B=Q^{-1}AQ=Q^TAQ | B=${B3}
Читаем первый столбец блока в плоскости (e₂, e₃) | \cos\alpha=0,\quad\sin\alpha=-1 | ${angle}
Проверка | AQ=QB & \det B=1 & \operatorname{tr}B=1`),
  ],
}

const split={
  id:'split',short:'1577',name:'1577 · Канонический вид в ℝ⁴',chapter:'operators',
  matrix:A4,plane:[1,2],
  goal:'Найдите ортонормированный базис и каноническую матрицу оператора. Укажите действие на каждой части пространства.',
  parts:[
    stage('Спектр','Поворот и две собственные прямые',[
      tex`A^TA=E,\quad\det A=-1`,tex`\det(A-\lambda E)=\lambda^4-1`,
      tex`\lambda=\pm1,\ \pm i`,
    ],tex`
Проверяем столбцы матрицы 2A | (2A)^T(2A)=[4 0 0 0;0 4 0 0;0 0 4 0;0 0 0 4] | A^TA=E
Вычитаем λ на диагонали | \chi(\lambda)=\det(A-\lambda E) | v[\tfrac12-\lambda \tfrac12 \tfrac12 \tfrac12;\tfrac12 \tfrac12-\lambda -\tfrac12 -\tfrac12;-\tfrac12 \tfrac12 -\tfrac12-\lambda \tfrac12;-\tfrac12 \tfrac12 \tfrac12 -\tfrac12-\lambda]
Меняем строки сверху вниз | R_1\gets R_1+R_2 & R_2\gets R_2+R_3 & R_3\gets R_3-R_4 | v[p1-\lambda p1-\lambda 0 0;0 1-\lambda -1-\lambda 0;0 0 o-1-\lambda o1+\lambda;-\tfrac12 \tfrac12 \tfrac12 -\tfrac12-\lambda]
Выносим множители из строк 1 и 3 | \chi(\lambda)=\P{(1-\lambda)}\O{(1+\lambda)}\Delta | \Delta=v[1 1 0 0;0 1-\lambda -1-\lambda 0;0 0 -1 1;-\tfrac12 \tfrac12 \tfrac12 -\tfrac12-\lambda]
Упрощаем два столбца | C_2\gets C_2+C_1 & C_3\gets C_3+C_4 | \Delta=v[b1 b2 b0 x0;b0 b1-\lambda b-1-\lambda x0;x0 x0 x0 h1;b-\tfrac12 b0 b-\lambda x-\tfrac12-\lambda]
У элемента (3, 4) отрицательный знак | (-1)^{3+4}=\H{-1} | \Delta=-v[b1 b2 b0;b0 b1-\lambda b-1-\lambda;b-\tfrac12 b0 b-\lambda]
Раскрываем по первой строке | M_{11}=-\lambda(1-\lambda) & M_{12}=-\tfrac12(1+\lambda) | \Delta=-(M_{11}-2M_{12}) | \Delta=-(\lambda^2-\lambda+1+\lambda)
На снимке знак перед последней скобкой пропущен | \chi(\lambda)=-(1-\lambda)(1+\lambda)(\lambda^2+1) | \chi(\lambda)=\lambda^4-1
Проверяем знак и корни | \det A=\chi(0)=-1 & \lambda=\pm1,\ \pm i`),
    stage('Прямые','Один вектор остаётся на месте, второй меняет знак',[
      tex`Ae_3=e_3,\quad Ae_4=-e_4`,tex`e_3=\tfrac1{\sqrt2}(1,1,0,0)^T`,
      tex`e_4=\tfrac1{\sqrt2}(0,0,1,-1)^T`,
    ],tex`
Дополняем базис со снимка | (A-\lambda E)x=0 & \lambda=1,\ -1
Повторяем операции со строками до вынесения множителей, последнюю удваиваем | [1-\lambda 1-\lambda 0 0;0 1-\lambda -1-\lambda 0;0 0 -1-\lambda 1+\lambda;-1 1 1 -1-2\lambda]
Подставляем λ = 1 | [0 0 0 0;0 0 -2 0;0 0 -2 2;-1 1 1 -3] | x_3=x_4=0,\quad \R{x_1}=\G{x_2}
Нормируем | \ker(A-E)=\langle(1,1,0,0)^T\rangle | e_3=\tfrac1{\sqrt2}[r1;g1;b0;0]
Подставляем λ = −1 | [2 2 0 0;0 2 0 0;0 0 0 0;-1 1 1 1] | x_1=x_2=0,\quad\B{x_3}=-x_4
Нормируем | \ker(A+E)=\langle(0,0,1,-1)^T\rangle | e_4=\tfrac1{\sqrt2}[r0;g0;b1;-1]`),
    stage('Плоскость','Пара i и −i задаёт одну вещественную плоскость',complex,tex`
Подставляем λ = i в A − λE | [\tfrac12-i \tfrac12 \tfrac12 \tfrac12;\tfrac12 \tfrac12-i -\tfrac12 -\tfrac12;-\tfrac12 \tfrac12 -\tfrac12-i \tfrac12;-\tfrac12 \tfrac12 \tfrac12 -\tfrac12-i]
Повторяем операции со строками из первого этапа | [1-i 1-i 0 0;0 1-i -1-i 0;0 0 -1-i 1+i;-\tfrac12 \tfrac12 \tfrac12 -\tfrac12-i]
Делим строки 1 и 3 на 1 − i и 1 + i, последнюю удваиваем | [1 1 0 0;0 1-i -1-i 0;0 0 -1 1;-1 1 1 -1-2i]
Снизу вверх | x_3=x_4 & (1-i)x_2=(1+i)x_3 | x_2=\tfrac{(1+i)^2}{2}x_4=i x_4 | x_1=-x_2=-i x_4
Проверяем последнюю строку | -x_1+x_2+x_3-(1+2i)x_4=0 | (i+i+1-1-2i)x_4=0
Полагаем x₄ = 1 | v=[-i;i;1;1]=\P a+i\O b | \P a=[p0;p0;p1;p1] & \O b=[o-1;o1;o0;o0]
Нормируем | \|a\|=\|b\|=\sqrt2,\quad(a,b)=0 | \P{e_1}=\tfrac1{\sqrt2}[p0;p0;p1;p1] & \O{e_2}=\tfrac1{\sqrt2}[o-1;o1;o0;o0]
Сравниваем части Av и iv | A\P a+iA\O b=-\O b+i\P a | A\P{e_1}=-\O{e_2},\quad A\O{e_2}=\P{e_1}`),
    stage('Ответ','В плоскости идёт поворот, на прямых действуют +1 и −1',[
      tex`B=Q^TAQ=${B4}`,block,
    ],tex`
Ставим векторы в столбцы | Q=(\P{e_1}\ \O{e_2}\ e_3\ e_4) | Q=${Q4} | Q^TQ=E
Первые два образа | A\P{e_1}=\tfrac1{2\sqrt2}[2;-2;0;0]=-\O{e_2} & A\O{e_2}=\tfrac1{2\sqrt2}[0;0;2;2]=\P{e_1}
Проверяем обе прямые | Ae_3=\tfrac1{2\sqrt2}[2;2;0;0]=e_3 & Ae_4=\tfrac1{2\sqrt2}[0;0;-2;2]=-e_4
Записываем образы в новом базисе | B=Q^{-1}AQ=Q^TAQ | B=${B4}
Поворот в плоскости (e₁, e₂) | ${block} | ${angle}
Канонический вид | B=\operatorname{diag}(R(-\tfrac{\pi}2),1,-1)
Проверка | AQ=QB & \det B=-1 & \operatorname{tr}B=0`),
  ],
}

export const operators={
  17:[axis,split],
  18:[{...axis,initial:2},{...split,initial:2}],
  19:[axis],
  20:[split,axis],
}
