let pending=Promise.resolve(),lastSnapshot=''
let period=7
function track(view,page='',checkout=false,opened=false){
 if(user==='admin'||location.hash.startsWith('#admin'))return
 const visitor=localStorage.acrylicAuraVisitor ||= localStorage.kisuVisitor || crypto.randomUUID()
 if(page)beginReplay(page)
 const ref=document.referrer?new URL(document.referrer).hostname:''
 const source=new URLSearchParams(location.search).get('utm_source')||(ref!==location.hostname&&ref)||'Direct'
 const data={visitor,source,page,checkout,bag:opened,device:innerWidth<700?'Mobile':innerWidth<1024?'Tablet':'Desktop',cart:bag.map(i=>i.id),saved:saved.filter(product),view}
 const snapshot=JSON.stringify([data.cart,data.saved])
 if(lastSnapshot===snapshot&&!page&&!checkout&&!opened)return
 lastSnapshot=snapshot
 stopClock()
 const recording=page?capture:null
 const step=clock={visitor,ms:0,last:performance.now(),sent:0}
 pending=pending.then(()=>api('activity',data)).then(result=>{
 step.at=result.at
 if(recording){recording.at=result.at;sendReplay(recording)}
 if(clock!==step)flushClock(step)
 }).catch(()=>{lastSnapshot=''})
}
function studio(){go('admin/products')}
async function dashboard(tab='overview'){
 const root=$('page')
 if(user!=='admin'){
 root.innerHTML='<section class="login"><b>ACRYLIC AURA / STUDIO</b><h2>Admin login</h2><form>'+field('Admin key','password','','password')+action('Sign in to studio')+'</form><p role="alert"></p></section>'
 root.querySelector('form').onsubmit=async e=>{
 e.preventDefault()
 try{await api('login',{email:'admin',password:e.target.password.value});await init()}
 catch(err){root.querySelector('p').textContent=err.message}
 }
 return
 }
 const requestHash=location.hash
 const stats=await api('stats',{days:period})
 if(location.hash!==requestHash)return
 const {sales,carts,traffic,activity}=stats
 const paid=orders.filter(o=>o.mode==='live'&&o.status==='captured')
 const test=orders.filter(o=>o.mode!=='live')
 const online=paid.reduce((v,o)=>v+o.total-o.refunded/100,0)
 for(const o of paid){
 let gross=0,allocated=0
 const subtotal=o.items.reduce((n,i)=>n+i.price,0)
 for(const item of o.items){
 gross+=item.price
 const cumulative=Math.round((o.total*100-o.refunded)*gross/subtotal)
 sales.push({online:true,product:item.id,qty:1,amount:(cumulative-allocated)/100,source:'Razorpay · '+o.method,created:o.date})
 allocated=cumulative
 }
 }
 const sum=(list,k)=>list.reduce((n,s)=>n+s[k],0)
 const rows=products.map(p=>{
 const a=activity.find(x=>x.product===p.id)||{}
 const sold=sales.filter(x=>x.product===p.id)
 const cart=carts.filter(c=>c.cart.includes(p.id))
 const notes=reviews.filter(r=>r.product===p.id)
 return [esc(p.name),a.views||0,a.viewers||0,carts.filter(c=>c.saved.includes(p.id)).length,a.adds||0,cart.length,cart.flatMap(c=>c.cart.filter(id=>id===p.id)).length,test.flatMap(o=>o.items.filter(i=>i.id===p.id)).length,sum(sold,'qty'),money(sum(sold,'amount')),notes.length? (sum(notes,'rating')/notes.length).toFixed(1)+' ★':'—']
 }).sort((a,b)=>b[1]-a[1])
 const table=(headers,body)=>'<div class="scroll"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+body.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
 root.innerHTML=`<div class="studioShell"><aside><div class="bar"><h2>Acrylic Aura studio</h2><button onclick="logout()">Sign out</button></div>
 <div class="tabs">${['overview','visitors','heatmaps','map','campaigns','products','sales','orders','offers'].map(t=>`<a class="pill ${tab===t?'selected':''}" href="#admin/${t}">${t==="map"?"Live map":t==="visitors"?"Visitor feed":t}</a>`).join('')}</div></aside><div id="workspace"></div></div>`
 const box=$('workspace')
 if(tab==='heatmaps')return mountHeatmaps(box)
 if(tab==='visitors')return mountFeed(box)
 if(tab==='map')return mountMap(box)
 if(tab==='campaigns')return campaignEditor(box)
 if(tab==='products'){
 box.innerHTML=`<button class="cta" onclick="edit()">+ Add product</button> <button class="pill" onclick="bulk()">Bulk upload</button><p>Drag rows or use arrows to change featured order.</p><input type="search" placeholder="Filter products" aria-label="Filter products">`+inventory()
 box.querySelector('input').oninput=e=>box.querySelectorAll('.drag').forEach(r=>r.hidden=!r.innerText.toLowerCase().includes(e.target.value.toLowerCase()))
 }else if(tab==='orders')box.innerHTML='<h3>Orders & payments</h3>'+historyList()
 else if(tab==='offers')offerSettings()
 else if(tab==='sales'){
 box.innerHTML='<button class="cta" onclick="recordSale()">Record offline sale</button><p>Only enter confirmed purchases. Test checkouts are excluded.</p>'+table(['Date','Product','Source','Pairs','Total',''],sales.map(s=>[new Date(s.created).toLocaleDateString(),esc(product(s.product)?.name||'Archived'),esc(s.source),s.qty,money(s.amount),s.online?'Online':`<button onclick="voidSale('${s.id}')">Void</button>`]))
 }else{
 box.innerHTML=insightView(stats,paid,test,sum)+`
 <h3>Product performance · All time</h3><p>All time since tracking began. Carts and saves use the latest browser snapshot in the last 30 days. Includes recorded sales and live captures less refunds before fees. Partial refunds are allocated proportionally across items.</p>
 <input type="search" placeholder="Find a product" aria-label="Find a product">
 ${table(['Product','Views','Viewers','Saves','Adds','Cart users','Cart units','Test units','Purchased','Sales','Rating'],rows)}`
 mountMap($('mapPanel'))
 box.querySelector('input').oninput=e=>box.querySelectorAll('.scroll tbody tr').forEach(r=>r.hidden=!r.innerText.toLowerCase().includes(e.target.value.toLowerCase()))
 }
}
async function voidSale(id){if(confirm('Void this recorded sale?')){await api('void',{id});dashboard('sales')}}
function recordSale(){
 show(`<h2>Record sale</h2><form><label>Product<select name="product">${products.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label>${field('Pairs','qty',1,'number')+field('Total received (₹)','amount','','number')+field('Source','source','In person')+action('Record purchase')}</form>`,async d=>{
 await api('sale',{...d,qty:+d.qty,amount:+d.amount});modal.close();dashboard('sales')
 })
}
function bulk(){
 const example='file,name,type,price,description,options,prompt\nsample.jpg,Sun Drops,Pop,249,Yellow sunshine drops,Yellow,'
 show(`<h2>Bulk upload</h2><p>Choose a CSV and matching photos. Use one row per pair. Categories: ${Object.keys(collections).join(', ')}. Leave prompt blank for fixed designs.</p><a download="acrylic-aura.csv" href="data:text/csv;charset=utf-8,${encodeURIComponent(example)}">Download CSV template ↓</a><form><label>CSV<input name="csv" type="file" accept=".csv" required></label><label>Images<input id="files" type="file" accept="image/*" multiple required></label>${action('Preview import')}</form>`,async d=>{
 const lines=(await d.csv.text()).trim().split(/\r?\n/)
 if(lines.shift()!==example.split('\n')[0]||!lines.length)throw Error('Use the template headers and at least one product.')
 const next=[]
 for(const [i,line] of lines.entries()){
 const cells=line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(v=>v.trim().replace(/^"|"$/g,'').replaceAll('""','"'))
 const [file,name,type,value,description,options,prompt]=cells
 const image=[...$('files').files].find(f=>f.name===file)
 if(cells.length!==7||!image||!name||!Object.hasOwn(collections,type)||!Number.isInteger(+value)||+value<=0||!description||!options)throw Error('Check row '+(i+2)+' and its image filename.')
 next.push({id:crypto.randomUUID(),name,type,price:+value,description,options,prompt,photo:await upload(image)})
 }
 show('<h2>Check import</h2>'+next.map(p=>`<div class="row">${photo(p)}${esc(p.name)} · ${money(p.price)} · ${p.type}</div>`).join('')+'<form>'+action('Add '+next.length+' products')+'</form>',()=>save({products:[...products,...next]}))
 })
}

