/* SarbonLab: меню и переписка на главной */
(function(){
  var b=document.getElementById('burger'),m=document.getElementById('menu');
  if(b&&m){
    b.addEventListener('click',function(){var o=m.classList.toggle('open');b.setAttribute('aria-expanded',o)});
    m.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){m.classList.remove('open');b.setAttribute('aria-expanded','false')})});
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
  var lang=document.documentElement.lang||'ru',en=lang==='en';
  var T={ru:['Цены пересчитаны из тенге по курсу Нацбанка РК на '+DATE+' и округлены. Точную сумму в вашей валюте назовём в счёте.','На этой странице цены показаны только в тенге.'],
         kk:['Бағалар теңгеден ҚР Ұлттық Банкінің '+DATE+' күнгі бағамы бойынша қайта есептеліп, дөңгелектелген. Сіздің валютаңыздағы нақты соманы шотта көрсетеміз.','Бұл бетте бағалар тек теңгемен көрсетілген.'],
         en:['Prices are converted from tenge at the National Bank of Kazakhstan rate of '+DATE+' and rounded. We will confirm the exact amount in your currency on the invoice.','Prices on this page are shown in tenge only.']}[lang]||[];
  var off=root.getAttribute('data-cur')==='off';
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
  function fmt(v){var s=String(v).replace(/\B(?=(\d{3})+(?!\d))/g,en?',':' ');return s}
  function conv(k,c){var v=k/RATES[c],st=c==='RUB'?(v<2000?50:v<20000?100:500):(v<100?1:v<1000?5:10);return Math.max(st,Math.round(v/st)*st)}
  function show(c){
    for(var i=0;i<nodes.length;i++){
      var o=nodes[i][1];
      nodes[i][0].nodeValue=c==='KZT'?o:o.replace(RE,function(m,num){
        var k=parseInt(num.replace(/[^\d]/g,''),10);if(!k)return m;
        var x=fmt(conv(k,c));
        return '≈ '+(c==='RUB'?x+' ₽':c==='USD'?'$'+x:(en?'€'+x:x+' €'));
      });
    }
    note.hidden=c==='KZT'||!T.length;
    note.textContent=off?T[1]:T[0];
  }
  var saved=null;try{saved=localStorage.getItem('sl_cur')}catch(e){}
  if(saved&&RATES[saved]){sel.value=saved;if(saved!=='KZT')show(saved)}
  sel.addEventListener('change',function(){var c=sel.value;try{localStorage.setItem('sl_cur',c)}catch(e){}show(c)});
})();
