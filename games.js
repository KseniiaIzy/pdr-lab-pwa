// Міні-ігри. Числа й порядок проїзду — за ПДР (пп. 12.4–12.7, 15.9, 15.10, 16.11–16.13).
const SPEEDS=[
{icon:'🏘️',text:'У населеному пункті',v:50,rule:'12.4'},
{icon:'🏡🚶',text:'Житлова або пішохідна зона',v:20,rule:'12.5'},
{icon:'🛣️',text:'Автомагістраль (знак 5.1)',v:130,rule:'12.6'},
{icon:'🛣️↕️',text:'За містом: дорога з окремими проїзними частинами',v:110,rule:'12.6'},
{icon:'🌾🚗',text:'За містом: інші дороги, легковий автомобіль',v:90,rule:'12.6'},
{icon:'🔰',text:'За містом: стаж водія до 2 років',v:70,rule:'12.6'},
{icon:'🚗📦',text:'За містом: легковий з причепом',v:80,rule:'12.6'},
{icon:'🚌🧒',text:'За містом: автобус з організованою групою дітей',v:80,rule:'12.6'},
{icon:'🚚👥',text:'За містом: вантажівка з людьми в кузові',v:60,rule:'12.6'},
{icon:'🚗🪢🚙',text:'Буксирування',v:50,rule:'12.7'}];
const PLACES=[
{icon:'🚸',name:'Пішохідний перехід',act:'Зупинка',min:10,rule:'15.9'},
{icon:'✚',name:'Перехрестя без переходу',act:'Зупинка',min:10,rule:'15.9'},
{icon:'🚏',name:'Зупинка автобуса',act:'Зупинка',min:30,rule:'15.9'},
{icon:'🚧',name:'Дорожні роботи',act:'Зупинка',min:10,rule:'15.9'},
{icon:'🚂',name:'Залізничний переїзд',act:'Стоянка',min:50,rule:'15.10'},
{icon:'🗑️',name:'Контейнери для сміття',act:'Стоянка',min:5,rule:'15.10'}];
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

const ANGLE={S:0,W:90,N:180,E:270},COLORS=['#2f6fd0','#d0472f','#d9a400'],NAMES=['Синя','Червона','Жовта'];
const PATHS={straight:'M170 222V85',right:'M170 222Q170 170 232 170',left:'M170 222Q170 130 72 130'};
let game=null;

function playGame(type){
  clearInterval(timer);run=null;
  const data={speed:SPEEDS,place:PLACES,cross:CROSS}[type];
  game={type,queue:shuffle(data).slice(0,8),i:0,streak:0,right:0};
  game.total=game.queue.length;
  card();
}
function card(){
  const c=game.queue[game.i];
  if(!c){app.innerHTML=`<section style="text-align:center"><div style="font-size:64px">${game.right===game.total?'🏆':'👏'}</div><h1>${game.right}/${game.total}</h1><p>з першої спроби</p><button class="primary" onclick="playGame('${game.type}')">Ще раунд</button> <button onclick="home()">До статистики</button></section>`;return}
  game.done=false;game.tapped=[];game.colors=shuffle([0,1,2]);
  const dots=game.queue.map((_,i)=>`<i style="flex:1;height:8px;border-radius:4px;background:${i<game.i?'#43856c':i===game.i?'#203e35':'#e5e9e2'}"></i>`).join('');
  app.innerHTML=`<section style="text-align:center"><div style="display:flex;gap:4px">${dots}</div><p>🔥 ${game.streak}</p>${{speed:speedCard,place:placeCard,cross:crossCard}[game.type](c)}<div id="feedback"></div></section>`;
}
const grid=html=>`<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${html}</div>`;
function speedCard(c){
  return `<div style="font-size:64px">${c.icon}</div><h2>${c.text}</h2><p class="muted">Найбільша швидкість, км/год</p>`+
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
  const d=c.d=shuffle([0.5,0.8,1,1.4].map(k=>Math.round(c.min*k)))[0],x=70+Math.min(d/(c.min*1.5),1)*190;
  return `<h2>${c.act} тут дозволена?</h2><p>${c.name}</p><svg viewBox="0 0 340 130" style="width:100%" role="img" aria-label="${c.name}, ${d} м"><rect y="55" width="340" height="50" fill="#59645f"/><path d="M0 80H340" stroke="#fff" stroke-dasharray="14 10"/><text x="35" y="45" font-size="36" text-anchor="middle">${c.icon}</text><rect x="${x}" y="84" width="44" height="18" rx="6" fill="#2f6fd0"/><path d="M50 30H${x}M50 22V55M${x} 22V84" stroke="#c76a45" stroke-width="2" fill="none"/><text x="${(50+x)/2}" y="22" text-anchor="middle" font-size="18" font-weight="bold" fill="#20352f">${d} м</text></svg>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button data-v="true" onclick="pickPlace(true)">✅ Можна</button><button data-v="false" onclick="pickPlace(false)">⛔ Не можна</button></div>`;
}
function pickPlace(v){
  if(game.done)return;const c=game.queue[game.i],ok=c.d>=c.min;
  app.querySelector(`[data-v="${ok}"]`).classList.add('correct');
  if(v!==ok)app.querySelector(`[data-v="${v}"]`).classList.add('wrong');
  verdict(v===ok,`${c.act} заборонена ближче ${c.min} м · п. ${c.rule}`);
}
function crossCard(c){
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
  if(ok){game.streak++;if(!c.again)game.right++}
  else{game.streak=0;if(!c.again)game.queue.push({...c,again:true})}
  $('feedback').innerHTML=`<p style="font-size:40px;margin:8px">${ok?'✅':'❌'}</p><p>${text}</p><button class="primary" onclick="game.i++;card()">Далі</button>`;
}
