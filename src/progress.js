// В отчёте используются номера из экзаменационного листа.
export const blocks=[
  ['Евклидовы пространства и матрица Грама','Модуль 1',[1,2,6,7]],
  ['Ортогональные системы и базисы','Модуль 1',[3,4,5,8]],
  ['Сопряжённые операторы','Модуль 1',[9,10,11,12,13]],
  ['Самосопряжённые операторы и главные оси','Модуль 1',[14,15,16]],
  ['Ортогональные операторы на плоскости','Модуль 1',[17,18]],
  ['Теорема Эйлера и канонический вид','Модуль 1',[19,20]],
  ['Двойственность и смена базиса','Модуль 2',[21,22,23]],
  ['Тензоры, компоненты и базис','Модуль 2',[24,25,26]],
  ['Закон преобразования тензора','КР2',[27]],
  ['Произведение и свёртка','Модуль 2',[28,29]],
  ['Симметрирование и альтернирование','Модуль 2',[30]],
  ['Аффинное пространство','Модуль 2',[31]],
  ['Центр квадрики','Модуль 2',[32]],
  ['Аффинные инварианты','Модуль 2',[33]],
  ['Кривые второго порядка','КР2',[34]],
  ['Поверхности второго порядка','КР2',[35]],
  ['Квадрики в евклидовом пространстве','КР2',[36]],
]
// Нумерация и коды сохраняются при изменении подписей интерфейса.
export const groups=[
  ['Определения',['О1','Форма','Строгая математическая форма'],['О2','Смысл','Концепция определения'],['О3','Выбор','Узнать и выбрать определение']],
  ['Доказательство',['Д1','Условия','Строгая формулировка условий'],['Д2','Идея','Идея доказательства'],['Д3','Строгость','Строгий вывод'],['Д4','Целиком','Воспроизвести доказательство целиком']],
  ['Практика',['П1','Идея','Идея решения задачи'],['П2','Алгоритм','Алгоритм решения'],['П3','С нуля','Решить самостоятельно с нуля']],
]
export const criteria=groups.flatMap(group=>group.slice(1))
export const progressKey='linal:progress:v1'
export const validValue=v=>v===null || (Number.isInteger(v) && v>=0 && v<=100)
const codes=new Set(criteria.map(([key])=>key))
const isRecord=obj=>obj && typeof obj==='object' && !Array.isArray(obj)

export function readReport() {
  const saved=JSON.parse(localStorage.getItem(progressKey) || '{}')
  if (!isRecord(saved)) throw Error('Не удалось прочитать отчёт')
  for (const [id,row] of Object.entries(saved)) {
    if (!Number.isInteger(+id) || +id<1 || +id>36 || !isRecord(row)) throw Error('Неизвестный вопрос')
    for (const [key,v] of Object.entries(row)) {
      if(key==='note' && typeof v==='string') continue
      if(!codes.has(key) || !Array.isArray(v) || v.length!==2 || !v.every(validValue))
        throw Error('Неверный формат оценки')
    }
  }
  return saved
}
function parseValue(s) {
  if (s==='-') return undefined
  if (s==='?') return null
  if (/^\d{1,3}%?$/.test(s)) {
    const value=parseInt(s,10)
    if (validValue(value)) return value
  }
  throw Error('Ожидается целый процент от 0 до 100, «-» или «?»')
}
// В командах разрешены только описанные поля. Один ошибочный пункт отменяет весь пакет.
export function parseStatus(text) {
  const lines=text.split('\n')
  const start=lines.findLastIndex(line=>/^\/\s*status\s*$/i.test(line.trim()))
  if(start<0) return null
  const changes=[], seen=new Set()
  let n=start
  try {
    for(n=start+1;n<lines.length;n++){
      const line=lines[n].trim()
      if(!line) continue
      const match=/^[-•]\s*№?(\d{1,2})\s+(\S+)\s+(.+)$/u.exec(line)
      if (!match) throw Error('Нужна строка вида «- 05 П2 80/60»')
      const id=+match[1], key=match[2].toUpperCase(), raw=match[3].trim()
      if(id<1 || id>36) throw Error('Номер вопроса от 1 до 36')
      if(seen.has(id+key)) throw Error('Повтор одного поля')
      seen.add(id+key)
      if (key==='СТАТУС') changes.push({id,key:'note',value:raw==='?'?'':raw})
      else {
        if(!codes.has(key)) throw Error('Допустимы О1–О3, Д1–Д4, П1–П3 и статус')
        const pair=raw.split('/').map(s=>parseValue(s.trim()))
        if(pair.length>2 || pair.every(v=>v===undefined)) throw Error('Укажите готовность или шанс')
        changes.push({id,key,value:pair})
      }
    }
  } catch(e){return {error:'Строка '+(n+1)+'. '+e.message}}
  if(!changes.length) return {error:'- 05 П2 80/60 · готовность / шанс на экзамене'}
  return {changes,notes:lines.slice(0,start).join('\n')}
}

export function applyChanges(prev,changes) {
  const next={...prev}
  for(const {id,key,value} of changes){
    const row={...next[id]}
    if(key==='note') {
      if(value) row.note=value
      else delete row.note
    } else {
      const pair=[0,1].map(i=>value[i]===undefined ? row[key]?.[i]??null : value[i])
      if(!pair.every(validValue)) throw Error('Значения должны быть целыми от 0 до 100')
      if(pair.every(v=>v===null)) delete row[key]
      else row[key]=pair
    }
    if(Object.keys(row).length) next[id]=row
    else delete next[id]
  }
  return next
}

export function average(values) {
  const filled=values.filter(Number.isFinite)
  return filled.length ? Math.round(filled.reduce((a,b)=>a+b,0)/filled.length) : null
}
