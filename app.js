document.addEventListener('DOMContentLoaded', () => {

  /* ══ CUSTOM CURSOR ══ */
  const cur  = document.createElement('div'); cur.className = 'cursor';
  const ring = document.createElement('div'); ring.className = 'cursor-ring';
  document.body.append(cur, ring);
  let mx = 0, my = 0, rx = 0, ry = 0;
  let cursorActive = false;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cur.style.left = mx+'px'; cur.style.top = my+'px';
    if (!cursorActive) {
      cursorActive = true;
      cur.classList.add('active');
      ring.classList.add('active');
    }
  });
  (function animRing(){ rx += (mx-rx)*.12; ry += (my-ry)*.12; ring.style.left = rx+'px'; ring.style.top = ry+'px'; requestAnimationFrame(animRing); })();
  document.querySelectorAll('a,button,.gitem,.model-card,.harrow').forEach(el => {
    el.addEventListener('mouseenter', () => { cur.classList.add('hover'); ring.classList.add('hover'); });
    el.addEventListener('mouseleave', () => { cur.classList.remove('hover'); ring.classList.remove('hover'); });
  });

  /* Config btn → scroll to contacto */
  const configBtn = document.getElementById('configBtn');
  if (configBtn) configBtn.addEventListener('click', () => { document.getElementById('contacto')?.scrollIntoView({behavior:'smooth'}); });

  /* ══ NAVBAR ══ */
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => navbar.classList.toggle('scrolled', window.scrollY > 50), { passive: true });

  /* ══ MOBILE MENU ══ */
  const menuToggle = document.getElementById('menuToggle');
  const menuClose  = document.getElementById('menuClose');
  const mobileMenu = document.getElementById('mobileMenu');
  const closeMenu  = () => { mobileMenu.classList.remove('open'); menuToggle.classList.remove('open'); document.body.style.overflow=''; };
  menuToggle.addEventListener('click', () => { mobileMenu.classList.add('open'); menuToggle.classList.add('open'); document.body.style.overflow='hidden'; });
  menuClose.addEventListener('click', closeMenu);
  document.querySelectorAll('.mnav-item[data-close]').forEach(l => l.addEventListener('click', closeMenu));

  /* ══ SEARCH ══ */
  const searchOverlay = document.getElementById('searchOverlay');
  const searchInput   = document.getElementById('searchInput');
  document.getElementById('searchToggle').addEventListener('click', () => { searchOverlay.classList.add('open'); setTimeout(()=>searchInput.focus(),200); });
  document.getElementById('searchClose').addEventListener('click', () => searchOverlay.classList.remove('open'));

  /* ══ ESC KEY ══ */
  document.addEventListener('keydown', e => {
    if (e.key==='Escape') { searchOverlay.classList.remove('open'); closeMenu(); closeLightbox(); }
    if (lightbox.classList.contains('open')) { if(e.key==='ArrowLeft') lbStep(-1); if(e.key==='ArrowRight') lbStep(1); }
  });

  /* ══ HERO SLIDER ══ */
  const slides      = Array.from(document.querySelectorAll('.hero-slide'));
  const heroTitle   = document.getElementById('heroTitle');
  const heroEyebrow = document.getElementById('heroEyebrow');
  const heroCurrent = document.getElementById('heroCurrent');
  const heroFill    = document.getElementById('heroFill');
  const heroContent = document.querySelector('.hero-content');
  const INTERVAL    = 6200;
  let cur_s = 0, autoTimer;

  function pad(n){ return n < 10 ? '0'+n : ''+n; }

  function goTo(idx) {
    slides[cur_s].classList.remove('active');
    cur_s = (idx + slides.length) % slides.length;
    slides[cur_s].classList.add('active');
    heroContent.classList.remove('visible');
    setTimeout(() => {
      const s = slides[cur_s];
      const parts = s.dataset.model.split(' ');
      const mid   = Math.ceil(parts.length/2);
      heroTitle.innerHTML   = parts.slice(0,mid).join(' ')+'<br>'+parts.slice(mid).join(' ');
      heroEyebrow.textContent = s.dataset.sub;
      heroCurrent.textContent = pad(cur_s+1);
      heroContent.classList.add('visible');
    }, 180);
    heroFill.style.transition='none'; heroFill.style.width='0%';
    requestAnimationFrame(()=>{ heroFill.style.transition=`width ${INTERVAL}ms linear`; heroFill.style.width='100%'; });
  }

  function startAuto(){ autoTimer = setInterval(()=>goTo(cur_s+1), INTERVAL); }
  function resetAuto(){ clearInterval(autoTimer); startAuto(); }

  document.getElementById('heroPrev').addEventListener('click', () => { goTo(cur_s-1); resetAuto(); });
  document.getElementById('heroNext').addEventListener('click', () => { goTo(cur_s+1); resetAuto(); });

  // Swipe
  let tx=0;
  const heroEl = document.querySelector('.hero');
  heroEl.addEventListener('touchstart', e=>{ tx=e.touches[0].clientX; }, {passive:true});
  heroEl.addEventListener('touchend',   e=>{ const d=tx-e.changedTouches[0].clientX; if(Math.abs(d)>48){ goTo(d>0?cur_s+1:cur_s-1); resetAuto(); } });

  goTo(0); startAuto();

  /* ══ STATS COUNTER ══ */
  const statNums = document.querySelectorAll('.sn');
  let statsDone  = false;
  function animStats(){
    if(statsDone) return;
    const r = document.querySelector('.stats-strip')?.getBoundingClientRect();
    if(r && r.top < window.innerHeight-60){
      statsDone=true;
      statNums.forEach(el=>{
        const target=parseFloat(el.dataset.target), dec=el.classList.contains('decimal');
        const steps=60, dur=1800;
        let s=0;
        const id=setInterval(()=>{
          s++; const v=(target/steps)*s;
          el.textContent = dec ? v.toFixed(1) : Math.floor(v);
          if(s>=steps){ el.textContent=dec?target.toFixed(1):target; clearInterval(id); }
        }, dur/steps);
      });
    }
  }
  window.addEventListener('scroll', animStats, {passive:true}); animStats();

  /* ══ SCROLL REVEAL ══ */
  const revObs = new IntersectionObserver((entries)=>{
    entries.forEach((en,i)=>{
      if(en.isIntersecting){ setTimeout(()=>en.target.classList.add('visible'),i*85); revObs.unobserve(en.target); }
    });
  },{threshold:0.1});
  document.querySelectorAll('.reveal').forEach(el=>revObs.observe(el));

  /* ══ TIMELINE STAGGER ══ */
  const tlObs = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{
      if(en.isIntersecting){
        document.querySelectorAll('.tl-item').forEach((item,i)=>{
          setTimeout(()=>item.classList.add('visible'), i*120);
        });
        tlObs.disconnect();
      }
    });
  },{threshold:0.2});
  const tlSection = document.querySelector('.timeline');
  if(tlSection) tlObs.observe(tlSection);

  /* ══ GALLERY FILTER ══ */
  document.querySelectorAll('.gtab').forEach(tab=>{
    tab.addEventListener('click', ()=>{
      document.querySelectorAll('.gtab').forEach(t=>t.classList.remove('active'));
      tab.classList.add('active');
      const f=tab.dataset.filter;
      document.querySelectorAll('.gcard').forEach(item=>{
        const show = f==='all' || item.dataset.cat===f;
        item.classList.toggle('hidden',!show);
      });
    });
  });

  /* ══ LIGHTBOX ══ */
  const lightbox  = document.getElementById('lightbox');
  const lbImg     = document.getElementById('lbImg');
  const lbCounter = document.getElementById('lbCounter');
  let lbImgs=[], lbIdx=0;

  function openLightbox(idx){
    lbIdx=idx; lbImg.src=lbImgs[idx].src;
    lbCounter.textContent=`${idx+1} / ${lbImgs.length}`;
    lightbox.classList.add('open'); document.body.style.overflow='hidden';
  }
  function closeLightbox(){ lightbox.classList.remove('open'); document.body.style.overflow=''; }
  function lbStep(d){
    lbIdx=(lbIdx+d+lbImgs.length)%lbImgs.length;
    lbImg.src=lbImgs[lbIdx].src;
    lbCounter.textContent=`${lbIdx+1} / ${lbImgs.length}`;
  }

  /* Lightbox from gcard */
  document.querySelectorAll('.gcard').forEach(item=>{
    item.addEventListener('click', ()=>{
      lbImgs=Array.from(document.querySelectorAll('.gcard:not(.hidden) img'));
      const img=item.querySelector('img');
      const idx=lbImgs.indexOf(img);
      if(idx>=0) openLightbox(idx);
    });
  });
  document.getElementById('lbClose').addEventListener('click', closeLightbox);
  document.getElementById('lbPrev').addEventListener('click', ()=>lbStep(-1));
  document.getElementById('lbNext').addEventListener('click', ()=>lbStep(1));
  lightbox.addEventListener('click', e=>{ if(e.target===lightbox) closeLightbox(); });

  /* ══ CONTACT FORM ══ */
  const form       = document.getElementById('contactForm');
  const formSuccess= document.getElementById('formSuccess');
  const submitBtn  = document.getElementById('submitBtn');

  function showToast(msg){
    let t=document.createElement('div'); t.className='toast'; t.textContent=msg;
    document.body.appendChild(t);
    requestAnimationFrame(()=>{ requestAnimationFrame(()=>t.classList.add('show')); });
    setTimeout(()=>{ t.classList.remove('show'); setTimeout(()=>t.remove(),500); },3000);
  }

  form.addEventListener('submit', e=>{
    e.preventDefault();
    const fn=document.getElementById('firstName').value.trim();
    const em=document.getElementById('email').value.trim();
    if(!fn||!em){ showToast('Por favor completa nombre y email.'); return; }
    submitBtn.textContent='ENVIANDO…'; submitBtn.disabled=true;
    setTimeout(()=>{ form.style.display='none'; formSuccess.classList.add('show'); },1200);
  });

  /* ══ ACTIVE NAV LINK ══ */
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', ()=>{
    let active='';
    sections.forEach(s=>{ if(window.scrollY>=s.offsetTop-100) active=s.id; });
    document.querySelectorAll('.dnav-link').forEach(l=>{
      l.style.color = l.getAttribute('href')==='#'+active ? 'var(--gold)' : '';
    });
  },{passive:true});

  /* ══ CHATBOT ══ */

  // ┌─────────────────────────────────────────────┐
  // │  Cambia esta URL por la de tu API/Colab     │
  // │  Ejemplo: 'https://tu-api.com/chat'         │
  // └─────────────────────────────────────────────┘
  const API_URL = 'http://localhost:5000/chat';

  const chatWidget      = document.getElementById('chatWidget');
  const chatToggle      = document.getElementById('chatToggle');
  const chatMessages    = document.getElementById('chatMessages');
  const chatInput       = document.getElementById('chatInput');
  const chatSend        = document.getElementById('chatSend');
  const chatSuggestions = document.getElementById('chatSuggestions');
  const chatClear       = document.getElementById('chatClear');
  const chatStatus      = document.getElementById('chatStatus');
  const chatFile        = document.getElementById('chatFile');
  const chatFilePreview = document.getElementById('chatFilePreview');
  const chatFileName    = document.getElementById('chatFileName');
  const chatFileRemove  = document.getElementById('chatFileRemove');

  let currentFile = null;       // File object
  let currentFileContent = '';  // Extracted text content

  /* ── Helpers ── */
  function addMsg(text, type) {
    const div = document.createElement('div');
    div.className = `chat-msg ${type}`;
    div.innerHTML = `<span>${text}</span>`;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function showTyping() {
    removeTyping();
    const t = document.createElement('div');
    t.className = 'chat-typing'; t.id = 'chatTyping';
    t.innerHTML = '<span></span><span></span><span></span>';
    chatMessages.appendChild(t);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function removeTyping() {
    const t = document.getElementById('chatTyping');
    if (t) t.remove();
  }

  function setStatus(text, cls) {
    chatStatus.textContent = text;
    chatStatus.className = 'chat-status' + (cls ? ' ' + cls : '');
  }

  /* ── File reading ── */
  function readFileAsText(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload  = e => resolve(e.target.result);
      reader.onerror = () => reject('Error leyendo archivo');
      reader.readAsText(file, 'UTF-8');
    });
  }

  function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload  = e => resolve(e.target.result.split(',')[1]);
      reader.onerror = () => reject('Error leyendo archivo');
      reader.readAsDataURL(file);
    });
  }

  chatFile.addEventListener('change', async () => {
    const file = chatFile.files[0];
    if (!file) return;
    currentFile = file;
    chatFileName.textContent = file.name;
    chatFilePreview.style.display = 'flex';

    try {
      if (file.name.endsWith('.txt')) {
        currentFileContent = await readFileAsText(file);
      } else {
        // PDF / DOCX → send as base64 to API
        currentFileContent = await readFileAsBase64(file);
      }
    } catch(e) {
      addMsg('No se pudo leer el archivo.', 'bot');
      clearFile();
    }
    chatFile.value = '';
  });

  function clearFile() {
    currentFile = null;
    currentFileContent = '';
    chatFilePreview.style.display = 'none';
    chatFileName.textContent = '';
  }

  chatFileRemove.addEventListener('click', clearFile);

  /* ── Send message ── */
  async function sendMessage(text) {
    text = text.trim();
    if (!text && !currentFile) return;

    const displayText = currentFile ? `📎 ${currentFile.name} — ${text || '(sin mensaje)'}` : text;
    addMsg(displayText, 'user');
    chatInput.value = '';
    chatInput.focus();                    // keep focus so user can keep typing
    chatSuggestions.style.display = 'none';
    showTyping();

    const payload = {
      message:      text || '',
      file_name:    currentFile ? currentFile.name    : null,
      file_content: currentFile ? currentFileContent  : null,
      file_type:    currentFile ? currentFile.type    : null,
    };

    const fileWaiting = currentFile;
    clearFile();

    try {
      setStatus('● Escribiendo…', 'connecting');
      const res = await fetch(API_URL, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      });

      removeTyping();

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const reply = data.response || data.message || data.reply || JSON.stringify(data);
      addMsg(reply, 'bot');
      setStatus('● En línea', 'connected');

    } catch (err) {
      removeTyping();
      setStatus('● En línea', 'connected');
      // Fallback offline reply
      const offline = {
        'aventador': 'El Aventador SVJ monta un V12 de 770 CV, 0-100 en 2.8 s y tope a 350 km/h.',
        'huracán':   'El Huracán EVO tiene un V10 de 640 CV con AWD inteligente y aerodinánima activa.',
        'urus':      'El Urus S: V8 biturbo de 666 CV, 305 km/h. Potencia de superdeportivo en un SUV.',
        'precio':    'Los precios varían según modelo y configuración. Visita la sección CONTACTO para una cotización.',
        'test drive':'Agenda tu test drive llenando el formulario en la sección CONTACTO.',
        'hola':      '¡Hola! ¿En qué modelo de Lamborghini estás interesado?',
      };
      const key = Object.keys(offline).find(k => (text+' '+(fileWaiting?.name||'')).toLowerCase().includes(k));
      addMsg(key ? offline[key] : 'Lo siento, no pude conectarme al servidor. Por favor intenta de nuevo.', 'bot');
    }
  }

  /* ── Controls ── */
  chatToggle.addEventListener('click', () => {
    chatWidget.classList.toggle('open');
    if (chatWidget.classList.contains('open')) setTimeout(() => chatInput.focus(), 380);
  });

  chatSend.addEventListener('click', () => sendMessage(chatInput.value));
  chatInput.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) sendMessage(chatInput.value); });

  chatClear.addEventListener('click', () => {
    chatMessages.innerHTML = '<div class="chat-msg bot"><span>Chat limpiado. ¿En qué puedo ayudarte?</span></div>';
    chatSuggestions.style.display = 'flex';
    clearFile();
  });

  document.querySelectorAll('.chat-chip').forEach(chip => {
    chip.addEventListener('click', () => sendMessage(chip.dataset.msg));
  });

  /* ══ INIT ══ */
  setTimeout(() => heroContent.classList.add('visible'), 350);

});
