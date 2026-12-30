'use strict';
if (parent === window) location.replace('../');
const initial = parent.demo.live();
const {storeConfig, products, feelTypes, banners, categories} = initial;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const glyphs = {
  truck:'<path d="M2 16V5h12v11H8m6-8h4l4 5v3h-2m-6 0h2M2 16h2M15 12h6"/><circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/>',
  x:'<path d="m6 6 12 12M6 18 18 6"/>',
  menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  up:'<path d="m6 15 6-6 6 6"/>',
  search:'<circle cx="10.6" cy="10.6" r="7.6"/><path d="m16 16 5.2 5.2"/>',
  heart:'<path d="M20.6 5.6C18 3 14.1 3.8 12 6.5 9.9 3.8 6 3 3.4 5.6.2 8.9 2.2 13 5.7 16.2c1.7 1.6 4.2 3.3 6.3 4.7 2.2-1.4 4.6-3.1 6.3-4.7 3.5-3.2 5.5-7.3 2.3-10.6Z"/>',
  bag:'<path d="M6.4 7.2H18c1.2 0 1.9.6 2 2l1.2 9.5a2.4 2.4 0 0 1-2.5 2.6H5.2c-1.5 0-2.6-1-2.4-2.6L4 9.2c.2-1.2 1-2 2.4-2ZM8.3 9.6V6.3a3.7 3.7 0 1 1 7.4 0v3.3"/>',
  die:'<g transform="rotate(-14 12 12)"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="4"/><path stroke-width="3.1" d="M8 8h.01M12 12h.01M16 16h.01M16 8h.01M8 16h.01"/></g>',
  rays:'<path d="M4 12.8 14.5 15M11 3l7 6M6.5 24l9-3" stroke-width="3.6"/>',
  sort:'<path d="M3 6h18M3 12h13M3 18h8"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',
  minus:'<path d="M4 12h16"/>',
  trash:'<path d="M3 6h18M9 5V3h6v2M6 7l1 14h10l1-14M10 10v7M14 10v7"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  book:'<path d="M6 3h12a2 2 0 0 1 2 2v16H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm-2 16a2 2 0 0 1 2-2h14M9 8h6M9 12h4"/>',
};
function icon(key) {
  return `<svg class="ico i-${key}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[key]}</svg>`;
}
$$('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i));
$('.footer-brand').append($('.brand').cloneNode(true));
const panel=$('#panel');
const byId=id=> products.find(p=>p.id===Number(id));
const escapeText=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const picturePath=src=>src;
const pic=p=>picturePath(p.image,`p${String(p.id).padStart(2,'0')}`);
const tag=n=>feelTypes[n-1][0];
const cents=price=>Math.round(price*100);
const cost=parent.demo.money;
function translateShop(){
  const {lang}=parent.demo;
  document.documentElement.lang=lang==='zh'?'zh-CN':lang;
  document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  $$('[data-msg]').forEach(el=>el.textContent=tr(el.dataset.msg));
  $$('[data-label]').forEach(el=>el.setAttribute('aria-label',tr(el.dataset.label)));
  $('.hero').setAttribute('aria-roledescription',tr('carousel'));
  $('meta[name="description"]').content=tr('description');
  if($('#announcement')){
    $('#shipping-promo').textContent=tr('shippingPromo',cost(storeConfig.freeShipping));
    $('#gift-promo').textContent=tr('giftPromo',cost(storeConfig.giftThreshold));
  }
}
function discountText(p){
  const pct=Math.round(100-p.discount*10);
  return parent.demo.t(`${Number(p.discount)} 折`,`${pct}% off`,`خصم ${pct}٪`,`−${pct} %`,`−${pct} %`);
}
function combinedTitle(a,b){return a + (parent.demo.lang==='zh'?'':' ') + b}
const discounted=p=>p.discount>0 && p.discount<10 && p.originalPrice>p.price;
function priceView(p,n=1){
  const sale=discounted(p);
  return `<span class="price-line${sale?' on-sale':''}"><strong class="price">${cost(cents(p.price)*n/100)}</strong>${sale?`<del>${cost(cents(p.originalPrice)*n/100)}</del><b class="discount">${discountText(p)}</b>`:''}</span>`;
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
// Each page has its own store. Refreshing discards all shopping data.
const sessionData=new Map();
function read(key,fallback){return sessionData.get(key) ?? fallback}
function save(key,value){sessionData.set(key,value)}
const validItem=([id,n])=>/^[1-9]\d*$/.test(id)&&Number.isInteger(n)&&n>0&&n<=99;
const liveItems=items=>Object.fromEntries(Object.entries(items).filter(([id])=>byId(id)));
let liked = new Set([].concat(read('likes',[])).filter(id=>Number.isInteger(id)));
let cart = Object.fromEntries(Object.entries(read('cart',{})).filter(validItem));
let removedFromBag=0;
function clearUnavailable(){
  const remaining=liveItems(cart);
  const count=Object.keys(cart).length-Object.keys(remaining).length;
  if(count){
    cart=remaining;
    removedFromBag+=count;
    save('cart',cart);
  }
  liked=new Set([...liked].filter(byId));
}
clearUnavailable();
const savedLists=read('lists',[]);
let lists=Array.isArray(savedLists)?savedLists.filter(l=>Number.isFinite(l?.date)&&l?.items&&Object.entries(l.items).every(validItem)):[];
let category='all', feel=0, activeSlide=0, selected=0, amount=1, timer, view='', prior='', query='';
const categoryName=id=>categories[id];
const categoryButtons=(ids,cls='')=>ids.map(id=>`<button class="${cls}" data-action="category" data-id="${id}">${categoryName(id)}</button>`).join('');
const basicCats=['all','squeeze','ball','slime'];
function saleCats(){
  return products.some(discounted)?['sale']:[];
}
function renderCategories(){
  $('#drop').innerHTML=categoryButtons([...basicCats,'bakery',...saleCats()]);
  $('#filters').innerHTML=categoryButtons([...basicCats,'new',...saleCats()],'chip');
  $('.hero [data-action="random"]').hidden=!products.length;
}
function renderFeels(){
  $('#feels').innerHTML=feelTypes.map(([title,subtitle,bg],i)=>`
  <button data-action="feel" data-id="${i+1}" class="feel-card" style="--tint:${bg}" aria-pressed="false">
    <img src="../assets/feel${i+1}.webp" alt="" width="112" height="112">
    <strong>${title}</strong><span>${subtitle}</span>
  </button>`).join('');
}
function renderBanners(index=0){
  $('.hero').hidden=!banners.length;
  $('#slides').hidden=banners.length<2;
  $('#slides').innerHTML=banners.map((banner,i)=>`<button aria-label="${escapeText(combinedTitle(banner[1],banner[2]))}" data-action="slide" data-id="${i}"></button>`).join('');
  setSlide(index,false);
}
function setSlide(i,animate=true){
  if(!banners.length) return;
  activeSlide=(i+banners.length)%banners.length;
  const [image,first,second,sub,cat,cta,alt,sky,accent]=banners[activeSlide];
  const hero=$('.hero');
  hero.style.setProperty('--sky',sky);
  hero.style.setProperty('--accent',accent);
  $('#hero-img').src=picturePath(image,/^hero\d*$/.test(image)?image:'hero');
  $('#hero-img').alt=alt;
  $$('h1 span').forEach((el,k)=>{el.dataset.text=el.textContent=[first,second][k]});
  $('h1').setAttribute('aria-label',combinedTitle(first,second));
  $('#tagline').textContent=sub;
  $('#hero-cta').dataset.id=cat;
  $('#hero-cta span').textContent=cta;
  $$('#slides button').forEach((el,k)=>el.setAttribute('aria-pressed',k===activeSlide));
  if(animate&&!reducedMotion.matches) $('.copy').animate([{opacity:.5,translate:'0 6px'},{opacity:1,translate:'none'}],{duration:260});
}
let touch;
$('.scene').addEventListener('touchstart',e=> {touch=e.touches[0]},{passive:true});
$('.scene').addEventListener('touchend',e=>{
  const last=e.changedTouches[0];
  if(banners.length>1&&touch&&Math.abs(last.clientX-touch.clientX)>60&&Math.abs(last.clientY-touch.clientY)<60) setSlide(activeSlide+((last.clientX<touch.clientX?1:-1)*(parent.demo.lang==='ar'?-1:1)));
  touch=null;
},{passive:true});

function heart(p){
  return `<button class="heart" data-action="like" data-id="${p.id}" aria-pressed="${liked.has(p.id)}" aria-label="${tr('wish',escapeText(p.name))}">${icon('heart')}</button>`;
}
function productCard(p){
  return `<article class="card">
    <button class="item" data-action="detail" data-id="${p.id}">
      <div class="photo"><img src="${pic(p)}" width="508" height="508" loading="lazy" alt="">${p.fresh?`<span class="new">${tr('new')}</span>`:''}</div>
      <h3>${escapeText(p.name)}</h3>
      <span class="meta">${categories[p.type]} · ${tag(p.feels[0])}</span>
      ${priceView(p)}
    </button>
    ${heart(p)}
    <button class="quick" data-action="add" data-id="${p.id}" aria-label="${tr('quick',escapeText(p.name))}">${icon('plus')}</button>
  </article>`;
}
function renderGrid(){
  let result=products.filter(p=>category==='all'||p.type===category||(category==='new'&&p.fresh)||(category==='bakery'&&p.bakery)||(category==='sale'&&discounted(p)));
  if(feel) result=result.filter(p=>p.feels.includes(feel));
  const sortBy={default:()=>0,new:(a,b)=>(+!!b.fresh)-(+!!a.fresh),high:(a,b)=>b.price-a.price,low:(a,b)=>a.price-b.price};
  result.sort(sortBy[$('#order').value]);
  $('#list-title').textContent=category==='all'?tr('catalog'):categoryName(category);
  $$('.chip').forEach(el=>el.setAttribute('aria-pressed',el.dataset.id===category));
  $$('.feel-card').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.id)===feel));
  $('#refine').hidden=!feel;
  $('#refine').innerHTML=feel?`<button data-action="clear-feel" aria-label="${tr('clearFilter')}" style="background:${feelTypes[feel-1][2]}">${tag(feel)} ${icon('x')}</button>${quantityText('count',result.length)}`:'';
  $('#grid').innerHTML=result.map(productCard).join('')||(
    !products.length?empty(tr('restocking'),tr('nothing'),null):
    feel?empty(tr('noMatch'),tr('tryTexture'),'clear-feel',tr('clearTexture')):
    empty(category==='sale'?tr('noSale'):tr('restockCollection'),tr('tryMore')));
}
function closeDrop(){
  $('#drop').hidden=true;
  $('[data-action="browse"]').setAttribute('aria-expanded','false');
}
function showCategory(id,keepFeel=false,n=0){
  if(panel.open) panel.close();
  category=id;
  if(!keepFeel) feel=n;
  renderGrid();
  highlightNav();
  if(!keepFeel) $('#catalog').scrollIntoView({behavior:reducedMotion.matches?'instant':'smooth',block:'start'});
}
$('#order').addEventListener('change',renderGrid);
function notify(text){
  const el=panel.open?$('#panel .toast'):$('#notice');
  clearTimeout(timer);
  $$('.visible').forEach(t=>t.classList.remove('visible'));
  el.textContent=text;
  el.classList.add('visible');
  timer=setTimeout(()=>el.classList.remove('visible'),2100);
}
function updateCounts(){
  const n=Object.values(cart).reduce((a,b)=>a+b,0);
  $('#badge').textContent=n>99?'99+':n;
  $('.bag-btn').setAttribute('aria-label',quantityText('bagCount',n));
  $('#wish-dot').hidden=!liked.size;
  $$('.heart').forEach(el=>el.setAttribute('aria-pressed',liked.has(Number(el.dataset.id))));
}
function toggleLike(id){
  if(liked.has(id)) liked.delete(id); else liked.add(id);
  save('likes',[...liked]);updateCounts();
  if(view==='likes'&&panel.open) showLikes();
  notify(liked.has(id)?tr('liked'):tr('unliked'));
}
function changeBag(id,delta){
  if(!byId(id)){notify(tr('unavailable'));return false;}
  const n=(cart[id]||0)+delta;
  if(n>99){ notify(tr('limit'));return false;}
  if(n>0) cart[id]=n; else delete cart[id];
  save('cart',cart);updateCounts();
  return true;
}
function empty(title,sub,action='shop',label=tr('shopAll')){
  return `<div class="empty"><img src="../assets/feel1.webp" width="94" height="94" alt="">
    <h3>${title}</h3><p>${sub}</p>${action?`<button class="btn yellow" data-action="${action}">${label}</button>`:''}</div>`;
}
function showPanel(name,title,content,drawer=false,back=''){
  const open=panel.open;
  const scroll=panel.querySelector('.inside')?.scrollTop||0;
  const restore=open&&name===view;
  view=name;
  panel.className=name+(drawer?' drawer':'');
  panel.innerHTML=`<div class="panel-top">${back?`<button data-action="${back}" class="back-link">${tr('back')}</button>`:''}
      <h2 id="panel-title">${title}</h2><button class="icon-btn close" aria-label="${tr('close')}" data-action="close">${icon('x')}</button>
    </div><div class="inside">${content}</div><div class="toast" role="status"></div>`;
  if(!open) panel.showModal();
  if(name==='search') $('#query').focus();
  else $('.close').focus({preventScroll:true});
  if(restore) $('.inside').scrollTop=scroll;
}
function quantity(id,n){
  return `<div class="quantity"><button data-action="dec" data-id="${id}" aria-label="${tr('reduce')}" ${n===1?'disabled':''}>${icon('minus')}</button>
    <span>${n}</span><button data-action="inc" data-id="${id}" aria-label="${tr('increase')}" ${n===99?'disabled':''}>${icon('plus')}</button></div>`;
}
function showProduct(id,surprise=false,qty=1){
  if(!panel.open||view!=='product') prior=panel.open&&['likes','search','bag'].includes(view)?view:'';
  selected=id;amount=qty;
  const p=byId(id);
  showPanel('product',surprise?tr('pick'):tr('details'),`
    <div class="product-view">
      <div class="detail-img"><img alt="${escapeText(p.name)}" src="${pic(p)}" width="508" height="508">${heart(p)}</div>
      <div class="detail-info">
        <div class="tags">${p.feels.map(f=>`<span style="background:${feelTypes[f-1][2]}">${tag(f)}</span>`).join('')}</div>
        <h3>${escapeText(p.name)}</h3>${priceView(p)}
        <p>${escapeText(p.desc)}</p>
        <div class="facts"><span>${categories[p.type]}</span><span>${escapeText(p.size)}</span><span>${escapeText(p.sound)}</span></div>
        <div class="number">${tr('qty')} ${quantity(id,amount)}</div>
        <div class="buy-row">
          ${surprise&&products.length>1?`<button data-action="random" class="btn">${icon('die')}${tr('again')}</button>`:''}
          <button class="btn yellow" data-action="buy">${icon('bag')}${tr('add')}</button>
        </div>
        <small>${tr('safety')}</small>
      </div>
    </div>`,false,prior);
}
function randomChoice(){
  if(!products.length) return showCategory('all');
  const candidates=products.filter(p=>products.length===1||!panel.open||view!=='product'||p.id!==selected);
  showProduct(candidates[Math.floor(Math.random()*candidates.length)].id,true);
  if(!reducedMotion.matches) $('.detail-img img').animate([{scale:'.75',rotate:'-8deg',opacity:.4},{scale:'1.03',rotate:'3deg'},{scale:'1',rotate:'0deg',opacity:1}],{duration:380});
}
function compact(p){
  return `<button class="compact" data-action="detail" data-id="${p.id}"><img src="${pic(p)}" alt="" width="76" height="76">
    <span><b>${escapeText(p.name)}</b><small>${categories[p.type]} · ${tag(p.feels[0])}</small>${priceView(p)}</span></button>`;
}
function showLikes(){
  const items=[...liked].reverse().map(byId);
  showPanel('likes',tr('likes'),items.length?items.map(p=>`<div class="list-row">${compact(p)}${heart(p)}<button class="quick" data-action="add" data-id="${p.id}" aria-label="${tr('quick',escapeText(p.name))}">${icon('plus')}</button></div>`).join(''):empty(tr('noLikes'),tr('tapHeart')),true);
}
function showSearch(resume=false){
  if(!resume) query='';
  showPanel('search',tr('searchTitle'),`<div class="search-box">${icon('search')}<input type="search" autocomplete="off" id="query" aria-label="${tr('keyword')}" placeholder="${tr('placeholder')}"></div>
    <div class="suggestions">${[tr('strawberry'),categories.ball,categories.slime,tr('quiet'),tr('crunchy')].map(s=>`<button data-action="word">${s}</button>`).join('')}</div>
    <div id="results" aria-live="polite"></div>`);
  $('#query').value=query;
  $('#query').oninput=e=>{query=e.target.value;searchResults()};
  searchResults();
}
const normalizedSearch=text=>text.toLowerCase().normalize('NFD').replace(/[\s\p{M}]/gu,'');
function searchResults(){
  const word=normalizedSearch(query);
  const hits=products.filter(p=>normalizedSearch([p.name,p.sound,p.desc,categories[p.type],...p.feels.map(tag),p.bakery?tr('baked'):'',p.fresh?tr('new'):'',discounted(p)?categories.sale:''].join('')).includes(word));
  $('#results').innerHTML=hits.length?hits.map(compact).join(''):`<p>${tr('noResults')}</p>`;
}

