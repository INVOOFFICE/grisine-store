
    const phoneNumber = '212630230803';
    const form = document.getElementById('orderForm');
    const orderButton = document.getElementById('orderButton');
    const feedback = document.createElement('p');
    feedback.className = 'order-feedback';
    feedback.setAttribute('role', 'status');
    feedback.hidden = true;
    orderButton.insertAdjacentElement('afterend', feedback);
    let opening = false, navigationTimer = null, resetTimer = null;
    function showFeedback(text, error = false) {
      feedback.textContent = text;
      feedback.classList.toggle('is-error', error);
      feedback.hidden = !text;
    }
    function resetOrderButton() {
      clearTimeout(navigationTimer); clearTimeout(resetTimer);
      opening = false;
      orderButton.disabled = false;
      orderButton.classList.remove('is-opening');
      orderButton.removeAttribute('aria-busy');
      showFeedback('');
      updatePack();
    }
    form.addEventListener('invalid', e => {
      if (e.target.matches('.field input')) e.target.classList.add('is-invalid');
      showFeedback('عافاك تأكد من المعلومات المطلوبة.', true);
    }, true);
    form.addEventListener('input', e => {
      if (e.target.matches('.field input') && e.target.validity.valid) e.target.classList.remove('is-invalid');
      if (feedback.classList.contains('is-error')) showFeedback('');
    });
    const packs = Object.freeze({3:{quantity:3,price:130,saving:0},6:{quantity:6,price:230,saving:30},9:{quantity:9,price:320,saving:70}});
    function selectedPack(){ return packs[form.elements.pack.value] || packs[3]; }
    function updatePack(){
      const pack = selectedPack();
      const price = pack.price + ' DH';
      document.getElementById('heroPrice').textContent = price;
      document.getElementById('heroPack').textContent = 'باك ' + pack.quantity + ' قطع';
      document.getElementById('heroButton').textContent = 'أكمل الطلب · ' + price;
      document.getElementById('summaryPack').textContent = pack.quantity + ' بوكسرات';
      document.getElementById('summarySize').textContent = form.elements.size.value;
      document.getElementById('summaryTotal').textContent = price;
      const saving = document.getElementById('summarySaving');
      saving.hidden = !pack.saving;
      saving.textContent = pack.saving ? 'التوفير: ' + pack.saving + ' درهم' : '';
      if (!opening) orderButton.textContent = 'اطلب عبر WhatsApp · ' + price;
    }
    form.addEventListener('change',e=>{updatePack();if(e.target.name==='pack')window.storeTrack?.('SelectPack',{content_ids:['pack-'+selectedPack().quantity],value:selectedPack().price,currency:'MAD'},true);});
    updatePack();
    window.addEventListener('pageshow',resetOrderButton);
    form.addEventListener('submit', function(e){
      e.preventDefault();
      if(opening || !form.reportValidity()) return;
      const pack = selectedPack();
      const order = {
        product:'بوكسرات رجالية', pack:pack.quantity, quantity:pack.quantity,
        size:form.elements.size.value, total:pack.price, currency:'MAD',
        shipping:0, payment:'cash_on_delivery', savings:pack.saving,
        name:form.elements.name.value.trim(), phone:form.elements.phone.value.trim(), city:form.elements.city.value.trim()
      };
      if(!order.name || !order.phone || !order.city){
        showFeedback('عافاك عمّر جميع المعلومات.', true);
        const field = form.elements[!order.name?'name':!order.phone?'phone':'city'];
        field.classList.add('is-invalid'); field.focus(); return;
      }
      const message = [
        'السلام عليكم، بغيت نطلب من GRISINE:',
        'المنتوج: ' + order.product,
        'الباك: ' + order.pack + ' قطع',
        'المقاس: ' + order.size,
        'الثمن الإجمالي: ' + order.total + ' DH',
        order.savings ? 'التوفير: ' + order.savings + ' DH' : '',
        'التوصيل: مجاني',
        'طريقة الأداء: الدفع عند الاستلام',
        'الاسم الكامل: ' + order.name,
        'رقم الهاتف: ' + order.phone,
        'المدينة: ' + order.city
      ].filter(Boolean).join('\n');
      const url = 'https://wa.me/' + phoneNumber + '?text=' + encodeURIComponent(message);
      opening = true;
      orderButton.disabled = true;
      orderButton.classList.add('is-opening');
      orderButton.setAttribute('aria-busy','true');
      orderButton.textContent = 'جاري فتح واتساب…';
      showFeedback('غادي يتحل واتساب باش ترسل طلبك.');
      // Tracking must never prevent the customer from ordering.
      try { window.storeTrack?.('Contact',{content_ids:['pack-'+order.pack],value:order.total,currency:'MAD'}); } catch (_) {}
      navigationTimer = setTimeout(() => {
        resetTimer = setTimeout(resetOrderButton, 4000);
        window.location.assign(url);
      }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220);
    });
  

  (() => {
    const gallery=document.getElementById('productGallery'),stage=document.getElementById('galleryStage');
    const main=document.getElementById('galleryMain'), imageButton=document.getElementById('galleryImageButton');
    const thumbs=[...gallery.querySelectorAll('.gallery-thumb')], counter=document.getElementById('galleryCounter');
    const play=document.getElementById('galleryPlay'),zoom=document.getElementById('galleryZoom');
    let current=0, timer=null, running=!window.matchMedia('(prefers-reduced-motion: reduce)').matches, zoomed=false;
    let start=null, suppressClick=false;
    function setZoom(value){
      zoomed=value; stage.classList.toggle('is-zoomed',value);
      main.style.transformOrigin='50% 50%';
      [imageButton,zoom].forEach(b=>{b.setAttribute('aria-pressed',String(value));b.setAttribute('aria-label',value?'تصغير الصورة':'تكبير الصورة');});
      zoom.textContent=value?'−':'+';
    }
    function show(index){
      current=(index+thumbs.length)%thumbs.length; setZoom(false);
      const photo=thumbs[current].querySelector('img');
      main.src=photo.dataset.full || photo.src;main.alt=photo.alt;
      thumbs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
      counter.textContent=(current+1)+' / '+thumbs.length;
    }
    function syncPlay(){
      clearInterval(timer);timer=null;
      play.textContent=running?'Ⅱ':'▶';
      play.setAttribute('aria-label',running?'إيقاف العرض التلقائي':'تشغيل العرض التلقائي');
      counter.setAttribute('aria-live',running?'off':'polite');
      if(running&&!document.hidden)timer=setInterval(()=>{if(!gallery.matches(':hover')&&!gallery.contains(document.activeElement))show(current+1);},4500);
    }
    function pause(){running=false;syncPlay();}
    function manual(i){pause();show(i);}
    function toggleZoom(){pause();setZoom(!zoomed);}
    thumbs.forEach((b,i)=>b.addEventListener('click',()=>manual(i)));
    document.getElementById('galleryPrev').addEventListener('click',()=>manual(current-1));
    document.getElementById('galleryNext').addEventListener('click',()=>manual(current+1));
    play.addEventListener('click',()=>{running=!running;setZoom(false);syncPlay();play.blur();});
    zoom.addEventListener('click',toggleZoom);
    imageButton.addEventListener('click',()=>{if(!suppressClick)toggleZoom();suppressClick=false;});
    gallery.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();manual(current+(e.key==='ArrowRight'?1:-1));}else if(e.key==='Escape')setZoom(false);});
    stage.addEventListener('pointerdown',e=>{if(e.pointerType==='touch' && e.target.closest('.gallery-image-button'))start={x:e.clientX,y:e.clientY};});
    stage.addEventListener('pointerup',e=>{if(start){const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3){suppressClick=true;manual(current+(dx<0?1:-1));setTimeout(()=>suppressClick=false,350);}}});
    stage.addEventListener('pointercancel',()=>start=null);
    stage.addEventListener('pointermove',e=>{if(zoomed&&e.pointerType==='mouse'){const r=stage.getBoundingClientRect();main.style.transformOrigin=((e.clientX-r.left)/r.width*100)+'% '+((e.clientY-r.top)/r.height*100)+'%';}});
    document.addEventListener('visibilitychange',syncPlay);
    syncPlay();
  })();
  
 document.querySelectorAll('[data-open-legal]').forEach(a=>a.addEventListener('click',()=>document.getElementById('privacy').open=true));
