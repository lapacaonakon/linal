import {parseFlows} from './flows.js'

// Числа и порядок множителей из главы 2. Схемы и пошаговый просмотр используют одни данные.
const tex=String.raw
export const tensorSteps=parseFlows(tex`
@ports1
Два входа | \R i,\R j\longrightarrow a^{\B k}_{\R{ij}}\longrightarrow\B k
Входы по столбцам | (\R{11},\R{12},\R{21},\R{22})
Выход по строкам | [a^{\B1}_{11} a^{\B1}_{12} a^{\B1}_{21} a^{\B1}_{22};a^{\B2}_{11} a^{\B2}_{12} a^{\B2}_{21} a^{\B2}_{22}] | A=[r-1 r1 r1 r0;g1 g0 g-1 g1]
Старый базис | \R{e_1=(1,0)} & \G{e_2=(1,1)}
Новый базис | \P{e'_1=(0,-1)} & \O{e'_2=(1,1)}

@ports2
Один вход | \R k\longrightarrow b^{\B{ij}}_{\R k}\longrightarrow\B i,\B j
Вход по блокам | [b^{11}_{\R1} b^{12}_{\R1} : b^{11}_{\R2} b^{12}_{\R2};b^{21}_{\R1} b^{22}_{\R1} : b^{21}_{\R2} b^{22}_{\R2}]
Два верхних индекса | \B i\downarrow,\quad\B j\rightarrow | B=[r1 r-1 : g-1 g0;r1 r0 : g1 g1]
Старый базис | \R{e_1=(-1,0)} & \G{e_2=(-1,1)}
Новый базис | \P{e'_1=(-1,1)} & \O{e'_2=(0,1)}

@ports0
Удлинитель | \R j\longrightarrow a^{\B i}_{\R j}\longrightarrow\B i
Строки | e_i\longrightarrow \B D^{\square}_i
Столбцы | e^j\longrightarrow \R C^j_{\square}
Один вход, один выход | \B D A(\R{C^T})^T | \B D A\R C
Смешанный срез | \B D[r1 r2;b5 b6]\R C

@basis1
Старые столбцы | \R{(1,0)},\ \G{(1,1)} | F=[r1 g1;r0 g1]
Новые столбцы | \P{(0,-1)},\ \O{(1,1)} | \tilde F=[p0 o1;p-1 o1]
Полка | F\R C=\tilde F | \R C=F^{-1}\tilde F | [1 -1;0 1][p0 o1;p-1 o1]=[r1 r0;r-1 r1]
Чек | \B D=\R C^{-1} | \B D=[b1 b0;b1 b1]
Транспонируем | \R{C^T}=[r1 r-1;r0 r1]

@basis2
Старые столбцы | \R{(-1,0)},\ \G{(-1,1)} | F=[r-1 g-1;r0 g1]
Новые столбцы | \P{(-1,1)},\ \O{(0,1)} | \tilde F=[p-1 o0;p1 o1]
Полка | F\R C=\tilde F | \R C=F^{-1}\tilde F | [-1 -1;0 1][p-1 o0;p1 o1]=[r0 r-1;r1 r1]
Чек | \B D=\R C^{-1} | \B D=[b1 b1;b-1 b0]
Транспонируем | \R{C^T}=[r0 r1;r-1 r1] & \B{D^T}=[b1 b-1;b1 b0]

@cut1
Два нижних | a^{\B k}_{\R{ij}} | \R{C^T}A_k\R C & k\to\B D
Нарезка по k | [r1 r2 r3 r4;g5 g6 g7 g8] | [r1 r2;r3 r4] & [g5 g6;g7 g8]
2.1 · Коржи по строкам | A=[r-1 r1 r1 r0;g1 g0 g-1 g1]
Первый корж | \R{k=1} | [r-1 r1 r1 r0] | A_1=[r-1 r1;r1 r0]
Второй корж | \G{k=2} | [g1 g0 g-1 g1] | A_2=[g1 g0;g-1 g1]

@cut2
Два верхних | b^{\B{ij}}_{\R k} | \B D B_k\B{D^T} & k\to\R{C^T}
Нарезка по k | [r1 r2 : g5 g6;r3 r4 : g7 g8] | [r1 r2;r3 r4] & [g5 g6;g7 g8]
2.2 · Коржи рядом | B=[r1 r-1 : g-1 g0;r1 r0 : g1 g1]
Первый корж | \R{k=1} | B_1=[r1 r-1;r1 r0]
Второй корж | \G{k=2} | B_2=[g-1 g0;g1 g1]

@side
Горизонтально | [r1 r2;r3 r4] & [b5 b6;b7 b8]
Вертикально | i=1\colon [r1 r2;b5 b6] & i=2\colon [r3 r4;b7 b8]
Строки и столбцы | \B{k\downarrow}\colon\B D & \R{j\rightarrow}\colon\R C
Пересчёт | H_1=\B D[r1 r2;b5 b6]\R C & H_2=\B D[r3 r4;b7 b8]\R C
Смешивание | \R i\to\R{C^T}[\operatorname{row}(H_1);\operatorname{row}(H_2)]

@layers1
Первый корж | H_1=\R{C^T}A_1\R C | [r1 r-1;r0 r1][-1 1;1 0][r1 r0;r-1 r1]
Сначала справа | [r1 r-1;r0 r1][-2 1;1 0] | H_1=[p-3 p1;p1 p0]
Второй корж | H_2=\R{C^T}A_2\R C | [r1 r-1;r0 r1][1 0;-1 1][r1 r0;r-1 r1]
Сначала справа | [r1 r-1;r0 r1][1 0;-2 1] | H_2=[o3 o-1;o-2 o1]

@layers2
Торт с числами 1–8 | \B D=[b1 b1;b0 b1] | [b1 b1;b0 b1][r1 r2;r3 r4] | [r4 r6;r3 r4]
Горизонтальные чеки | [r4 r6;r3 r4][b1 b0;b1 b1] | [r10 r6;r7 r4]
2.2 · Матрица перехода | C=[r0 r-1;r1 r1] | D=[b1 b1;b-1 b0]
Первый корж | H_1=\B D B_1\B{D^T} | [b1 b1;b-1 b0][1 -1;1 0][b1 b-1;b1 b0]
Сначала слева | [2 -1;-1 1][b1 b-1;b1 b0] | H_1=[p1 p-2;p0 p1]
Второй корж | H_2=\B D B_2\B{D^T} | [b1 b1;b-1 b0][-1 0;1 1][b1 b-1;b1 b0]
Сначала слева | [0 1;1 0][b1 b-1;b1 b0] | H_2=[o1 o0;o1 o-1]

@height1
Вытягиваем в строки | [p-3 p1;p1 p0] & [o3 o-1;o-2 o1] | [p-3 p1 p1 p0;o3 o-1 o-2 o1]
Высота k | \B D[\operatorname{row}(H_1);\operatorname{row}(H_2)] | [b1 b0;b1 b1][p-3 p1 p1 p0;o3 o-1 o-2 o1]
Ответ по строкам | \tilde A=[r-3 r1 r1 r0;g0 g0 g-1 g1]

@height2
Торт с числами 1–8 | [r10 r6;r7 r4] & [b26 b14;b15 b8] | [r10 r6 r7 r4;b26 b14 b15 b8]
Смешивание этажей | [1 0;-1 1][r10 r6 r7 r4;b26 b14 b15 b8] | [r10 r6 r7 r4;g16 g8 g8 g4]
Возвращаем упаковку | [r10 r6 : g16 g8;r7 r4 : g8 g4]
2.2 · Другая матрица | C=[r0 r-1;r1 r1] | C^T=[r0 r1;r-1 r1]
Вытягиваем в строки | [p1 p-2;p0 p1] & [o1 o0;o1 o-1] | [p1 p-2 p0 p1;o1 o0 o1 o-1]
Высота k | \R{C^T}[\operatorname{row}(H_1);\operatorname{row}(H_2)] | [r0 r1;r-1 r1][p1 p-2 p0 p1;o1 o0 o1 o-1]
Смешивание | [r1 r0 r1 r-1;g0 g2 g1 g-2] | [r1 r0;r1 r-1] & [g0 g2;g1 g-2]
Ответ блоками | \tilde B=[r1 r0 : g0 g2;r1 r-1 : g1 g-2]

@flat
Два нижних | a_{\R{ij}} | \R{C^T}A(\R{C^T})^T | \R{C^T}A\R C
Пример 2.1 | [r1 r-1;r0 r1][-1 1;1 0][r1 r0;r-1 r1] | [p-3 p1;p1 p0]
Смешанный срез | a^{\B i}_{\R j} | \B D A\R C | \B D[r1 r2;b5 b6]\R C
Два верхних | a^{\B{ij}} | \B D A\B{D^T}
Пример 2.2 | [b1 b1;b-1 b0][1 -1;1 0][b1 b-1;b1 b0] | [p1 p-2;p0 p1]

@three
Ищем | t=2e^1\otimes e_2\otimes e_3-e^2\otimes e_1\otimes e_2 | \tilde t^{\R{12}}_{\R2}
Обращаем | C=[1 1 0;0 1 2;0 0 1] | D=[1 -1 2;0 1 -2;0 0 1]
Меняем буквы | 2C^1_{\square}D^{\square}_2D^{\square}_3 & {}-C^2_{\square}D^{\square}_1D^{\square}_2
Первое слагаемое | 2C^1_{\R2}D^{\R1}_2D^{\R2}_3 | C=[1 r1 0;0 1 2;0 0 1] & D=[1 b-1 2;0 1 g-2;0 0 1]
Умножаем | 2\cdot\R1\cdot\B{(-1)}\cdot\G{(-2)}=4
Второе слагаемое | -C^2_{\R2}D^{\R1}_1D^{\R2}_2 | C=[1 1 0;0 r1 2;0 0 1] & D=[b1 -1 2;0 g1 -2;0 0 1]
Умножаем | -1\cdot\R1\cdot\B1\cdot\G1=-1
Складываем | \tilde t^{\R{12}}_{\R2}=4-1=3

@four
Ищем | e^2\otimes e^1\otimes e_3\otimes e_1 & {}+e^3\otimes e^3\otimes e_1\otimes e_2 | \tilde t^{\R{12}}_{\R{31}}
Обращаем | C=[1 0 0;2 1 0;3 2 1] | D=[1 0 0;-2 1 0;1 -2 1]
Меняем буквы | C^2_{\square}C^1_{\square}D^{\square}_3D^{\square}_1 & {}+C^3_{\square}C^3_{\square}D^{\square}_1D^{\square}_2
Первое слагаемое | C^2_{\R3}C^1_{\R1}D^{\R1}_3D^{\R2}_1 | C=[o1 0 0;2 1 r0;3 2 1] & D=[1 0 b0;g-2 1 0;1 -2 1]
Умножаем | \R0\cdot\O1\cdot\B0\cdot\G{(-2)}=0
Второе слагаемое | C^3_{\R3}C^3_{\R1}D^{\R1}_1D^{\R2}_2 | C=[1 0 0;2 1 0;o3 2 r1] & D=[b1 0 0;-2 g1 0;1 -2 1]
Умножаем | \R1\cdot\O3\cdot\B1\cdot\G1=3
Складываем | \tilde t^{\R{12}}_{\R{31}}=0+3=3

@bulk3
Все равны 3 | \tilde t^{\R{21}}_{\R2}=3\,\R{c_2}\B{d_2}\G{d_1}
Обращаем | C=[2 3;1 2] | D=[2 -3;-1 2]
Столбец 2 | C=[2 r3;1 r2] | \R{c_2}=3+2=\R5
Строка 2 | D=[2 -3;b-1 b2] | \B{d_2}=-1+2=\B1
Строка 1 | D=[g2 g-3;-1 2] | \G{d_1}=2-3=\G{-1}
Умножаем | \tilde t^{\R{21}}_{\R2}=3\cdot\R5\cdot\B1\cdot\G{(-1)}=-15

@bulk5
Все равны 2 | \tilde t^{\R{12}}_{\R{123}}=2\,\R{c_1c_2c_3}\B{d_1d_2}
Обращаем | C=[1 2 3;0 1 2;0 0 1] | D=[1 -2 1;0 1 -2;0 0 1]
Столбцы C | [r1 g2 b3;r0 g1 b2;r0 g0 b1] | \R{1+0+0=1} & \G{2+1+0=3} & \B{3+2+1=6}
Строки D | [p1 p-2 p1;o0 o1 o-2;0 0 1] | \P{1-2+1=0} & \O{0+1-2=-1}
Умножаем | \tilde t^{\R{12}}_{\R{123}}=2\cdot\R1\cdot\G3\cdot\B6\cdot\P0\cdot\O{(-1)}=0
`)
