'use strict';
if(parent === window) location.replace('../');
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const lines={
 box:'M3 7 12 2l9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10M8 4.5l9 5',
 sale:'M3 4Q3 3 4 3h8l9 9q1 1 0 2l-7 7q-1 1-2 0L3 12ZM8 8h.1M11 14l6-2M12 10h.1M16 16h.1',
 photo:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 16l5-5 4 4 4-4 5 5M14 7.5a1.4 1.4 0 1 1 2.8 0 1.4 1.4 0 1 1-2.8 0',
 lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 shop:'M4 13v8h16v-8M2 9l2-6h16l2 6q0 6-5 3-2 2-5 0-3 2-5 0Q2 15 2 9ZM2 9h20M10 21v-5h4v5',
 plus:'M5 12h14M12 5v14',close:'M6 6l12 12M18 6 6 18',
 search:'M3 10a7 7 0 1 1 14 0 7 7 0 1 1-14 0M15 15l6 6',
 multi:'M4 3h16q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1ZM7 12l3 3 7-7',
 chev:'M6 9l6 6 6-6',prev:'M15 6l-6 6 6 6',next:'M9 6l6 6-6 6',up:'M6 15l6-6 6 6',
 pen:'M4 16 16 4q1-1 2 0l2 2q1 1 0 2L8 20l-5 1ZM14 6l4 4M13 21h8',
 crop:'M6 2v14q0 2 2 2h14M2 6h14q2 0 2 2v14',
 upload:'M12 16V3M6 9l6-6 6 6M3 16v4h18v-4',
 sync:'M7 12l3 3 7-7M2.5 12a9.5 9.5 0 1 0 19 0 9.5 9.5 0 1 0-19 0'
};
function icon(n){return `<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="${lines[n]}"/></svg>`}
$$('i[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const escapeHtml=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'¥'+n.toFixed(2).replace(/\.00$/,'');
const finalPrice=(price,discount)=>Math.round(Math.round(price*100)*Math.round(discount*10)/100)/100;
const discounted=p=>p.discount<10;
const popup=$('#editor'),titleMap={products:'商品管理',discounts:'折扣管理',banners:'首页宣传图'};
let state,tab,filter='all',page=1,busy=false,batching=false,dialogState=null,timer;
const chosen=new Set(),pageSize=12;
const product=id=>state.products.find(p=>p.id===id);
const banner=id=>state.banners.find(b=>b.id===id);
const validDiscount=n=>n>=1&&n<=10&&Number.isInteger(n*10);
function toast(message){
  clearTimeout(timer);
  $('#toast').textContent=message;
  $('#toast').classList.add('show');
  timer=setTimeout(()=>$('#toast').classList.remove('show'),2700);
}
function fail(message){
  const a=popup.open?$('#form-error'):$('#alert');
  a.hidden=false;
  a.textContent=message;
  if(!popup.open) a.scrollIntoView({block:'nearest'});
}
async function save(next,message,uploadTo){
  if(busy)return;
  busy=true;
  const submit=$('#apply');
  if(submit){submit.disabled=true;submit.textContent='保存中…';$('#form-error').hidden=true}
  $('#alert').hidden=true;
  document.body.setAttribute('aria-busy','true');
  try{
    if(uploadTo&&dialogState?.blob){
      if(!dialogState.uploaded)dialogState.uploaded=parent.demo.photo(dialogState.blob);
      uploadTo.image=dialogState.uploaded;
    }
    state=parent.demo.save(next.products,next.banners);

    if(popup.open)closeEditor();
    chosen.clear();batching=false;
    render();toast(message);
  }catch(err){
    fail(err.message);
    if(submit){submit.disabled=false;submit.textContent='重新保存'}
  }finally{
    busy=false;
    document.body.removeAttribute('aria-busy');
  }
}
function navigate(){
  if(!state)return;
  if(popup.open&&!busy)closeEditor();
  tab=Object.hasOwn(titleMap,section)?section:'products';
  $('#title').textContent=titleMap[tab];
  document.title=titleMap[tab]+' · 捏捏岛店主后台';
  $$('#sections a').forEach(a=>a.hash==='#'+tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  resetFilters();
  window.scrollTo(0,0);
}
function resetFilters(){
  page=1;filter='all';batching=false;chosen.clear();$('#category').value='all';$('#keyword').value='';render();
}
function render(){
  const isBanner=tab==='banners';
  $('#sync').innerHTML=icon('sync')+(state.updatedAt?'本页保存于 '+new Date(state.updatedAt).toLocaleTimeString('zh-CN',{hour12:false}):'本页体验，刷新后重置');
  $('#goods').hidden=isBanner;
  $('#posters').hidden=!isBanner;
  $('#add').hidden=tab!=='products';
  if(isBanner)renderBanners();else renderProducts();
}
function groups(){
  return tab==='discounts'
    ?[['all','全部商品',()=>true,3],['sale','已设折扣',discounted,2],['normal','未设折扣',p=>!discounted(p),1]]
    :[['all','全部商品',()=>true,3],['active','已上架',p=>p.active,6],['inactive','已下架',p=>!p.active,1],['sale','折扣中',p=>p.active&&discounted(p),2]];
}
function result(){
  const search=$('#keyword').value.trim().toLowerCase(),type=$('#category').value;
  const list=state.products.filter(groups().find(g=>g[0]===filter)[2]).filter(p=>(type==='all'||p.type===type)&&p.name.toLowerCase().includes(search));
  if(tab==='discounts')list.sort((a,b)=>a.discount-b.discount);
  return list;
}
function toggleButton(id,on,action,label,yes='已上架',no='已下架'){
  return `<button type="button" data-act="${action}" data-id="${id}" class="toggle" role="switch" aria-label="${escapeHtml(label)}" aria-checked="${on}"><i></i><span>${on?yes:no}</span></button>`;
}
function row(p){
  const name=escapeHtml(p.name),price=money(finalPrice(p.price,p.discount));
  return `<tr class="${p.active?'':'inactive'} ${chosen.has(p.id)?'chosen':''}">
    <td class="tick"><input aria-label="选择${name}" type="checkbox" value="${p.id}" ${chosen.has(p.id)?'checked':''}></td>
    <td class="product-cell"><button class="product-info" data-act="edit" data-id="${p.id}">
      <img src="${p.image}" width="56" height="56" alt=""><span><b>${name}</b><small>${state.categories[p.type]} · ${state.feelTypes[p.feels[0]-1][0]}</small></span></button>
    </td>
    <td class="retail">${money(p.price)}</td>
    <td class="discount-cell"><button class="rate ${discounted(p)?'pink':''}" data-act="discount" data-id="${p.id}" aria-label="设置${name}折扣">${discounted(p)?p.discount+' 折':'设置折扣'}</button></td>
    <td class="actual ${discounted(p)?'red':''}">${price}</td>
    <td class="switch-cell">${toggleButton(p.id,p.active,'switch',name+(p.active?'下架':'上架'))}</td>
    <td class="edit-cell"><button class="link" data-act="edit" data-id="${p.id}" aria-label="编辑${name}">${icon('pen')}编辑</button></td>
  </tr>`;
}
function renderProducts(){
  $('#status-filters').innerHTML=groups().map(([id,label,predicate,img])=>`
    <button class="metric m-${id}" data-act="filter" data-key="${id}" aria-pressed="${filter===id}">
      <span>${label}<b>${state.products.filter(predicate).length}</b></span>
      <img alt="" width="72" height="72" src="../assets/feel${img}.webp">
    </button>`).join('');
  const list=result(),pages=Math.max(1,Math.ceil(list.length/pageSize));
  page=Math.min(page,pages);
  const visible=list.slice((page-1)*pageSize,page*pageSize);
  $('#table').innerHTML=list.length?`<table>
    <thead><tr><th class="tick"><input type="checkbox" id="select-page" aria-label="选择本页全部商品"></th>
    <th>商品信息</th><th>原价</th><th>折扣</th><th>实际售价</th><th>上架状态</th><th>操作</th></tr></thead>
    <tbody>${visible.map(row).join('')}</tbody>
    </table>`:`<div class="empty"><img src="../assets/feel1.webp" width="90" height="90" alt=""><h3>这里还没有商品</h3><button class="soft" data-act="reset">查看全部商品</button></div>`;
  $('#paging').innerHTML=`<span>共 ${list.length} 件商品</span>${pages>1?`<button class="square" data-act="prev" aria-label="上一页" ${page===1?'disabled':''}>${icon('prev')}</button>${page} / ${pages}<button class="square" data-act="next" aria-label="下一页" ${page===pages?'disabled':''}>${icon('next')}</button>`:''}`;
  syncBatch();
}
function syncBatch(){
  const n=chosen.size;
  const checked=$$('#table tbody input:checked').length;
  if($('#select-page')){
    $('#select-page').checked=checked===$$('#table tbody input').length;
    $('#select-page').indeterminate=checked>0&&!$('#select-page').checked;
  }
  $('#bulk').innerHTML=icon('multi')+(batching?'退出批量':'批量操作');
  $('#bulk').setAttribute('aria-pressed',batching);
  $('#batch').hidden=!batching;
  const block=n?'':'disabled';
  $('#batch').innerHTML=`<strong>已选 ${n} 件</strong><button class="link" data-act="select-all">全选筛选结果</button>
    <div><button data-act="many-up" ${block}>上架</button><button data-act="many-down" ${block}>下架</button><button data-act="many-discount" ${block}>设置折扣</button><button data-act="normal" ${block}>取消折扣</button></div>`;
}
function miniature(b){
  return `<div class="mini" style="--accent:${b.accent}"><img src="${b.image}" width="900" height="300" alt="${escapeHtml(b.alt)}"><div class="mini-copy"><b>${escapeHtml(b.first)}</b><b>${escapeHtml(b.second)}</b><small>${escapeHtml(b.subtitle)}</small><span>${escapeHtml(b.button)}</span></div></div>`;
}
function renderBanners(){
  $('#posters').innerHTML=`<div class="poster-head"><h2>首页轮播</h2><span>已启用 ${state.banners.filter(b=>b.active).length} / 3</span></div>`+
  state.banners.map((b,i)=>`<article class="poster">
    <button class="visual" data-act="banner" data-id="${b.id}" aria-label="编辑第 ${i+1} 张宣传图">${miniature(b)}</button>
    <div class="poster-text"><div class="poster-bar"><span>宣传图 ${i+1}</span>
      ${toggleButton(b.id,b.active,'banner-toggle',`第 ${i+1} 张宣传图${b.active?'停用':'启用'}`,'已启用','已停用')}</div>
      <h3>${escapeHtml(b.first+b.second)}</h3><p>点击按钮进入「${state.categories[b.category]}」</p>
      <div class="poster-actions">
        <button class="soft" data-act="banner" data-id="${b.id}">${icon('pen')}编辑宣传图</button>
        <button class="square" data-act="move" data-id="${i}" data-dir="-1" aria-label="上移第 ${i+1} 张宣传图" ${!i?'disabled':''}>${icon('up')}</button>
        <button class="square" data-act="move" data-id="${i}" data-dir="1" aria-label="下移第 ${i+1} 张宣传图" ${i===state.banners.length-1?'disabled':''}>${icon('chev')}</button>
      </div>
    </div></article>`).join('');
}
function openEditor(title,content,options,submitLabel='保存修改'){
  dialogState=options;
  popup.className=options.kind||'compact';
  popup.innerHTML=`<form id="details">
    <div class="dialog-top"><h2 id="editor-title">${title}</h2><button type="button" aria-label="关闭" data-act="close" class="square">${icon('close')}</button></div>
    <div class="dialog-body">${content}</div>
    <div id="form-error" role="alert" hidden></div>
    <div class="dialog-actions"><button class="soft" type="button" data-act="close">取消</button><button class="primary" id="apply">${submitLabel}</button></div>
  </form>`;
  popup.showModal();
  $('#details').addEventListener('submit',submitEditor);
}
function closeEditor(){
  if(dialogState?.objectUrl)URL.revokeObjectURL(dialogState.objectUrl);
  popup.close();popup.innerHTML='';dialogState=null;
}
popup.oncancel=e=>{e.preventDefault();if(!busy)closeEditor()};
function field(label,key,value,max,extra=''){
  return `<label>${label}<input name="${key}" value="${escapeHtml(value)}" maxlength="${max}" required pattern="[^&lt;&gt;]+" ${extra}></label>`;
}
function dropdown(title,key,current,keys){
  return `<label>${title}<span class="select"><select name="${key}">${keys.map(k=>`<option value="${k}" ${k===current?'selected':''}>${state.categories[k]}</option>`).join('')}</select>${icon('chev')}</span></label>`;
}
function checkbox(key,checked,label){
  return `<label class="check"><input type="checkbox" name="${key}" ${checked?'checked':''}>${label}</label>`;
}
function imagePanel(item,kind,hasDefault){
  const isBanner=kind==='banner';
  const pic=item.image?`<img src="${item.image}" width="125" height="125" alt="商品主图">`:icon('photo');
  return `<div class="image-area">
    <div id="preview">${isBanner?miniature(item):pic}</div>
    <div class="image-controls">
      <div class="image-actions">
        <button class="soft" type="button" data-act="upload">${icon('upload')}${item.image?'更换图片':'上传图片'}</button>
        <button class="soft" type="button" data-act="crop" ${!item.image?'disabled':''}>${icon('crop')}裁剪</button>
        ${hasDefault?'<button class="link" type="button" data-act="default-image">恢复默认图</button>':''}
      </div>
      <small>${isBanner?'3:1 横幅，左侧预留标题区域':'1:1 方图'} · JPG、PNG 或 WebP，最大 15 MB</small>
      <input id="file-input" type="file" accept="image/png,image/jpeg,image/webp" hidden>
    </div>
  </div>`;
}
function discountInput(d){
  return `<label>折扣（折）<input name="discount" type="number" min="1" max="10" step="0.1" value="${d}" required inputmode="decimal"></label>`;
}
function editProduct(id){
  const current=product(id);
  const p=current||{id:Math.max(0,...state.products.map(p=>p.id))+1,name:'',price:'',discount:10,type:'squeeze',size:'',sound:'',desc:'',feels:[],fresh:false,active:false,bakery:false,image:''};
  const original=state.defaults.products.find(i=>i.id===p.id);
  openEditor(current?'编辑商品':'新增商品',`
    ${imagePanel(p,'product',!!original)}
    <div class="fields">
      ${field('商品名称','name',p.name,24,'placeholder="例如 草莓糯米喵"')}
      ${dropdown('商品分类','type',p.type,['squeeze','ball','slime'])}
      <label>原价（元）<input name="price" type="number" min="1" max="99999" step="0.01" value="${p.price}" required placeholder="0.00" inputmode="decimal"></label>
      ${discountInput(p.discount)}
    </div>
    <div class="calc"><span>10 折为原价，支持一位小数</span><b id="price-now"></b></div>
    <div class="fields">
      ${field('规格','size',p.size,20,'placeholder="例如 约 8 cm"')}
      ${field('声音','sound',p.sound,16,'placeholder="例如 安静"')}
    </div>
    <fieldset><legend>手感（可多选）</legend><div class="checks">${state.feelTypes.map(([name],i)=>checkbox('feel'+(i+1),p.feels.includes(i+1),name)).join('')}</div></fieldset>
    <label>商品介绍<textarea name="desc" required maxlength="240" rows="3" placeholder="描述这款商品的外观和手感">${escapeHtml(p.desc)}</textarea></label>
    <div class="checks flags">${checkbox('active',p.active,'在店铺上架')+checkbox('fresh',p.fresh,'标为新品')+checkbox('bakery',p.bakery,'加入烘焙房')}</div>`,
    {kind:'product',id:p.id,item:p,image:p.image,original:original?.image,isNew:!current},current?'保存修改':'保存商品');
  bindEditor();
}
function editBanner(id){
  const b=banner(id);
  openEditor('编辑首页宣传图',`
    ${imagePanel(b,'banner',true)}
    <div class="fields">
      ${field('标题首行（最多 4 字）','first',b.first,4)}
      ${field('标题次行（最多 5 字）','second',b.second,5)}
    </div>
    ${field('副标题（最多 18 字）','subtitle',b.subtitle,18)}
    <div class="fields">
      ${field('按钮文案','button',b.button,5)}
      ${dropdown('跳转分类','category',b.category,Object.keys(state.categories))}
    </div>
    ${field('图片说明','alt',b.alt,70)}
    <div class="colors"><label>标题颜色 <input type="color" name="accent" value="${b.accent}"></label>
      <label>手机背景 <input type="color" name="sky" value="${b.sky}"></label>
      ${checkbox('active',b.active,'在首页启用')}</div>`,
    {kind:'banner',id,item:b,image:b.image,original:state.defaults.banners.find(i=>i.id===id).image});
  bindEditor();
}
function formFields(){
  return Object.fromEntries(new FormData($('#details')));
}
function preview(){
  if(!popup.open)return;
  const d=dialogState,f=formFields();
  if(d.kind==='product'){
    const val=Number(f.price);
    $('#price-now').textContent=val>0&&validDiscount(+f.discount)?'实际售价 '+money(finalPrice(val,+f.discount)):'请填写价格与折扣';
  }else if(d.kind==='banner'){
    const text=$$('.mini-copy>*').filter(i=>popup.contains(i));
    ['first','second','subtitle','button'].forEach((key,j)=>text[j].textContent=f[key]);
    $('#preview .mini').style.setProperty('--accent',f.accent);
  }else if(d.kind==='discount'){
    $('#discount-preview').innerHTML=d.ids.map(id=>{
      const p=product(id);
      return `<div><img src="${p.image}" width="44" height="44" alt=""><b>${escapeHtml(p.name)}</b><s>${money(p.price)}</s><strong>${validDiscount(+f.discount)?money(finalPrice(p.price,+f.discount)):'—'}</strong></div>`;
    }).join('');
  }
}
function bindEditor(){
  $('#details').addEventListener('input',preview);
  if($('#file-input'))$('#file-input').onchange=async function(){
    const file=this.files?.[0];this.value='';if(file)await cropImage(file);
  };
  preview();
}


function showPicture(){
  const d=dialogState;
  const src=d.objectUrl||d.image;
  if(!$('#preview img'))$('#preview').innerHTML='<img width="125" height="125" alt="商品主图">';
  $('#preview img').src=src;
  $('[data-act="crop"]').disabled=false;
  $('[data-act="upload"]').innerHTML=icon('upload')+'更换图片';
}
function resetPicture(){
  const d=dialogState;
  if(d.objectUrl)URL.revokeObjectURL(d.objectUrl);
  d.objectUrl=null;d.image=d.original;d.blob=null;d.uploaded=null;
  if(d.kind==='banner')$('#details [name=sky]').value=state.defaults.banners.find(b=>b.id===d.id).sky;
  showPicture();
}
async function cropImage(file){
  const d=dialogState;
  $('#form-error').hidden=true;
  try{
    const src=file||d.blob||await fetch(d.image).then(r=>{if(!r.ok)throw Error('无法读取原图。');return r.blob()});
    if(d!==dialogState)return;
    const blob=await window.editImage(src,d.kind);
    if(!blob||d!==dialogState)return;
    if(d.objectUrl)URL.revokeObjectURL(d.objectUrl);
    d.blob=blob;d.objectUrl=URL.createObjectURL(blob);d.uploaded=null;
    showPicture();
    if(d.kind==='banner'){
      // Match the mobile text background to the top edge of the uploaded banner.
      const image=$('#preview img');
      try{
        await image.decode();
        if(d!==dialogState)return;
        const swatch=document.createElement('canvas');
        swatch.width=swatch.height=1;
        const ctx=swatch.getContext('2d');
        ctx.drawImage(image,image.naturalWidth*.42,0,80,10,0,0,1,1);
        const [r,g,b,a]=ctx.getImageData(0,0,1,1).data;
        if(a>240)$('#details [name=sky]').value='#'+[r,g,b].map(n=>n.toString(16).padStart(2,'0')).join('');
      }catch{/* Manual color controls are still available. */}
    }
  }catch(e){if(d===dialogState)fail(e.message)}
}
function setDiscount(ids){
  const single=ids.length===1?product(ids[0]):null;
  const value=single&&discounted(single)?single.discount:8.5;
  openEditor(single?'设置商品折扣':`批量设置折扣 · ${ids.length} 件`,`
    ${discountInput(value)}<div class="presets">${[7,8,8.5,9,9.5,10].map(n=>`<button type="button" class="soft" data-act="preset" data-id="${n}">${n===10?'恢复原价':n+' 折'}</button>`).join('')}</div>
    <p class="explain">根据原价计算，四舍五入到分。折扣不会叠加。</p>
    <div id="discount-preview"></div>`,{kind:'discount',ids},'确认保存');
  bindEditor();
}
function bulkConfirm(action){
  const ids=[...chosen];if(!ids.length)return;
  const what={'many-up':'上架','many-down':'下架',normal:'取消折扣'}[action];
  const sentence=action==='normal'?'这些商品将恢复原价。':action==='many-down'?'商品将从店铺隐藏，之后可以重新上架。':'商品会出现在演示店铺中。';
  openEditor(what+' '+ids.length+' 件商品',`<p>${sentence}</p><div class="selection">${ids.map(id=>`<span>${escapeHtml(product(id).name)}</span>`).join('')}</div>`,{kind:'confirm',ids,action,what},'确认'+what);
}
function setBannerActive(list){
  if(list.some(b=>b.active))return true;
  fail('首页至少需要一张启用中的宣传图。');return false;
}
async function submitEditor(e){
  e.preventDefault();
  if(busy)return;
  const d=dialogState,f=formFields(),next=structuredClone(state);
  if(d.kind==='discount'){
    if(!validDiscount(+f.discount))return fail('折扣为 1 至 10 折，可填一位小数。');
    for(const p of next.products)if(d.ids.includes(p.id))p.discount=+f.discount;
    return save(next,+f.discount===10?'已恢复原价':'商品折扣已更新');
  }
  if(d.kind==='confirm'){
    for(const p of next.products)if(d.ids.includes(p.id)){
      if(d.action==='normal')p.discount=10;else p.active=d.action==='many-up';
    }
    return save(next,`已为 ${d.ids.length} 件商品完成${d.what}`);
  }
  if(d.kind==='banner'){
    const b=next.banners.find(b=>b.id===d.id);
    Object.assign(b,f,{image:d.image,active:!!f.active});
    if(!setBannerActive(next.banners))return;
    return save(next,'首页宣传图已更新',b);
  }
  if(!d.blob&&!d.image)return fail('请先上传商品主图。');
  const checks=state.feelTypes.map((_,i)=>i+1).filter(i=>f['feel'+i]);
  if(!checks.length)return fail('请至少选择一种手感。');
  const feels=[...d.item.feels.filter(i=>checks.includes(i)),...checks.filter(i=>!d.item.feels.includes(i))];
  const item={id:d.id,name:f.name,type:f.type,price:+f.price,discount:+f.discount,feels,fresh:!!f.fresh,bakery:!!f.bakery,active:!!f.active,
    desc:f.desc.trim().replace(/\s*\n\s*/g,' '),size:f.size,sound:f.sound,image:d.image};
  if(d.isNew)next.products.unshift(item);else next.products[next.products.findIndex(p=>p.id===d.id)]=item;
  await save(next,item.active?'商品已保存并上架':'商品已保存，当前未上架',item);
  if(d.isNew&&!popup.open)resetFilters();
}
function clearSelection(){batching=false;chosen.clear()}
function filterChange(){
  page=1;clearSelection();renderProducts();
}
$('#keyword').oninput=filterChange;
$('#category').onchange=filterChange;
$('#table').onchange=e=>{
  const box=e.target;
  if(box.type!=='checkbox')return;
  const rows=box.id==='select-page'?$$('#table tbody input'):[box];
  for(const el of rows){
    el.checked=box.checked;
    if(el.checked)chosen.add(+el.value);else chosen.delete(+el.value);
    el.closest('tr').classList.toggle('chosen',el.checked);
  }
  batching=chosen.size>0;
  syncBatch();
};
async function changeStatus(id){
  const next=structuredClone(state);
  const p=next.products.find(p=>p.id===id);p.active=!p.active;
  await save(next,p.name+(p.active?'已上架':'已下架'));
}
function moveBanner(from,by){
  const next=structuredClone(state);
  const to=from+by;
  if(to<0||to>=next.banners.length)return;
  [next.banners[from],next.banners[to]]=[next.banners[to],next.banners[from]];
  return save(next,'轮播顺序已更新');
}
function enableBanner(id){
  const next=structuredClone(state),b=next.banners.find(b=>b.id===id);
  b.active=!b.active;
  if(setBannerActive(next.banners))return save(next,b.active?'已启用宣传图':'已停用宣传图');
}
document.addEventListener('click',event=>{
  const el=event.target.closest('[data-act]');
  if(!el||busy||!state)return;
  const {act,key,dir}=el.dataset,id=Number(el.dataset.id);
  switch(act){
    case 'filter':filter=key;filterChange();break;
    case 'reset':resetFilters();break;
    case 'bulk':batching=!batching;chosen.clear();renderProducts();break;
    case 'select-all':for(const p of result())chosen.add(p.id);renderProducts();break;
    case 'prev':case 'next':page+=act==='prev'?-1:1;renderProducts();$('#tools').scrollIntoView();break;
    case 'switch':changeStatus(id);break;
    case 'edit':editProduct(id);break;
    case 'add':editProduct();break;
    case 'discount':setDiscount([id]);break;
    case 'many-discount':setDiscount([...chosen]);break;
    case 'many-up':case 'many-down':case 'normal':bulkConfirm(act);break;
    case 'close':closeEditor();break;
    case 'banner':editBanner(id);break;
    case 'move':moveBanner(id,+dir);break;
    case 'banner-toggle':enableBanner(id);break;
    case 'preset':$('#details [name="discount"]').value=id;preview();break;
    case 'upload':$('#file-input').click();break;
    case 'crop':cropImage();break;
    case 'default-image':resetPicture();break;
  }
});
let section='products';
document.addEventListener('click',e=>{
  const el=e.target.closest('a[href^="#"]');if(!el)return;
  e.preventDefault();
  if(el.hash==='#view-store'){parent.demo.show('front');return;}
  section=el.hash.slice(1);navigate();
});
async function init(){
  try{state=parent.demo.read();navigate()}
  catch(e){$('#sync').textContent='未能同步';fail(e.message+' 请刷新页面重试。')}
}
init();
