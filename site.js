/* SarbonLab: меню, выбор валюты и переписка на главной */
(function(){
  var b=document.getElementById('burger'),m=document.getElementById('menu');
  if(b&&m){
    var back=document.createElement('div');back.className='menu-backdrop';document.body.appendChild(back);
    var setMenu=function(o){m.classList.toggle('open',o);back.classList.toggle('on',o);b.setAttribute('aria-expanded',o?'true':'false')};
    b.addEventListener('click',function(){setMenu(!m.classList.contains('open'))});
    back.addEventListener('click',function(){setMenu(false)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&m.classList.contains('open')){setMenu(false);b.focus()}});
    /* текущая страница в меню */
    var here=location.pathname.replace(/index\.html$/,'');
    m.querySelectorAll('a').forEach(function(a){
      var h=a.getAttribute('href')||'';
      if(h.charAt(0)==='/'&&h.indexOf('#')<0&&h.replace(/index\.html$/,'')===here)a.setAttribute('aria-current','page');
    });
    /* кнопка WhatsApp внутри меню: на телефоне кнопки в шапке нет */
    var cta=document.querySelector('.nav>.btn');
    if(cta){var li=document.createElement('li');li.className='menu-cta';var c2=cta.cloneNode(true);c2.className='btn btn-green';li.appendChild(c2);m.appendChild(li)}
    m.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});
  }
  var c=document.getElementById('chat');
  if(c){
    var tabs=c.querySelectorAll('[role=tab]'),touched=/still/.test(location.search);
    if(touched)c.classList.add('still');
    var show=function(mode){c.parentNode.setAttribute('data-mode',mode);
      tabs.forEach(function(t){t.setAttribute('aria-selected',t.dataset.m===mode?'true':'false')});
      c.querySelectorAll('.thread').forEach(function(t){t.hidden=t.dataset.t!==mode})};
    tabs.forEach(function(t){t.addEventListener('click',function(){touched=true;show(t.dataset.m)})});
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)setTimeout(function(){if(!touched)show('ok')},6500);
  }
})();

