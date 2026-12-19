// Міні-ігри. Числа й порядок проїзду — за ПДР (пп. 12.4–12.7, 15.9, 15.10, 16.11–16.13).
// Малюнки: вид збоку для транспорту, вид зверху для доріг
const svg=(w,h,body)=>`<svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:320px">${body}</svg>`;
const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const line=(d,color,w=3,dash='')=>`<path d="${d}" stroke="${color}" stroke-width="${w}" fill="none" stroke-dasharray="${dash}"/>`;
const wheel=x=>dot(x,95,10,'#20352f')+dot(x,95,4,'#ccd3ca');
const car=(x,color='#2f6fd0')=>`<path d="M${x} 93V75Q${x} 70 ${x+8} 69L${x+18} 52H${x+50}L${x+64} 69Q${x+76} 71 ${x+76} 80V93Z" fill="${color}"/><path d="M${x+22} 57H${x+33}V68H${x+15}ZM${x+37} 57H${x+47}L${x+56} 68H${x+37}Z" fill="#dcecf5"/>`+wheel(x+17)+wheel(x+59);
const person=(x,y,color)=>dot(x,y,6,'#e8b48c')+rect(x-6,y+6,12,18,color,5);
const scene=body=>svg(220,120,body+line('M0 107H220','#59645f',4));
const aerial=body=>svg(220,120,rect(0,0,220,120,'#dfe6d5')+body);
const ART={
town:scene(rect(8,30,34,77,'#9aa79f')+rect(48,52,30,55,'#c2a58a')+rect(176,40,36,67,'#9aa79f')+[14,28,182,198].map(x=>rect(x,48,8,10,'#fff')+rect(x,70,8,10,'#fff')).join('')+car(90)),
yard:scene(`<path d="M8 62L38 36L68 62Z" fill="#b5533c"/>`+rect(14,62,48,45,'#e3c9a8')+rect(30,80,16,27,'#7a5a40')+person(96,66,'#d0472f')+line('M92 90L88 106M100 90L104 106','#20352f')+dot(122,98,8,'#d9a400')+car(138)),
highway:aerial(rect(30,0,160,120,'#59645f')+rect(106,0,8,120,'#6f9a5f')+line('M68 0V120M152 0V120','#fff',3,'14 10')+rect(4,10,44,44,'#14803c',5)+line('M14 46L22 18M38 46L30 18M10 30H42','#fff')),
split:aerial(rect(20,10,180,44,'#59645f')+rect(20,70,180,44,'#59645f')+rect(20,54,180,16,'#6f9a5f')+[36,76,116,156,188].map(x=>dot(x,62,6,'#3f7d45')).join('')+line('M20 32H200M20 92H200','#fff',3,'14 10')+line('M60 20H150M140 14L152 20L140 26M160 102H70M80 96L68 102L80 108','#ffd84d')),
open:scene(dot(190,22,13,'#f5c400')+`<path d="M0 105Q60 55 120 105Q170 70 220 105Z" fill="#a9c58f"/>`+car(72)),
novice:scene(car(48,'#d0472f')+rect(140,22,66,50,'#f4f2eb',8)+rect(140,22,66,16,'#c76a45',8)+`<text x="173" y="62" font-size="20" font-weight="bold" text-anchor="middle" fill="#20352f">&lt;2 р.</text>`),
trailer:scene(`<path d="M22 88V62H86V88Z" fill="#8a9690"/>`+line('M86 84H112','#20352f',5)+wheel(54)+car(112,'#d0472f')),
bus:scene(rect(36,34,150,60,'#f0b400',12)+[48,82,116,150].map(x=>rect(x,44,26,28,'#dcecf5',4)+dot(x+13,62,7,'#e8b48c')+rect(x+6,66,14,6,'#2f6fd0')).join('')+wheel(70)+wheel(156)),
truck:scene(person(52,40,'#d0472f')+person(80,40,'#2f6fd0')+person(108,40,'#43856c')+rect(32,62,98,30,'#7a8780')+`<path d="M134 92V42H166L186 66V92Z" fill="#203e35"/>`+rect(142,50,22,18,'#dcecf5')+wheel(62)+wheel(164)),
tow:scene(car(10,'#8a9690')+line('M86 84Q112 98 138 84','#c76a45',4)+car(138))};
// об'єкт на дорозі для гри про відстані (дорога: y 55–105, об'єкт: x 10–60)
const bin=x=>rect(x,28,20,26,'#3f7d45',3)+rect(x-2,24,24,5,'#20352f',2);
const SPOTS={
zebra:[62,70,78,86,94].map(y=>rect(14,y,46,5,'#fff')).join(''),
cross:rect(10,0,50,130,'#59645f')+line('M35 0V50M35 110V130','#fff',2,'8 6'),
busstop:line('M20 54V20','#20352f')+rect(8,6,26,22,'#1f5fbf',3)+`<text x="21" y="23" font-size="15" text-anchor="middle">🚌</text>`+line('M8 62L18 72L28 62L38 72L48 62L58 72','#f5c400'),
works:`<path d="M35 6L58 48H12Z" fill="#fff" stroke="#c62f1e" stroke-width="5"/>`+rect(32,22,6,14,'#20352f')+dot(35,42,3,'#20352f')+[14,32,50].map(x=>`<path d="M${x} 76L${x+6} 60L${x+12} 76Z" fill="#e8721c"/>`).join(''),
rail:[58,66,74,82,90,98].map(y=>rect(16,y,38,4,'#8a6a4a')).join('')+line('M24 52V108M46 52V108','#d5d9d6',4)+line('M20 14L50 40M50 14L20 40','#c62f1e',6),
bins:bin(12)+bin(38)};
const SPEEDS=[
{art:'town',text:'У населеному пункті',v:50,rule:'12.4'},
{art:'yard',text:'Житлова або пішохідна зона',v:20,rule:'12.5'},
{art:'highway',text:'Автомагістраль (знак 5.1)',v:130,rule:'12.6'},
{art:'split',text:'За містом: дорога з окремими проїзними частинами',v:110,rule:'12.6'},
{art:'open',text:'За містом: інші дороги, легковий автомобіль',v:90,rule:'12.6'},
{art:'novice',text:'За містом: стаж водія до 2 років',v:70,rule:'12.6'},
{art:'trailer',text:'За містом: легковий з причепом',v:80,rule:'12.6'},
{art:'bus',text:'За містом: автобус з організованою групою дітей',v:80,rule:'12.6'},
{art:'truck',text:'За містом: вантажівка з людьми в кузові',v:60,rule:'12.6'},
{art:'tow',text:'Буксирування',v:50,rule:'12.7'}];
const PLACES=[
{art:'zebra',name:'Пішохідний перехід',act:'Зупинка',min:10,rule:'15.9'},
{art:'cross',name:'Перехрестя без переходу',act:'Зупинка',min:10,rule:'15.9'},
{art:'busstop',name:'Зупинка автобуса',act:'Зупинка',min:30,rule:'15.9'},
{art:'works',name:'Дорожні роботи',act:'Зупинка',min:10,rule:'15.9'},
{art:'rail',name:'Залізничний переїзд',act:'Стоянка',min:50,rule:'15.10'},
{art:'bins',name:'Контейнери для сміття',act:'Стоянка',min:5,rule:'15.10'}];
// cars записані в правильному порядку проїзду
const CROSS=[
{cars:[{from:'E',turn:'straight'},{from:'S',turn:'straight'}],why:'Рівнозначні дороги: дай дорогу тому, хто праворуч (16.12).'},
{cars:[{from:'S',turn:'straight'},{from:'W',turn:'straight'}],why:'Для машини зліва інша є перешкодою праворуч (16.12).'},
{cars:[{from:'N',turn:'straight'},{from:'S',turn:'left'}],why:'Повертаєш ліворуч — пропусти зустрічного (16.13).'},
{cars:[{from:'N',turn:'straight'},{from:'E',turn:'straight'},{from:'S',turn:'straight'}],why:'Першою їде та, в кого праворуч вільно (16.12).'},
{main:['W','E'],cars:[{from:'E',turn:'straight'},{from:'S',turn:'straight'}],why:'Головна дорога важливіша за «праворуч» (16.11).'},
{main:['N','S'],cars:[{from:'S',turn:'straight'},{from:'E',turn:'straight'}],why:'З другорядної пропускають головну, навіть якщо вона зліва (16.11).'},
{main:['N','S'],cars:[{from:'N',turn:'straight'},{from:'S',turn:'left'}],why:'Обидві на головній: лівий поворот пропускає зустрічного (16.13).'},
{cars:[{from:'W',turn:'straight',tram:true},{from:'S',turn:'straight'}],why:'На рівнозначних дорогах трамвай має перевагу (16.12).'}];

