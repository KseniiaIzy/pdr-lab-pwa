const vm=require('vm'),fs=require('fs'),assert=require('assert');
const dir=process.argv[2]||__dirname;
const c={};vm.createContext(c);
vm.runInContext(fs.readFileSync(dir+'/games.js','utf8')+';this.d={SPEEDS,PLACES,CROSS,keepOrder,carX,turned,schedule,dueCards,cardId}',c);
const {SPEEDS,PLACES,CROSS,keepOrder,carX,turned,schedule,dueCards,cardId}=c.d;
// independent oracle for priority rules
const RIGHT={S:'E',E:'N',N:'W',W:'S'},OPP={S:'N',N:'S',E:'W',W:'E'};
function yields(a,b,main){ // must a give way to b
  const am=main&&main.includes(a.from),bm=main&&main.includes(b.from);
  if(main&&am!==bm) return bm;
  if(a.tram!==b.tram) return !!b.tram;
  if(RIGHT[a.from]===b.from) return true;
  return OPP[a.from]===b.from&&a.turn==='left'&&b.turn!=='left';
}
for(const s of CROSS){
  const left=[...s.cars],order=[];
  while(left.length){const i=left.findIndex(a=>left.every(b=>a===b||!yields(a,b,s.main)));assert(i>=0,'deadlock');
    assert(left.filter(a=>left.every(b=>a===b||!yields(a,b,s.main))).length===1,'ambiguous '+s.why);
    order.push(left.splice(i,1)[0]);}
  assert.strictEqual(order.map(x=>x.from).join(),Array.from(s.cars,x=>x.from).join(),'order: '+s.why);
}
const limits={'перехід':10,'перехрестя':10,'зупинк':30,'роботи':10,'переїзд':50,'контейнер':5};
for(const p of PLACES){const k=Object.keys(limits).find(k=>p.name.toLowerCase().includes(k));assert.strictEqual(p.min,limits[k],p.name);}
assert.strictEqual(Array.from(SPEEDS,x=>x.v).sort((a,b)=>a-b).join(),[20,50,50,60,70,80,80,90,110,130].join());
// машина стоїть за однаковим масштабом: її місце залежить лише від метрів, а не від межі
assert.strictEqual((carX(30)-carX(20))/10,(carX(10)-carX(0))/10);
assert.strictEqual(carX.length,1);assert(carX(70)+44<=340);
// поворот перехрестя не змінює порядок проїзду
for(const s of CROSS)for(let k=0;k<4;k++){const t=turned(s,k);
  t.cars.forEach((a,i)=>t.cars.forEach((b,j)=>assert.strictEqual(yields(a,b,t.main),yields(s.cars[i],s.cars[j],s.main))));}
// варіанти, що посилаються на порядок, не перемішуються
const html=fs.readFileSync(dir+'/index.html','utf8');
assert(html.includes('keepOrder(q)'),'show() does not shuffle');
const from=html.indexOf('const base=')+11,base=JSON.parse(html.slice(from,html.indexOf('];const key=',from)+1));
for(const q of base)if(q.options.some(o=>/[Вв]ідповід[іь] *\d|(пунктах|відповідях) *\d|перелічен/.test(o)))assert(keepOrder(q),q.id);
const kept=base.filter(keepOrder).length;assert(kept<base.length*0.35,'kept '+kept);
console.log('kept order',kept,'of',base.length);
// повторення по днях: 1, 3, 7, 21; помилка повертає картку на сьогодні
let p,day=100;const gaps=[];
for(let n=0;n<5;n++){p=schedule(p,true,day);gaps.push(p.due-day);day=p.due;}
assert.strictEqual(gaps.join(),'1,3,7,21,21');
assert.strictEqual(schedule(p,false,day).due,day);assert.strictEqual(schedule(p,false,day).box,0);
const early=schedule(undefined,true,100);assert.strictEqual(schedule(early,true,100).due,101,'free practice must not promote');
const all=[...SPEEDS,...PLACES,...CROSS];assert.strictEqual(new Set(Array.from(all,cardId)).size,all.length,'ids');
const saved={[cardId(SPEEDS[0])]:{box:1,due:101},[cardId(SPEEDS[1])]:{box:0,due:100}};
assert.strictEqual(dueCards(SPEEDS,saved,100).length,SPEEDS.length-1);assert.strictEqual(dueCards(SPEEDS,saved,101).length,SPEEDS.length);
// план до іспиту
vm.runInContext(fs.readFileSync(dir+'/plan.js','utf8')+';this.p={reviewCard,planToday,pickBatch}',c);
const {reviewCard,planToday,pickBatch}=c.p;
const bankQ=Array.from({length:418},(_,i)=>({id:'q'+i})),stats={};
const t0=1000,exam=t0+10;
let pl=planToday(bankQ,stats,t0,exam);assert.strictEqual(pl.newLeft,42);
assert.strictEqual(planToday(bankQ,stats,exam-3,exam).newLeft,140,'three days left: new questions fill all three');
assert.strictEqual(pickBatch(bankQ,pl,x=>x).length,10);
const answer=(id,ok,day)=>{const s=stats[id]||(stats[id]={n:0,r:0});s.n++;s.last=ok;reviewCard(s,ok,day,exam-1);};
answer('q0',true,t0);answer('q1',false,t0);
assert(stats.q0.due>=exam,'first-try correct must not return before the exam');assert.strictEqual(stats.q1.due,t0);
pl=planToday(bankQ,stats,t0,exam);assert.strictEqual(pl.newLeft,40);assert.strictEqual(Array.from(pl.due,q=>q.id).join(),'q1');
assert(Array.from(pickBatch(bankQ,pl,x=>x),q=>q.id).includes('q1'));
answer('q1',true,exam-3);assert(stats.q1.due<=exam-1,'mistake returns before exam');
// симуляція: щодня виконати план — до дня перед іспитом бачені всі питання
for(const k in stats)delete stats[k];
for(let day=t0;day<exam;day++){for(let guard=0;guard<100;guard++){const p=planToday(bankQ,stats,day,exam);if(!p.left)break;
  for(const q of pickBatch(bankQ,p,x=>x))answer(q.id,true,day);assert(guard<99,'plan never ends');}
  if(day===exam-1)assert.strictEqual(Object.keys(stats).length,418);}
