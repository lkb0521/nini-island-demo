'use strict';

// Only a language preference is stored. Catalog changes follow the store's own lifecycle.
const islandLanguage = (() => {
  // Translation arguments use this order in all views.
  const supported = ['zh', 'en', 'ar', 'es', 'fr'];
  const url = new URL(location.href);
  const urlLanguage = url.searchParams.get('lang');
  const key = 'nini.language';
  const usd = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
  function money(amount) {
    const display = usd.format(Math.round(amount * 100) / 100);
    return current === 'ar' ? '\u2066' + display + '\u2069' : display;
  }
  let preference;
  try { preference = localStorage.getItem(key); } catch {}
  let current = [urlLanguage, preference, 'zh'].find(lang => supported.includes(lang));
  if (supported.includes(urlLanguage)) {
    try { localStorage.setItem(key, current); } catch {}
  }
  const t = (...labels) => labels[supported.indexOf(current)] ?? labels[1] ?? labels[0];

  function bind(render, canChange = () => true) {
    const select = document.getElementById('language');
    function update() {
      document.documentElement.lang = current === 'zh' ? 'zh-CN' : current;
      document.documentElement.dir = current === 'ar' ? 'rtl' : 'ltr';
      select.value = current;
      select.title = t('切换语言','Change language','تغيير اللغة','Cambiar idioma','Changer de langue');
      select.setAttribute('aria-label', t('语言','Language','اللغة','Idioma','Langue'));
      render();
    }
    select.onchange = () => {
      if (!supported.includes(select.value) || !canChange() || document.querySelector('dialog[open]')) {
        select.value = current;
        return;
      }
      current = select.value;
      try { localStorage.setItem(key, current); } catch {}
      const address = new URL(location.href);
      if (address.searchParams.has('lang')) {
        address.searchParams.set('lang', current);
        history.replaceState(history.state, '', address.href);
      }
      update();
    };
    update();
  }

  // The static demo uses original. The live store bundles the same default fields at build time.
  // Match individual fields so a merchant's custom copy always wins over the built-in examples.
  function catalog(raw) {
    const translated = structuredClone(raw);
    if (current === 'zh') return translated;
    const copy = catalogLocales[current];
    const base = typeof original === 'undefined' ? catalogOriginal : original;
    translated.categories = {...translated.categories, ...copy.categories};
    translated.feelTypes.forEach((pair,i) => {
      if (copy.feelTypes[i]) [pair[0],pair[1]] = copy.feelTypes[i];
    });
    for (const group of ['products','banners']) {
      const defaults = new Map(base[group].map(item => [item.id,item]));
      translated[group].forEach((item,index) => {
        const tuple = Array.isArray(item);
        const id = tuple ? raw.bannerIds[index] : item.id;
        const source = defaults.get(id);
        const text = copy[group][id];
        if (!source || !text) return;
        for (const [field, value] of Object.entries(text)) {
          const at = tuple ? {first:1,second:2,subtitle:3,button:5,alt:6}[field] : field;
          if (item[at] === source[field]) item[at] = value;
        }
      });
    }
    return translated;
  }

  // Merge an edited form into the original language. Saving a price, image or status
  // must never replace the original item names and descriptions with their displayed translations.
  function canonical(raw, products, banners) {
    const result = structuredClone({products,banners});
    if (current === 'zh') return result;
    const visible = catalog(raw);
    for (const group of ['products','banners']) {
      const index = new Map(raw[group].map((item,i) => [item.id,i]));
      for (const edited of result[group]) {
        const i = index.get(edited.id);
        if (i === undefined) continue;
        for (const field of Object.keys(catalogLocales[current][group][edited.id] || {})) {
          if (edited[field] === visible[group][i][field]) edited[field] = raw[group][i][field];
        }
      }
    }
    return result;
  }

  return { get lang(){ return current; }, t, money, bind, catalog, canonical };
})();
