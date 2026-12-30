'use strict';
if(parent === window) location.replace('../');
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const t=parent.demo.t;
const isZh=()=>parent.demo.lang==='zh';
const language=()=>t('zh-CN','en','ar',"es","fr");
function translateShell(){
  document.documentElement.lang=language();
  document.documentElement.dir=parent.demo.lang==='ar'?'rtl':'ltr';
  const titleMap={
    products:t('商品管理','Products','المنتجات',"Productos","Produits"),
    discounts:t('折扣管理','Discounts','الخصومات',"Descuentos","Remises"),
    banners:t('首页宣传图','Banners','اللافتات',"Banners","Bannières")
  };
  function label(el,text) {
    el.replaceChildren(...el.querySelectorAll('svg'),text);
  }
  $('.identity b').firstChild.textContent=t('捏捏岛','Nini Island','جزيرة نيني',"Nini Island","Nini Island");
  $('.identity small').textContent=t('NINI ISLAND','SHOP ADMIN','NINI ISLAND',"PANEL","GESTION");
  $('.rail-label').textContent=t('店铺管理','Store management','إدارة المتجر',"Gestión de la tienda","Gestion de la boutique");
  $('#sections').setAttribute('aria-label',t('管理菜单','Store menu','قائمة الإدارة',"Menú de la tienda","Menu de la boutique"));
  for(const [key,text] of Object.entries(titleMap))label($('#sections a[href="#'+key+'"]'),text);
  $('.profile b').textContent=t('店主体验','Store owner','صاحب المتجر',"Propietario","Propriétaire");
  label($('.profile small'),t('演示模式','Demo mode','وضع التجربة',"Modo demo","Mode démo"));
  $$('.visit').forEach(el=>label(el,t('查看店铺','View store','عرض المتجر',"Ver tienda","Boutique")));
  label($('#add'),t('新增商品','Add product','إضافة منتج',"Añadir producto","Ajouter un produit"));
  $('#keyword').placeholder=t('搜索商品名称','Find a product','البحث عن منتج',"Buscar producto","Chercher un produit");
  $('#keyword').setAttribute('aria-label',$('#keyword').placeholder);
  $('#category').setAttribute('aria-label',t('筛选分类','Filter by category','تصفية حسب الفئة',"Filtrar por categoría","Filtrer par catégorie"));
  for(const option of $('#category').options){
    option.textContent=option.value==='all'?t('全部分类','All categories','كل الفئات',"Todas","Toutes"):state.categories[option.value];
  }
  return titleMap;
}
// The stored rate remains 8.5 for 85% of the original price in all locales.
const percentOff=rate=>100-Math.round(rate*10);
const inputRate=rate=>isZh()?rate:percentOff(rate);
const discountLabel=rate=>t(rate+' 折',percentOff(rate)+'% off','خصم '+percentOff(rate)+'٪','−'+percentOff(rate)+' %','−'+percentOff(rate)+' %');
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
const money=parent.demo.money;
const finalPrice=(price,discount)=>Math.round(Math.round(price*100)*Math.round(discount*10)/100)/100;
const discounted=p=>p.discount<10;
const popup=$('#editor');
let state,tab,filter='all',page=1,busy=false,batching=false,dialogState=null,timer;
const chosen=new Set(),pageSize=12;
const product=id=>state.products.find(p=>p.id===id);
const banner=id=>state.banners.find(b=>b.id===id);
const validDiscount=n=>n>=1&&n<=10&&Number.isInteger(n*10);
function discountError(price,discount){
  if(discount===10)return '';
  const sale=finalPrice(price,discount);
  if(sale<0.01)return t('折后价不得低于 0.01 美元。','Discounted price must be at least $0.01.','يجب ألا يقل السعر بعد الخصم عن 0.01 دولار.',"El precio con descuento debe ser de al menos 0,01 USD.","Le prix après remise doit être d’au moins 0,01 USD.");
  if(sale>=price)return t('折后价须低于原价，请增大折扣或恢复原价。','The discount must lower the price. Increase the discount or restore the original price.','يجب أن يكون السعر بعد الخصم أقل من السعر الأصلي. زِد الخصم أو استعد السعر الأصلي.',"El descuento debe reducir el precio. Aumenta el descuento o restaura el precio original.","La remise doit réduire le prix. Augmentez la remise ou rétablissez le prix initial.");
  return '';
}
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
  if(submit){submit.disabled=true;submit.textContent=t("保存中…","Saving…","جارٍ الحفظ…","Guardando…","Enregistrement…");$('#form-error').hidden=true}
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
    if(submit){submit.disabled=false;submit.textContent=t("重新保存","Try again","حاول مجددًا","Reintentar","Réessayer")}
  }finally{
    busy=false;
    document.body.removeAttribute('aria-busy');
  }
}
function navigate(keepFilters=false){
  if(!state)return;
  if(popup.open&&!busy)closeEditor();
  const titleMap=translateShell();
  tab=Object.hasOwn(titleMap,section)?section:'products';
  $('#title').textContent=titleMap[tab];
  document.title=titleMap[tab]+t(" · 捏捏岛店主后台"," · Nini Island Admin"," · إدارة جزيرة نيني"," · Panel de Nini Island"," · Gestion de Nini Island");
  $$('#sections a').forEach(a=>a.hash==='#'+tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(keepFilters)return render();
  resetFilters();
  window.scrollTo(0,0);
}
function resetFilters(){
  page=1;filter='all';batching=false;chosen.clear();$('#category').value='all';$('#keyword').value='';render();
}
function render(){
  const isBanner=tab==='banners';
  $('#sync').innerHTML=icon('sync')+(state.updatedAt?t("本页保存于 ","Saved at ","حُفظت التغييرات في ","Guardado a las ","Enregistré à ")+new Date(state.updatedAt).toLocaleTimeString(language(),{hour12:false}):t("本页体验，刷新后重置","Refresh to reset","حدّث الصفحة لإعادة الضبط","Recarga para reiniciar","Actualisez pour réinitialiser"));
  $('#goods').hidden=isBanner;
  $('#posters').hidden=!isBanner;
  $('#add').hidden=tab!=='products';
  if(isBanner)renderBanners();else renderProducts();
}
function groups(){
  return tab==='discounts'
    ?[['all',t("全部商品","All products","كل المنتجات","Todos","Tous"),()=>true,3],['sale',t("已设折扣","Discounted","بتخفيض","Con descuento","Avec remise"),discounted,2],['normal',t("未设折扣","Full price","بالسعر الكامل","Sin descuento","Sans remise"),p=>!discounted(p),1]]
    :[['all',t("全部商品","All products","كل المنتجات","Todos","Tous"),()=>true,3],['active',t("已上架","Listed","معروض","Visibles","Visibles"),p=>p.active,6],['inactive',t("已下架","Hidden","مخفي","Ocultos","Masqués"),p=>!p.active,1],['sale',t("折扣中","On sale","عروض","En oferta","En promo"),p=>p.active&&discounted(p),2]];
}
function result(){
  const search=$('#keyword').value.trim().toLowerCase(),type=$('#category').value;
  const list=state.products.filter(groups().find(g=>g[0]===filter)[2]).filter(p=>(type==='all'||p.type===type)&&p.name.toLowerCase().includes(search));
  if(tab==='discounts')list.sort((a,b)=>a.discount-b.discount);
  return list;
}
function toggleButton(id,on,action,label,yes=t("已上架","Listed","معروض","Visible","Visible"),no=t("已下架","Hidden","مخفي","Oculto","Masqué")){
  return `<button type="button" data-act="${action}" data-id="${id}" class="toggle" role="switch" aria-label="${escapeHtml(label)}" aria-checked="${on}"><i></i><span>${on?yes:no}</span></button>`;
}
function row(p){
  const name=escapeHtml(p.name),price=money(finalPrice(p.price,p.discount));
  return `<tr class="${p.active?'':'inactive'} ${chosen.has(p.id)?'chosen':''}">
    <td class="tick"><input aria-label="${t("选择","Select ","تحديد ","Seleccionar ","Sélectionner ")+name}" type="checkbox" value="${p.id}" ${chosen.has(p.id)?'checked':''}></td>
    <td class="product-cell"><button class="product-info" data-act="edit" data-id="${p.id}">
      <img src="${p.image}" width="56" height="56" alt=""><span><b>${name}</b><small>${state.categories[p.type]} · ${state.feelTypes[p.feels[0]-1][0]}</small></span></button>
    </td>
    <td class="retail">${money(p.price)}</td>
    <td class="discount-cell"><button class="rate ${discounted(p)?'pink':''}" data-act="discount" data-id="${p.id}" aria-label="${t("设置"+name+"折扣","Set discount for "+name,"ضبط خصم "+name,'Definir el descuento de '+name,'Définir la remise pour '+name)}">${discounted(p)?discountLabel(p.discount):t('设置折扣','Discount','إضافة خصم',"Descuento","Remise")}</button></td>
    <td class="actual ${discounted(p)?'red':''}">${price}</td>
    <td class="switch-cell">${toggleButton(p.id,p.active,'switch',t(p.name+(p.active?'下架':'上架'),(p.active?'Hide ':'List ')+p.name,(p.active?'إخفاء ':'عرض ')+p.name,(p.active?'Ocultar ':'Mostrar ')+p.name,(p.active?'Masquer ':'Afficher ')+p.name))}</td>
    <td class="edit-cell"><button class="link" data-act="edit" data-id="${p.id}" aria-label="${t("编辑","Edit ","تعديل ","Editar ","Modifier ")+name}">${icon('pen')}${t('编辑','Edit','تعديل',"Editar","Modifier")}</button></td>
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
    <thead><tr><th class="tick"><input type="checkbox" id="select-page" aria-label="${t("选择本页全部商品","Select all products on this page","تحديد كل منتجات الصفحة","Seleccionar todos los productos de esta página","Sélectionner tous les produits de cette page")}"></th>
    <th>${t("商品信息","Product","المنتج","Producto","Produit")}</th><th>${t("原价","Price","السعر","Precio","Prix")}</th><th>${t("折扣","Discount","الخصم","Descuento","Remise")}</th><th>${t("实际售价","Final price","بعد الخصم","Precio final","Prix final")}</th><th>${t("上架状态","Status","الحالة","Estado","État")}</th><th>${t("操作","Action","الإجراء","Acción","Action")}</th></tr></thead>
    <tbody>${visible.map(row).join('')}</tbody>
    </table>`:`<div class="empty"><img src="../assets/feel1.webp" width="90" height="90" alt=""><h3>${t("这里还没有商品","No products found","لم يتم العثور على منتجات","No se encontraron productos","Aucun produit trouvé")}</h3><button class="soft" data-act="reset">${t("查看全部商品","View all products","عرض كل المنتجات","Ver todos los productos","Voir tous les produits")}</button></div>`;
  $('#paging').innerHTML=`<span>${t('共 '+list.length+' 件商品',list.length+(list.length===1?' product':' products'),'عدد المنتجات '+list.length,list.length+(list.length===1?' producto':' productos'),list.length+(list.length>1?' produits':' produit'))}</span>${pages>1?`<button class="square" data-act="prev" aria-label="${t("上一页","Previous page","الصفحة السابقة","Página anterior","Page précédente")}" ${page===1?'disabled':''}>${icon('prev')}</button>${page} / ${pages}<button class="square" data-act="next" aria-label="${t("下一页","Next page","الصفحة التالية","Página siguiente","Page suivante")}" ${page===pages?'disabled':''}>${icon('next')}</button>`:''}`;
  syncBatch();
}
function syncBatch(){
  const n=chosen.size;
  const checked=$$('#table tbody input:checked').length;
  if($('#select-page')){
    $('#select-page').checked=checked===$$('#table tbody input').length;
    $('#select-page').indeterminate=checked>0&&!$('#select-page').checked;
  }
  $('#bulk').innerHTML=icon('multi')+(batching?t("退出批量","Exit bulk edit","إنهاء التحديد","Salir","Terminer"):t("批量操作","Bulk edit","تعديل جماعي","En lote","Par lot"));
  $('#bulk').setAttribute('aria-pressed',batching);
  $('#batch').hidden=!batching;
  const block=n?'':'disabled';
  $('#batch').innerHTML=`<strong>${t('已选 '+n+' 件',n+' selected','عدد العناصر المحددة '+n,n+(n===1?' seleccionado':' seleccionados'),n+(n>1?' sélectionnés':' sélectionné'))}</strong><button class="link" data-act="select-all">${t("全选筛选结果","Select all matches","تحديد كل النتائج","Seleccionar todos los resultados","Sélectionner tous les résultats")}</button>
    <div><button data-act="many-up" ${block}>${t("上架","List","عرض","Mostrar","Afficher")}</button><button data-act="many-down" ${block}>${t("下架","Hide","إخفاء","Ocultar","Masquer")}</button><button data-act="many-discount" ${block}>${t("设置折扣","Discount","خصم","Descuento","Remise")}</button><button data-act="normal" ${block}>${t("取消折扣","Remove discount","إلغاء الخصم","Quitar descuento","Retirer la remise")}</button></div>`;
}
function miniature(b){
  return `<div class="mini" style="--accent:${b.accent}"><img src="${b.image}" width="900" height="300" alt="${escapeHtml(b.alt)}"><div class="mini-copy"><b>${escapeHtml(b.first)}</b><b>${escapeHtml(b.second)}</b><small>${escapeHtml(b.subtitle)}</small><span>${escapeHtml(b.button)}</span></div></div>`;
}
function renderBanners(){
  $('#posters').innerHTML=`<div class="poster-head"><h2>${t("首页轮播","Homepage carousel","شرائح الصفحة الرئيسية","Carrusel de inicio","Carrousel d’accueil")}</h2><span>${t('已启用','Active','نشطة',"Activos","Actives")} <bdi>${state.banners.filter(b=>b.active).length} / ${state.banners.length}</bdi></span></div>`+
  state.banners.map((b,i)=>`<article class="poster">
    <button class="visual" data-act="banner" data-id="${b.id}" aria-label="${t('编辑第 '+(i+1)+' 张宣传图','Edit banner '+(i+1),'تعديل اللافتة '+(i+1),'Editar el banner '+(i+1),'Modifier la bannière '+(i+1))}">${miniature(b)}</button>
    <div class="poster-text"><div class="poster-bar"><span>${t('宣传图','Banner','لافتة',"Banner","Bannière")} ${i+1}</span>
      ${toggleButton(b.id,b.active,'banner-toggle',t(`第 ${i+1} 张宣传图${b.active?'停用':'启用'}`,(b.active?'Disable':'Enable')+' banner '+(i+1),(b.active?'تعطيل':'تفعيل')+' اللافتة '+(i+1),(b.active?'Desactivar':'Activar')+' el banner '+(i+1),(b.active?'Désactiver':'Activer')+' la bannière '+(i+1)),t("已启用","Active","مفعّلة","Activo","Active"),t("已停用","Hidden","معطّلة","Inactivo","Inactive"))}</div>
      <h3>${escapeHtml(b.first+(isZh()?'':' ')+b.second)}</h3><p>${t('点击按钮进入「'+state.categories[b.category]+'」','Links to '+state.categories[b.category],'يرتبط بفئة '+state.categories[b.category],'Enlace a '+state.categories[b.category],'Lien vers '+state.categories[b.category])}</p>
      <div class="poster-actions">
        <button class="soft" data-act="banner" data-id="${b.id}">${icon('pen')}${t("编辑宣传图","Edit banner","تعديل اللافتة","Editar banner","Modifier la bannière")}</button>
        <button class="square" data-act="move" data-id="${i}" data-dir="-1" aria-label="${t('上移第 '+(i+1)+' 张宣传图','Move banner '+(i+1)+' up','نقل اللافتة '+(i+1)+' لأعلى','Subir el banner '+(i+1),'Monter la bannière '+(i+1))}" ${!i?'disabled':''}>${icon('up')}</button>
        <button class="square" data-act="move" data-id="${i}" data-dir="1" aria-label="${t('下移第 '+(i+1)+' 张宣传图','Move banner '+(i+1)+' down','نقل اللافتة '+(i+1)+' لأسفل','Bajar el banner '+(i+1),'Descendre la bannière '+(i+1))}" ${i===state.banners.length-1?'disabled':''}>${icon('chev')}</button>
      </div>
    </div></article>`).join('');
}
function openEditor(title,content,options,submitLabel=t("保存修改","Save changes","حفظ التعديلات","Guardar cambios","Enregistrer")){
  dialogState=options;
  popup.className=options.kind||'compact';
  popup.innerHTML=`<form id="details">
    <div class="dialog-top"><h2 id="editor-title">${title}</h2><button type="button" aria-label="${t('关闭','Close','إغلاق',"Cerrar","Fermer")}" data-act="close" class="square">${icon('close')}</button></div>
    <div class="dialog-body">${content}</div>
    <div id="form-error" role="alert" hidden></div>
    <div class="dialog-actions"><button class="soft" type="button" data-act="close">${t('取消','Cancel','إلغاء',"Cancelar","Annuler")}</button><button class="primary" id="apply">${submitLabel}</button></div>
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
  const pic=item.image?`<img src="${item.image}" width="125" height="125" alt="${t("商品主图","Product image","صورة المنتج","Imagen del producto","Image du produit")}">`:icon('photo');
  return `<div class="image-area">
    <div id="preview">${isBanner?miniature(item):pic}</div>
    <div class="image-controls">
      <div class="image-actions">
        <button class="soft" type="button" data-act="upload">${icon('upload')}${item.image?t("更换图片","Replace","تغيير الصورة","Cambiar","Remplacer"):t("上传图片","Upload","رفع صورة","Subir imagen","Importer")}</button>
        <button class="soft" type="button" data-act="crop" ${!item.image?'disabled':''}>${icon('crop')}${t('裁剪','Crop','اقتصاص',"Recortar","Recadrer")}</button>
        ${hasDefault?`<button class="link" type="button" data-act="default-image">${t("恢复默认图","Reset image","استعادة الصورة","Restaurar imagen","Rétablir l’image")}</button>`:''}
      </div>
      <small>${isBanner?t("3:1 横幅，左侧预留标题区域","3:1 banner, keep the left side clear for text","لافتة 3:1، اترك الجهة اليسرى للنص","Banner 3:1. Deja espacio a la izquierda para el texto.","Bannière 3:1. Réservez la partie gauche au texte."):t("1:1 方图","1:1 square","صورة مربعة 1:1","Cuadrado 1:1","Carré 1:1")} · ${t("JPG、PNG 或 WebP，最大 15 MB","JPG, PNG or WebP up to 15 MB","JPG أو PNG أو WebP حتى 15 ميغابايت","JPG, PNG o WebP de hasta 15 MB","JPG, PNG ou WebP de 15 Mo maximum")}</small>
      <input id="file-input" type="file" accept="image/png,image/jpeg,image/webp" hidden>
    </div>
  </div>`;
}
function discountInput(d){
  const label=t('折扣（折）','Discount (%)','نسبة الخصم (%)',"Descuento (%)","Remise (%)");
  const range=isZh()?'min="1" max="10" step="0.1"':'min="0" max="90" step="1"';
  return `<label>${label}<input name="discount" type="number" dir="ltr" ${range} value="${inputRate(d)}" required inputmode="decimal"></label>`;
}
function editProduct(id){
  const current=product(id);
  const p=current||{id:Math.max(0,...state.products.map(p=>p.id))+1,name:'',price:'',discount:10,type:'squeeze',size:'',sound:'',desc:'',feels:[],fresh:false,active:false,bakery:false,image:''};
  const original=state.defaults.products.find(i=>i.id===p.id);
  openEditor(current?t("编辑商品","Edit product","تعديل المنتج","Editar producto","Modifier le produit"):t("新增商品","Add product","إضافة منتج","Añadir producto","Ajouter un produit"),`
    ${imagePanel(p,'product',!!original)}
    <div class="fields">
      ${field(t("商品名称","Product name","اسم المنتج","Nombre del producto","Nom du produit"),'name',p.name,isZh()?24:60,`placeholder="${t("例如 草莓糯米喵","Strawberry Mochi Cat","قطة الموتشي بالفراولة","Gatito mochi de fresa","Chat mochi à la fraise")}"`)}
      ${dropdown(t("商品分类","Category","الفئة","Categoría","Catégorie"),'type',p.type,['squeeze','ball','slime'])}
      <label>${t("原价（美元）","Price (USD)","السعر بالدولار الأمريكي","Precio (USD)","Prix (USD)")}<input name="price" type="number" min="0.01" max="99999" step="0.01" value="${p.price}" required placeholder="0.00" inputmode="decimal"></label>
      ${discountInput(p.discount)}
    </div>
    <div class="calc"><span>${t("10 折为原价，支持一位小数","0% keeps the original price. Use whole numbers.","أدخل نسبة صحيحة. 0٪ يُبقي السعر الأصلي.","El 0 % mantiene el precio original. Usa números enteros.","0 % conserve le prix initial. Utilisez des nombres entiers.")}</span><b id="price-now"></b></div>
    <div class="fields">
      ${field(t("规格","Size","الحجم","Tamaño","Taille"),'size',p.size,isZh()?20:40,`placeholder="${t("例如 约 8 cm","About 8 cm","حوالي 8 سم","Unos 8 cm","Env. 8 cm")}"`)}
      ${field(t("声音","Sound","الصوت","Sonido","Son"),'sound',p.sound,isZh()?16:40,`placeholder="${t("例如 安静","Quiet","هادئ","Silencioso","Silencieux")}"`)}
    </div>
    <fieldset><legend>${t("手感（可多选）","Textures (choose any)","الملمس (يمكن اختيار أكثر من نوع)","Texturas (una o varias)","Textures (une ou plusieurs)")}</legend><div class="checks">${state.feelTypes.map(([name],i)=>checkbox('feel'+(i+1),p.feels.includes(i+1),name)).join('')}</div></fieldset>
    <label>${t("商品介绍","Description","وصف المنتج","Descripción","Description")}<textarea name="desc" required maxlength="${isZh()?240:500}" rows="3" placeholder="${t("描述这款商品的外观和手感","Describe the look and feel","صف مظهر المنتج وملمسه","Describe el aspecto y el tacto","Décrivez l’aspect et la texture")}">${escapeHtml(p.desc)}</textarea></label>
    <div class="checks flags">${checkbox('active',p.active,t("在店铺上架","List in store","عرض في المتجر","Mostrar en la tienda","Afficher en boutique"))+checkbox('fresh',p.fresh,t("标为新品","Mark as new","وضع علامة جديد","Marcar como nuevo","Marquer comme nouveauté"))+checkbox('bakery',p.bakery,t("加入烘焙房","Add to Bakery","إضافة إلى المخبز","Añadir a Pastelería","Ajouter à Pâtisserie"))}</div>`,
    {kind:'product',id:p.id,item:p,image:p.image,original:original?.image,isNew:!current},current?t("保存修改","Save changes","حفظ التعديلات","Guardar cambios","Enregistrer"):t("保存商品","Save product","حفظ المنتج","Guardar producto","Enregistrer le produit"));
  bindEditor();
}
function editBanner(id){
  const b=banner(id);
  openEditor(t("编辑首页宣传图","Edit homepage banner","تعديل لافتة الصفحة الرئيسية","Editar banner de inicio","Modifier la bannière d’accueil"),`
    ${imagePanel(b,'banner',true)}
    <div class="fields">
      ${field(t("标题首行（最多 4 字）","Headline 1 (16 max)","العنوان الأول (16 حرفًا)","Título 1 (máx. 16)","Titre 1 (16 car. max.)"),'first',b.first,isZh()?4:16)}
      ${field(t("标题次行（最多 5 字）","Headline 2 (16 max)","العنوان الثاني (16 حرفًا)","Título 2 (máx. 16)","Titre 2 (16 car. max.)"),'second',b.second,isZh()?5:16)}
    </div>
    ${field(t("副标题（最多 18 字）","Subtitle (60 max)","العنوان الفرعي (60 حرفًا)","Subtítulo (máx. 60)","Sous-titre (60 car. max.)"),'subtitle',b.subtitle,isZh()?18:60)}
    <div class="fields">
      ${field(t("按钮文案","Button text","نص الزر","Texto del botón","Texte du bouton"),'button',b.button,isZh()?5:18)}
      ${dropdown(t("跳转分类","Linked category","الفئة المستهدفة","Categoría de destino","Catégorie cible"),'category',b.category,Object.keys(state.categories))}
    </div>
    ${field(t("图片说明","Alt text","وصف الصورة","Texto alternativo","Texte alternatif"),'alt',b.alt,isZh()?70:140)}
    <div class="colors"><label>${t("标题颜色","Headline color","لون العنوان","Color del título","Couleur du titre")} <input type="color" name="accent" value="${b.accent}"></label>
      <label>${t("手机背景","Mobile background","خلفية الهاتف","Fondo en móviles","Fond sur mobile")} <input type="color" name="sky" value="${b.sky}"></label>
      ${checkbox('active',b.active,t("在首页启用","Show on homepage","عرض على الصفحة الرئيسية","Mostrar en la página de inicio","Afficher sur la page d’accueil"))}</div>`,
    {kind:'banner',id,item:b,image:b.image,original:state.defaults.banners.find(i=>i.id===id).image});
  bindEditor();
}
function formFields(){
  const fields=Object.fromEntries(new FormData($('#details')));
  if('discount' in fields){
    const input=fields.discount;
    fields.discount=input===''?NaN:(isZh()?Number(input):(100-Number(input))/10);
  }
  return fields;
}
function preview(){
  if(!popup.open)return;
  const d=dialogState,f=formFields();
  if(d.kind==='product'){
    const val=Number(f.price);
    const valid=val>=0.01&&validDiscount(+f.discount)&&!discountError(val,+f.discount);
    $('#price-now').textContent=valid?t("实际售价 ","Final price ","السعر النهائي ","Precio final ","Prix final ")+money(finalPrice(val,+f.discount)):t("请填写价格与折扣","Enter a price and discount","أدخل السعر والخصم","Indica el precio y el descuento","Indiquez le prix et la remise");
  }else if(d.kind==='banner'){
    const text=$$('.mini-copy>*').filter(i=>popup.contains(i));
    ['first','second','subtitle','button'].forEach((key,j)=>text[j].textContent=f[key]);
    $('#preview .mini').style.setProperty('--accent',f.accent);
  }else if(d.kind==='discount'){
    $('#discount-preview').innerHTML=d.ids.map(id=>{
      const p=product(id);
      return `<div><img src="${p.image}" width="44" height="44" alt=""><b>${escapeHtml(p.name)}</b><s>${money(p.price)}</s><strong>${validDiscount(+f.discount)&&!discountError(p.price,+f.discount)?money(finalPrice(p.price,+f.discount)):'—'}</strong></div>`;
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
  if(!$('#preview img'))$('#preview').innerHTML=`<img width="125" height="125" alt="${t("商品主图","Product image","صورة المنتج","Imagen del producto","Image du produit")}">`;
  $('#preview img').src=src;
  $('[data-act="crop"]').disabled=false;
  $('[data-act="upload"]').innerHTML=icon('upload')+t("更换图片","Replace","تغيير الصورة","Cambiar","Remplacer");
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
    const src=file||d.blob||await fetch(d.image).then(r=>{if(!r.ok)throw Error(t("无法读取原图。","Could not read the original image.","تعذرت قراءة الصورة الأصلية.","No se pudo leer la imagen original.","Impossible de lire l’image d’origine."));return r.blob()});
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
  openEditor(single?t("设置商品折扣","Set discount","ضبط الخصم","Definir descuento","Définir la remise"):t(`批量设置折扣 · ${ids.length} 件`,'Bulk discount · '+ids.length,'خصم جماعي · '+ids.length,'Descuento en lote · '+ids.length,'Remise par lot · '+ids.length),`
    ${discountInput(value)}<div class="presets">${[7,8,8.5,9,9.5,10].map(n=>`<button type="button" class="soft" data-act="preset" data-id="${n}">${n===10?t("恢复原价","Full price","السعر الأصلي","Precio original","Prix initial"):discountLabel(n)}</button>`).join('')}</div>
    <p class="explain">${t("根据原价计算，四舍五入到美分。折扣不会叠加。","Discounts apply to the original price and do not stack. Prices are rounded to the nearest cent.","يُحسب الخصم من السعر الأصلي ولا يُجمع مع خصم آخر. تُقرّب الأسعار لأقرب سنت أمريكي.","Los descuentos se aplican al precio original y no se acumulan. Los precios se redondean al centavo más cercano.","Les remises s’appliquent au prix initial et ne se cumulent pas. Les prix sont arrondis au centime le plus proche.")}</p>
    <div id="discount-preview"></div>`,{kind:'discount',ids},t("确认保存","Save discount","حفظ الخصم","Guardar descuento","Enregistrer la remise"));
  bindEditor();
}
function bulkConfirm(action){
  const ids=[...chosen];if(!ids.length)return;
  const what={'many-up':t('上架','List','عرض',"Mostrar","Afficher"),'many-down':t('下架','Hide','إخفاء',"Ocultar","Masquer"),normal:t("取消折扣","Remove discount","إلغاء الخصم","Quitar descuento","Retirer la remise")}[action];
  const sentence=action==='normal'?t("这些商品将恢复原价。","These items will return to their original prices.","ستعود هذه المنتجات إلى أسعارها الأصلية.","Se restablecerá el precio original de cada producto seleccionado.","Le prix initial de chaque produit sélectionné sera rétabli."):action==='many-down'?t("商品将从店铺隐藏，之后可以重新上架。","These items will be hidden. You can list them again later.","ستختفي هذه المنتجات من المتجر. يمكنك عرضها مجددًا لاحقًا.","La selección se ocultará de la tienda. Podrás volver a mostrarla más adelante.","La sélection sera masquée dans la boutique. Vous pourrez la réafficher plus tard."):t("商品会出现在演示店铺中。","These items will appear in the demo store.","ستظهر هذه المنتجات في المتجر التجريبي.","La selección aparecerá en la tienda de demostración.","La sélection sera visible dans la boutique de démonstration.");
  openEditor(what+t(' '+ids.length+' 件商品',' · '+ids.length,' · '+ids.length,' · '+ids.length,' · '+ids.length),`<p>${sentence}</p><div class="selection">${ids.map(id=>`<span>${escapeHtml(product(id).name)}</span>`).join('')}</div>`,{kind:'confirm',ids,action,what},t('确认'+what,'Confirm','تأكيد',"Confirmar","Confirmer"));
}
function setBannerActive(list){
  if(list.some(b=>b.active))return true;
  fail(t("首页至少需要一张启用中的宣传图。","Keep at least one homepage banner active.","يجب تفعيل لافتة واحدة على الأقل في الصفحة الرئيسية.","Mantén activo al menos un banner de inicio.","Gardez au moins une bannière active sur la page d’accueil."));return false;
}
async function submitEditor(e){
  e.preventDefault();
  if(busy)return;
  const d=dialogState,f=formFields(),next=structuredClone(state);
  if(d.kind==='product'||d.kind==='discount'){
    if(!validDiscount(+f.discount))return fail(t("折扣为 1 至 10 折，可填一位小数。","Enter a whole percentage from 0 to 90.","أدخل نسبة صحيحة من 0 إلى 90.","Introduce un porcentaje entero del 0 al 90.","Saisissez un pourcentage entier de 0 à 90."));
    const affected=d.kind==='product'?[f]:d.ids.map(product);
    for(const item of affected){
      const problem=discountError(+item.price,+f.discount);
      if(problem)return fail(d.kind==='product'?problem:item.name+' · '+problem);
    }
  }
  if(d.kind==='discount'){
    for(const p of next.products)if(d.ids.includes(p.id))p.discount=+f.discount;
    return save(next,+f.discount===10?t("已恢复原价","Original price restored","تمت استعادة السعر الأصلي","Precio original restablecido","Prix initial rétabli"):t("商品折扣已更新","Discount updated","تم تحديث الخصم","Descuento actualizado","Remise mise à jour"));
  }
  if(d.kind==='confirm'){
    for(const p of next.products)if(d.ids.includes(p.id)){
      if(d.action==='normal')p.discount=10;else p.active=d.action==='many-up';
    }
    return save(next,t(`已为 ${d.ids.length} 件商品完成${d.what}`,'Products updated · '+d.ids.length,'تم تحديث المنتجات · '+d.ids.length,d.ids.length+(d.ids.length===1?' producto actualizado':' productos actualizados'),d.ids.length+(d.ids.length===1?' produit mis à jour':' produits mis à jour')));
  }
  if(d.kind==='banner'){
    const b=next.banners.find(b=>b.id===d.id);
    Object.assign(b,f,{image:d.image,active:!!f.active});
    if(!setBannerActive(next.banners))return;
    return save(next,t("首页宣传图已更新","Banner updated","تم تحديث اللافتة","Banner actualizado","Bannière mise à jour"),b);
  }
  if(!d.blob&&!d.image)return fail(t("请先上传商品主图。","Upload a product image first.","ارفع صورة المنتج أولًا.","Primero sube una imagen del producto.","Importez d’abord une image du produit."));
  const checks=state.feelTypes.map((_,i)=>i+1).filter(i=>f['feel'+i]);
  if(!checks.length)return fail(t("请至少选择一种手感。","Choose at least one texture.","اختر نوع ملمس واحدًا على الأقل.","Elige al menos una textura.","Choisissez au moins une texture."));
  const feels=[...d.item.feels.filter(i=>checks.includes(i)),...checks.filter(i=>!d.item.feels.includes(i))];
  const item={id:d.id,name:f.name,type:f.type,price:+f.price,discount:+f.discount,feels,fresh:!!f.fresh,bakery:!!f.bakery,active:!!f.active,
    desc:f.desc.trim().replace(/\s*\n\s*/g,' '),size:f.size,sound:f.sound,image:d.image};
  if(d.isNew)next.products.unshift(item);else next.products[next.products.findIndex(p=>p.id===d.id)]=item;
  await save(next,item.active?t("商品已保存并上架","Product saved and listed","تم حفظ المنتج وعرضه","Producto guardado y visible","Produit enregistré et visible"):t("商品已保存，当前未上架","Product saved and hidden","تم حفظ المنتج وإخفاؤه","Producto guardado y oculto","Produit enregistré et masqué"),item);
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
  await save(next,p.name+t('',' · ',' · '," · "," · ")+(p.active?t("已上架","Listed","معروض","Visible","Visible"):t("已下架","Hidden","مخفي","Oculto","Masqué")));
}
function moveBanner(from,by){
  const next=structuredClone(state);
  const to=from+by;
  if(to<0||to>=next.banners.length)return;
  [next.banners[from],next.banners[to]]=[next.banners[to],next.banners[from]];
  return save(next,t("轮播顺序已更新","Banner order updated","تم تحديث ترتيب اللافتات","Orden de los banners actualizado","Ordre des bannières mis à jour"));
}
function enableBanner(id){
  const next=structuredClone(state),b=next.banners.find(b=>b.id===id);
  b.active=!b.active;
  if(setBannerActive(next.banners))return save(next,b.active?t("已启用宣传图","Banner enabled","تم تفعيل اللافتة","Banner activado","Bannière activée"):t("已停用宣传图","Banner disabled","تم تعطيل اللافتة","Banner desactivado","Bannière désactivée"));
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
    case 'preset':$('#details [name="discount"]').value=inputRate(id);preview();break;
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
window.onDemoLanguageChange=()=>{
  state=parent.demo.read();
  clearTimeout(timer);
  $('#toast').classList.remove('show');
  $('#toast').textContent='';
  $('#alert').hidden=true;
  navigate(true);
};
async function init(){
  try{state=parent.demo.read();navigate()}
  catch(e){$('#sync').textContent=t("未能同步","Could not sync","تعذرت المزامنة","Error de sincronización","Échec de la synchronisation");fail(e.message+t(" 请刷新页面重试。"," Refresh and try again."," حدّث الصفحة وحاول مجددًا."," Recarga la página y vuelve a intentarlo."," Actualisez la page et réessayez."))}
}
init();