// режим «нові» бере лише небачене; пробний тест підсвічує відповідь одразу, як інші режими
assert(html.includes("if(mode==='new')b=todayPlan().fresh;"),'no unseen-only mode');
assert(!html.includes("if(run.mode==='exam')return next()"),'exam skips feedback');
// скрипти ділять один глобальний простір: однакові імена мовчки перезаписують одне одного
const names=src=>[...src.matchAll(/^(?:async )?(?:function|const|let) ([A-Za-z_]\w*)/gm)].map(m=>m[1]);
const inline=html.slice(html.indexOf('const $=id'));
const mine=[...names(fs.readFileSync(dir+'/games.js','utf8')),...names(fs.readFileSync(dir+'/plan.js','utf8'))];
const theirs=new Set([...inline.matchAll(/function ([A-Za-z_]\w*)\(/g)].map(m=>m[1]).concat(['app','state','run','timer','topics','base','key','bank','esc','pct','$']));
assert.strictEqual(mine.filter(n=>theirs.has(n)).join(),'','name collision');
// скрипти з версією в адресі, інакше браузер змішує старі й нові файли з кешу; офлайн-список має ті самі адреси
const sw=fs.readFileSync(dir+'/sw.js','utf8'),ver=sw.match(/pdr-lab-pwa-(v\d+)/)[1];
for(const f of ['games.js','plan.js','bank.js','why.js']){assert(html.includes(`src="${f}?${ver}"`),f+' not versioned');assert(sw.includes(`'./${f}?${ver}'`),f+' not cached');}
assert(inline.length>1000&&inline.length<html.length,'inline script not found');
// повний банк категорії B
vm.runInContext(fs.readFileSync(dir+'/bank.js','utf8')+';this.more=MORE',c);
const full=[...base,...c.more],topicKeys=Object.keys(vm.runInNewContext('('+html.match(/const topics=(\{[^}]*\})/)[1]+')'));
assert.strictEqual(full.length,1762);assert.strictEqual(new Set(full.map(q=>q.id)).size,1762,'duplicate ids');
for(const q of full){assert(q.correct>=0&&q.correct<q.options.length,q.id);assert(topicKeys.includes(q.topic),q.id+' '+q.topic);assert(q.question.length>5&&Array.from(q.options).every(o=>o.trim()),q.id);}
for(const q of c.more)if(q.image)assert(fs.statSync(dir+'/'+q.image).size>100,q.image);
assert(html.includes('...base,...MORE,'),'bank() ignores the new questions');
for(const q of full)if(q.options.some(o=>/^Знаки? *\d/.test(o)))assert(keepOrder(q),'numbered signs shuffled '+q.id);
// пояснення: лише для наявних питань, правильний варіант не названий хибним, чужий текст екранується
const w={esc:s=>String(s).replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';')};vm.createContext(w);
vm.runInContext(fs.readFileSync(dir+'/why.js','utf8')+';this.p={WHY,why}',w);
const byId=new Map(full.map(q=>[q.id,q]));
assert(Object.keys(w.p.WHY).length>1600);
for(const [id,x] of Object.entries(w.p.WHY)){const q=byId.get(id);assert(q&&x.t,id);for(const k in x.w||{})assert(+k>=1&&+k<=q.options.length&&+k!==q.correct+1,id+' wrong-option '+k);}
w.p.WHY.zz={t:'<img onerror=1>',w:{1:'<u>'},r:'<i>'};
assert(!/<img|<u>|<i>/.test(w.p.why({id:'zz',correct:1},0)),'unescaped');
assert(w.p.why({id:'none',explanation:'запасне'},0).includes(w.esc('запасне').slice(0,6)));
console.log('OK',CROSS.length,'crossings',PLACES.length,'places',SPEEDS.length,'speeds');
