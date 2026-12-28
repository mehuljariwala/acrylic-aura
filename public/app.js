const modal=document.querySelector('dialog'), $=id=>document.getElementById(id)
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const money=n=>'₹'+n.toLocaleString('en-IN')
let shop,products,user,orders,filter='All',saved=JSON.parse(localStorage.saved||'[]'),bag=JSON.parse(localStorage.bag||'[]'),coupon=''
const product=id=>products.find(p=>p.id===id)
async function api(path,data){
 const response=await fetch('/'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})
 const result=await response.json()
 if(!response.ok)throw Error(result.error)
 return result
}
window.onunhandledrejection=e=>{if(!modal.open)show('<h2>Something went wrong</h2>');$('error').textContent=e.reason.message}
async function init(){
 const data=await api('shop')
 ;({user,orders,reviews,...shop}=data)
 products=shop.products
 bag=bag.filter(i=>product(i.id)?.options.split(',').map(s=>s.trim()).includes(i.finish))
 $('promo').textContent=shop.discount?`${shop.discount}% off with code ${shop.code} →`:''
 applyBanner();render();route()
}
function show(html,submit){
 $('panel').innerHTML=html;$('error').textContent=''
 const heading=modal.querySelector('h2')
 if(heading){heading.id='title';heading.tabIndex=-1}
 if(!modal.open)modal.showModal()
 heading?.focus({preventScroll:true})
 modal.scrollTop=0
 const form=modal.querySelector('form')
 if(form)form.onsubmit=async e=>{
 e.preventDefault()
 const btn=form.querySelector('.cta')
 btn.disabled=true
 try{await submit(Object.fromEntries(new FormData(form)))}finally{btn.disabled=false}
 }
}
const collections={Candy:'Sugar rush',Names:'Your name',Pop:'Y2K pop',Wedding:'Shaadi crew',Studio:'Off duty',Words:'Say it',Earrings:'Earrings & Studs',Personalised:'Personalised'}
// The two menu categories also gather matching pairs from the vibes above
const inCollection=(p,f)=>p.type===f||(f==='Personalised'?Boolean(p.prompt):f==='Earrings'&&!p.prompt&&p.type!=='Personalised')
const unit=p=>p.unit??'per pair'
const asks=p=>p.unit===undefined?p.prompt+' on both earrings':p.prompt
const intro=p=>p.description.split('\n')[0]
const info=['about','contact','wholesale','faq','shipping','refunds','privacy','blogs','blog']
const looks=['55','20','32','56','01']
const campaignImage=k=>'look/'+(k==='55'?'campaign':'c'+k)+'.jpg'
const code=p=>p.photo.match(/pair(\d\d)/)?.[1]
let current=0,limit=12,reviews=[]
const banner=document.querySelector('.campaign')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let paused=motion.matches,timer,visible=false
let slides=[]
function newShoot(p){
 const match=p.photo.match(/^old\/(p\d+)-1\.jpg$/)
 return match&&shop.shoots?.[p.id]===match[1]?match[1]:null
}
function shootImage(p,kind){return 'old/'+newShoot(p)+'-'+kind+'.jpg'}
function hasPortrait(p){return code(p)||newShoot(p)}
function imagesFor(p){
 const views={pair:p.photo}
 if(newShoot(p))Object.assign(views,{angle:shootImage(p,'portrait'),card:shootImage(p,'card')})
 if(p.model)views.model=p.model
 if(code(p)){
 views.card=cardPhoto(p)
 views.angle=angle(p)
 views.style=styled(p)
 if(looks.includes(code(p)))views.styled=campaignImage(code(p))
 }
 return views
}
function defaultBanner(){
 return {seconds:5.2,speed:0.5,version:0,groups:[{name:'Acrylic Aura edit',active:true,slides:products.filter(hasPortrait).map(p=>({id:p.id,view:'angle'}))}]}
}
function applyBanner(){
 const config=shop.banner||defaultBanner()
 slides=config.groups.filter(g=>g.active).flatMap(g=>g.slides).filter(s=>product(s.id)&&imagesFor(product(s.id))[s.view])
 current=0
 banner.style.setProperty('--duration',config.speed+'s')
 banner.querySelector('.controls').hidden=slides.length<2
 banner.closest('.hero').classList.toggle('noLooks',!slides.length)
 look()
}
function schedule(){
 clearTimeout(timer)
 document.body.classList.toggle('still',paused)
 $('pause').textContent=paused?'▶':'Ⅱ'
 $('pause').setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow')
 if(slides.length>1&&!paused&&visible&&!document.hidden&&!modal.open&&!banner.matches(':focus-within')&&!(matchMedia('(hover:hover)').matches&&banner.matches(':hover'))){
 timer=setTimeout(()=>look(1),(shop.banner?.seconds??5.2)*1000)
 }
}
$('pause').onclick=()=>{
 paused=!paused
 if(!paused)$('pause').blur()
 schedule()
}
motion.onchange=()=>{paused=motion.matches;schedule()}
for(const event of ['mouseenter','mouseleave','focusin','focusout'])banner.addEventListener(event,()=>queueMicrotask(schedule))
document.addEventListener('visibilitychange',schedule)
new MutationObserver(schedule).observe(modal,{attributes:true,attributeFilter:['open']})
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()},{threshold:.25}).observe(banner)
function look(delta=0){
 const available=slides
 if(!available.length){$('poster').innerHTML='Shop all';$('poster').dataset.id='';$('step').textContent='';clearTimeout(timer);return}
 current=(current+delta+available.length)%available.length
 const {id,view}=available[current]
 const p=product(id)
 const poster=$('poster')
 poster.dataset.id=p.id
 poster.dataset.view=view
 const primary=heroProduct(p)
 const secondary=['pair','card'].includes(view)?imagesFor(p).angle||imagesFor(p).model:imagesFor(p)[view]
 poster.innerHTML=`<span class="heroPair"><img src="${primary}" alt="${esc(p.name)}" fetchpriority="high"></span>${secondary?`<img class="portrait" src="${highRes(secondary)}" alt="Styling preview of ${esc(p.name)}">`:''}<span class="tag">Shop ${esc(p.name)} · ${money(p.price)} ↗</span>`
 $('step').textContent=(current+1)+' / '+available.length
 banner.style.backgroundColor=['#ffbada','#dbff65','#a9e7ff','#ffd895','#d5bbff'][current%5]
 schedule()
}
function openLook(event){
 const {id,view}=$('poster').dataset,p=product(id)
 if(!p)return browse('All')
 const selected=event.target.closest('.portrait')?(['pair','card'].includes(view)?(imagesFor(p).angle?'angle':'model'):view):(newShoot(p)?'card':'pair')
 go('product/'+id+'/'+selected)
}
// Only imported products have high-resolution derivatives. Keep uploads and legacy shots intact.
function highRes(src){
 return src.replace(/^old\/(p\d+-\d+\.jpg)$/, 'old/hd-$1')
}
function retina(src){
 return highRes(src)===src?'':`srcset="${highRes(src)} 2x"`
}
function photo(p){return `<img class="photo" loading="lazy" src="${p.photo}" ${retina(p.photo)} alt="${esc(p.name)}">`}
const cardPhoto=p=>'look/card'+code(p)+'.jpg'
const angle=p=>'look/angle'+code(p)+'.jpg'
const styled=p=>'look/style'+code(p)+'.jpg'
function heroProduct(p){
 return newShoot(p)?shootImage(p,'card'):highRes(p.photo)
}
function cardViews(p){
 const pair=heroProduct(p)
 if(newShoot(p))return [pair,shootImage(p,'portrait'),...p.photos.map(highRes)]
 if(code(p))return [pair,angle(p),styled(p),p.model]
 return [pair,...(p.photos||[]).map(highRes)]
}
const modelFirst=()=>location.hash==='#looks'||document.body.classList.contains('styledGrid')
function fashion(p){
 const shots=cardViews(p),i=modelFirst()&&shots.length>1?1:0
 return `<div class="frame productShot"><img data-index="${i}" loading="lazy" src="${shots[i]}" alt="${esc(p.name)}${i?' · Styling preview':''}"></div>`
}
function frame(p){
 return `<div class="frame">${photo(p)}${p.model?`<img loading="lazy" class="onEar" src="${p.model}" alt="AI on-ear preview">`:p.photos?.[0]?`<img loading="lazy" class="onEar" src="${p.photos[0]}" ${retina(p.photos[0])} alt="">`:''}</div>`
}
function go(path){
 modal.close()
 if(location.hash==='#'+path)route()
 else location.hash=path
}
function browse(f){go('shop/'+f)}
function detail(id,index){
 if(index!==undefined)return editItem(id,index)
 go('product/'+id+(location.hash==='#looks'?'/angle':''))
}
function route(){
 modal.close()
 const [view,arg]=location.hash.slice(1).split('/')
 const shopPage=view==='shop'
 const home=!['product','admin','search','looks',...info].includes(view)
 $('home').hidden=!home
 $('page').hidden=home
 $('home').classList.toggle('catalog',shopPage)
 const titles={admin:'Studio',search:'Search',shop:'Shop earrings',looks:'Lookbook'}
 document.querySelectorAll('#links a').forEach(a=>a.setAttribute('aria-current',a.hash===location.hash?'page':'false'))
 document.title='Acrylic Aura | '+(Object.hasOwn(titles,view)?titles[view]:'Personalised earrings')
 if(view==='admin'){stopClock();sendReplay(capture);capture=null}
 if(view==='admin'||view==='search')$('replayChoice').hidden=true
 if(view!=='admin'&&view!=='product')track(null,({shop:arg==='Saved'?'Saved':'Shop',looks:'Lookbook',search:'Search',blogs:'Blog',blog:'Blog',about:'About',contact:'Contact',wholesale:'Wholesale',faq:'FAQ',shipping:'Policies',privacy:'Policies',refunds:'Policies'})[view]||'Home')
 if(view==='admin')dashboard(arg)
 else if(view==='search')searchPage()
 else if(view==='looks')$('page').innerHTML='<h2>Shop the looks</h2><p>AI styling previews. Open a look to see the pair and original reference.</p><div class="related">'+products.filter(hasPortrait).sort((a,b)=>Number(!!newShoot(b))-Number(!!newShoot(a))).map(card).join('')+'</div>'
 else if(home){
 filter=shopPage&&[...Object.keys(collections),'Saved'].includes(arg)?arg:'All'
 limit=shopPage?24:8;render();extras()
 }else if(info.includes(view))infoPage(arg?view+'-'+arg:view)
 else pdp(product(arg))
 window.scrollTo({top:view==='collections'?$('collections').offsetTop:0,behavior:'instant'})
}
let pages
function template(id){
 pages??=fetch('/pages.html').then(async r=>{
 if(!r.ok)throw Error()
 return new DOMParser().parseFromString(await r.text(),'text/html')
 }).catch(e=>{pages=undefined;throw e})
 return pages.then(doc=>doc.getElementById(id))
}
async function infoPage(id){
 const at=location.hash
 $('page').innerHTML='<p role="status">Loading…</p>'
 const page=await template(id).catch(()=>null)
 if(location.hash!==at)return
 if(!page){$('page').innerHTML='<h2>This page could not load</h2><p>Please refresh, or message us on WhatsApp.</p><a href="#">Back to home</a>';return}
 document.title=page.dataset.title+' | Acrylic Aura'
 $('page').innerHTML=`<article class="doc ${'wide' in page.dataset?'wide':''}">${page.innerHTML}</article>`
}
// A description is an intro line, then paragraphs, headings with "- " lines, and "Q:" / "A:" pairs
function sections(p){
 const text=[],groups={},qa=[]
 let title
 for(const l of p.description.split('\n').slice(1)){
 if(l.startsWith('Q:'))qa.push([l.slice(2).trim(),''])
 else if(l.startsWith('A:')&&qa.length)qa.at(-1)[1]=l.slice(2).trim()
 else if(l.startsWith('- '))(groups[title||'Highlights']??=[]).push(l.slice(2))
 else if(l.length<40&&!/[.!?]$/.test(l))title=l.trim()
 else if(l.trim())text.push(l)
 }
 return {text,groups,qa}
}
const list=lines=>`<ul>${lines.map(l=>`<li>${esc(l).replace(/^([^:.]{3,40}):/,'<b>$1:</b>')}</li>`).join('')}</ul>`
const stars=n=>`<span class="stars" role="img" aria-label="${n.toFixed(1)} out of 5 stars" style="--n:${n}"></span>`
const care=['Keep away from water, perfume and harsh chemicals','Wipe gently with a soft, dry cloth','Store in a pouch or box, away from other jewellery']
const isEarring=p=>p.unit===undefined||/earring|hoop/i.test(p.name)
function facts(p){
 const {text,groups:{Highlights,Specifications=[],'In the box':box=[p.name],Care=care,...more},qa}=sections(p)
 const specs=Specifications.map(l=>l.split(/:\s*(.*)/))
 const faqs=[...qa]
 if(isEarring(p)&&!qa.some(([q])=>/heavy/.test(q)))faqs.push(['Are acrylic earrings heavy?','No. Acrylic is much lighter than metal jewellery, so you can wear them for hours.'])
 if(p.prompt)faqs.push(['Can I get my name in Hindi?','Yes. Type it in English or Hindi exactly as you want it to appear.'])
 faqs.push(['Can I order in bulk or ask for a custom design?','Yes. The minimum is usually 30–50 pieces per design. Message us on WhatsApp for prices.'])
 return `<section class="split">
 <div><h2>Product description</h2><p>${esc(intro(p))}</p>${text.map(t=>`<p>${esc(t)}</p>`).join('')}${Object.entries(more).map(([t,l])=>`<h3>${esc(t)}</h3>${list(l)}`).join('')}</div>
 ${specs.length?`<div><h2>Specifications</h2><dl>${specs.map(([k,v=''])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>`:''}
 </section>
 <section class="pack">${isEarring(p)?'<img loading="lazy" src="old/hd-p4749-1.jpg" alt="Earrings on a printed Acrylic Aura card">':''}
 <div><h2>What’s in the box</h2>${list(box)}<h3>Packaging</h3>${list([...(isEarring(p)?['Set on a printed Acrylic Aura card, like the one in this photo']:[]),'Every product is carefully inspected before dispatch','Keep the original packaging in case you need to return it'])}</div></section>
 <section class="cards3">
 <div><h2>Delivery</h2>${list(['Free shipping on all retail orders',p.prompt?'Made to order, so it may need extra time before dispatch':'Dispatched in 1–3 working days','Usually arrives 3–6 working days after dispatch','We deliver across India'])}<a href="#shipping">Shipping policy</a></div>
 <div><h2>Returns</h2>${list([...(p.prompt?['Customised pieces are non-refundable']:[]),'Damaged, wrong or faulty item? Email us within 3 days of delivery','Send your order ID with clear photos or a video','Approved refunds take 5–7 business days'])}<a href="#refunds">Refund and returns policy</a></div>
 <div><h2>Care</h2>${list(Care)}</div>
 </section>
 <section class="doc wide"><h2>Questions and answers</h2>${faqs.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>`
}
function reviewPanel(p,notes,average){
 return `<section id="reviews"><h2>Customer reviews</h2><div class="reviewGrid">
 <div><div class="score">${stars(average)} <b>${notes.length?average.toFixed(1)+' out of 5':'No reviews yet'}</b></div>
 <p>${notes.length?notes.length+(notes.length===1?' review':' reviews'):'Bought this one? Be the first to tell others about it.'}</p>
 ${[5,4,3,2,1].map(n=>{const c=notes.filter(r=>r.rating===n).length,share=notes.length?Math.round(c/notes.length*100):0;return `<div class="bars"><span>${n} star</span><i style="--w:${share}%"></i><span>${share}%</span></div>`}).join('')}
 <button class="cta" id="write">Write a review</button></div>
 <div>${notes.map(r=>`<article class="review"><div><b>${esc(r.name||'Customer')}</b>${r.verified?' <span class="verified">✓ Verified purchase</span>':''}</div>${stars(r.rating)}${r.created?` <small>${new Date(r.created).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}</small>`:''}<p>${esc(r.body)}</p></article>`).join('')}
 <div id="shopLove" hidden><h3>What customers say about our shop</h3><p>From acrylicaura.com. These are about other Acrylic Aura pieces, so they don’t count towards the rating here.</p><div class="quotes"></div></div></div>
 </div></section>`
}
function pdp(p){
 if(!p){$('page').innerHTML='<h2>Pair unavailable</h2><a href="#shop/All">Browse all pairs</a>';return}
 track(p.id,"Product")
 document.title=p.name+' | Acrylic Aura'
 const gallery=[[p.photo,p.photos?'Photo 1':p.model?'Pair · AI preview':'Pair'],...(p.photos||[]).map((s,i)=>[s,'Photo '+(i+2)])]
 if(newShoot(p))gallery.unshift([shootImage(p,'card'),'Acrylic Aura card · AI preview'],[shootImage(p,'portrait'),'Campaign · AI preview'])
 if(code(p))gallery.unshift([cardPhoto(p),'Acrylic Aura card · AI preview'])
 if(p.model)gallery.push([p.model,'On ear · AI preview'])
 if(looks.includes(code(p)))gallery.push([campaignImage(code(p)),'Styled · AI preview'])
 if(code(p))gallery.push([angle(p),'New angle · AI preview'],[styled(p),'Campaign · AI preview'])
 if(newShoot(p)==='p4765')gallery.push(['old/p4765-display.jpg','Display · AI preview'])
 if(p.reference)gallery.push([p.reference,'Original reference'])
 const notes=reviews.filter(r=>r.product===p.id)
 const average=notes.length?notes.reduce((s,r)=>s+r.rating,0)/notes.length:0
 const {Highlights:points=[]}=sections(p).groups
 $('page').innerHTML=`
 <div class="crumb"><a href="#">Home</a> / <a href="#shop/${p.type}">${collections[p.type]}</a> / ${esc(p.name)}</div>
 <div class="product">
 <section><div class="zoomer"><img id="mainImage" alt="${esc(p.name)}"></div><div id="caption"></div>
 <div class="thumbs">${gallery.map(([src,label],i)=>`<button aria-label="${label}" data-index="${i}"><img src="${src}" alt=""></button>`).join('')}</div></section>
 <section class="info"><b class="stamp">${collections[p.type]}</b><h1>${esc(p.name)}</h1>
 <button class="rate" onclick="$('reviews').scrollIntoView()">${stars(average)} ${notes.length?average.toFixed(1)+' · '+notes.length+(notes.length===1?' review':' reviews'):'No reviews yet'}</button>
 <div class="bar"><strong>${money(p.price)} <small>${esc(unit(p))}</small></strong></div>
 ${shop.discount?`<p class="deal">${money(Math.round(p.price*(100-shop.discount)/100))} with code <b>${esc(shop.code)}</b></p>`:''}
 <p>${esc(intro(p))}</p>
 <form id="buy" novalidate>
 ${p.options.includes(',')?`<label>Design<select name="finish">${p.options.split(',').map(o=>`<option>${esc(o.trim())}</option>`).join('')}</select></label>`:`<input type="hidden" name="finish" value="${esc(p.options)}">`}
 ${p.prompt?`<label>${esc(asks(p))}<input name="text" id="personal" required maxlength="60" placeholder="Type exact spelling" aria-describedby="hint"></label><p id="hint" aria-live="polite">Please check spelling before adding.</p>`:''}
 <label class="qty">Quantity<select name="qty">${[1,2,3,4,5].map(n=>`<option>${n}</option>`).join('')}</select></label>
 ${unit(p)==='per earring'?'<p>Sold as a single earring. Choose 2 for a pair.</p>':''}
 ${action('Add to bag · '+money(p.price))}<button class="cta now" value="now">Buy now</button></form>
 <button class="savePair" data-save="${p.id}" aria-pressed="${saved.includes(p.id)}"></button>
 ${points.length?`<div class="points"><h2>About this item</h2>${list(points)}</div>`:''}
 </section></div>
 ${facts(p)}
 ${reviewPanel(p,notes,average)}
 <h2>More in ${collections[p.type]}</h2><div class="related">${products.filter(x=>x.type===p.type&&x.id!==p.id).slice(0,4).map(card).join('')}</div>`
 function choose(i){
 const [src,label]=gallery[i]
 $('mainImage').src=highRes(src)
 if(!motion.matches)$('mainImage').animate([{transform:'scale(.93) rotate(-2deg)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,1.6,.4,1)'})
 $('mainImage').alt=p.name+' · '+label
 $('caption').textContent=label+(label.includes('AI')?' · Details and scale may vary.':'')
 document.querySelectorAll('.thumbs button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 }
 document.querySelectorAll('.thumbs button').forEach((b,i)=>b.onclick=()=>choose(i))
 const view=location.hash.split('/')[2]
 choose(Math.max(0,gallery.findIndex(([src])=>src===imagesFor(p)[view])))
 template('welcome').then(t=>{
 const quotes=[...t.content.querySelectorAll('.quotes figure')].slice(0,3)
 if(!$('shopLove'))return
 $('shopLove').querySelector('.quotes').append(...quotes.map(q=>q.cloneNode(true)))
 $('shopLove').hidden=false
 }).catch(()=>{/* Optional content; the page works without it. */})
 const zoomer=$('mainImage').parentElement
 zoomer.onpointermove=e=>{
 const box=zoomer.getBoundingClientRect()
 $('mainImage').style.transformOrigin=`${(e.clientX-box.left)/box.width*100}% ${(e.clientY-box.top)/box.height*100}%`
 }
 $('buy').qty.onchange=e=>{$('buy').querySelector('.cta').textContent='Add to bag · '+money(p.price*e.target.value)}
 let startX
 $('mainImage').ontouchstart=e=>{startX=e.touches[0].clientX}
 $('mainImage').ontouchend=e=>{
 const delta=e.changedTouches[0].clientX-startX
 if(Math.abs(delta)>55){
 const i=Number(document.querySelector('.thumbs [aria-pressed=true]').dataset.index)
 choose((i+gallery.length+(delta<0?1:-1))%gallery.length)
 }
 }
 if(p.prompt)$('personal').oninput=e=>{
 $('hint').className=''
 $('hint').textContent='You typed · '+e.target.value.trim()
 e.target.removeAttribute('aria-invalid')
 }
 $('buy').onsubmit=e=>{
 e.preventDefault()
 const d=Object.fromEntries(new FormData(e.target))
 if(p.prompt&&!d.text.trim()){
 $('hint').className='invalid';$('hint').textContent='Please enter the wording for your pair.'
 $('personal').setAttribute('aria-invalid','true');$('personal').focus();return
 }
 for(let i=0;i<+d.qty;i++)bag.push({id:p.id,finish:d.finish,text:d.text?.trim()||''})
 render()
 if(e.submitter?.value==='now')return checkout()
 bagView('Added to bag');burst(e.submitter)
 }
 $('write').onclick=()=>{
 if(!user||user==='admin')return show('<h2>Share your experience</h2><p>Sign in with a customer account, then return to this pair to review it.</p><button class="cta" onclick="account()">Account</button>')
 show(`<h2>Review ${esc(p.name)}</h2><form><label>Rating<select required name="rating"><option value="">Choose a rating</option>${[5,4,3,2,1].map(n=>`<option value="${n}">${n} / 5</option>`).join('')}</select></label>${field('Your name (shown with your review)','name').replace('<input','<input maxlength="40"')}<label>Your experience<textarea required maxlength="600" name="body"></textarea></label><p>Public review. Submitting again replaces your previous review.</p>${action('Publish review')}</form>`,async d=>{
 await api('review',{...d,rating:+d.rating,id:p.id,rev:shop.rev})
 await init();modal.close();$('reviews').scrollIntoView()
 })
 }
}
modal.addEventListener('click',e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()})
const moreNav=$('moreNav')
document.addEventListener('click',e=>{
 if(!moreNav.contains(e.target)||e.target.closest('a'))moreNav.open=false
})
moreNav.onkeydown=e=>{
 if(e.key==='Escape'){moreNav.open=false;moreNav.querySelector('summary').focus()}
}
moreNav.onfocusout=e=>{if(!moreNav.contains(e.relatedTarget))moreNav.open=false}
function menu(){
 const links=[...$('links').querySelectorAll('a')].map(a=>a.outerHTML).join('')
 show('<h2>Menu</h2><a href="#">Home</a>'+links+'<button onclick="offers()">Offers</button><br><button onclick="account()">My account</button>')
 $('panel').querySelectorAll('a').forEach(a=>a.onclick=()=>modal.close())
}
function searchShop(){go('search')}
function searchPage(){
 $('page').innerHTML='<h2>Find your pair</h2><input type="search" id="query" placeholder="Try strawberry, name or pink" aria-label="Search earrings"><p>Popular: <a href="#search/q=lightweight">Lightweight earrings</a> · <a href="#shop/Pop">Funky earrings</a> · <a href="#shop/Words">Quirky earrings</a></p><p id="matches"></p><div class="related" id="found"></div>'
 const input=$('query')
 input.value=new URLSearchParams(location.hash.split('/')[1]).get('q')||''
 input.oninput=()=>{
 const q=input.value.trim().toLowerCase()
 history.replaceState(null,'','#search/'+new URLSearchParams({q}))
 const matches=products.filter(p=>q.split(/\s+/).every(word=>[p.name,p.type,collections[p.type],p.options,p.description].join(' ').toLowerCase().includes(word)))
 $('matches').textContent=matches.length?matches.length+' pairs':'No pairs found. Try a colour or occasion.'
 $('found').innerHTML=matches.map(card).join('')
 }
 input.oninput();input.focus()
}
function extras(){
 $('spotlight').innerHTML=['00','01','02'].map(k=>products.find(p=>code(p)===k)).filter(Boolean).map(card).join('')
 for(const id of ['fresh','best']){
 $(id).innerHTML=products.filter(p=>p[id]).map(card).join('')
 $(id).parentElement.hidden=!$(id).innerHTML
 }
 if(!$('welcome').innerHTML)template('welcome').then(t=>{$('welcome').innerHTML=t.innerHTML}).catch(()=>{/* Optional home content; the shop works without it. */})
 $('budget').innerHTML=products.filter(p=>p.price<300).slice(-4).map(card).join('')
}
function filterBy(f){browse(f)}
function toggle(id){
 saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id]
 localStorage.saved=JSON.stringify(saved);track()
 document.querySelectorAll('[data-save="'+id+'"]').forEach(b=>b.setAttribute('aria-pressed',saved.includes(id)))
 if(filter==='Saved')render()
}
function switchAngle(button,id){
 const p=product(id)
 const image=button.parentElement.querySelector('.productShot img')
 const shots=cardViews(p)
 const next=(Number(image.dataset.index)+1)%shots.length
 image.src=shots[next]
 image.dataset.index=next
 image.alt=p.name+(next?' · Styling preview':'')
 button.textContent=next===0?viewLabel(p):next===shots.length-1?'Product view':'Next view'
 if(!motion.matches)image.animate([{opacity:.55},{opacity:1}],{duration:220})
}
function viewLabel(p){
 return modelFirst()?'Next view':/stand|keychain/i.test(p.name)?'In use':'See it worn'
}
function toggleGrid(button){
 const styled=document.body.classList.toggle('styledGrid')
 button.textContent=styled?'Show products':'Show styled looks'
 render();extras()
}
function card(p){
 return `<article>${cardViews(p).length>1?`<button class="angleButton" aria-label="Switch angle for ${esc(p.name)}" onclick="switchAngle(this,'${p.id}')">${viewLabel(p)}</button>`:''}<button class="heart"  data-save="${p.id}" aria-label="Save ${esc(p.name)}" aria-pressed="${saved.includes(p.id)}"><svg viewBox="0 0 24 24"><use href="#like"/></svg></button><button class="card" onclick="detail('${p.id}')">${fashion(p)}<h3>${esc(p.name)}</h3><span class="price">${money(p.price)}</span><small>${p.prompt?'Personalise →':p.options.includes(',')?p.options.split(',').length+' designs':'View pair →'}</small></button></article>`
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-save]')
 if(!btn)return
 toggle(btn.dataset.save)
 if(saved.includes(btn.dataset.save))burst(btn,['♥'])
})
function burst(from,marks=['♥','★','✿','✳']){
 if(motion.matches)return
 const {left,top,width,height}=from.getBoundingClientRect()
 const layer=document.createElement('div')
 layer.className='sparks'
 layer.ariaHidden='true'
 layer.popover='manual' // top layer, so it shows above the open bag
 layer.style.cssText=`--x:${left+width/2}px;--y:${top+height/2}px`
 layer.innerHTML=Array.from({length:16},(_,i)=>`<i style="--a:${i*22.5}deg;--d:${60+Math.random()*100}px">${marks[i%marks.length]}</i>`).join('')
 document.body.append(layer)
 layer.showPopover()
 setTimeout(()=>layer.remove(),1000)
}
let lastY=0,settle
addEventListener('scroll',()=>{
 if(motion.matches)return
 const sway=Math.max(-14,Math.min(14,Math.round((lastY-scrollY)/3)))
 lastY=scrollY
 document.body.style.setProperty('--sway',sway+'deg')
 clearTimeout(settle)
 settle=setTimeout(()=>document.body.style.setProperty('--sway','0deg'),90)
},{passive:true})
function render(){
 localStorage.bag=JSON.stringify(bag);track()
 $('count').textContent=bag.length
 $('tiles').innerHTML=Object.entries(collections).slice(0,6).map(([type,label],i)=>{
 const pairs=products.filter(p=>p.type===type)
 const p=pairs.find(p=>code(p)===['55','00','20','03','32','66'][i])||pairs[0]
 return p?`<button class="tile" onclick="browse('${type}')">${frame(p)}${label}<span>→</span></button>`:''
 }).join('')
 $('heading').textContent=filter==='Saved'?'Saved pairs':collections[filter]||($('home').classList.contains('catalog')?'All earrings':'The Aura edit')
 $('filters').innerHTML=['All',...Object.keys(collections),...(filter==='Saved'?['Saved']:[])].map(f=>`<button aria-pressed="${filter===f}" class="${filter===f?'active':''}" onclick="filterBy('${f}')">${collections[f]||f}</button>`).join('')
 const list=products.filter(p=>filter==='All'||(filter==='Saved'?saved.includes(p.id):inCollection(p,filter)))
 const sort=$('sort').selectedIndex
 if(sort)list.sort((a,b)=>(a.price-b.price)*(sort===1?1:-1))
 $('more').hidden=list.length<=limit
 $('grid').innerHTML=list.slice(0,limit).map(card).join('')||`<p>${filter==='Saved'?'Tap a heart to save a pair here.':'No pairs here yet.'}</p>`
}
const action=t=>`<button class="cta">${t}</button>`
function editItem(id,index){
 const p=product(id),item=bag[index],options=p.options.split(',').map(o=>o.trim())
 show(`<button class="zoom" onclick="this.lastElementChild.textContent=this.classList.toggle('large')?'Show smaller':'View full photo'">${photo(p)}<span>View full photo</span></button>
 <h2>${esc(p.name)}</h2><strong>${money(p.price)}</strong> ${esc(unit(p))}<p>${esc(intro(p))}</p>
 <form novalidate><fieldset class="choices"><legend>Design</legend>${options.map(o=>`<label><input type="radio" name="finish" value="${esc(o)}" ${(item?.finish||options[0])===o?'checked':''}><span class="pill">${esc(o)}</span></label>`).join('')}</fieldset>
 ${p.prompt?`<label>${esc(asks(p))}<input id="editPersonal" name="text" value="${esc(item?.text)}" maxlength="60" required aria-describedby="editHint" placeholder="Enter exact spelling"></label><p id="editHint">Check the spelling before adding your pair.</p>`:''}
 ${action((item?'Update bag':'Add to bag')+' · '+money(p.price))}</form>`,d=>{
 if(p.prompt&&!d.text.trim()){
 $('editHint').className='invalid';$('editHint').textContent='Please enter the wording for your pair.'
 $('editPersonal').setAttribute('aria-invalid','true');$('editPersonal').focus();return
 }
 bag[index??bag.length]={id,finish:d.finish,text:d.text?.trim()||''}
 render();bagView(item?'Pair updated':'Added to bag')
 })
 if(p.prompt)$('editPersonal').oninput=e=>{
 $('editHint').className='';e.target.removeAttribute('aria-invalid')
 $('editHint').textContent=e.target.value.trim()?'You typed · '+e.target.value.trim():'Check the spelling before adding your pair.'
 }
}
function offers(){show(`<h2>Offers</h2>${shop.discount?`<p>Save ${shop.discount}% on your entire bag with ${shop.code}.</p><button class="cta" onclick="coupon=shop.code;bagView()">Apply ${shop.code}</button>`:'<p>No current offers.</p>'}`)}
function total(){return money(Math.round(bag.reduce((s,i)=>s+product(i.id).price,0)*(100-(coupon?shop.discount:0))/100))}
function bagView(message=""){
 if(!message)track(null,"",false,true)
 show(`<h2>Your bag</h2>${message?`<p class="notice" role="status">${message}</p>`:""}${bag.map((i,j)=>{const p=product(i.id);return `<div class="row">${photo(p)}<div class="grow">${esc(p.name)}<p>${esc([i.finish,i.text].filter(Boolean).join(' · '))} · ${money(p.price)} ${esc(unit(p))}</p><button onclick="detail('${p.id}',${j})">Edit pair</button></div><button onclick="bag.splice(${j},1);render();bagView()">Remove</button></div>`}).join('')||'<p>Your bag is empty. Choose a pair to get started.</p>'}
 ${coupon?`<div class="row">${coupon} applied <button onclick="coupon='';bagView()">Remove</button></div>`:shop.discount?'<form class="row"><input name="code" placeholder="Coupon code" aria-label="Coupon code" required><button class="cta" style="width:90px;margin:0">Apply</button></form>':''}
 ${bag.length?`<h3>Total ${total()}</h3>${user==='admin'?'<p>Sign out of the studio to shop.</p>':`<button class="cta" onclick="checkout()">${user?'Checkout':'Guest checkout'}</button>${user?'':'<button onclick="account()">Sign in or register</button>'}`}`:''}<p><button onclick="modal.close()">Continue shopping</button></p>`,d=>{if(d.code.trim().toUpperCase()!==shop.code)throw Error('Invalid coupon');coupon=shop.code;bagView()})
}
const field=(title,name,value='',type='text')=>`<label>${title}<input name="${name}" value="${esc(value)}" type="${type}" required></label>`
function checkout(){
 if(shop.paymentMode==='unavailable')return show('<h2>Payments unavailable</h2><p>Your bag is saved on this device. Please try again later.</p>')
 track(null,'',true)
 const demo=shop.paymentMode==='demo'
 const payment=sessionStorage.pendingPayment
 if(payment)return paymentResult(JSON.parse(payment))
 show(`<button onclick="bagView()">← Back to bag</button><h2>Checkout</h2>${bag.map(i=>`<div class="row"><div>${esc(product(i.id).name)}<p>${esc([i.finish,i.text].filter(Boolean).join(' · '))}</p></div>${money(product(i.id).price)}</div>`).join('')}${coupon?esc(coupon)+' applied':''}<p>${demo?'Local demo. Use fictional details. No payment or shipment.':shop.paymentMode==='test'?'Razorpay test mode. No real charges.':'UPI or card via Razorpay'}</p><form>${field('Name','name')+field('Email','email',user,'email')}<label>Delivery address<textarea name="address" required></textarea></label>${action((demo?'Place test order':total()===money(0)?'Confirm free order':'Pay now')+' · '+total())}</form>`,async d=>{
 const r=await api('order',{...d,visitor:localStorage.acrylicAuraVisitor,items:bag,coupon,rev:shop.rev})
 if(r.key)return pay(r,d)
 if(r.free){bag=[];coupon='';render();await init();return show('Order confirmed · '+r.id)}
 bag=[];coupon='';render();await init();show(`<h2>Order saved</h2><p>Test order #${r.id} · ${money(r.total)}</p>No payment taken.`)
 })
}
function historyList(){return orders.map(o=>`<div class="row"><div>#${o.id} · ${money(o.total)}<p>${esc(o.mode||'demo')} · ${esc(o.status||'test')} ${esc(o.method)} ${esc(o.payment)} ${o.refunded?'Refunded '+money(o.refunded/100):''}</p><p>${o.items.map(i=>esc(i.name)+' ('+esc([i.finish,i.text].filter(Boolean).join(' · '))+')').join(', ')}</p>${user==='admin'?esc([o.name,o.email,o.address].join(' · ')):''}</div></div>`).join('')||'<p>No orders yet.</p>'}
async function logout(){await api('logout',{});await init();modal.close()}
function account(register=false,admin=false){
 if(user==='admin')return studio()
 if(user&&!admin)return show(`<h2>My orders</h2>${esc(user)} · <button onclick="logout()">Sign out</button>${historyList()}`)
 const title=admin?'Studio access':register?'Create account':'Sign in'
 show(`<h2>${title}</h2><form>${admin?'':field('Email','email','','email')}${field(admin?'Studio key':'Password (8+ characters)','password','','password')}${action(title)}</form>${admin?'':`<button onclick="account(${!register})">${register?'Sign in':'Create account'}</button>`}`,async d=>{
 await api('login',{...d,email:admin?'admin':d.email,register});await init();admin?studio():bag.length?bagView():account()
 })
}
window.addEventListener("hashchange",route)
init()
async function save(changes){
 await api('save',{...shop,...changes})
 coupon=''
 await init()
}
let source
function move(i,j){
 if(i===j||j<0||j>=products.length||!Number.isInteger(i))return
 const next=products.slice()
 next.splice(j,0,...next.splice(i,1))
 return save({products:next})
}
function inventory(){
 return products.map((p,i)=>`<div class="row drag" draggable="true" ondragstart="source=${i}" ondragover="event.preventDefault()" ondrop="event.preventDefault();move(source,${i})">${photo(p)}<button class="grow" onclick="edit(${i})">${esc(p.name)}</button><button aria-label="Move up" onclick="move(${i},${i-1})">↑</button><button aria-label="Move down" onclick="move(${i},${i+1})">↓</button></div>`).join('')
}
function offerSettings(){
 $('workspace').innerHTML=`<h3>Storewide offer</h3><form>${field('Coupon code','code',shop.code)+field('Percent off (0 disables)','discount',shop.discount,'number')+action('Save offer')}</form>`
 $('workspace').querySelector('form').onsubmit=async e=>{
 e.preventDefault();const d=Object.fromEntries(new FormData(e.target))
 await save({code:d.code.trim().toUpperCase(),discount:+d.discount})
 show('<h2>Offer saved</h2>')
 }
}
async function upload(file){
 const img=await createImageBitmap(file)
 const canvas=document.createElement('canvas'),scale=Math.min(1,1000/Math.max(img.width,img.height))
 canvas.width=img.width*scale;canvas.height=img.height*scale
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
 return canvas.toDataURL('image/jpeg',.84)
}
function edit(i){
 const p=products[i]||{id:crypto.randomUUID(),options:'As shown'}
 show(`<button onclick="studio()">← Studio</button><h2>${p.photo?'Edit':'Add'} pair</h2><form><label>Product photo<input type="file" accept="image/*" name="file" ${p.photo?'':'required'}></label>${field('Title','name',p.name)}<label>Category<select name="type">${Object.keys(collections).map(t=>`<option ${p.type===t?'selected':''}>${t}</option>`).join('')}</select></label>${field('Price per pair (₹)','price',p.price,'number')+field('Designs, comma separated','options',p.options)}<label>Personalisation label (leave empty for fixed designs)<input name="prompt" maxlength="60" value="${esc(p.prompt)}"></label><label>Description<small> First line is the short intro. Then add headings such as Highlights, Specifications, In the box, Care or Perfect for, with each point on its own line starting “- ”.</small><textarea required name="description" rows="12">${esc(p.description)}</textarea></label>${action('Save pair')}</form>${p.photo?`<button onclick="if(confirm('Remove this pair?'))save({products:products.filter((_,j)=>j!==${i})})">Delete pair</button>`:''}`,async ({file,...d})=>{
 const next=products.slice()
 next[i??next.length]={...p,...d,...(file.size?{model:null,reference:null,photos:null}:{}),price:+d.price,photo:file.size?await upload(file):p.photo}
 return save({products:next})
 })
}

async function pay(r,d){
 sendReplay(capture);capture=null
 if(!window.Razorpay)await new Promise((resolve,reject)=>{
 const script=document.createElement('script')
 script.src='https://checkout.razorpay.com/v1/checkout.js'
 script.onload=resolve
 script.onerror=()=>reject(Error('Razorpay could not load. Check your connection.'))
 document.head.append(script)
 })
 sessionStorage.pendingPayment=JSON.stringify(r)
 modal.close()
 const checkout=new Razorpay({key:r.key,order_id:r.order_id,amount:r.amount,currency:'INR',name:'Acrylic Aura',prefill:{name:d.name,email:d.email},theme:{color:'#925c22'},
 handler:response=>paymentResult(r,response),modal:{ondismiss:()=>paymentResult(r)}})
 checkout.open()
}
async function paymentResult(r,response){
 show('<h2>Checking payment…</h2><p>Please wait before making another payment.</p>')
 let result
 try{result=await api(response?'verify':'status',{...response,id:r.id,razorpay_order_id:r.order_id})}
 catch{result={status:'unconfirmed'}}
 if(result.status==='captured'){
 delete sessionStorage.pendingPayment
 bag=[];coupon='';render();await init()
 show(`<h2>Payment successful</h2><p>${shop.paymentMode==='test'?'Test payment · ':''}Order #${r.id} · ${money(result.total)}</p>`)
 return
 }
 show(`<h2>Payment ${esc(result.status)}</h2><p>Order #${esc(r.id)}. If you were debited, check status before trying again.</p><button class="cta" id="recheck">Check status</button>`)
 if(['pending','failed'].includes(result.status)){
 $('panel').insertAdjacentHTML('beforeend','<button id="retry">Retry same order</button> · <button id="leave">Return to bag</button>')
 $('retry').onclick=()=>pay(r,{})
 $('leave').onclick=()=>{delete sessionStorage.pendingPayment;bagView()}
 }
 $('recheck').onclick=()=>paymentResult(r)
}

setInterval(async()=>{
 if(!visible||document.hidden||modal.open||user==='admin'||!shop)return
 try{
 const config=await api('banner')
 if(config&&config.version!==(shop.banner?.version??0)&&user!=='admin'){
 shop.banner=config
 applyBanner()
 }
 }catch{/* Keep the current rotation while offline. */}
},30000)
