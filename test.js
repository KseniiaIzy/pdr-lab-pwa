const vm=require('vm'),fs=require('fs'),assert=require('assert');
const dir=process.argv[2]||__dirname;
const c={};vm.createContext(c);
vm.runInContext(fs.readFileSync(dir+'/games.js','utf8')+';this.d={SPEEDS,PLACES,CROSS,keepOrder,carX,turned}',c);
const {SPEEDS,PLACES,CROSS,keepOrder,carX,turned}=c.d;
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
console.log('OK',CROSS.length,'crossings',PLACES.length,'places',SPEEDS.length,'speeds');