// варіанти, що посилаються один на одного («Відповіді 1 та 2», «усі перелічені»), лишаються на місцях
const REFERS=/відповід|пункт|перелічен|перерахован|зазначен|вказан|наведен|правильн|(^|[^а-яіїєґ])([1-4] *(,|і|та|або|чи) *[1-4]|все|всі|усі|всіх|усіх|обидв|обох|жод)/i;
// «Знак 2», «Тільки Б»: номери й літери відповідають тим, що на малюнку
const NUMBERED=/[Зз]нак[а-яіїє]* *[1-6]|(^| )[1-6АБВГ](\.| *$)/;
const keepOrder=q=>q.options.some(o=>REFERS.test(o)||NUMBERED.test(o));
const SIDES=['S','W','N','E'];
// поворот усього перехрестя: правила не змінюються, а картинка інша
function turned(c,k){const t=f=>SIDES[(SIDES.indexOf(f)+k)%4];return{...c,main:c.main&&c.main.map(t),cars:c.cars.map(a=>({...a,from:t(a.from)}))}}
// один масштаб для всіх карток, щоб місце машини не підказувало відповідь
const carX=d=>60+d*3.2;
const EXIT='<button id="exit" onclick="home()">✕ Вийти</button>';
const ANGLE={S:0,W:90,N:180,E:270},COLORS=['#2f6fd0','#d0472f','#d9a400'],NAMES=['Синя','Червона','Жовта'];
const PATHS={straight:'M170 222V85',right:'M170 222Q170 170 232 170',left:'M170 222Q170 130 72 130'};
let game=null;
// повторення по днях (система Лейтнера): чим більше вдалих повторень, тим довша пауза
const WAIT=[0,1,3,7,21],GAMES={speed:['🚀 Спідометр',SPEEDS],place:['🅿️ Можна тут стати?',PLACES],cross:['🚦 Хто перший?',CROSS]};
const cardId=c=>c.art||JSON.stringify([c.main,c.cars]);
const today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000);
function schedule(prev,ok,day,last=Infinity){
  if(!ok)return{box:0,due:day};
  if(prev&&prev.due>day)return prev; // вільне тренування не відсуває картку
  const box=Math.min((prev?prev.box:0)+1,WAIT.length-1);
  return{box,due:Math.max(day+1,Math.min(day+WAIT[box],last))}; // не пізніше, ніж напередодні іспиту
}
const dueCards=(cards,saved,day)=>cards.filter(c=>!(saved[cardId(c)]?.due>day));
const memory=()=>state.games||(state.games={});
const gamesHome=()=>Object.entries(GAMES).map(([type,[name,cards]])=>{const n=dueCards(cards,memory(),today()).length;return `<button onclick="playGame('${type}')">${name} · ${n||'✓'}</button> `}).join('');

