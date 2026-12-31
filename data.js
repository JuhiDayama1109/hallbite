const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],MEALS=['Breakfast','Lunch','Snacks','Dinner'],STATUS=['Pending','Reviewed','Resolved'],CATS=['Food quality','Variety','Hygiene','Service','Other'],TYPES=['Vegetarian','Non-Vegetarian','Dessert'];
const TODAY=DAYS[(new Date().getDay()+6)%7];
function seed(){
  const list='Idli Sambar,🥣,0|Aloo Paratha,🫓,0|Poha,🍚,0|Egg Bhurji,🍳,1|Masala Dosa,🥞,0|Rajma Chawal,🍛,0|Chole Bhature,🫓,0|Veg Thali,🍱,0|Chicken Curry,🍗,1|Fish Fry,🐟,1|Samosa,🥟,0|Pasta,🍝,0|Vada Pav,🍔,0|Maggi,🍜,0|Paneer Butter Masala,🧀,0|Egg Curry,🥚,1|Veg Biryani,🍚,0|Chicken Biryani,🍗,1|Gulab Jamun,🍮,2|Kheer,🍨,2';
  const dishes=list.split('|').map((s,i)=>{const[name,icon,t]=s.split(',');return{id:'d'+i,name,icon,type:TYPES[t],desc:name+' from the hall kitchen',img:'',special:[8,14,17].includes(i),today:false}});
  const slots=[[0,1,2,3,4,1,4],[5,7,6,7,5,6,16],[10,11,12,13,10,12,11],[14,15,8,11,9,14,17]];
  const extra=[[],[],[],[[18],[],[19],[],[18],[],[19]]];
  const week={};DAYS.forEach((d,i)=>{week[d]={};MEALS.forEach((m,j)=>week[d][m]=['d'+slots[j][i],...((extra[j][i])||[]).map(x=>'d'+x)])});
  const ratings={};dishes.forEach((d,i)=>ratings[d.id]={s1:3+i%3,s2:2+(i*7)%4});
  return{dishes,week,ratings,feedback:[{id:'f1',cat:'Variety',text:'More fruit at breakfast, please.',status:'Pending',at:Date.now()}],polls:[{id:'p1',q:'Which Sunday special?',options:['Chicken Biryani','Paneer Tikka','Pasta'],votes:{s1:'Pasta'},open:true}]};
}
let db;
function load(){try{db=JSON.parse(localStorage.getItem('hallbite'))}catch(e){db=null}if(!db){db=seed();save()}}
function save(){try{localStorage.setItem('hallbite',JSON.stringify(db))}catch(e){alert('Could not save. Storage may be full: try a smaller image.')}}
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const dish=id=>db.dishes.find(d=>d.id===id);
const count=id=>Object.keys(db.ratings[id]||{}).length;
const avg=id=>count(id)?Object.values(db.ratings[id]).reduce((a,b)=>a+b,0)/count(id):0;
const weekIds=()=>[...new Set(DAYS.flatMap(d=>MEALS.flatMap(m=>db.week[d][m])))];
const rated=()=>weekIds().filter(count).map(dish);
const best=()=>rated().sort((a,b)=>avg(b.id)-avg(a.id)||count(b.id)-count(a.id));
const popular=()=>rated().sort((a,b)=>count(b.id)-count(a.id)||avg(b.id)-avg(a.id));
const src=d=>d.img||'images/'+d.name.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-')+'.jpg';
const emoji=d=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 60"><text x="50" y="42" font-size="36" text-anchor="middle">${d.icon||'🍽️'}</text></svg>`);
document.addEventListener('error',e=>{const t=e.target;if(t.tagName!=='IMG')return;const d=db.dishes.find(x=>t.getAttribute('src')===src(x));if(d)t.src=emoji(d)},true);
const opts=(a,sel)=>a.map(x=>`<option ${x===sel?'selected':''}>${x}</option>`).join('');
const bar=(label,n,total)=>`<div>${esc(label)}: ${n}<div class="bar"><i style="width:${total?n/total*100:0}%"></i></div></div>`;
const tally=p=>p.options.map(o=>[o,Object.values(p.votes).filter(v=>v===o).length]);
function results(p){const t=tally(p),total=t.reduce((a,x)=>a+x[1],0),top=[...t].sort((a,b)=>b[1]-a[1])[0];return t.map(([o,n])=>bar(o,n,total)).join('')+`<p>${total?'Leading: <b>'+esc(top[0])+'</b> ('+total+' votes)':'No votes yet.'}</p>`}