setInterval(async()=>{
 if(user!=='admin'||!/^#admin(\/(overview|orders|sales))?$/.test(location.hash)||modal.open||document.hidden)return
 const data=await api('shop')
 if(data.user==='admin'&&JSON.stringify(orders)!==JSON.stringify(data.orders)&&location.hash.startsWith('#admin')){
 orders=data.orders
 dashboard(location.hash.split('/')[1])
 }
},10000)

function campaignEditor(box){
 const draft=structuredClone(shop.banner||defaultBanner())
 const groups=draft.groups
 let selected=0,drag
 const names={card:'Branded card',pair:'Pair',angle:'New angle',style:'Portrait',model:'On ear',styled:'Campaign'}
 box.innerHTML=`<div class="bar"><h3>Homepage banner</h3><button class="cta" id="publish">Publish changes</button></div>
 <div class="timing"><label>Seconds per slide · 2–30<input type="number" id="interval" min="2" max="30" step=".1" value="${draft.seconds}"></label>
 <label>Transition seconds · 0.1–2<input type="number" id="duration" min=".1" max="2" step=".1" value="${draft.speed}"></label></div>
 <p>Active campaigns play in order. Drag rows or use the arrows. Publish before leaving this page.</p>
 <div id="groups"></div><button class="pill" id="newGroup">+ New campaign</button>
 <p id="feedback" role="status"></p><div id="sequence"></div>`
 function dirty(){$('feedback').textContent='Unpublished changes'}
 function reorder(list,from,to){
 if(to<0||to>=list.length||from===to)return
 const active=groups[selected]
 list.splice(to,0,...list.splice(from,1))
 selected=groups.indexOf(active)
 dirty();draw()
 }
 function rows(container,list,markup,bind){
 container.innerHTML=list.map((entry,i)=>`<div class="row drag" draggable="true"><span aria-hidden="true">⠿</span>${markup(entry,i)}<button aria-label="Move up" class="up" ${i?'':'disabled'}>↑</button><button aria-label="Move down" class="down" ${i===list.length-1?'disabled':''}>↓</button><button class="remove" aria-label="Remove">×</button></div>`).join('')
 Array.from(container.children).forEach((row,i)=>{
 row.ondragstart=e=>{drag={list,i};e.dataTransfer.setData('text/plain',String(i))}
 row.ondragover=e=>e.preventDefault()
 row.ondrop=e=>{e.preventDefault();if(drag?.list===list)reorder(list,drag.i,i);drag=null}
 row.querySelector('.up').onclick=()=>reorder(list,i,i-1)
 row.querySelector('.down').onclick=()=>reorder(list,i,i+1)
 row.querySelector('.remove').onclick=()=>{
 if(list===groups&&!confirm('Remove this campaign and its slides?'))return
 if(list===groups&&i<selected)selected--
 list.splice(i,1);selected=Math.max(0,Math.min(selected,groups.length-1));dirty();draw()
 }
 bind(row,list[i],i)
 })
 }
 function draw(){
 rows($('groups'),groups,(g,i)=>`<button class="grow ${selected===i?'chosen':''}">${esc(g.name)} (${g.slides.length})</button><label><input type="checkbox" ${g.active?'checked':''}> Active</label>`,(row,g,i)=>{
 row.querySelector('.grow').onclick=()=>{selected=i;draw()}
 row.querySelector('input').onchange=e=>{g.active=e.target.checked;dirty()}
 })
 const g=groups[selected]
 $('sequence').innerHTML=g?`<label>Campaign name<input maxlength="60" value="${esc(g.name)}"></label><button class="pill">+ Add slide</button><div id="slides"></div>`:'No campaigns. The homepage will show the shopping message only.'
 if(!g)return
 $('sequence').querySelector('input').oninput=e=>{
 g.name=e.target.value
 $('groups').querySelector('.chosen').textContent=g.name+' ('+g.slides.length+')'
 dirty()
 }
 $('sequence').querySelector('button').onclick=()=>picker(g)
 rows($('slides'),g.slides,s=>{
 const p=product(s.id)
 return `<img loading="lazy" class="photo" src="${imagesFor(p)[s.view]}" alt=""><button class="grow">${esc(p.name)}<br><small>${names[s.view]} · Change</small></button>`
 },(row,s,i)=>row.querySelector('button.grow').onclick=()=>picker(g,i))
 }
 function picker(g,index){
 let id=g.slides[index]?.id||products[0]?.id
 if(!id)return show('<h2>Add a product first</h2>')
 show(`<h2>Select a look</h2><form><label>Product<select id="pickProduct">${products.map(p=>`<option value="${p.id}" ${id===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label><div id="poses"></div>${action(index===undefined?'Add slide':'Update slide')}</form>`,d=>{
 g.slides[index??g.slides.length]={id,view:d.view}
 modal.close();dirty();draw()
 })
 const choices=()=>{
 id=$('pickProduct').value
 const views=imagesFor(product(id))
 const chosen=g.slides[index]?.id===id?g.slides[index].view:views.angle?'angle':'pair'
 $('poses').innerHTML=Object.entries(views).map(([v,url])=>`<label><img src="${url}" alt=""><input type="radio" name="view" value="${v}" ${chosen===v?'checked':''}>${names[v]}</label>`).join('')
 }
 $('pickProduct').onchange=choices;choices()
 }
 $('newGroup').onclick=()=>{selected=groups.push({name:'New campaign',active:false,slides:[]})-1;dirty();draw();$('sequence').querySelector('input').select()}
 $('interval').oninput=$('duration').oninput=dirty
 $('publish').onclick=async()=>{
 draft.seconds=+$('interval').value;draft.speed=+$('duration').value
 const count=groups.reduce((sum,g)=>sum+(g.active?g.slides.length:0),0)
 if(!count&&!confirm('Publish without any banner images?'))return
 box.inert=true
 try{
 const result=await api('banner-save',{rev:shop.rev,banner:draft})
 draft.version=result.version;shop.banner=result;applyBanner()
 box.querySelector('#feedback').textContent='Published · '+count+' active slides'
 }finally{box.inert=false}
 }
 draw()
}

function insightView(stats,paid,test,sum){
 const {current:c,prior,series,now,start,recent,sources,devices,pages,products:popular}=stats.insights
 const date=(ms,options)=>new Date(ms).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',...options})
 const stamp=t=>date(t,period===1?{hour:'numeric',hour12:true}:{day:'numeric',month:'short'})
 const inRange=o=>new Date(o.date||o.created).getTime()>=start
 const live=paid.filter(inRange),tests=test.filter(inRange)
 const offline=stats.sales.filter(s=>!s.online&&inRange(s))
 const net=live.reduce((s,o)=>s+o.total-(o.refunded||0)/100,0)
 const value=sum(offline,'amount')
 const share=(n,d)=>d?(100*n/d).toFixed(1)+'%':'—'
 const tile=(title,v,note)=>`<div><span>${title}</span><strong>${v}</strong><small>${note}</small></div>`
 function trend(label,key){
 const change=c[key]-prior[key]
 return tile(label,c[key],prior[key]?(change>=0?'+':'')+change+' vs previous period':'No previous activity')
 }
 const bars=(title,list,metric='visitors')=>{
 const max=Math.max(1,...list.map(r=>r[metric]))
 return `<section><h4>${title}</h4>${list.length?list.slice(0,7).map(r=>`<div class="rank"><span>${esc(r.label)}</span><b>${r[metric]}</b><i style="width:${100*r[metric]/max}%"></i></div>`).join(''):'<p>No activity recorded yet.</p>'}</section>`
 }
 const max=Math.max(1,...series.map(r=>r.visitors))
 const currentCarts=stats.carts.filter(x=>x.cart.some(product))
 const lifetime=sum(stats.traffic,'visitors')
 return `<div class="insightHead"><div><small>SHOP ANALYTICS · IST</small><h2>Store overview</h2></div>
 <select aria-label="Reporting period" onchange="period=+this.value;dashboard()">
 ${[1,7,30,90].map(d=>`<option value="${d}" ${period===d?'selected':''}>${d===1?'Today':'Last '+d+' days'}</option>`).join('')}</select>
 <button class="pill" onclick="init()">Refresh</button></div>
 <a href="#admin/visitors" class="feedLink">View visitor journeys →</a><p class="pulse">● ${recent} active in the last 5 minutes · Updated ${date(now,{hour:'2-digit',minute:'2-digit'})}</p>
 <div id="mapPanel"></div><div class="metrics">
 ${trend('Unique visitors','visitors')}${trend('Sessions started','sessions')}${trend('Page views','pages')}${tile('First-time visitors',c.first,share(c.first,c.visitors)+' of visitors')}
 ${tile('Sales',money(net+value),'Online + recorded offline')}${tile('Paid orders',live.length,'Razorpay live')}${tile('Average paid order',live.length?money(Math.round(net/live.length)):'—','After refunds')}${tile('Items purchased',sum(offline,'qty')+live.reduce((a,o)=>a+o.items.length,0),'Online + offline')}
 </div>
 <div class="reports">
 <section class="wideChart"><h4>Unique visitors by ${period===1?'hour':'day'}</h4>
 <div class="plot">${series.map(r=>`<button title="${stamp(r.time)} · ${r.visitors} visitors · ${r.pages} views" aria-label="${stamp(r.time)}, ${r.visitors} visitors" onclick="this.parentNode.nextElementSibling.textContent=this.title" style="height:${100*r.visitors/max}%"></button>`).join('')}</div>
 <small>Tap a bar for visitor and page counts</small><div class="bar"><small>${stamp(series[0].time)}</small><small>${stamp(series.at(-1).time)}</small></div></section>
 <section><h4>Shopping activity</h4>${[['Visited',c.visitors],['Viewed a product',c.product],['Added to bag',c.added],['Opened checkout',c.checkout]].map(([label,n])=>`<div class="row">${label}<b>${n} · ${share(n,c.visitors)}</b></div>`).join('')}<p>Distinct browsers at each step. Steps can happen on separate visits.</p></section>
 ${bars('Top sources · Visitors',sources)}${bars('Screen sizes · Visitors',devices)}${bars('Popular pages · Views',pages,'pages')}
 ${bars('Top products · Views',popular.map(r=>({...r,label:product(r.label)?.name||'Archived product'})).sort((a,b)=>b.pages-a.pages),'pages')}
 <section><h4>Payments</h4>${[['Razorpay net',money(net)],['Offline',money(value)],['Test orders',tests.length],['Test captured',money(tests.filter(o=>o.status==='captured').reduce((n,o)=>n+o.total-o.refunded/100,0))]].map(([label,v])=>`<div class="row">${label}<b>${v}</b></div>`).join('')}<p>By order date. Test orders are excluded from sales.</p></section>
 <section><h4>Store snapshot</h4><div class="row">All-time visitors <b>${lifetime}</b></div><div class="row">Browsers with carts <b>${currentCarts.length}</b></div><div class="row">Saved items <b>${stats.carts.reduce((n,x)=>n+x.saved.filter(product).length,0)}</b></div><p>Cart and saved totals use the latest snapshot within 30 days.</p></section></div>
 <details><summary>How visitors are counted</summary><p>One browser profile counts as one visitor. A session starts after 30 minutes without tracked activity. First-touch sources use utm_source or the referring domain. Direct includes unknown sources. Device groups use screen width. History starts when dated tracking was enabled. Earlier visits appear in lifetime totals only. Comparisons use the same elapsed time in the previous period.</p></details>`
}

let mapTimer
function mountMap(root){
 clearTimeout(mapTimer)
 root.innerHTML=`<div class="geo"><div class="bar"><h3>Live visitor map</h3><select aria-label="Map time range"><option value="1">Last hour</option><option selected value="24">Last 24 hours</option><option value="168">Last 7 days</option><option value="720">Last 30 days</option></select></div>
 <div class="geoHead"><select aria-label="Location"></select><button class="pill">All locations</button></div>
 <div class="geoBody"><div class="atlas" role="group" aria-label="Visitor locations"></div><div class="geoInfo"></div></div>
 <div class="geoStatus" role="status">Fetching activity…</div><div class="cityFeed"></div><div class="geoProducts"></div>
 <details><summary>How to read this map</summary><p>Location is approximate, based on the first available network location per browser session. VPNs can change it. Unknown locations are included in totals. Green markers show activity within five minutes. Other markers show earlier sessions. A drop-off is the furthest stage reached after 30 minutes without tracked activity, excluding captured live purchases. Submitted orders without a live capture include demo checkouts. Product exits use the last product viewed, which may differ from the cart. Only visits since location tracking began are included.</p></details></div>`
 const [range,picker]=root.querySelectorAll('select')
 const find=selector=>root.querySelector(selector)
 const region=new Intl.DisplayNames(['en'],{type:'region'})
 const country=r=>r.country?region.of(r.country):'Unknown country'
 const name=r=>(r.city||'Unknown city')+', '+country(r)
 const key=r=>JSON.stringify([r.country,r.city])
 let rows=[],seq=0
 function draw(reveal=false){
 const selection=picker.value
 const slot=find('.cityFeed')
 const scope=selection+'|'+range.value
 if(slot.dataset.scope!==scope){
 slot.dataset.scope=scope
 slot.replaceChildren()
 if(selection){
 const [country,city]=selection.startsWith('[')?JSON.parse(selection):[selection]
 const panel=document.createElement('div')
 slot.append(panel)
 mountFeed(panel,{location:{country,city},hours:Number(range.value),title:city===undefined?region.of(country):name({country,city})})
 }
 }
 if(reveal&&selection)slot.scrollIntoView({block:'start'})
 const locations=rows.filter(r=>!selection||selection===key(r)||selection===r.country)
 const sum=k=>locations.reduce((n,r)=>n+r[k],0)
 const exits=['Browsing','Product view','Added to bag','Checkout','Order submitted'].map((label,i)=>[label,locations.reduce((n,r)=>n+r.exits[i],0)])
 const lost=exits.reduce((n,r)=>n+r[1],0)
 find('.geoInfo').innerHTML=`<b>${sum('active')} active · ${sum('sessions')} sessions</b>
 <p>${sum('open')} open · ${sum('paid')} paid · ${lost} dropped off</p>
 <strong>Where sessions ended</strong>
 ${exits.map(([label,count])=>`<div class="rank"><span>${label}</span><b>${count}</b><i style="width:${lost?100*count/lost:0}%"></i></div>`).join('')}`
 const atlas=find('.atlas')
 atlas.innerHTML=''
 rows.forEach(r=>{
 if(r.lat==null||r.lng==null)return
 const pin=document.createElement('button')
 pin.className='geoPin'+(r.active?' recent':'')+(selection&&locations.includes(r)?' picked':'')
 pin.style.left=(r.lng+180)/3.6+'%'
 pin.style.top=(90-r.lat)/1.8+'%'
 pin.title=name(r)+' · '+r.active+' active · '+r.sessions+' sessions'
 pin.setAttribute('aria-label',pin.title)
 pin.onclick=()=>{
 const nearby=rows.filter(c=>c.lat!=null&&c.lng!=null&&Math.hypot((c.lng-r.lng)*atlas.clientWidth/360,(c.lat-r.lat)*atlas.clientHeight/180)<22)
 const pick=c=>{picker.value=key(c);draw(true)}
 if(nearby.length===1)return pick(r)
 show('<h2>Choose a city</h2>'+nearby.map(c=>`<button class="cityChoice">${esc(name(c))} · ${c.sessions} sessions</button>`).join(''))
 $('panel').querySelectorAll('.cityChoice').forEach((b,i)=>b.onclick=()=>{modal.close();pick(nearby[i])})
 }
 atlas.append(pin)
 })
 const totals=new Map()
 for(const r of locations)for(const [id,v] of Object.entries(r.items)){
 const obj=totals.get(id)||{views:0,active:0,exits:0}
 for(const k of Object.keys(obj))obj[k]+=v[k]
 totals.set(id,obj)
 }
 const list=[...totals].sort((a,b)=>b[1].active-a[1].active||b[1].views-a[1].views)
 find('.geoProducts').innerHTML=`<h4>Products viewed · ${esc(picker.selectedOptions[0].textContent)}</h4>`+(list.length?`<div class="scroll"><table><thead><tr><th>Product</th><th>Active</th><th>Views</th><th>Last viewed before exit</th></tr></thead><tbody>${list.map(([id,v])=>`<tr><td>${esc(product(id)?.name||'Archived')}</td><td>${v.active}</td><td>${v.views}</td><td>${v.exits}</td></tr>`).join('')}</tbody></table></div>`:'<p>No product views in this selection yet.</p>')
 }
 async function update(){
 clearTimeout(mapTimer)
 if(!root.isConnected||user!=='admin')return
 const request=++seq
 try{
 if(!document.hidden){
 const data=await api('map',{hours:+range.value})
 if(!root.isConnected||request!==seq)return
 rows=data.locations
 const keep=picker.value,priorLabel=picker.selectedOptions[0]?.textContent
 picker.replaceChildren(new Option('All locations',''))
 for(const r of new Map(rows.filter(r=>r.country).map(r=>[r.country,r])).values()){
 const group=document.createElement('optgroup')
 group.label=country(r)
 group.append(new Option(country(r)+' · All cities',r.country))
 for(const c of rows.filter(x=>x.country===r.country))group.append(new Option(name(c)+' · '+c.sessions,key(c)))
 picker.append(group)
 }
 for(const r of rows.filter(r=>!r.country))picker.add(new Option(name(r),key(r)))
 if(keep&&![...picker.options].some(o=>o.value===keep))picker.add(new Option(priorLabel.split(' · ')[0]+' · 0',keep))
 picker.value=keep
 find('.geoStatus').textContent='Updated '+new Date(data.now).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata'})+' IST · Refreshes every 30s · '+rows.filter(r=>r.lat==null||r.lng==null).reduce((n,r)=>n+r.sessions,0)+' sessions without map coordinates'
 draw()
 }
 }catch{find('.geoStatus').textContent='Map unavailable. Retrying in 30 seconds.'}
 if(root.isConnected&&request===seq)mapTimer=setTimeout(update,30000)
 }
 range.onchange=update
 picker.onchange=()=>draw(true)
 find('.geoHead button').onclick=()=>{picker.value='';draw()}
 update()
}

let clock,lastInteraction=performance.now(),focused=document.hasFocus()&&!document.hidden
function tickClock(){
 if(!clock)return
 const time=performance.now()
 if(focused)clock.ms+=Math.max(0,Math.min(time,lastInteraction+60000)-clock.last)
 clock.last=time
}
function flushClock(step){
 const seconds=Math.floor(step.ms/1000)
 if(!step.at||seconds<=step.sent)return
 step.sent=seconds
 fetch('/dwell',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({visitor:step.visitor,at:step.at,seconds})}).catch(()=>{})
}
function stopClock(){
 if(!clock)return
 tickClock();flushClock(clock);clock=null
}
for(const event of ['pointerdown','scroll','keydown','touchstart'])window.addEventListener(event,()=>{
 tickClock();lastInteraction=performance.now()
},{passive:true})
function focusClock(){
 tickClock();focused=document.hasFocus()&&!document.hidden
 if(focused)lastInteraction=performance.now()
 else if(clock)flushClock(clock)
}
document.addEventListener('visibilitychange',focusClock)
window.addEventListener('blur',focusClock)
window.addEventListener('focus',focusClock)
window.addEventListener('pagehide',stopClock)
setInterval(()=>{if(clock){tickClock();flushClock(clock)}},15000)

function mountFeed(root,scope=null){
 root.innerHTML=`<div class="bar"><h2>${scope?esc(scope.title)+' visitors':'Visitor feed'}</h2><button class="pill" id="reloadFeed">Refresh</button></div>
 <p id="feedStatus" role="status">Loading visits…</p>
 <div class="journeyGrid"><section><input id="findVisit" type="search" aria-label="Filter loaded visitors" placeholder="City, source or visitor ID"><div id="people"></div><button id="loadVisits" class="pill" hidden>Load more</button></section><section id="trail"></section></div>
 <details><summary>How to read journeys</summary><p>Each visitor represents a browser profile over the last 30 days. Source is a campaign tag or referring domain. Direct includes unknown referrals. A visit is active for 5 minutes after the last signal. After 30 minutes without activity, an unpaid visit counts as a drop-off. We show both the last action and the furthest shopping step. Time is estimated from visible, focused tabs and pauses after a minute of inactivity. Short visits, older events and blocked signals may have no timing. Location is approximate.</p></details>`
 let selected,limit=30,timer,version=0,data
 const date=at=>new Date(at).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Asia/Kolkata'})
 const duration=n=>n==null?'Time unavailable':n<60?n+'s':Math.floor(n/60)+'m '+n%60+'s'
 const locationText=s=>[s.city,s.country].filter(Boolean).join(', ')||'Unknown location'
 const label=x=>esc(x.action)+(x.product?' · '+esc(product(x.product)?.name||'Archived product'):'')
 function people(){
 const filter=$('findVisit').value.toLowerCase()
 const scroll=$('people').scrollTop
 $('people').innerHTML=data.list.filter(r=>[r.id.slice(0,8),r.source,locationText(r)].join(' ').toLowerCase().includes(filter)).map(r=>`
 <button data-person="${esc(r.id)}" aria-pressed="${r.id===selected}"><b>${data.now-r.last<300000?'🟢 ':''}Visitor ${esc(r.id.slice(0,8))}</b>
 <small>${date(r.last)}</small><span>${esc(locationText(r))} · ${esc(r.source)}</span><span>${label(r)}</span></button>`).join('')||'<p>No matching visitors.</p>'
 $('people').scrollTop=scroll
 $('loadVisits').hidden=!data.more||limit>=500
 }
 function trail(){
 const sessions=data.sessions
 if(!sessions.length){$('trail').innerHTML='<p>No sessions recorded yet.</p>';return}
 const opened=[...$('trail').querySelectorAll('details[open]')].map(d=>d.dataset.start)
 $('trail').innerHTML=`<h3>Visitor ${esc(selected.slice(0,8))}</h3><p>${sessions.length} ${sessions.length===1?'visit':'visits'} in 30 days · <b>${duration(sessions.some(s=>s.measured)?sessions.reduce((a,s)=>a+s.seconds,0):null)}</b> measured across visits</p>`+sessions.map((s,i)=>`
 <details data-start="${s.start}" ${!i||opened.includes(String(s.start))?'open':''}><summary>${date(s.start)} · ${s.state}</summary>
 <p>${esc([s.source,locationText(s),s.device].filter(Boolean).join(' · '))}</p>
 <div class="visitStats"><div>Engaged time<b>${duration(s.measured?s.seconds:null)}</b></div><div>Furthest step<b>${s.furthest}</b></div></div>
 <p>${s.state==='Dropped off'?'Last action before drop-off':'Latest action'} · <b>${label(s.events.at(-1))}</b></p>
 ${s.recorded?`<button class="pill" data-replay="${i}">▶ Replay visit</button>`:'<small>Replay unavailable</small>'}
 <ol>${s.events.map(e=>`<li><small>${date(e.at)}${e.seconds!=null?' · '+duration(e.seconds):''}</small><div>${e.product&&product(e.product)?photo(product(e.product)):''}${label(e)}</div></li>`).join('')}</ol></details>`).join('')
 }
 async function refresh(){
 clearTimeout(timer)
 if(!root.isConnected||user!=='admin')return
 const request=++version
 try{
 if(!document.hidden){
 const result=await api('feed',{id:selected,limit,...scope})
 if(request!==version||!root.isConnected)return
 data=result;selected=result.selected
 $('feedStatus').textContent=(scope?data.list.length+' unique browsers in the last '+scope.hours+'h · Full journeys cover 30 days · ':'Last 30 days · ')+date(data.now)+' IST · Refreshes every 15s'
 people();trail()
 }
 }catch{if(root.isConnected&&request===version)$('feedStatus').textContent='Could not refresh. Retrying in 15 seconds.'}
 if(root.isConnected&&request===version)timer=setTimeout(refresh,15000)
 }
 $('trail').onclick=e=>{
 const button=e.target.closest('[data-replay]')
 if(button)playVisit(data.selected,data.sessions[Number(button.dataset.replay)])
 }
 $('people').onclick=e=>{
 const btn=e.target.closest('[data-person]')
 if(btn){selected=btn.dataset.person;$('trail').textContent='Loading journey…';refresh();if(innerWidth<=740)$('trail').scrollIntoView({block:'start'})}
 }
 $('findVisit').oninput=()=>{if(data)people()}
 $('loadVisits').onclick=()=>{limit+=50;refresh()}
 $('reloadFeed').onclick=refresh
 refresh()
}

// Only fixed UI labels, geometry and local catalog filenames leave the page.
let capture,scrollTimer
const replayAllowed=()=>localStorage.auraReplay==='yes'&&user!=='admin'&&!/^#(admin|search)/.test(location.hash)
function replayChoice(){ $('replayChoice').hidden=false; $('replayChoice').scrollIntoView() }
function consentReplay(allow){
 localStorage.auraReplay=allow?'yes':'no'
 $('replayChoice').hidden=true
 if(!allow){capture=null;return}
 if(capture&&replayAllowed())recordFrame('Page')
}
function beginReplay(page){
 sendReplay(capture)
 capture=null
 if(page==='Search'||user==='admin'||location.hash.startsWith('#admin'))return
 if(localStorage.auraReplay==null&&!navigator.globalPrivacyControl)$('replayChoice').hidden=false
 const state=capture={visitor:localStorage.acrylicAuraVisitor,started:performance.now(),events:[],seq:0}
 requestAnimationFrame(()=>{if(capture===state)recordFrame('Page')})
}
function sendReplay(state){
 if(!state?.at||!state.events.length||localStorage.auraReplay!=='yes'||state.seq>300)return
 const {visitor,at}=state
 while(state.events.length&&state.seq<=300){
 const events=state.events.splice(0,8)
 fetch('/record',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({visitor,at,consent:true,seq:state.seq++,events})}).catch(()=>{})
 }
}
const uiLabels=[
 ['.card','Product'],['[data-save],.savePair','Save'],['#buy .cta','Add to bag'],['.thumbs button,.angleButton,#mainImage','Image'],['#poster','Look'],['.tile','Category'],['#filters button','Filter'],['#sort','Sort'],['#promo','Offer'],['.logo','Logo'],['[aria-label="Shopping bag"]','Open bag'],['[aria-label="Next look"]','Next look'],['[aria-label="Previous look"]','Previous look'],['[aria-label="Search"]','Search'],['.menu','Menu'],['#reviews','Reviews'],['summary','Details'],['.cta','Shop'],['a,nav','Navigation'],['button','Button'],['h1,h2,h3','Heading'],['.price','Price'],['footer','Footer'],['img','Image']
]
function uiName(el){
 if(el.closest('[value="now"]'))return 'Buy now'
 return uiLabels.find(([selector])=>el.closest(selector))?.[1]||'Click'
}
// Numeric identifiers match the fixed list in heatmaps.mjs. No DOM text is captured.
const zones=['header','.hero','.perks','#collections','.shelf:has(#fresh)','#shop','.personal','.shelf:has(#best)','.shelf:has(#budget)','#welcome','.lookLink','#story','footer','.product>section:first-child','.product>.info','#page>.split','#page>.pack','#page>.cards3','#page>.doc.wide','#reviews','#page>.related']
function sectionBounds(w,h,y){
 if(!/^#?(?:$|collections$|product\/)/.test(location.hash))return []
 const height=document.documentElement.scrollHeight
 const scale=n=>Math.max(0,Math.min(10000,Math.round(n*10000)))
 return zones.flatMap((selector,id)=>{
 const r=document.querySelector(selector)?.getBoundingClientRect()
 return r?.height&&r.width?[[id,scale(r.left/w),scale((r.top+y)/height),scale(r.width/w),scale(r.height/height)]]:[]
 })
}
function recordFrame(action,click){
 if(!capture||!replayAllowed()||modal.open||document.hidden||document.querySelector('iframe.razorpay-checkout-frame')||capture.seq>300)return
 const w=innerWidth,h=innerHeight,y=Math.max(0,Math.round(scrollY))
 const boxes=[]
 for(const el of document.querySelectorAll('header .logo,#promo,nav a,button,h1,h2,h3,.price,summary,footer,img')){
 if(el.closest('dialog,#replayChoice,#reviews,.quotes,.studioShell,[contenteditable]'))continue
 const r=el.getBoundingClientRect()
 if(!r.width||!r.height||r.top>=h||r.bottom<=0||r.right<=0||r.left>=w||getComputedStyle(el).opacity==='0')continue
 const src=el.tagName==='IMG'?el.getAttribute('src')||'':''
 boxes.push([uiName(el),...[r.left,r.top,r.width,r.height].map(Math.round),/^(?:look\/|old\/)?[\w-]{1,48}\.(jpg|png)$/.test(src)?src:''])
 if(boxes.length>=48)break
 }
 capture.events.push({ms:Math.round(performance.now()-capture.started),w,h,y,total:Math.max(h,document.documentElement.scrollHeight),x:click?.clientX||0,cy:click?.clientY||0,action,boxes,sections:sectionBounds(w,h,y)})
 if(click||capture.events.length>=6)sendReplay(capture)
}
document.addEventListener('click',e=>{
 if(!e.isTrusted||!e.detail||e.target.closest('dialog,#replayChoice,input,select,textarea,label,[contenteditable],#reviews,.quotes'))return
 recordFrame(uiName(e.target),e)
},true)
window.addEventListener('scroll',()=>{
 if(!capture||!replayAllowed()||scrollTimer)return
 scrollTimer=setTimeout(()=>{scrollTimer=null;recordFrame('Scroll')},220)
},{passive:true})
setInterval(()=>sendReplay(capture),4000)
window.addEventListener('pagehide',()=>sendReplay(capture))
document.addEventListener('visibilitychange',()=>{if(document.hidden)sendReplay(capture);else recordFrame('Resume')})
window.addEventListener('storage',e=>{if(e.key==='auraReplay'&&e.newValue!=='yes')capture=null})

async function playVisit(visitor,session){
 const events=await api('playback',{visitor,start:session.start,end:session.last})
 if(!events.length)return show('<h2>Replay unavailable</h2><p>This recording may have expired.</p>')
 const isClick=e=>!['Page','Scroll','Resize','Resume'].includes(e.action)
 const depth=e=>Math.min(100,Math.round((e.y+e.h)/e.total*100))
 const pages=new Map()
 events.forEach(e=>pages.set(e.page,Math.max(pages.get(e.page)||0,depth(e))))
 const clicks=events.filter(isClick)
 show(`<h2>Visit replay</h2><p>Visitor ${esc(visitor.slice(0,8))} · ${session.state} · ${clicks.length} clicks</p>
 <div class="replayLayout"><div><div id="screen"></div><p id="position"></p>
 <input id="scrub" aria-label="Replay position" type="range" min="0" max="${events.length-1}" value="0">
 <div class="bar"><button id="playPause">Play</button><button id="prevFrame">← Back</button><button id="nextFrame">Next →</button><select aria-label="Playback speed" id="pace"><option value="1">1×</option><option value="2">2×</option><option value="4">4×</option></select></div></div>
 <section><b>Last recorded action</b><p>${esc(events.at(-1).page)} · ${esc(events.at(-1).action)} · ${depth(events.at(-1))}% depth</p>
 <b>Furthest shopping step</b><p>${esc(session.furthest)}</p>
 <b>Maximum depth by page type</b><p>${[...pages].map(([page,value])=>esc(page)+' '+value+'%').join(' · ')}</p>
 <div id="steps">${events.map((e,i)=>`<button data-step="${i}">${esc(e.page)} · ${esc(e.action)} · ${depth(e)}%</button>`).join('')}</div></section></div>
 <small>Reconstructed view. Long pauses are shortened. Private screens, forms and payment details are excluded. The last recorded action may precede the actual exit.</small>`)
 modal.classList.add('replaying')
 let index=0,timer
 const screen=$('screen'),steps=$('steps')
 function paint(i){
 index=Math.min(events.length-1,Math.max(0,i))
 const e=events[index]
 screen.style.aspectRatio=e.w+'/'+e.h
 screen.style.width='min(100%, '+(48*e.w/e.h)+'vh)'
 screen.replaceChildren()
 for(const [name,l,t,w,h,img] of e.boxes){
 const el=document.createElement(img?'img':'span')
 if(img)el.src='/'+img
 else if(w>56&&h>22)el.textContent=name
 Object.assign(el.style,{left:l/e.w*100+'%',top:t/e.h*100+'%',width:w/e.w*100+'%',height:h/e.h*100+'%'})
 screen.append(el)
 }
 if(isClick(e)){
 const dot=document.createElement('i')
 dot.style.left=e.x/e.w*100+'%';dot.style.top=e.cy/e.h*100+'%'
 screen.append(dot)
 }
 $('position').textContent=new Date(e.time).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata'})+' IST · '+e.page+' · '+e.action+' · '+depth(e)+'% depth'
 $('scrub').value=index
 steps.querySelector('.current')?.classList.remove('current')
 const button=steps.children[index]
 button.classList.add('current')
 steps.scrollTop=button.offsetTop-steps.clientHeight/2
 }
 function pause(){clearTimeout(timer);timer=null;if($('playPause'))$('playPause').textContent='Play'}
 function advance(){
 if(index===events.length-1)return pause()
 $('playPause').textContent='Pause'
 const wait=Math.max(260,Math.min(3000,events[index+1].time-events[index].time))/+$('pace').value
 timer=setTimeout(()=>{paint(index+1);advance()},wait)
 }
 function seek(i){pause();paint(i)}
 $('playPause').onclick=()=>{if(timer)return pause();if(index===events.length-1)paint(0);advance()}
 $('prevFrame').onclick=()=>seek(index-1)
 $('nextFrame').onclick=()=>seek(index+1)
 $('scrub').oninput=e=>seek(+e.target.value)
 steps.onclick=e=>{if(e.target.dataset.step)seek(+e.target.dataset.step)}
 modal.addEventListener('close',()=>{pause();modal.classList.remove('replaying')},{once:true})
 paint(0)
}

function mountHeatmaps(root){
 root.innerHTML=`<div class="bar"><h2>Heatmaps</h2><button class="pill">Refresh</button></div>
 <form class="heatFilters">
 <label>Page<select name="page"><option value="Home">Homepage</option><option value="Product">Product pages</option></select></label>
 <label hidden>Product<select name="product"><option value="">All products</option>${products.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label>
 <label>Screen<select name="device"><option value="">All widths</option><option>Mobile</option><option>Tablet</option><option>Desktop</option></select></label>
 <label>Period<select name="hours"><option value="1">Last hour</option><option value="24">Last 24 hours</option><option value="72">Last 3 days</option><option selected value="168">Last 7 days</option></select></label></form>
 <p role="status"></p><div class="heatContent"></div>
 <details><summary>How to read these numbers</summary><p>Only opted-in page views count. Dots group click positions relative to page width and height. Section outlines average recorded layouts. Filter by screen size and product for the closest match. Scroll reach counts views where the viewport bottom reached that depth, including jumps. A section counts as seen when a quarter of it or a quarter of the screen, whichever is smaller, was visible in a sample, or it was clicked. Click rate counts seen views with at least one click. Form fields and review content are excluded. Low clicks alone cannot show whether shoppers read or ignored content.</p></details>`
 const form=root.querySelector('form'),status=root.querySelector('[role=status]'),result=root.querySelector('.heatContent')
 const pct=(n,d)=>d?Math.round(100*n/d)+'%':'—'
 let seq=0
 async function refresh(){
 const version=++seq
 form.elements.product.parentElement.hidden=form.elements.page.value!=='Product'
 status.textContent='Loading heatmaps…';result.innerHTML=''
 try{
 const query=Object.fromEntries(new FormData(form));query.hours=+query.hours
 const {views,clicks,depth,sections,actions,heat,measured,truncated}=await api('heatmap',query)
 if(version!==seq||!root.isConnected)return
 if(!views){status.textContent='No opted-in page views for these filters yet. Try a longer time range.';return}
 status.textContent=`${views} opted-in page views · ${clicks} clicks · ${pct(depth[9],views)} reached halfway · ${pct(depth[19],views)} reached the bottom`+(truncated?' · Recent sample only':'')
 const peak=Math.max(1,...heat.map(x=>x[1]))
 const scale=(s,k)=>100*s[k]/s.samples/10000
 const outline=sections.map(s=>`<div class="zone" style="left:${scale(s,'l')}%;top:${scale(s,'t')}%;width:${scale(s,'w')}%;height:${scale(s,'h')}%">${s.name}</div>`).join('')
 const hot=heat.map(([i,n])=>`<button class="hotspot" style="left:${(i%32+.5)*100/32}%;top:${(Math.floor(i/32)+.5)*100/80}%;--power:${Math.sqrt(n/peak)}" title="${n} click${n===1?"":"s"} · ${Math.round((i%32+.5)*100/32)}% across · ${Math.round((Math.floor(i/32)+.5)*100/80)}% down" aria-label="${n} clicks"></button>`).join('')
 const scroll=depth.map((n,i)=>`<button style="background:rgba(103,75,192,${.04+.87*n/views});color:${n/views>.69?'white':'#261d38'}" title="${n} of ${views} views reached ${(i+1)*5}%"><span>${(i+1)*5}%</span><b>${pct(n,views)}</b></button>`).join('')
 result.innerHTML=`<div class="heatPair"><section><h3>Click density</h3><small>Page layout · Red marks the busiest areas</small><div class="heatCanvas">${outline}${hot||'<p>No clicks recorded</p>'}</div></section>
 <section><h3>Scroll reach</h3><small>Page depth · Share of views</small><div class="heatBands">${scroll}</div></section></div>
 <p class="heatHint" aria-live="polite">Select a hotspot or scroll band for exact counts.</p>
 <h3>Section engagement</h3><p>${measured} of ${views} views include section measurements.</p>
 ${measured?`<div class="scroll"><table><thead><tr><th>Section</th><th>Seen / shown</th><th>Reach</th><th>Clicks</th><th>Click rate</th></tr></thead><tbody>${sections.map(s=>`<tr><td>${s.name}</td><td>${s.seen} / ${s.samples}</td><td>${pct(s.seen,s.samples)}</td><td>${s.clicks}</td><td>${pct(s.clicked,s.seen)}</td></tr>`).join('')}</tbody></table></div>`:'<p>Section tracking starts with new visits.</p>'}
 <h3>Clicked elements</h3>${actions.map(([label,n])=>`<div class="rank"><span>${esc(label)}</span><b>${n}</b><i style="width:${100*n/actions[0][1]}%"></i></div>`).join('')||'<p>No clicks recorded.</p>'}`
 result.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{result.querySelector('.heatHint').textContent=btn.title})
 }catch{if(version===seq)status.textContent='Could not load heatmaps. Try refreshing.'}
 }
 form.onchange=refresh
 root.querySelector('button').onclick=refresh
 refresh()
}
