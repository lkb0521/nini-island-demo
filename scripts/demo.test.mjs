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
  const document={createElement: el, getElementById: id => nodes[id]};
  const window={};
  runInNewContext(read('seed.js')+'\n'+read('demo.js'), {window,document,structuredClone,URL,location:{href}});
  return {demo:window.demo, nodes};
}

test('local script syntax and relative assets', () => {
  for(const js of ['front/shop.js','manage/admin.js','manage/crop.js']) new Script(read(js),{filename:js});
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
  assert.equal(nodes.address.value,'https://example.com/nini-island-demo/');
  assert.equal(nodes.qr.hidden,true);
});