/* SarbonLab: валюта цен. Цены в вёрстке в тенге; пересчёт на лету по курсу Нацбанка РК. */
(function(){
  var sel=document.getElementById('cur'),root=document.querySelector('main');
  if(!sel||!root)return;
  var RATES={KZT:1,RUB:5.52,USD:458.59,EUR:498.35},DATE='08.12.2026';
  var SYM={KZT:'₸',RUB:'₽',USD:'$',EUR:'€'},ORDER=['KZT','RUB','USD','EUR'];
  var lang=document.documentElement.lang||'ru',en=lang==='en';
  var L={ru:{n:['Тенге','Рубль','Доллар','Евро'],a:'Валюта цен',
             t:['Цены пересчитаны из тенге по курсу Нацбанка РК на '+DATE+' и округлены. Точную сумму в вашей валюте назовём в счёте.','На этой странице цены показаны только в тенге.']},
         kk:{n:['Теңге','Рубль','Доллар','Еуро'],a:'Баға валютасы',
             t:['Бағалар теңгеден ҚР Ұлттық Банкінің '+DATE+' күнгі бағамы бойынша қайта есептеліп, дөңгелектелген. Сіздің валютаңыздағы нақты соманы шотта көрсетеміз.','Бұл бетте бағалар тек теңгемен көрсетілген.']},
         en:{n:['Tenge','Ruble','Dollar','Euro'],a:'Price currency',
             t:['Prices are converted from tenge at the National Bank of Kazakhstan rate of '+DATE+' and rounded. We will confirm the exact amount in your currency on the invoice.','Prices on this page are shown in tenge only.']}}[lang];
  if(!L)L={n:ORDER,a:'Currency',t:[]};
  var T=L.t,off=root.getAttribute('data-cur')==='off';
  var RE=/(\d{1,3}(?:[   ,]\d{3})+|\d+)([  ]?)₸/g,nodes=[];
  if(!off){
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),n;
    while((n=w.nextNode())){
      if(n.nodeValue.indexOf('₸')<0)continue;
      var p=n.parentElement;
      if(!p||p.closest('[data-cur="off"],script,style'))continue;
      nodes.push([n,n.nodeValue]);
    }
  }
  var note=document.createElement('div');note.className='cur-note';note.hidden=true;
  var hd=document.querySelector('header');if(hd&&hd.parentNode)hd.parentNode.insertBefore(note,hd.nextSibling);
  function fmt(v){return String(v).replace(/\B(?=(\d{3})+(?!\d))/g,en?',':' ')}
  function conv(k,c){var v=k/RATES[c],st=c==='RUB'?(v<2000?50:v<20000?100:500):(v<100?1:v<1000?5:10);return Math.max(st,Math.round(v/st)*st)}
  function show(c){
    for(var i=0;i<nodes.length;i++){
      var o=nodes[i][1];
      nodes[i][0].nodeValue=c==='KZT'?o:o.replace(RE,function(mm,num){
        var k=parseInt(num.replace(/[^\d]/g,''),10);if(!k)return mm;
        var x=fmt(conv(k,c));
        return '≈ '+(c==='RUB'?x+' ₽':c==='USD'?'$'+x:(en?'€'+x:x+' €'));
      });
    }
    note.hidden=c==='KZT'||!T.length;
    note.textContent=off?T[1]:T[0];
  }

  /* своё выпадающее меню вместо системного select */
  var dd=document.createElement('div');dd.className='cur-dd';
  var btn=document.createElement('button');btn.type='button';btn.className='cur-btn';
  btn.setAttribute('aria-haspopup','listbox');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-label',L.a);
  var list=document.createElement('ul');list.className='cur-list';list.setAttribute('role','listbox');list.setAttribute('aria-label',L.a);
  var items=ORDER.map(function(code,i){
    var li=document.createElement('li');li.setAttribute('role','option');li.tabIndex=-1;li.dataset.c=code;
    var s=document.createElement('b');s.textContent=SYM[code];
    var t=document.createElement('span');t.textContent=L.n[i];
    var k=document.createElement('i');k.textContent=code;
    li.appendChild(s);li.appendChild(t);li.appendChild(k);list.appendChild(li);return li;
  });
  dd.appendChild(btn);dd.appendChild(list);
  sel.parentNode.insertBefore(dd,sel);sel.classList.add('enh');sel.tabIndex=-1;sel.setAttribute('aria-hidden','true');

  function paint(c){
    btn.innerHTML='';
    var s=document.createElement('b');s.textContent=SYM[c];var k=document.createElement('span');k.textContent=c;
    btn.appendChild(s);btn.appendChild(k);
    items.forEach(function(li){li.setAttribute('aria-selected',li.dataset.c===c?'true':'false')});
  }
  function open(o,focus){
    dd.classList.toggle('open',o);btn.setAttribute('aria-expanded',o?'true':'false');
    if(o&&focus){var cur=items.filter(function(li){return li.getAttribute('aria-selected')==='true'})[0]||items[0];cur.focus()}
  }
  function pick(c){
    sel.value=c;try{localStorage.setItem('sl_cur',c)}catch(e){}
    paint(c);show(c);open(false);btn.focus();
  }
  btn.addEventListener('click',function(){open(!dd.classList.contains('open'),false)});
  btn.addEventListener('keydown',function(e){if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open(true,true)}});
  items.forEach(function(li,i){
    li.addEventListener('click',function(){pick(li.dataset.c)});
    li.addEventListener('keydown',function(e){
      if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(li.dataset.c)}
      else if(e.key==='ArrowDown'){e.preventDefault();items[(i+1)%items.length].focus()}
      else if(e.key==='ArrowUp'){e.preventDefault();items[(i+items.length-1)%items.length].focus()}
      else if(e.key==='Escape'){open(false);btn.focus()}
      else if(e.key==='Tab'){open(false)}
    });
  });
  document.addEventListener('click',function(e){if(!dd.contains(e.target))open(false)});
  sel.addEventListener('change',function(){pick(sel.value)});

  var saved=null;try{saved=localStorage.getItem('sl_cur')}catch(e){}
  var start=saved&&RATES[saved]?saved:'KZT';
  sel.value=start;paint(start);if(start!=='KZT')show(start);
})();
