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
  show,
  photo(blob){
    const url=URL.createObjectURL(blob);
    photos.add(url);
    return url;
  },
  read(){return structuredClone(state)},
  save(products,banners){
    state={...state,products:structuredClone(products),banners:structuredClone(banners),
      revision:state.revision+1,updatedAt:Date.now()};
    return structuredClone(state);
  },
  live(){
    const {storeConfig,feelTypes,categories,revision}=state;
    const products=state.products.filter(p=>p.active).map(p=>({
      ...p,originalPrice:p.price,price:Math.round(Math.round(p.price*100)*Math.round(p.discount*10)/100)/100
    }));
    const banners=state.banners.filter(b=>b.active).map(b=>[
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
// The bundled QR belongs to the original public demo. Only display it with that URL.
const originalURL=get('address').value;
const pageURL=new URL('./',location.href);
const localPreview=['localhost','127.0.0.1','[::1]'].includes(pageURL.hostname);
if(localPreview){
  get('share-title').textContent='分享原版在线体验站';
  get('share-note').textContent='本地修改只在这台电脑上可见。下面的链接和二维码会打开原版在线体验站。';
}else if(pageURL.href!==originalURL){
  get('address').value=pageURL.href;
  get('qr').hidden=true;
  get('share-note').textContent='复制当前网站的链接，其他人将从默认商品开始体验。';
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
    get('copied').textContent='已复制，可以发给客户了';
  }catch{
    input.focus();
    input.select();
    get('copied').textContent='请手动复制上方链接';
  }
};
show('front');