function playGame(type){
  clearInterval(timer);run=null;
  const data=GAMES[type][1],due=dueCards(data,memory(),today());
  // спершу ті, що вже бачила, потім нові; якщо на сьогодні нічого — вільне тренування
  const queue=shuffle(due.length?due:data).sort((a,b)=>(cardId(b) in memory())-(cardId(a) in memory())).slice(0,8);
  game={type,queue:shuffle(queue),i:0,streak:0,right:0};
  game.total=game.queue.length;
  card();
}
function card(){
  const c=game.queue[game.i];
  if(!c){app.innerHTML=`<section style="text-align:center"><div style="font-size:64px">${game.right===game.total?'🏆':'👏'}</div><h1>${game.right}/${game.total}</h1><p>з першої спроби</p><p class="muted">На сьогодні лишилося: ${dueCards(GAMES[game.type][1],memory(),today()).length}. Решта повернеться в інші дні.</p><button class="primary" onclick="playGame('${game.type}')">Ще раунд</button> <button onclick="home()">До статистики</button></section>`;return}
  game.done=false;game.tapped=[];game.rot=Math.floor(Math.random()*4);game.colors=shuffle([0,1,2]);
  const dots=game.queue.map((_,i)=>`<i style="flex:1;height:8px;border-radius:4px;background:${i<game.i?'#43856c':i===game.i?'#203e35':'#e5e9e2'}"></i>`).join('');
  app.innerHTML=`<section style="text-align:center">${EXIT}<div style="display:flex;gap:4px">${dots}</div><p>🔥 ${game.streak}</p>${{speed:speedCard,place:placeCard,cross:crossCard}[game.type](c)}<div id="feedback"></div></section>`;scrollTo(0,0);
}
const grid=html=>`<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${html}</div>`;
function speedCard(c){
  return `${ART[c.art]}<h2>${c.text}</h2><p class="muted">Найбільша швидкість, км/год</p>`+
    grid([20,50,60,70,80,90,110,130].map(v=>`<button class="option" style="text-align:center;font-size:22px" data-v="${v}" onclick="pickSpeed(${v})">${v}</button>`).join(''));
}
function pickSpeed(v){
  if(game.done)return;const c=game.queue[game.i];
  app.querySelector(`[data-v="${c.v}"]`).classList.add('correct');
  if(v!==c.v)app.querySelector(`[data-v="${v}"]`).classList.add('wrong');
  verdict(v===c.v,`${c.v} км/год · п. ${c.rule}`);
}
function placeCard(c){
  // дистанції довкола межі, щоб доводилося згадувати саме число
  const d=c.d=shuffle([0.5,0.8,1,1.4].map(k=>Math.round(c.min*k)))[0],x=carX(d);
  return `<h2>${c.act} тут дозволена?</h2><p>${c.name}</p><svg viewBox="0 0 340 130" style="width:100%" role="img" aria-label="${c.name}, ${d} м"><rect y="55" width="340" height="50" fill="#59645f"/><path d="M0 80H340" stroke="#fff" stroke-dasharray="14 10"/>${SPOTS[c.art]}<rect x="${x}" y="84" width="44" height="18" rx="6" fill="#2f6fd0"/><path d="M60 30H${x}M60 22V55M${x} 22V84" stroke="#c76a45" stroke-width="2" fill="none"/><text x="${x+6}" y="36" font-size="18" font-weight="bold" fill="#20352f">${d} м</text></svg>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button data-v="true" onclick="pickPlace(true)">✅ Можна</button><button data-v="false" onclick="pickPlace(false)">⛔ Не можна</button></div>`;
}
function pickPlace(v){
  if(game.done)return;const c=game.queue[game.i],ok=c.d>=c.min;
  app.querySelector(`[data-v="${ok}"]`).classList.add('correct');
  if(v!==ok)app.querySelector(`[data-v="${v}"]`).classList.add('wrong');
  verdict(v===ok,`${c.act} заборонена ближче ${c.min} м · п. ${c.rule}`);
}
function crossCard(card){
  const c=turned(card,game.rot);
  const cars=c.cars.map((car,i)=>{const color=car.tram?'#2e8b57':COLORS[game.colors[i]];return `<g transform="rotate(${ANGLE[car.from]} 150 150)" data-car="${i}" onclick="pickCar(${i})" style="cursor:pointer"><path d="${PATHS[car.turn]}" fill="none" stroke="${color}" stroke-width="5" stroke-dasharray="9 6" marker-end="url(#arrow)"/><rect x="155" y="${car.tram?215:225}" width="30" height="${car.tram?80:52}" rx="8" fill="${color}" stroke="#fff" stroke-width="2"/><text x="170" y="258" font-size="20" text-anchor="middle" transform="rotate(${-ANGLE[car.from]} 170 251)">${car.tram?'🚋':''}</text></g>`}).join('');
  const signs=c.main?Object.entries({S:[218,221],W:[79,218],N:[82,79],E:[221,82]}).map(([f,[x,y]])=>`<g transform="translate(${x} ${y})">${c.main.includes(f)?'<path d="M0-13L13 0L0 13L-13 0Z" fill="#f5c400" stroke="#fff" stroke-width="3"/>':'<path d="M-12-10H12L0 11Z" fill="#fff" stroke="#c62f1e" stroke-width="4"/>'}</g>`).join(''):'';
  return `<h2>Хто їде першим?</h2><p class="muted">Натискай на транспорт по черзі</p><svg viewBox="0 0 300 300" style="width:100%;max-width:420px"><defs><marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0 0L10 5L0 10Z"/></marker></defs><rect width="300" height="300" fill="#dfe6d5"/><path d="M110 0H190V300H110ZM0 110H300V190H0Z" fill="#59645f"/><path d="M150 0V105M150 195V300M0 150H105M195 150H300" stroke="#fff" stroke-dasharray="10 8"/>${signs}${cars}</svg><p id="order">&nbsp;</p>`;
}
function pickCar(i){
  if(game.done||game.tapped.includes(i))return;const c=game.queue[game.i];
  const label=j=>c.cars[j].tram?'Трамвай':NAMES[game.colors[j]];
  const ok=i===game.tapped.length;
  if(ok){game.tapped.push(i);app.querySelector(`[data-car="${i}"]`).style.opacity=.3;$('order').textContent=game.tapped.map(label).join(' → ');if(game.tapped.length<c.cars.length)return}
  $('order').textContent=c.cars.map((_,j)=>label(j)).join(' → ');
  verdict(ok,c.why);
}
function verdict(ok,text){
  game.done=true;const c=game.queue[game.i];
  if(!c.again){memory()[cardId(c)]=schedule(memory()[cardId(c)],ok,today(),examDay()-1);save()}
  if(ok){game.streak++;if(!c.again)game.right++}
  else{game.streak=0;if(!c.again)game.queue.push({...c,again:true})}
  $('feedback').innerHTML=`<p style="font-size:40px;margin:8px">${ok?'✅':'❌'}</p><p>${text}</p><button class="primary" onclick="game.i++;card()">Далі</button>`;$('feedback').scrollIntoView({block:'nearest'});
}
