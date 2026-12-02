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