function totals(items){
  const {freeShipping,giftThreshold,shipping}=storeConfig;
  const sum=Object.entries(items).reduce((acc,[id,n])=>acc+cents(byId(id).price)*n,0)/100;
  return {sum,freight:sum>=freeShipping?0:shipping,gift:sum>=giftThreshold};
}
function receipt(items){
  const {sum,freight,gift}=totals(items);
  return `<div class="bill">${gift?`<div>${tr('surpriseGift')}<b>${tr('gift')}</b></div>`:''}
    <div>${tr('subtotal')}<b>${cost(sum)}</b></div>
    <div>${tr('shipping')}<b>${freight?cost(freight):tr('free')}</b></div>
    <div class="due">${tr('total')}<strong class="price">${cost(sum+freight)}</strong></div></div>`;
}
function showBag(){
  const entries=Object.entries(cart);
  const removed=removedFromBag?`<p class="hint bag-update">${quantityText('removed',removedFromBag)}</p>`:'';
  removedFromBag=0;
  if(!entries.length) return showPanel('bag',tr('bag'),removed+empty(tr('emptyBag'),tr('startShopping')),true);
  const {sum,freight,gift}=totals(cart);
  const message=gift?tr('giftUnlocked'):freight?tr('toFree',cost(storeConfig.freeShipping-sum)):tr('toGift',cost(storeConfig.giftThreshold-sum));
  const lines=entries.map(([id,n])=>`<div class="list-row bag-item">${compact(byId(id))}
    <div><button class="remove" data-action="remove" data-id="${id}" aria-label="${tr('remove',escapeText(byId(id).name))}">${icon('trash')}</button>${quantity(id,n)}</div></div>`).join('');
  showPanel('bag',tr('bag'),`${removed}<div class="promo">${icon('truck')} ${message}</div>${lines}
    <div class="bottom">${receipt(cart)}<button class="btn yellow wide" data-action="checkout">${tr('checkout')}</button>
      <button class="text-btn" data-action="close">${tr('continue')}</button></div>`,true);
}
function summary(items){
  return Object.entries(items).map(([id,n])=>`<div class="review-row"><img src="${pic(byId(id))}" alt="" width="58" height="58">
    <span>${escapeText(byId(id).name)} × ${n}</span>${priceView(byId(id),n)}</div>`).join('')+receipt(items);
}
function checkout(){
  showPanel('checkout',tr('confirm'),`<p class="hint">${tr('notice')}</p>
    ${summary(cart)}<button class="btn yellow wide" data-action="save">${icon('book')}${tr('save')}</button>`,true,'bag');
}
function saveList(){
  if(!Object.keys(cart).length) return showBag();
  lists=[{date:Date.now(),items:{...cart}},...lists];
  save('lists',lists);
  cart={}; save('cart',cart);
  updateCounts();showOrders(true);
}
function showOrders(done=false){
  const saved=lists.map((l,i)=>{
    const items=liveItems(l.items);
    const count=Object.keys(items).length;
    const removed=Object.keys(l.items).length-count;
    return `<details ${i===0?'open':''}><summary>${new Date(l.date).toLocaleString(document.documentElement.lang)}</summary>
      ${removed?`<p class="unavailable">${quantityText('excluded',removed)}</p>`:''}
      ${count?summary(items)+`<button data-action="restore" data-id="${i}" class="btn wide">${tr('restore')}</button>`:''}</details>`;
  }).join('');
  showPanel('orders',done?tr('saved'):tr('lists'),lists.length?`<p class="hint">${tr('savedNotice')}</p>${saved}`:empty(tr('noList'),tr('saveHint')),true);
}
function infoPages(){return {
  about:[tr('about'),tr('aboutTitle'),tr('story'),tr('guide')],
  tips:[tr('tips'),tr('careTitle'),tr('clean'),tr('storage'),tr('warning')],
  delivery:[tr('delivery'),tr('fees'),tr('rules',cost(storeConfig.freeShipping),cost(storeConfig.shipping),cost(storeConfig.giftThreshold)),tr('preview')]
}}
function showInfo(key){
  const [title,subtitle,...lines]=infoPages()[key];
  showPanel(key,title,`<div class="article"><img src="../assets/${key==='about'?'island.svg':key==='tips'?'feel4.webp':'feel3.webp'}" alt="" width="96" height="96">
    <h3>${subtitle}</h3>${lines.map(line=>`<p>${line}</p>`).join('')}
    ${key==='about'&&products.length?`<button class="btn yellow" data-action="random">${icon('die')}${tr('random')}</button>`:''}</div>`);
}
function showMenu(){
  showPanel('menu',tr('menu'),`<div class="menu-links">${categoryButtons([...basicCats,'new','bakery',...saleCats()])}
    <a href="#feel" data-action="close">${tr('textures')}</a><button data-action="likes">${tr('likes')}</button>
    <button data-action="orders">${tr('lists')}</button><button data-action="about">${tr('about')}</button></div>`,true);
}
const actions={
  dismiss:()=>$('#announcement').remove(),
  browse:el=>{const menu=$('#drop');menu.hidden=!menu.hidden;el.setAttribute('aria-expanded',!menu.hidden)},
  category:el=>showCategory(el.dataset.id,el.classList.contains('chip')),
  feel:el=>{const n=Number(el.dataset.id); showCategory('all',false,feel===n?0:n)},
  'clear-feel':()=>{feel=0;renderGrid()},
  shop:()=>showCategory('all'),
  slide:el=>setSlide(Number(el.dataset.id)),
  detail:el=>showProduct(Number(el.dataset.id)),
  like:el=>toggleLike(Number(el.dataset.id)),
  add:el=>{if(changeBag(Number(el.dataset.id),1)) notify(tr('added'))},
  close:()=>panel.close(), search:()=>showSearch(view==='product'&&panel.open),
  word:el=>{query=el.textContent;$('#query').value=query;searchResults();$('#query').focus()},
  likes:showLikes, bag:showBag, menu:showMenu, random:randomChoice,
  buy:()=>{if(changeBag(selected,amount))showBag()},
  inc:el=>adjust(el,1),dec:el=>adjust(el,-1),
  remove:el=>{changeBag(el.dataset.id,-99);showBag()},
  checkout:el=>verifyCart(el,checkout),save:el=>verifyCart(el,saveList),orders:()=>showOrders(),
  restore:el=>{
    const items=Object.entries(liveItems(lists[Number(el.dataset.id)].items));
    if(items.some(([id,n])=>(cart[id]||0)+n>99))return notify(tr('overLimit'));
    for(const [id,n] of items) changeBag(id,n);
    showBag();
  },
  about:()=>showInfo('about'), tips:()=>showInfo('tips'), delivery:()=>showInfo('delivery')
};
function adjust(el,delta){
  const id=el.dataset.id;
  if(view==='product'){
    amount=Math.max(1,Math.min(99,amount+delta));
    $('.quantity').outerHTML=quantity(id,amount);
  }else{
    if(!changeBag(id,delta))return;
    showBag();
  }
  panel.querySelector(`[data-action="${el.dataset.action}"][data-id="${id}"]`)?.focus({preventScroll:true});
}
document.addEventListener('click',event=>{
  const el=event.target.closest('[data-action]');
  if(el?.dataset.action!=='browse') closeDrop();
  if(el) actions[el.dataset.action]?.(el);
});
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeDrop()});
document.addEventListener('focusin',event=>{if(!event.target.closest('.browse'))closeDrop()});
panel.addEventListener('click',ev=>{
  if(ev.target!==panel) return;
  const rect=panel.getBoundingClientRect();
  if(ev.clientX<rect.left||ev.clientX>rect.right||ev.clientY<rect.top||ev.clientY>rect.bottom)panel.close();
});
function highlightNav(){
  const section=$('#catalog').getBoundingClientRect().top<=145?
    (category==='new'?'[data-id="new"]':'[data-action="browse"]'):
    $('#feel').getBoundingClientRect().top<=145?'[href="#feel"]':'[href="#top"]';
  const target=$('#nav '+section);
  if(!target.classList.contains('here')){
    $('#nav .here')?.classList.remove('here');
    target.classList.add('here');
  }
}
document.addEventListener('scroll',highlightNav,{passive:true});
let revision=initial.revision;
function applyCatalog(data,relocalize=false){
  if(!relocalize&&data.revision===revision) return;
  if(relocalize){
    translateShop();
    Object.assign(categories,data.categories);
    feelTypes.splice(0,feelTypes.length,...data.feelTypes);
    renderFeels();
    clearTimeout(timer);
    $('#notice').textContent='';
    $('#notice').classList.remove('visible');
  }
  const previous=JSON.stringify(banners);
  const staleProduct=panel.open&&view==='product';
  const previousCart=Object.entries(cart).map(([id,n])=>[id,n,byId(id)?.price]);
  products.splice(0,products.length,...data.products);
  banners.splice(0,banners.length,...data.banners);
  if(relocalize||previous!==JSON.stringify(banners)) renderBanners(relocalize?activeSlide:0);
  clearUnavailable();
  renderCategories();renderGrid();updateCounts();highlightNav();
  revision=data.revision;
  if(!panel.open) return;
  if(staleProduct){
    if(!byId(selected)){
      panel.close();
      notify(tr('unavailable'));
    }else showProduct(selected,!!$('.buy-row [data-action="random"]'),amount);
  }else if(view==='search') relocalize?showSearch(true):searchResults();
  else if(view==='likes') showLikes();
  else if(view==='menu') showMenu();
  else if(view==='orders') showOrders();
  else if(['about','tips','delivery'].includes(view)) showInfo(view);
  else if(['bag','checkout'].includes(view)&&previousCart.some(([id,,price])=>byId(id)?.price!==price)){
    showBag();
    notify(tr('changed'));
  }else if(view==='bag') showBag();
  else if(view==='checkout') checkout();
}
async function syncCatalog(){applyCatalog(parent.demo.live());return true}
async function verifyCart(btn,proceed){
  btn.disabled=true;
  const ok=await syncCatalog();
  btn.disabled=false;
  if(!panel.open||!btn.isConnected) return;
  if(!ok) return notify(tr('retry'));
  if(!Object.keys(cart).length) return showBag();
  proceed();
}
// When returning from management, reveal the item that just changed.
window.refreshPreview=()=>{
  const next=parent.demo.live();
  if(next.revision===revision)return;
  const oldProducts=new Map(products.map(p=>[p.id,JSON.stringify(p)]));
  const changed=next.products.find(p=>oldProducts.get(p.id)!==JSON.stringify(p));
  const removed=products.some(p=>!next.products.some(n=>n.id===p.id));
  const slide=next.banners.findIndex((b,i)=>JSON.stringify(b)!==JSON.stringify(banners[i]));
  const revisedBanners=slide!==-1||next.banners.length!==banners.length;
  applyCatalog(next);
  if(panel.open)return;
  if(revisedBanners){
    setSlide(Math.max(0,slide),false);
    window.scrollTo({top:0,behavior:'instant'});
  }else if(changed||removed){
    const target=changed && document.querySelector('#grid [data-action="detail"][data-id="'+changed.id+'"]')?.closest('article');
    if(target){
      target.scrollIntoView({block:'center',behavior:'instant'});
      if(!reducedMotion.matches)target.animate([{backgroundColor:'#ffe788'},{backgroundColor:'transparent'}],{duration:1400});
    }else $('#catalog').scrollIntoView({block:'start',behavior:'instant'});
  }
};
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]'); if(!a)return;
  e.preventDefault();document.getElementById(a.hash.slice(1))?.scrollIntoView({block:'start'});
});
window.onDemoLanguageChange=()=>{
  const top=window.scrollY;
  applyCatalog(parent.demo.live(),true);
  window.scrollTo({top,behavior:'instant'});
};
translateShop();renderFeels();renderBanners();renderCategories();renderGrid();updateCounts();highlightNav();
if(removedFromBag) notify(quantityText('removedToast',removedFromBag));
