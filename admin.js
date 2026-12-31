let editing=null,pollEdit=null,slot={day:TODAY,meal:'Breakfast'};
const stat=(l,v)=>`<div class="card">${l}<h2>${esc(v)}</h2></div>`;
const by=k=>db.feedback.reduce((a,x)=>(a[x[k]]=(a[x[k]]||0)+1,a),{});
const views={
stats(){const all=Object.values(db.ratings).flatMap(Object.values),s=by('status');return`<h1>Dashboard</h1><div class="grid">${stat('Dishes listed',db.dishes.length)}${stat('Average food rating',all.length?(all.reduce((a,b)=>a+b,0)/all.length).toFixed(2):'None yet')}${stat('Feedback received',db.feedback.length)}${stat('Pending feedback',s.Pending||0)}${stat('Resolved feedback',s.Resolved||0)}${stat('Most popular this week',popular()[0]?.name||'None yet')}</div><h2>Current polls</h2>${db.polls.filter(p=>p.open).map(p=>`<div class="card"><h3>${esc(p.q)}</h3>${results(p)}</div>`).join('')||'<p>No open polls.</p>'}<h2>Dish ratings</h2><div class="card">${best().map(d=>bar(d.name,+avg(d.id).toFixed(1),5)).join('')}</div>`},
menu(){const d=dish(editing)||{};return`<h1>Menu</h1><form class="card" id="dish"><h3>${d.id?'Edit dish':'Add dish'}</h3><input name="name" required placeholder="Dish name" value="${esc(d.name||'')}"><textarea name="desc" required placeholder="Description">${esc(d.desc||'')}</textarea><select name="type" aria-label="Food type">${opts(TYPES,d.type)}</select><label>Photo<input type="file" name="photo" accept="image/*"></label><label><input type="checkbox" name="special" style="width:auto" ${d.special?'checked':''}> Special</label> <label><input type="checkbox" name="today" style="width:auto" ${d.today?'checked':''}> Today's highlight</label><br><button>Save dish</button> ${d.id?'<button type="button" data-edit="">Cancel</button>':''}</form>
<form class="card" id="slot"><h3>Daily and weekly schedule</h3><div class="row"><select data-slot="day" aria-label="Day">${opts(DAYS,slot.day)}</select><select data-slot="meal" aria-label="Meal">${opts(MEALS,slot.meal)}</select></div><div class="grid">${db.dishes.map(x=>`<label><input type="checkbox" name="ids" value="${x.id}" style="width:auto" ${db.week[slot.day][slot.meal].includes(x.id)?'checked':''}> ${esc(x.name)}</label>`).join('')}</div><button>Save this meal</button></form>
<div class="grid">${db.dishes.map(x=>`<div class="card"><img src="${esc(src(x))}" alt=""><h3>${esc(x.name)}</h3><button data-edit="${x.id}">Edit</button> <button class="alt" data-del="${x.id}">Delete</button></div>`).join('')}</div>`},
feedback(){const c=by('cat'),s=by('status'),n=db.feedback.length;return`<h1>Feedback</h1><div class="card"><h3>By category</h3>${CATS.map(k=>bar(k,c[k]||0,n)).join('')}<h3>By status</h3>${STATUS.map(k=>bar(k,s[k]||0,n)).join('')}</div>${[...db.feedback].reverse().map(x=>`<div class="card"><span class="tag">${x.cat}</span><p>${esc(x.text)}</p><select data-status="${x.id}" aria-label="Status">${opts(STATUS,x.status)}</select></div>`).join('')}`},
polls(){const p=db.polls.find(x=>x.id===pollEdit);return`<h1>Polls</h1><form class="card" id="poll"><h3>${p?'Edit poll':'New poll'}</h3><input name="q" required placeholder="Question" value="${esc(p?.q||'')}"><textarea name="options" required rows="4" placeholder="One option per line">${esc(p?.options.join('\n')||'')}</textarea><button>${p?'Save poll':'Publish poll'}</button></form>${db.polls.map(x=>`<div class="card"><h3>${esc(x.q)}${x.open?'':' (closed)'}</h3>${results(x)}<button data-pedit="${x.id}">Edit</button> <button data-toggle="${x.id}">${x.open?'Close':'Reopen'}</button> <button class="alt" data-pdel="${x.id}">Delete</button></div>`).join('')}`}};
function render(){load();const app=$('#app');
if(!sessionStorage.getItem('hb_admin')){app.innerHTML='<h1>Mess admin</h1><form class="card" id="login"><input name="email" type="email" required placeholder="Email"><input name="pass" type="password" required placeholder="Password"><button>Log in</button><p id="err" role="alert"></p></form>';return}
const p=views[location.hash.slice(1)]?location.hash.slice(1):'stats';app.innerHTML=views[p]();document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+p))}
const shrink=file=>createImageBitmap(file).then(i=>{const c=document.createElement('canvas'),k=Math.min(1,400/i.width);c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.7)});
document.addEventListener('submit',async e=>{e.preventDefault();const form=e.target,fd=new FormData(form),v=Object.fromEntries(fd);
if(form.id==='login'){if(v.email==='admin@hallbite.in'&&v.pass==='snvh@123'){sessionStorage.setItem('hb_admin','1');render()}else $('#err').textContent='Wrong email or password.';return}
let img='';if(v.photo?.size){try{img=await shrink(v.photo)}catch{return alert('That file is not a readable image.')}}
load();
if(form.id==='dish'){const d={name:v.name.trim(),desc:v.desc.trim(),type:v.type,special:!!v.special,today:!!v.today};if(img)d.img=img;const old=dish(editing);old?Object.assign(old,d):db.dishes.push({id:'d'+Date.now(),img:'',...d});editing=null}
if(form.id==='slot')db.week[slot.day][slot.meal]=fd.getAll('ids');
if(form.id==='poll'){const options=[...new Set(v.options.split('\n').map(s=>s.trim()).filter(Boolean))];if(options.length<2)return alert('Add at least two different options.');const p=db.polls.find(x=>x.id===pollEdit);
if(p){Object.assign(p,{q:v.q,options});for(const u in p.votes)if(!options.includes(p.votes[u]))delete p.votes[u]}else db.polls.push({id:'p'+Date.now(),q:v.q,options,votes:{},open:true});pollEdit=null}
save();render()});
document.addEventListener('click',e=>{if(e.target.id==='out'){sessionStorage.removeItem('hb_admin');e.preventDefault();return render()}
const b=e.target.closest('button');if(!b)return;const d=b.dataset;load();
if('edit'in d){editing=d.edit;render();return scrollTo(0,0)}
if(d.pedit){pollEdit=d.pedit;render();return scrollTo(0,0)}
if(d.del&&b.textContent==='Delete'){b.textContent='Click again to delete';return}
if(d.del){db.dishes=db.dishes.filter(x=>x.id!==d.del);delete db.ratings[d.del];DAYS.forEach(a=>MEALS.forEach(m=>db.week[a][m]=db.week[a][m].filter(i=>i!==d.del)));editing=null}
else if(d.pdel){db.polls=db.polls.filter(x=>x.id!==d.pdel);pollEdit=null}
else if(d.toggle){const p=db.polls.find(x=>x.id===d.toggle);p.open=!p.open}
else return;save();render()});
document.addEventListener('change',e=>{const d=e.target.dataset;if(d.slot){slot[d.slot]=e.target.value;render()}if(d.status){load();db.feedback.find(x=>x.id===d.status).status=e.target.value;save();render()}});
onhashchange=render;onstorage=()=>{if(!document.activeElement.closest('form'))render()};render();
