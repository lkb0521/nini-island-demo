'use strict';
const get=id=>document.getElementById(id);
const frames={};
const photos=new Set();
let state=structuredClone(original);

function show(which){
  if(!frames[which]){
    const frame=document.createElement('iframe');
    frame.title=get(which).textContent;
    frame.src='./'+which+'/';
    frames[which]=frame;
    get('pages').appendChild(frame);
  }
  for(const name of ['front','manage']){
    if(frames[name])frames[name].hidden=name!==which;
    get(name).setAttribute('aria-pressed',String(name===which));
  }
  if(which==='front')frames.front.contentWindow.refreshPreview?.();
}

// Only the tab that created an object URL holds that picture. There is no remote write path.
window.demo={
  get lang(){return islandLanguage.lang},
  t:islandLanguage.t,
  money:islandLanguage.money,
  show,
  photo(blob){
    const url=URL.createObjectURL(blob);
    photos.add(url);
    return url;
  },
  read(){return islandLanguage.catalog(state)},
  save(products,banners){
    state={...state,...islandLanguage.canonical(state,products,banners),
      revision:state.revision+1,updatedAt:Date.now()};
    return islandLanguage.catalog(state);
  },
  live(){
    const view=islandLanguage.catalog(state);
    const {storeConfig,feelTypes,categories,revision}=view;
    const products=view.products.filter(p=>p.active).map(p=>({
      ...p,originalPrice:p.price,price:Math.round(Math.round(p.price*100)*Math.round(p.discount*10)/100)/100
    }));
    const banners=view.banners.filter(b=>b.active).map(b=>[
      b.image,b.first,b.second,b.subtitle,b.category,b.button,b.alt,b.sky,b.accent
    ]);
    return structuredClone({storeConfig,feelTypes,categories,revision,products,banners});
  }
};
get('manage').onclick=()=>show('manage');
get('front').onclick=()=>show('front');
get('reset').onclick=()=>get('confirm').showModal();
get('confirm').onclose=()=>{
  if(get('confirm').returnValue!=='yes')return;
  for(const name of Object.keys(frames)){
    frames[name].remove();
    delete frames[name];
  }
  for(const url of photos)URL.revokeObjectURL(url);
  photos.clear();
  state=structuredClone(original);
  get('confirm').returnValue='';
  show('front');
  get('front').focus();
};
const t=islandLanguage.t;
const originalURL=get('address').value;
const pageURL=new URL('./',location.href);
const localPreview=['localhost','127.0.0.1','[::1]'].includes(pageURL.hostname);

function renderToolbar(){
  const text={
    mode:t('体验版','Demo','تجربة'),
    hint:t('修改仅在本页生效，刷新后重置','Refresh to reset your changes','تُلغى التغييرات عند تحديث الصفحة'),
    'front-label':t('店铺前台','Store','المتجر'),
    'manage-label':t('管理后台','Admin','الإدارة'),
    'share-label':t('分享','Share','مشاركة'),
    'reset-label':t('重置体验','Reset','إعادة ضبط'),
    'locale-label':t('简体中文','English','العربية'),
    'reset-title':t('恢复初始体验？','Reset the demo?','إعادة ضبط التجربة؟'),
    'reset-note':t('本页修改的商品、宣传图、收藏和购物袋都会重置。正式店铺不会受到影响。',
      'This clears your changes to products, banners, favorites and the bag in this tab. The live store stays unchanged.',
      'ستُلغى تغييراتك على المنتجات واللافتات والمفضلة وحقيبة التسوق في هذه الصفحة فقط. لن يتأثر المتجر الفعلي.'),
    cancel:t('取消','Cancel','إلغاء'),
    restore:t('恢复初始状态','Reset demo','إعادة الضبط'),
    'share-title':localPreview ? t('分享原版在线体验站','Share the original demo','مشاركة التجربة الأصلية')
      : t('分享捏捏岛体验版','Share Nini Island','شارك تجربة جزيرة نيني'),
    'share-note':localPreview ? t('本地修改只在这台电脑上可见。下面的链接和二维码会打开原版在线体验站。',
      'The link and QR code open the original demo. Your local edits stay on this computer.',
      'يفتح الرابط والرمز التجربة الأصلية. تبقى تعديلاتك المحلية على هذا الكمبيوتر فقط.')
      : t('每个人都从初始店铺开始体验，互不影响。','Everyone gets a fresh copy of the demo. Your changes stay in this tab.',
      'يبدأ كل زائر بتجربة مستقلة. تبقى تغييراتك في هذه الصفحة فقط.'),
    copy:t('复制体验链接','Copy demo link','نسخ رابط التجربة')
  };
  for(const [id,label] of Object.entries(text))get(id).textContent=label;
  document.title=t('捏捏岛 · 商城与商品管理体验版','Nini Island · Store & admin demo','جزيرة نيني · تجربة المتجر والإدارة');
  get('views').setAttribute('aria-label',t('切换体验','Switch view','تبديل العرض'));
  for(const id of ['reset','share']){
    const label=id==='reset' ? t('重置体验','Reset demo','إعادة ضبط التجربة') : t('分享体验','Share demo','مشاركة التجربة');
    get(id).title=label;
    get(id).setAttribute('aria-label',label);
  }
  get('close').setAttribute('aria-label',t('关闭分享','Close sharing','إغلاق المشاركة'));
  get('address').setAttribute('aria-label',t('体验链接','Demo link','رابط التجربة'));
  const target=new URL(localPreview?originalURL:pageURL.href);
  const qr=get('qr');
  qr.hidden=target.href!==originalURL;
  const lang=islandLanguage.lang;
  target.searchParams.set('lang',lang);
  if(!qr.hidden)qr.src='./assets/share'+(lang==='zh'?'':'-'+lang)+'.png';
  qr.alt=t('捏捏岛在线体验二维码','QR code for the Nini Island demo','رمز الاستجابة السريعة لتجربة جزيرة نيني');
  get('address').value=target.href;
  for(const [name,frame] of Object.entries(frames)){
    frame.title=text[name+'-label'];
    frame.contentWindow.onDemoLanguageChange?.();
  }
}
let warningTimer;
function canChange(){
  if(!frames.manage?.contentDocument?.querySelector('dialog[open]'))return true;
  const warning=get('lang-warning');
  warning.textContent=t('请先在管理后台保存或取消编辑，再切换语言。','Save or cancel your edits in Admin before switching languages.','احفظ تعديلاتك أو ألغِها في الإدارة قبل تغيير اللغة.');
  warning.hidden=false;
  clearTimeout(warningTimer);
  warningTimer=setTimeout(()=>{warning.hidden=true},4200);
  return false;
}

get('share').onclick=()=>{
  get('copied').textContent='';
  get('sharing').showModal();
};
get('close').onclick=()=>get('sharing').close();
get('address').onclick=e=>e.target.select();
get('copy').onclick=async()=>{
  const input=get('address');
  try{
    await navigator.clipboard.writeText(input.value);
    get('copied').textContent=t('链接已复制','Link copied','تم نسخ الرابط');
  }catch{
    input.focus();
    input.select();
    get('copied').textContent=t('请手动复制上方链接','Copy the selected link above.','انسخ الرابط المحدد أعلاه.');
  }
};
islandLanguage.bind(renderToolbar,canChange);
show('front');
