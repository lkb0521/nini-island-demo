/* Local-only image editor. Resolve with the cropped image Blob or null on cancel. */
(() => {
  'use strict';
  const types = { product: [1000, 1000], banner: [2100, 700] };
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  let busy = false;

  async function decode(file) {
    if (!(file instanceof Blob) || !file.size) throw new Error(t("请选择一张有效的图片。","Choose a valid image.","اختر صورة صالحة.","Elige una imagen válida.","Choisissez une image valide."));
    if (file.size > 15 * 1024 * 1024) throw new Error(t("图片超过 15 MB，请压缩后再试。","Compress the image to 15 MB or less and try again.","اضغط الصورة إلى 15 ميغابايت أو أقل ثم حاول مجددًا.","Comprime la imagen a 15 MB o menos y vuelve a intentarlo.","Compressez l’image à 15 Mo ou moins et réessayez."));
    const sig = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const matches = (...bytes) => bytes.every((b, i) => sig[i] === b);
    const type = matches(255, 216, 255) ? 'image/jpeg'
      : matches(137, 80, 78, 71, 13, 10, 26, 10) ? 'image/png'
      : matches(82, 73, 70, 70) && String.fromCharCode(...sig.slice(8)) === 'WEBP' ? 'image/webp' : '';
    if (!type) throw new Error(t("请使用 JPG、PNG 或 WebP 格式的图片。","Use a JPG, PNG or WebP image.","اختر صورة بصيغة JPG أو PNG أو WebP.","Usa una imagen JPG, PNG o WebP.","Utilisez une image JPG, PNG ou WebP."));
    try {
      const source = file.slice(0, file.size, type);
      if (window.createImageBitmap) return await createImageBitmap(source);
      const url = URL.createObjectURL(source);
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        return image;
      } finally {
        URL.revokeObjectURL(url);
      }
    } catch {
      throw new Error(t("无法读取这张图片，请检查文件是否完整或换一张图片。","Cannot read the file. Check it or choose another image.","تعذرت قراءة الملف. تحقق منه أو اختر صورة أخرى.","No se puede leer el archivo. Revísalo o elige otra imagen.","Impossible de lire le fichier. Vérifiez-le ou choisissez une autre image."));
    }
  }

  async function encode(canvas) {
    let mime = 'image/webp';
    for (const quality of [0.94, 0.86, 0.75, 0.6]) {
      let blob = await new Promise(resolve => canvas.toBlob(resolve, mime, quality));
      if (!blob || blob.type !== mime) {
        // Some Safari versions decode WebP but can only encode PNG or JPEG.
        mime = 'image/jpeg';
        const ctx = canvas.getContext('2d');
        ctx.save();
        ctx.globalCompositeOperation = 'destination-over';
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
        blob = await new Promise(resolve => canvas.toBlob(resolve, mime, quality));
        if (!blob || blob.type !== mime) throw new Error(t("浏览器无法导出图片，请换用新版浏览器。","This browser cannot export the image. Try a newer version.","لا يمكن لهذا المتصفح تصدير الصورة. جرّب إصدارًا أحدث.","Este navegador no puede exportar la imagen. Prueba una versión más reciente.","Ce navigateur ne peut pas exporter l’image. Essayez une version plus récente."));
      }
      if (blob.size > 0 && blob.size < 3000000) return blob;
    }
    throw new Error(t("裁切后仍超过 3 MB，请换一张背景更简单的图片。","The cropped image exceeds 3 MB. Try a simpler background.","يتجاوز حجم الصورة بعد الاقتصاص 3 ميغابايت. جرّب صورة بخلفية أبسط.","La imagen recortada supera los 3 MB. Prueba con un fondo más sencillo.","L’image recadrée dépasse 3 Mo. Essayez un arrière-plan plus simple."));
  }

  function editor(image, kind) {
    const [width, height] = types[kind];
    const banner = kind === 'banner';
    const title = banner ? t("裁剪首页宣传图","Crop banner","اقتصاص اللافتة","Recortar banner","Recadrer la bannière") : t("裁剪商品图","Crop product image","اقتصاص صورة المنتج","Recortar imagen del producto","Recadrer l’image du produit");
    const icon = path => `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
    const dialog = document.createElement('dialog');
    dialog.className = 'crop-modal crop-' + kind;
    dialog.setAttribute('aria-label', title);
    dialog.innerHTML = `
      <div class="crop-head">
        <div class="crop-symbol">${icon('M6 3v13a2 2 0 0 0 2 2h13M3 6h13a2 2 0 0 1 2 2v13')}</div>
        <div><h2 class="crop-title">${title}</h2><div class="crop-spec">${banner ? t("3∶1 横幅","3:1 banner","لافتة 3:1","Banner 3:1","Bannière 3:1") : t("1∶1 方图","1:1 square","مربع 1:1","Cuadrado 1:1","Carré 1:1")} · <bdi dir="ltr">${width} × ${height} px</bdi></div></div>
        <button class="crop-close" type="button" aria-label="${t("关闭裁剪","Close crop tool","إغلاق أداة الاقتصاص","Cerrar la herramienta de recorte","Fermer l’outil de recadrage")}">${icon('M6 6l12 12M6 18L18 6')}</button>
      </div>
      <div class="crop-content">
        <div class="crop-frame">
          <canvas class="crop-canvas" width="${width}" height="${height}" tabindex="0" autofocus aria-label="${t("裁剪预览，可拖动图片或用方向键移动","Crop preview. Drag or use the arrow keys to move the image.","معاينة الاقتصاص. اسحب الصورة أو استخدم مفاتيح الأسهم لتحريكها.","Vista previa del recorte. Arrastra la imagen o usa las flechas del teclado para moverla.","Aperçu du recadrage. Faites glisser l’image ou utilisez les flèches du clavier pour la déplacer.")}"></canvas>
          ${banner ? `<div class="crop-guides" aria-hidden="true">
            <span class="crop-caption">${t("文案区","Text area","منطقة النص","Zona de texto","Zone de texte")}</span><span class="crop-phone">${t("手机显示区","Mobile view","عرض الهاتف","Vista móvil","Vue mobile")}</span>
          </div>` : ''}
        </div>
        <div class="crop-hint">
          <span>${t("拖动图片或用方向键微调","Drag the image or use the arrow keys","اسحب الصورة أو استخدم مفاتيح الأسهم","Arrastra la imagen o usa las flechas del teclado","Faites glisser l’image ou utilisez les flèches du clavier")}</span>
          ${banner ? `<label class="crop-guide-label"><input class="crop-toggle" type="checkbox" checked>${t("显示辅助线","Show guides","إظهار الأدلة","Mostrar guías","Afficher les repères")}</label>` : ''}
        </div>
        <div class="crop-tools">
          <div class="crop-zoom">
            <button class="crop-minus" type="button" aria-label="${t("缩小","Zoom out","تصغير","Alejar","Réduire")}">${icon('M5 12h14')}</button>
            <input class="crop-range" type="range" min="100" max="500" value="100" step="1" aria-label="${t("缩放图片","Zoom","حجم الصورة","Zoom","Zoom")}">
            <button class="crop-plus" type="button" aria-label="${t("放大","Zoom in","تكبير","Acercar","Agrandir")}">${icon('M5 12h14M12 5v14')}</button>
            <output class="crop-percent">100%</output>
          </div>
          <button class="crop-turn" type="button" aria-label="${t("顺时针旋转 90 度","Rotate 90° clockwise","تدوير 90 درجة باتجاه عقارب الساعة","Girar 90° en el sentido de las agujas del reloj","Pivoter de 90° dans le sens horaire")}">${icon('M20 11A8 8 0 1 0 18 18M20 4v7h-7')}${t('旋转','Rotate','تدوير',"Girar","Pivoter")}</button>
          <button class="crop-reset" type="button">${t("重置","Reset","إعادة الضبط","Restablecer","Réinitialiser")}</button>
        </div>
        <p class="crop-error" role="alert" hidden></p>
      </div>
      <div class="crop-actions">
        <button type="button" class="crop-cancel">${t("取消","Cancel","إلغاء","Cancelar","Annuler")}</button>
        <button type="button" class="crop-save">${t('应用裁剪','Apply crop','تطبيق القص',"Aplicar recorte","Appliquer")}</button>
      </div>`;
    const get = name => dialog.querySelector('.crop-' + name);
    const canvas = get('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error(t("无法打开裁剪工具，请刷新页面后重试。","Cannot open the crop tool. Refresh the page and try again.","تعذر فتح أداة الاقتصاص. حدّث الصفحة وحاول مجددًا.","No se pudo abrir la herramienta de recorte. Recarga la página y vuelve a intentarlo.","Impossible d’ouvrir l’outil de recadrage. Actualisez la page et réessayez."));

    // All measurements are in the final bitmap's pixels, independent of device width.
    let turns = 0, zoom = 1, x = 0, y = 0;
    let drag = null, frame = 0, saving = false;
    const scale = () => zoom * Math.max(
      width / (turns % 2 ? image.height : image.width),
      height / (turns % 2 ? image.width : image.height)
    );
    function draw() {
      frame = 0;
      const factor = scale();
      const w = image.width * factor, h = image.height * factor;
      const maxX = Math.max(0, ((turns % 2 ? h : w) - width) / 2);
      const maxY = Math.max(0, ((turns % 2 ? w : h) - height) / 2);
      x = clamp(x, -maxX, maxX);
      y = clamp(y, -maxY, maxY);
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.imageSmoothingQuality = 'high';
      ctx.translate(width / 2 + x, height / 2 + y);
      ctx.rotate(turns * Math.PI / 2);
      ctx.drawImage(image, -w / 2, -h / 2, w, h);
      ctx.restore();
    }
    function refresh() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function setZoom(percent) {
      if (saving) return;
      const value = clamp(Math.round(percent), 100, 500);
      const ratio = value / 100 / zoom;
      x *= ratio;
      y *= ratio;
      zoom = value / 100;
      const zoomLabel = value + t('%','%','٪',' %',' %');
      get('percent').textContent = zoomLabel;
      get('range').value = value;
      get('range').setAttribute('aria-valuetext', zoomLabel);
      get('minus').disabled = value === 100;
      get('plus').disabled = value === 500;
      refresh();
    }

    canvas.onpointerdown = event => {
      if (saving || !event.isPrimary || event.button !== 0) return;
      canvas.setPointerCapture(event.pointerId);
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    };
    canvas.onpointermove = event => {
      if (saving || drag?.id !== event.pointerId) return;
      const ratio = width / canvas.getBoundingClientRect().width;
      x += (event.clientX - drag.x) * ratio;
      y += (event.clientY - drag.y) * ratio;
      drag.x = event.clientX;
      drag.y = event.clientY;
      refresh();
    };
    canvas.onlostpointercapture = () => { drag = null; };
    canvas.onkeydown = event => {
      const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
      if (saving || !direction) return;
      event.preventDefault();
      const step = event.shiftKey ? 20 : 2;
      x += direction[0] * step;
      y += direction[1] * step;
      refresh();
    };
    get('range').oninput = e => setZoom(e.target.valueAsNumber);
    get('minus').onclick = () => setZoom(zoom * 100 - 10);
    get('plus').onclick = () => setZoom(zoom * 100 + 10);
    get('turn').onclick = () => {
      const oldScale = scale();
      turns = (turns + 1) % 4;
      const ratio = scale() / oldScale;
      [x, y] = [-y * ratio, x * ratio];
      refresh();
    };
    get('reset').onclick = () => {
      x = y = turns = 0;
      setZoom(100);
    };
    if (banner) get('toggle').onchange = e => { get('guides').hidden = !e.target.checked; };

    return new Promise((resolve, reject) => {
      let result = null;
      function cleanUp() {
        cancelAnimationFrame(frame);
        dialog.remove();
        canvas.width = 0;
      }
      dialog.onclose = () => {
        cleanUp();
        resolve(result);
      };
      dialog.oncancel = e => e.stopPropagation();
      dialog.onkeydown = e => { if (e.key === 'Escape') e.stopPropagation(); };
      get('close').onclick = get('cancel').onclick = () => dialog.close();
      get('save').onclick = async () => {
        if (saving) return;
        saving = true;
        get('error').hidden = true;
        get('save').disabled = true;
        get('save').textContent = t("处理中…","Processing…","جارٍ المعالجة…","Procesando…","Traitement…");
        get('tools').inert = true;
        try {
          cancelAnimationFrame(frame);
          draw();
          const blob = await encode(canvas);
          if (!dialog.open) return;
          result = blob;
          dialog.close();
        } catch (error) {
          if (!dialog.open) return;
          get('error').textContent = error.message || t("图片处理失败，请重试。","Cannot process the image. Try again.","تعذرت معالجة الصورة. حاول مجددًا.","No se pudo procesar la imagen. Vuelve a intentarlo.","Impossible de traiter l’image. Réessayez.");
          get('error').hidden = false;
          get('error').scrollIntoView({ block: 'nearest' });
          get('tools').inert = false;
          get('save').disabled = false;
          get('save').textContent = t("应用裁剪","Apply crop","تطبيق القص","Aplicar recorte","Appliquer");
          saving = false;
        }
      };
      try {
        document.body.append(dialog);
        draw();
        setZoom(100);
        dialog.showModal();
      } catch {
        cleanUp();
        reject(new Error(t("无法打开裁剪工具，请使用新版浏览器重试。","Cannot open the crop tool. Try a newer browser.","تعذر فتح أداة الاقتصاص. جرّب متصفحًا أحدث.","No se pudo abrir la herramienta de recorte. Prueba con un navegador más reciente.","Impossible d’ouvrir l’outil de recadrage. Essayez un navigateur plus récent.")));
      }
    });
  }

  window.editImage = async (file, kind) => {
    if (kind !== 'product' && kind !== 'banner') throw new Error(t("请选择商品图或首页宣传图。","Choose a product image or banner.","اختر صورة منتج أو لافتة.","Elige una imagen de producto o un banner.","Choisissez une image de produit ou une bannière."));
    if (busy) throw new Error(t("请先完成当前图片的裁剪。","Finish cropping the current image first.","أكمل اقتصاص الصورة الحالية أولًا.","Primero termina de recortar la imagen actual.","Terminez d’abord le recadrage de l’image en cours."));
    busy = true;
    let image;
    try {
      image = await decode(file);
      return await editor(image, kind);
    } finally {
      image?.close?.();
      busy = false;
    }
  };
})();
