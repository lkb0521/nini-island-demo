import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { runInNewContext, Script } from 'node:vm';

const base = new URL('../public/', import.meta.url);
const read = file => readFileSync(new URL(file, base), 'utf8');

function openDemo(href='http://127.0.0.1:4173/') {
  const nodes = {};
  const el = () => ({focus(){}, remove(){}, setAttribute(){}, appendChild(){}, contentWindow:{}});
  for (const [,id] of read('index.html').matchAll(/ id="([^"]+)"/g)) nodes[id]=el();
  nodes.address.value=read('index.html').match(/id="address"[^>]*value="([^"]+)"/)[1];
  const document={documentElement:{},createElement: el, getElementById: id => nodes[id],querySelector:()=>null};
  const window={};
  runInNewContext(['seed.js','catalog-locales.js','language.js','demo.js'].map(read).join('\n'), {window,document,structuredClone,URL,location:{href},history:{replaceState(){}}});
  return {demo:window.demo, nodes};
}

test('local script syntax and relative assets', () => {
  for(const js of ['front/messages.js','front/shop.js','manage/admin.js','manage/crop.js']) new Script(read(js),{filename:js});
  for(const file of ['index.html','front/index.html','manage/index.html','demo.css','front/style.css','manage/admin.css','manage/crop.css']){
    for(const match of read(file).matchAll(/(?:src="|href="|url\()([^")#]+)[")]/g)){
      const path=match[1];
      assert.ok(!path.startsWith('/'),path);
      assert.ok(statSync(new URL(path,new URL(file,base))).isFile(),path);
    }
  }
  const {products,banners}=openDemo().demo.read();
  assert.ok(products.length && banners.some(b=>b.active));
  assert.equal(new Set(products.map(p=>p.id)).size,products.length);
  for(const item of [...products,...banners]){
    assert.ok(statSync(new URL(item.image,new URL('front/',base))).size>0);
  }
});

test('discount precision, publishing status and tab isolation', () => {
  const {demo}=openDemo(), another=openDemo().demo;
  const state=demo.read(), p=state.products[0];
  const before=another.read().products[0].price;
  Object.assign(p,{active:true, price:49, discount:8.5});
  demo.save(state.products,state.banners);
  assert.equal(demo.live().products.find(x=>x.id===p.id).price,41.65);
  assert.equal(another.read().products[0].price,before);
  assert.equal(another.live().revision,0);
  p.active=false;
  demo.save(state.products,state.banners);
  assert.ok(!demo.live().products.find(x=>x.id===p.id));
  p.active=true;
  demo.save(state.products,state.banners);
  assert.ok(demo.live().products.find(x=>x.id===p.id));
});

test('banner visibility and reset', () => {
  const {demo,nodes}=openDemo(), original=demo.live(), {products,banners}=demo.read();
  banners[0].first='新主题';
  banners[0].active=true;
  demo.save(products,banners);
  assert.equal(demo.live().banners[0][1],'新主题');
  banners[0].active=false;
  demo.save(products,banners);
  assert.ok(!demo.live().banners.some(b=>b[1]==='新主题'));
  nodes.confirm.returnValue='yes';
  nodes.confirm.onclose();
  assert.deepEqual(demo.live(),original);
});

test('sharing from a custom base URL', () => {
  const {nodes}=openDemo('https://example.com/nini-island-demo/index.html');
  assert.equal(nodes.address.value,'https://example.com/nini-island-demo/?lang=zh');
  assert.equal(nodes.qr.hidden,true);
});

test('language changes preserve edits, translate defaults and keep USD prices',()=>{
  const {demo,nodes}=openDemo('https://nini-island-demo.proudserval32.chatgpt.site/?lang=en');
  const view=demo.read();
  assert.equal(view.products[0].name,'Strawberry Mochi Cat');
  assert.equal(demo.money(view.products[0].price),'$49.00');
  assert.equal(view.storeConfig.currency,'USD');
  assert.equal(nodes.address.value,'https://nini-island-demo.proudserval32.chatgpt.site/?lang=en');
  assert.match(nodes.qr.src,/share-en.png/);
  view.products[0].discount=8.5;
  view.products[1].name='My own title';
  view.banners.reverse();
  demo.save(view.products,view.banners);
  nodes.language.value='ar';
  nodes.language.onchange();
  assert.equal(demo.live().products[0].name,'قطة الموتشي بالفراولة');
  assert.equal(demo.live().products[1].name,'My own title');
  assert.equal(demo.live().products[0].price,41.65);
  assert.match(demo.money(41.65),/\$41\.65/);
  assert.match(nodes.qr.src,/share-ar.png/);
  nodes.language.value='zh';
  nodes.language.onchange();
  assert.equal(nodes.address.value,'https://nini-island-demo.proudserval32.chatgpt.site/?lang=zh');
  assert.match(nodes.qr.src,/share\.png/);
  assert.equal(demo.live().products[0].name,'草莓糯米喵');
  assert.equal(demo.live().products[1].name,'My own title');
  assert.equal(demo.live().banners[0][1],'拉一拉，');
});

test('Spanish and French links localize both views and QR sharing without losing edits', () => {
  const url='https://nini-island-demo.proudserval32.chatgpt.site/';
  const {demo,nodes}=openDemo(url+'?lang=es');
  const es=demo.read();
  assert.equal(es.products[0].name,'Gatito mochi de fresa');
  assert.equal(nodes['front-label'].textContent,'Tienda');
  assert.equal(nodes.address.value,url+'?lang=es');
  assert.match(nodes.qr.src,/share-es\.png$/);
  assert.ok(statSync(new URL(nodes.qr.src,base)).size>0);
  es.products[0].discount=8.5;
  es.products[1].name='Café con leche';
  es.banners[2].button='Mi colección';
  demo.save(es.products,es.banners);
  nodes.language.value='fr';
  nodes.language.onchange();
  const fr=demo.live();
  assert.equal(fr.products[0].name,'Chat mochi à la fraise');
  assert.equal(fr.products[1].name,'Café con leche');
  assert.equal(fr.banners[2][5],'Mi colección');
  assert.equal(demo.money(fr.products[0].price),'$41.65');
  assert.equal(nodes['front-label'].textContent,'Boutique');
  assert.equal(nodes.address.value,url+'?lang=fr');
  assert.match(nodes.qr.src,/share-fr\.png$/);
  assert.ok(statSync(new URL(nodes.qr.src,base)).size>0);
  assert.equal(openDemo(nodes.address.value).demo.lang,'fr');
});

test('all five storefront translations preserve message placeholders', () => {
  const rows=runInNewContext(read('front/messages.js')+'\nshopMessages');
  const slots=text=>(text.match(/\{\d+\}/g)||[]).sort();
  for (const [key,row] of Object.entries(rows)) {
    assert.equal(row.length,5,key);
    for (const text of row) {
      assert.ok(text?.trim(),key);
      assert.deepEqual(slots(text),slots(row[0]),key);
    }
  }
});
