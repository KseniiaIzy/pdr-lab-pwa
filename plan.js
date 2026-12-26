// План до іспиту: помилки й повторення спершу, нові питання рівномірно на всі дні до дати.
const EXAM='2026-12-29',BATCH=10;
const examDay=()=>Date.parse(state.examDate||EXAM)/86400000;
function reviewCard(s,ok,day,last){
  const first=s.due===undefined&&s.n===1;
  if(first){s.first=day;
    // знаєш з першого разу — до іспиту не повертається, повторюємо лише помилки
    if(ok){s.box=3;s.due=last+30;return}}
  const next=schedule(s.due===undefined?(first?{box:0,due:day}:undefined):{box:s.box,due:s.due},ok,day,last);
  s.box=next.box;s.due=next.due;
}
function planToday(list,stats,day,exam){
  const seen=list.filter(q=>stats[q.id]),fresh=list.filter(q=>!stats[q.id]);
  const due=seen.filter(q=>!(stats[q.id].due>day)).sort((a,b)=>(stats[a.id].last!==false)-(stats[b.id].last!==false));
  const done=seen.filter(q=>stats[q.id].first===day).length;
  const quota=Math.ceil((fresh.length+done)/Math.max(1,exam-day));
  const newLeft=Math.min(fresh.length,Math.max(0,quota-done));
  return{due,fresh,newLeft,left:due.length+newLeft};
}
function pickBatch(list,p,mix){
  const n=Math.min(p.newLeft,Math.max(3,BATCH-p.due.length));
  const batch=[...p.due.slice(0,BATCH-n),...mix(p.fresh).slice(0,n)];
  // план виконано, а займатися хочеться ще
  return batch.length?batch:[...mix(p.fresh),...mix(list)].slice(0,BATCH);
}
const todayPlan=()=>planToday(bank(),state.stats,today(),examDay());
function planCard(){
  const p=todayPlan(),total=bank().length,days=examDay()-today();
  return `<section><small class="muted">${days>0?`До іспиту ${days} дн.`:'День іспиту'}</small><h2>${p.left?`Сьогодні: ${p.newLeft} нових, ${p.due.length} на повторення`:'✅ План на сьогодні виконано'}</h2>${p.fresh.length?`<button class="primary" style="width:100%;font-size:20px" onclick="start('new')">▶ Нові питання · ${Math.min(20,p.fresh.length)}</button>`:''}<button style="width:100%" onclick="start('today')">Повторення + нові · ${BATCH}</button><p>Бачила ${total-p.fresh.length} з ${total}</p><div class="bar"><i style="width:${pct(total-p.fresh.length,total)}%"></i></div><p><label>Дата іспиту <input type="date" value="${esc(state.examDate||EXAM)}" onchange="state.examDate=this.value;save();home()"></label></p><p class="note">Банк категорії B за наказом №225. Для пробного іспиту є також <a href="https://pdr.infotech.gov.ua/tests/service-center">офіційний тренажер</a>.</p></section>`;
}
// картинки для офлайну докачуються тихо й переживають оновлення застосунку
async function cacheImages(){
  const c=await caches.open('pdr-img');
  for(const q of MORE)if(q.image&&!(await c.match(q.image)))await c.add(q.image).catch(()=>{});
}
