'use strict';

(() => {
  const frames = [
  {
    "key": "jewels",
    "title": "Оценка джевелов",
    "copy": "После Ctrl+C на каждом джевеле нажимаю Ё. В этом тестовом примере O33 звезда отмечает удачное сочетание свойств, а белая рамка — джевел, для которого открыт совет.",
    "focus": [
      1134,
      584,
      808,
      361
    ]
  },
  {
    "key": "world",
    "title": "Оценка сил",
    "copy": "По силе моя армия превосходит врага в 1,76 раза. Но в первом ряду есть брешь. Helper предлагает разделить отряд чемпионов и прикрыть стрелков.",
    "focus": [
      1721,
      3,
      836,
      493
    ]
  },
  {
    "key": "keep",
    "title": "Распределение войск в замке",
    "copy": "Сначала объединяю два отряда по 581 чемпиону. Затем по стрелкам забираю у командиров рыцарей, пиромантов и спригганов в свою армию.",
    "focus": [
      946,
      506,
      648,
      479
    ]
  },
  {
    "key": "commanders",
    "title": "Три командира",
    "copy": "Нажимаю Ё ещё раз, чтобы распределить отряды между тремя командирами. У каждого получается примерно по 41 тысяче силы. Цвет стрелки показывает, кому передать отряд.",
    "focus": [
      970,
      519,
      633,
      682
    ]
  },
  {
    "key": "expedition",
    "title": "Маршрут взрывов",
    "copy": "Четыре заряда уже стоят. Золотой круг отмечает место для пятого, а зелёные круги ведут дальше по цепочке.",
    "focus": [
      434,
      584,
      990,
      703
    ]
  },
  {
    "key": "battle",
    "title": "Расстановка войск",
    "copy": "Стрелки показывают, как перестроить отряды и прикрыть стрелков. Сначала стоит ударить по правому флангу, затем сместиться к центру.",
    "focus": [
      1780,
      18,
      766,
      589
    ]
  },
  {
    "key": "ritual",
    "title": "Награды алтаря",
    "copy": "Осталось 3 393 дани. Прежде чем потратить 640 на обновление наград, Helper советует проверить предмет со знаком вопроса.",
    "focus": [
      1310,
      14,
      705,
      400
    ]
  },
  {
    "key": "runes",
    "title": "Награда рунического столба",
    "copy": "В списке из 11 наград Helper выделяет Remnants of Kalguur и предупреждает о последствиях выбора. Монстры будут наносить больше урона молнией.",
    "focus": [
      809,
      200,
      1113,
      389
    ]
  },
  {
    "key": "inventory",
    "title": "Цена предмета",
    "copy": "Под курсором неопознанный меч. Helper оценивает его примерно в 14 ex и показывает, какая добыча в инвентаре стоит дороже всего.",
    "focus": [
      1034,
      130,
      626,
      754
    ]
  },
  {
    "key": "stash",
    "title": "Оценка сундука",
    "copy": "На одной вкладке 103 стопки. Helper нашёл цены для 50 из них и насчитал 6,4 div. Справа видно, какие предметы стоят дороже всего.",
    "focus": [
      1127,
      124,
      615,
      720
    ]
  },
  {
    "key": "gems",
    "title": "Камни умений",
    "copy": "Helper группирует камни по типу и уровню. Самые дорогие группы идут первыми. Общая стоимость видимых камней — около 176 ex.",
    "focus": [
      1134,
      130,
      555,
      433
    ]
  },
  {
    "key": "waystones",
    "title": "Карты для Ритуала",
    "copy": "Копирую карты по одной через Ctrl+C и нажимаю Ё. Из 20 подходят четыре — две средние «С» и две тяжёлые «Т». Красным крестом отмечены опасные карты.",
    "focus": [
      53,
      336,
      790,
      642
    ]
  }
];
  const baseURL = 'https://earanak.github.io/headhunter/PoE2EaranakHelper/';
  const $ = id => document.getElementById(id);
  const viewer = $('viewer'), pan = $('pan'), photo = $('full');
  const all = [...document.querySelectorAll('.tile')];
  const pageTitle = document.title;
  const W = 2560, H = 1440, MAX = 4;
  const points = new Map();
  const limit = (n, lo, hi) => Math.max(lo, Math.min(n, hi));
  const layout = () => ({w:pan.clientWidth,h:pan.clientHeight});
  const minZoom = () => Math.min(pan.clientWidth/W, pan.clientHeight/H, 1);
  let index = -1, mode = 'fit', scale = 1, tx = 0, ty = 0;
  let timer, loading, serial = 0, drag = null, pinch = null;
  let lastTap = null, anchor = null;
  const center = () => ({x: pan.clientWidth/2, y: pan.clientHeight/2});
  const scene = (x, y) => ({x:(x-tx)/scale,y:(y-ty)/scale});

  function position(z, x, y) {
    const {w,h} = layout();
    if (!w || !h) return;
    scale = limit(z, minZoom(), MAX);
    const mw = w-W*scale, mh = h-H*scale;
    tx = mw>=0 ? mw/2 : limit(x, mw, 0);
    ty = mh>=0 ? mh/2 : limit(y, mh, 0);
    photo.style.transform='translate3d('+tx+'px,'+ty+'px,0) scale('+scale+')';
    const atMin = scale <= minZoom() + 0.0001;
    if(atMin) mode = 'fit';
    pan.classList.toggle('zoom', !atMin);
    $('percent').textContent = Math.round(scale * 100) + '%';
    $('reduce').disabled = atMin;
    $('increase').disabled = scale>=MAX;
    $('target').setAttribute('aria-pressed', String(mode==='focus'));
    $('fit').setAttribute('aria-pressed', String(atMin));
    anchor = scene(w/2,h/2);
  }

  function frameView(target) {
    if (index<0 || !viewer.open) return;
    mode = target;
    const {w,h}=layout();
    if (target === 'fit') {
      position(minZoom(),0,0);
    } else if (target === 'focus') {
      const [x,y,dx,dy] = frames[index].focus;
      const z = Math.min((w-16)/dx,(h-16)/dy,2.2);
      position(z, w/2 - (x+dx/2)*z, h/2 - (y+dy/2)*z);
    } else if (anchor) {
      position(scale, w/2-anchor.x*scale, h/2-anchor.y*scale);
    }
  }

  function zoomTo(value, pivot=center(), origin=scene(pivot.x,pivot.y)) {
    mode = 'custom';
    const z = limit(value, minZoom(), MAX);
    position(z,pivot.x-origin.x*z,pivot.y-origin.y*z);
  }

  function present(n) {
    const f = frames[n];
    const rev = ++serial;
    index = n;
    points.clear(); drag = pinch = lastTap = null;
    clearTimeout(loading);
    $('toast').textContent='';
    $('notice').textContent='';
    $('label').textContent=f.title;
    $('tips-open').hidden=f.key!=='jewels';
    if($('tips').open)$('tips').close();
    $('copy').textContent=f.copy;
    document.title=f.title+' · Earanak PoE2 Helper';
    viewer.querySelector('[data-number]').textContent=String(n+1).padStart(2,'0');
    $('direct').href=all[n].href;
    pan.style.setProperty('--glow','url("'+all[n].querySelector("img").src+'")');
    photo.alt=f.title+'. '+f.copy;
    photo.style.visibility='hidden';
    if(!viewer.open) viewer.showModal();
    mode='fit';
    frameView(mode);
    loading=setTimeout(()=>{if(rev===serial)$('notice').textContent='Открываю полный кадр…'},290);
    photo.src=all[n].href;
    const ready=typeof photo.decode==='function'?photo.decode():new Promise((yes,no)=>{
      if(photo.complete && photo.naturalWidth)yes();
      else {photo.onload=yes;photo.onerror=no}
    });
    ready.then(()=>{
      if(rev!==serial)return;
      clearTimeout(loading);
      $('notice').textContent='';
      photo.style.visibility='visible';
    }).catch(()=>{
      if(rev!==serial)return;
      clearTimeout(loading);
      $('notice').textContent='Кадр не загрузился. Открой JPG по ссылке сверху.';
    });
  }

  function route() {
    const n=frames.findIndex(f=>'#'+f.key===location.hash);
    if(n>=0) {
      if(n!==index || !viewer.open)present(n);
      return;
    }
    if($('tips').open)$('tips').close();
    if(viewer.open) {
      ++serial;
      clearTimeout(loading); clearTimeout(timer);
      points.clear();
      viewer.close();
    }
    index=-1;
    document.title=pageTitle;
  }

  function closeViewer() {
    if(!viewer.open)return;
    if(history.state?.fromGallery) {
      history.back();
    } else {
      history.replaceState(null,'',location.pathname+location.search);
      route();
    }
  }

  function goTo(n) {
    const next=(n+frames.length)%frames.length;
    const hash='#'+frames[next].key;
    if(viewer.open) history.replaceState(history.state,'',hash);
    else history.pushState({fromGallery:true},'',hash);
    route();
  }

  all.forEach((el,i)=>el.addEventListener('click',event=>{
    if(event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
    event.preventDefault();
    goTo(i);
  }));
  window.addEventListener('popstate',route);
  window.addEventListener('hashchange',route);
  viewer.addEventListener('cancel',event=>{event.preventDefault();closeViewer()});
  viewer.querySelector('[data-close]').onclick=closeViewer;
  $('manual').querySelector('[data-close]').onclick=()=>$('manual').close();
  const tips=$('tips');
  $('tips-open').onclick=()=>{
    if(frames[index]?.key!=='jewels')return;
    tips.showModal();
    tips.querySelector('.tip-body').scrollTop=0;
    $('tips-close').focus({preventScroll:true});
  };
  $('tips-close').onclick=()=>tips.close();
  tips.addEventListener('click',e=>{if(e.target===tips)tips.close()});
  $('vback').onclick=()=>goTo(index-1);
  $('vforward').onclick=()=>goTo(index+1);
  $('fit').onclick=()=>frameView('fit');
  $('target').onclick=()=>frameView(mode==='focus'?'fit':'focus');
  $('percent').onclick=()=>zoomTo(1);
  $('reduce').onclick=()=>zoomTo(scale/1.45);
  $('increase').onclick=()=>zoomTo(scale*1.45);
  $('share').onclick=async()=>{
    const url=baseURL+'#'+frames[index].key;
    try {
      await navigator.clipboard.writeText(url);
      clearTimeout(timer);
      $('toast').textContent='Ссылка скопирована';
      timer=setTimeout(()=>{$('toast').textContent=''},2200);
    } catch {
      $('url').value=url;
      $('manual').showModal();
      $('url').focus();
      $('url').select();
    }
  };
  window.addEventListener('keydown',event=>{
    if(!viewer.open || $('tips').open || $('manual').open || event.metaKey || event.altKey || event.ctrlKey)return;
    switch(event.key) {
      case 'ArrowLeft': goTo(index-1); break;
      case 'ArrowRight': goTo(index+1); break;
      case 'Home': goTo(0); break;
      case 'End': goTo(frames.length-1); break;
      case '+': case '=': zoomTo(scale*1.4); break;
      case '-': zoomTo(scale/1.4); break;
      case '0': frameView('fit'); break;
      default: return;
    }
    event.preventDefault();
  });

  function local(e) {
    const r=pan.getBoundingClientRect();
    return {x:e.clientX-r.left,y:e.clientY-r.top};
  }
  function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
  function pair() {
    const [a,b]=points.values();
    const x=(a.x+b.x)/2,y=(a.y+b.y)/2;
    return {x,y,d:Math.max(distance(a,b),1)};
  }
  pan.addEventListener('wheel',e=>{
    if(!e.deltaY)return;
    e.preventDefault();
    zoomTo(scale*Math.exp(limit(-e.deltaY*(e.deltaMode ? .055 : .002),-.5,.5)),local(e));
  },{passive:false});
  pan.addEventListener('pointerdown',e=>{
    if(e.button!==0 || points.size>=2)return;
    const pos=local(e);
    points.set(e.pointerId,pos);
    pan.setPointerCapture(e.pointerId);
    if(points.size===2) {
      const mid=pair();
      pinch={z:scale,dist:mid.d,origin:scene(mid.x,mid.y)};
      drag=lastTap=null;
    } else {
      drag={pos,tx,ty,start:performance.now(),canSwipe:mode==='fit',moved:false};
    }
  });
  pan.addEventListener('pointermove',e=>{
    if(!points.has(e.pointerId))return;
    const pos=local(e);
    points.set(e.pointerId,pos);
    if(pinch && points.size===2) {
      const mid=pair();
      zoomTo(pinch.z*mid.d/pinch.dist,mid,pinch.origin);
    } else if(drag) {
      if(distance(pos,drag.pos)>5)drag.moved=true;
      if(drag.moved && !drag.canSwipe) {
        mode='custom';
        position(scale,drag.tx+pos.x-drag.pos.x,drag.ty+pos.y-drag.pos.y);
      }
    }
  });
  function release(e){
    if(!points.has(e.pointerId))return;
    points.delete(e.pointerId);
    if(pinch) {
      pinch=null;
      if(points.size)drag={pos:points.values().next().value,tx,ty,start:0,canSwipe:false,moved:true};
      return;
    }
    const start=drag;
    drag=null;
    if(!start || e.type!=='pointerup')return;
    const pos=local(e),dx=pos.x-start.pos.x,dy=pos.y-start.pos.y,t=performance.now();
    if(start.canSwipe && Math.abs(dx)>Math.max(42,pan.clientWidth*.073) && Math.abs(dx)>Math.abs(dy)*1.5 && t-start.start<950){
      goTo(index+(dx<0?1:-1));return;
    }
    if(start.moved || t-start.start>550 || Math.hypot(dx,dy)>8)return;
    if(e.pointerType==='touch' && (!lastTap || t-lastTap.t>340 || distance(lastTap,pos)>35)){
      lastTap={...pos,t};return;
    }
    lastTap=null;
    if(mode==='fit')zoomTo(Math.max(1,scale*1.9),pos);
    else frameView('fit');
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])pan.addEventListener(name,release);
  new ResizeObserver(()=>frameView(mode)).observe(pan);
  route();
})();
