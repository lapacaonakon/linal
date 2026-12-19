// Формулы из глав-шпаргалок. Числовые коэффициенты остаются в разборе примера.
const tex=String.raw
const rule=(...formulas)=>({formulas})
const fraction=(a,b)=>tex`\dfrac{${a}}{${b}}`
const minors=[tex`\Delta_0`,tex`\R{\Delta_1}`,tex`\O{\Delta_2}`,tex`\B{\Delta_3}`,tex`\G{\Delta_4}`]
// У кривой последнее отношение — число. У поверхности добавляется ещё один квадрат.
const jacobi=n=>rule(
  Array.from({length:n+1},(_,i)=>fraction(minors[i+1],minors[i])+(i<n?'XYZ'[i]+'^2':'')).join('+')+'=0',
  tex`\Delta_0=1,\quad ${minors.slice(1,n+1).join('\\,')} \ne 0`,
)
const dolls=n=>rule(tex`\Delta_k=\det(\bar a_{ij})_{1\le i,j\le k}`,tex`1\le k\le ${n}`)
export const quadricRules={
  surface:jacobi(3),curve:jacobi(2),
  swap:rule(tex`R_i\leftrightarrow R_j`,tex`C_i\leftrightarrow C_j`),
  laplace:rule(tex`\det\bar A=\sum_j\H{\bar a_{ij}}(-1)^{i+j}\B{M_{ij}}`),
  ranks:rule(tex`r=r(A),\ R=r(\bar A)`,tex`R-r=0\Rightarrow 0`,tex`R-r=1:\ \B{-}\to 1,\ \R{+}\to-1`,tex`R-r=2\Rightarrow 2Z\ \text{или}\ 2Y`),
  numerator:rule(tex`\B{\Delta_3}\ne0,\quad\dfrac{\G{\Delta_4}}{\B{\Delta_3}}=0`,tex`X^2+Y^2-Z^2=\G0`),
  waist:rule(tex`X^2+Y^2=Z^2+c`,tex`Z=0`),
  dolls3:dolls(3),dolls4:dolls(4),
  wedding:rule(tex`x=u+v,\quad y=u-v`,tex`(u+v)(u-v)=u^2-v^2`),
  gauss:rule(tex`\Delta_{k-1}=0`,tex`A'=Q^T A Q`),
  tail:rule(tex`\R{d_1}X^2+\O{d_2}Y^2+\B{d_3}Z^2=-\G{d_4}`),
  printer:rule(tex`F(X,Y)=0`,tex`Z\in\mathbb R`),
  roots:t=>rule(tex`\O{\Delta_2}(${t})=0`,tex`\B{\Delta_3}(${t})=0`),
  determinants:rule(tex`\O{\Delta_2}=ac-b^2`,tex`\B{\Delta_3}=f\O{\Delta_2}+2bde-ae^2-cd^2`),
  parallel:rule(tex`\O{\Delta_2}=\B{\Delta_3}=0`,tex`K=(a+c)f-d^2-e^2`),
}
