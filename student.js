let user=localStorage.getItem('hb_user'),day=TODAY,f={q:'',day:'',meal:'',type:''};
const page=()=>location.hash.slice(1)||'home';
function card(d,info=''){const top=best()[0];return`<article class="card"><img src="${esc(src(d))}" alt="${esc(d.name)}"><h3>${esc(d.name)}</h3><p>${esc(d.desc)}</p><span class="tag">${d.type}</span>${d.special?'<span class="tag hot">Special</span>':''}${d.today?'<span class="tag hot">Today\'s highlight</span>':''}${top&&top.id===d.id?'<span class="tag hot">Top rated this week</span>':''}<div>${[1,2,3,4,5].map(n=>`<button class="star" data-rate="${d.id}" data-n="${n}" aria-label="Rate ${n} stars">${n<=((db.ratings[d.id]||{})[user]||0)?'★':'☆'}</button>`).join('')}</div><small>${count(d.id)?avg(d.id).toFixed(1)+' average, '+count(d.id)+' ratings':'Not rated yet'}</small>${info}</article>`}
const grid=a=>a.length?`<div class="grid">${a.join('')}</div>`:'<p class="card">No dishes here yet.</p>';
function polls(){return db.polls.filter(p=>p.open).map(p=>`<div class="card"><h3>${esc(p.q)}</h3>${p.votes[user]?`<p>You voted for ${esc(p.votes[user])}.</p>`:`<div class="row">${p.options.map((o,i)=>`<button data-vote="${p.id}" data-n="${i}">${esc(o)}</button>`).join('')}</div>`}${results(p)}</div>`).join('')||'<p>No open polls right now.</p>'}
function search(){const hits=[];DAYS.forEach(d=>MEALS.forEach(m=>db.week[d][m].forEach(id=>{const x=dish(id);if(x.name.toLowerCase().includes(f.q.trim().toLowerCase())&&(!f.day||f.day===d)&&(!f.meal||f.meal===m)&&(!f.type||f.type===x.type))hits.push(card(x,`<p><b>${d}, ${m}</b></p>`))})));return hits.length?grid(hits):'<p class="card">No matching dish. Try another name or clear the filters.</p>'}
const views={
home(){const all=db.week[TODAY];let sp=db.dishes.filter(d=>d.today);if(!sp.length)sp=MEALS.flatMap(m=>all[m]).map(dish).filter(d=>d.special);
return`<h1>What's cooking this ${TODAY}?</h1><div class="thali">${MEALS.map(m=>`<a href="#menu"><h3>${m}</h3>${all[m].map(i=>esc(dish(i).name)).join(', ')||'Not set'}</a>`).join('')}</div><h2>Today's special</h2>${grid(sp.map(d=>card(d)))}<h2>Top rated dishes</h2>${grid(best().slice(0,3).map(d=>card(d)))}<h2>Ongoing polls</h2>${polls()}`},
menu(){const sel=(k,label,a)=>`<select data-f="${k}" aria-label="${label}"><option value="">${label}</option>${opts(a,f[k])}</select>`,on=f.q||f.day||f.meal||f.type;
return`<h1>Mess menu</h1><div class="row"><input data-f="q" value="${esc(f.q)}" placeholder="Search a dish, e.g. Pasta">${sel('day','All days',DAYS)}${sel('meal','All meals',MEALS)}${sel('type','All food types',TYPES)}<button data-clear>Clear</button></div><div id="out">${on?search():week()}</div>`},
food(){const w=best(),low=w.slice(-3).reverse();return`<h1>Food-O-Meter</h1><h2>Most popular</h2>${grid(popular().slice(0,3).map(d=>card(d,'<span class="tag hot">🔥 Popular</span>')))}<h2>Least rated</h2>${grid(low.map(d=>card(d,'<span class="tag bad">▼ Needs work</span>')))}<h2>Rate any dish</h2>${grid(db.dishes.map(d=>card(d)))}`},
community(){return`<h1>Community &amp; feedback</h1><h2>The Great Mess Poll</h2>${polls()}<h2>Anonymous feedback</h2><form class="card" id="fb"><select name="cat" aria-label="Category">${opts(CATS)}</select><textarea name="text" required minlength="5" maxlength="500" placeholder="What should the mess change? Your name is not saved."></textarea><button>Send feedback</button></form>${[...db.feedback].reverse().map(x=>`<div class="card"><span class="tag">${x.cat}</span><span class="tag ${x.status==='Pending'?'hot':''}">${x.status}</span><p>${esc(x.text)}</p><small>${new Date(x.at).toLocaleDateString()}</small></div>`).join('')}`}};
function week(){return`<div class="row" style="margin:10px 0">${DAYS.map(d=>`<button class="${d===day?'alt':''}" data-day="${d}">${d.slice(0,3)}</button>`).join('')}</div>${MEALS.map(m=>`<h2>${m}</h2>${grid(db.week[day][m].map(i=>card(dish(i))))}`).join('')}`}
function render(){load();const app=$('#app');
if(!user){app.innerHTML='<h1>Your mess, your voice.</h1><form class="card" id="join"><label>Roll number<input name="roll" required pattern="[0-9]{2}[A-Za-z]{2}[0-9A-Za-z]{5}" placeholder="e.g. 26CS10001"></label><button>Enter as student</button></form>';return}
const p=views[page()]?page():'home';app.innerHTML=views[p]();document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+p))}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;load();
if(d.rate){(db.ratings[d.rate]??={})[user]=+d.n;save()}
else if(d.vote){const p=db.polls.find(x=>x.id===d.vote);if(!p.open||p.votes[user])return;p.votes[user]=p.options[d.n];save()}
else if(d.day)day=d.day;else if('clear'in d)f={q:'',day:'',meal:'',type:''};else return;
const y=scrollY;render();scrollTo(0,y)});
document.addEventListener('input',e=>{const k=e.target.dataset.f;if(!k)return;f[k]=e.target.value;$('#out').innerHTML=f.q||f.day||f.meal||f.type?search():week()});
document.addEventListener('submit',e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target));load();
if(e.target.id==='join'){user=v.roll.toUpperCase();localStorage.setItem('hb_user',user)}
else{if(!v.text.trim())return;db.feedback.push({id:'f'+Date.now(),cat:v.cat,text:v.text.trim(),status:'Pending',at:Date.now()});save()}render()});
onhashchange=()=>{render();scrollTo(0,0)};onstorage=render;render();
