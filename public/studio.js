let pending=Promise.resolve(),lastSnapshot=''
function track(view){
 if(user==='admin'||location.hash.startsWith('#admin'))return
 const visitor=localStorage.acrylicAuraVisitor ||= localStorage.kisuVisitor || crypto.randomUUID()
 const ref=document.referrer?new URL(document.referrer).hostname:''
 const source=new URLSearchParams(location.search).get('utm_source')||(ref!==location.hostname&&ref)||'Direct'
 const data={visitor,source,cart:bag.map(i=>i.id),saved:saved.filter(product),view}
 const snapshot=JSON.stringify(data)
 if(lastSnapshot===snapshot&&!view)return
 lastSnapshot=snapshot
 pending=pending.then(()=>api('activity',data)).catch(()=>{lastSnapshot=''})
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
 root.innerHTML='<h2>Studio</h2>'
 const stats=await api('stats',{})
 if(!location.hash.startsWith('#admin'))return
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
 root.innerHTML=`<div class="bar"><h2>Acrylic Aura studio</h2><button onclick="logout()">Sign out</button></div>
 <div class="tabs">${['overview','campaigns','products','sales','orders','offers'].map(t=>`<a class="pill ${tab===t?'selected':''}" href="#admin/${t}">${t}</a>`).join('')}</div><div id="workspace"></div>`
 const box=$('workspace')
 if(tab==='campaigns')return campaignEditor(box)
 if(tab==='products'){
 box.innerHTML=`<button class="cta" onclick="edit()">+ Add product</button> <button class="pill" onclick="bulk()">Bulk upload</button><p>Drag rows or use arrows to change featured order.</p><input type="search" placeholder="Filter products" aria-label="Filter products">`+inventory()
 box.querySelector('input').oninput=e=>box.querySelectorAll('.drag').forEach(r=>r.hidden=!r.innerText.toLowerCase().includes(e.target.value.toLowerCase()))
 }else if(tab==='orders')box.innerHTML='<h3>Orders & payments</h3>'+historyList()
 else if(tab==='offers')offerSettings()
 else if(tab==='sales'){
 box.innerHTML='<button class="cta" onclick="recordSale()">Record offline sale</button><p>Only enter confirmed purchases. Test checkouts are excluded.</p>'+table(['Date','Product','Source','Pairs','Total',''],sales.map(s=>[new Date(s.created).toLocaleDateString(),esc(product(s.product)?.name||'Archived'),esc(s.source),s.qty,money(s.amount),s.online?'Online':`<button onclick="voidSale('${s.id}')">Void</button>`]))
 }else{
 box.innerHTML=`<div class="metrics">${Object.entries({'Visitors':sum(traffic,'visitors'),'With a cart':carts.filter(c=>c.cart.some(product)).length,'Pairs purchased':sum(sales,'qty'),'Sales':money(sum(sales,'amount')),'Razorpay net':money(online),'Paid orders':paid.length,'Test orders':test.length,'Test captured':money(test.filter(o=>o.status==='captured').reduce((n,o)=>n+o.total-o.refunded/100,0))}).map(([k,v])=>`<div>${k}<h2>${v}</h2></div>`).join('')}</div>
 <button class="pill" onclick="init()">Refresh</button>
 <h3>Acquisition</h3><p>First visit per browser, using utm_source or referring domain. Direct includes unknown traffic.</p>
 ${traffic.map(t=>`<div class="row"><b>${esc(t.source)}</b><meter max="${sum(traffic,'visitors')}" value="${t.visitors}"></meter>${t.visitors}</div>`).join('')||'No visits recorded.'}
 <h3>Product performance</h3><p>All time since tracking began. Carts and saves use the latest browser snapshot in the last 30 days. Includes recorded sales and live captures less refunds before fees. Partial refunds are allocated proportionally across items.</p>
 <input type="search" placeholder="Find a product" aria-label="Find a product">
 ${table(['Product','Views','Viewers','Saves','Adds','Cart users','Cart units','Test units','Purchased','Sales','Rating'],rows)}`
 box.querySelector('input').oninput=e=>box.querySelectorAll('tbody tr').forEach(r=>r.hidden=!r.innerText.toLowerCase().includes(e.target.value.toLowerCase()))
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
