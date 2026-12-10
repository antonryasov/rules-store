/* RULES. / Yandex Metrica 115003001 — order creation is not payment. */
(function(){'use strict';
var ID=115003001;
try {
  window.dataLayer=window.dataLayer||[];
  (function(m,e,t,r,i,k,a){
    m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
    m[i].l=1*new Date();
    for(var j=0;j<document.scripts.length;j++)if(document.scripts[j].src===r)return;
    k=e.createElement(t);a=e.getElementsByTagName(t)[0];k.async=1;k.src=r;a.parentNode.insertBefore(k,a);
  })(window,document,'script','https://mc.yandex.ru/metrika/tag.js?id='+ID,'ym');
  window.ym(ID,'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:false,ecommerce:'dataLayer',defer:true});
  var u=new URL(location.href), clean=new URL(u.origin+u.pathname);
  ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','yclid','gclid'].forEach(function(k){var v=u.searchParams.get(k);if(v&&v.length<=200)clean.searchParams.set(k,v)});
  if(/(?:^|\/)product\.html$/.test(u.pathname)){var pid=u.searchParams.get('id');if(pid&&/^[A-Za-z0-9_-]{1,100}$/.test(pid))clean.searchParams.set('id',pid)}
  window.ym(ID,'hit',clean.href);
}catch(_e){}
function safe(fn){try{return fn()}catch(_e){return undefined}}
function product(p,qty,context){
 if(!p||typeof p.id!=='string'||!p.id||!Number.isInteger(qty)||qty<1)return null;
 var out={id:p.id.slice(0,100),quantity:qty};
 if(typeof p.name==='string'&&p.name.trim())out.name=p.name.slice(0,100);
 var price=Number(p.sale_price==null?p.price:p.sale_price);
 if(Number.isFinite(price)&&price>=0)out.price=price;
 if(typeof p.category==='string'&&p.category)out.category=p.category.slice(0,40);
 if(context&&typeof context.list==='string')out.list=context.list.slice(0,100);
 if(context&&Number.isInteger(context.position)&&context.position>0)out.position=context.position;
 return out;
}
function event(action,content){var d={ecommerce:{currencyCode:'RUB'}};d.ecommerce[action]=content;return d}
function push(action,products,fields){return safe(function(){
 var arr=products.filter(Boolean);if(!arr.length)return false;
 var content={products:arr};if(fields)content.actionField=fields;
 var data=event(action,content);
 if(JSON.stringify(data).length>7600)arr.forEach(function(x){delete x.name;delete x.category;delete x.list;delete x.position});
 if(JSON.stringify(data).length>8192)return false;
 window.dataLayer.push(data);return true;
})}
function contextFor(p){try{var c=JSON.parse(sessionStorage.getItem('rules_ecom_list_context')||'null');return c&&p&&c.id===p.id?c:null}catch(_e){return null}}
function remember(p,context){try{sessionStorage.setItem('rules_ecom_list_context',JSON.stringify({id:p.id,list:context.list,position:context.position}))}catch(_e){}}
function follow(e,link){
 if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||link.target||link.hasAttribute('download'))return;
 e.preventDefault();var href=link.href;setTimeout(function(){location.href=href},250);
}
function promotions(){
 try{
  var links=document.querySelectorAll('footer a[href="friends.html"]');
  if(!links.length)return;
  var promo={id:'RULES_FRIENDS',name:'RULES. FRIENDS',creative:'Приглашение в подвале',position:'footer'};
  function send(kind){safe(function(){window.dataLayer.push(event(kind,{promotions:[promo]}))})}
  links.forEach(function(link){
   link.addEventListener('click',function(e){send('promoClick');follow(e,link)});
   if('IntersectionObserver' in window){var obs=new IntersectionObserver(function(entries){entries.forEach(function(x){if(x.isIntersecting){send('promoView');obs.unobserve(x.target)}})},{threshold:0.5});obs.observe(link)}
  });
 }catch(_e){}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',promotions);else promotions();
function goal(name,params){return safe(function(){if(typeof window.ym==='function')window.ym(ID,'reachGoal',name,params||{})})}
window.RulesMetrics={
 view:function(p){safe(function(){push('detail',[product(p,1,contextFor(p))]);goal('rules_product_view')})},
 add:function(p,qty){safe(function(){var x=product(p,qty,contextFor(p));if(x){push('add',[x]);goal('rules_add_to_cart')}})},
 remove:function(p,qty){safe(function(){var x=product(p,qty,contextFor(p));if(x)push('remove',[x])})},
 order:function(d,rows){safe(function(){
   if(!d||typeof d.id!=='string'||!d.id||!Number.isSafeInteger(d.total)||d.total<0||!Array.isArray(rows))return;
   var key='rules_metrika_order_v1:'+d.id,already=false;
   try{already=localStorage.getItem(key)==='1'}catch(_e){try{already=sessionStorage.getItem(key)==='1'}catch(_e2){}}
   if(already)return;
   var items=rows.map(function(x){return product(x.p,x.qty,contextFor(x.p))}).filter(Boolean);
   if(!items.length)return;
   var parts=[],part=[];
   items.forEach(function(item){
     var candidate=part.concat([item]);
     if(part.length&&JSON.stringify(event('purchase',{actionField:{id:d.id+'-9999',revenue:d.total},products:candidate})).length>7400){parts.push(part);part=[]}
     part.push(item);
   });if(part.length)parts.push(part);
   var weights=parts.map(function(a){return a.reduce(function(sum,x){return sum+(x.price||0)*x.quantity},0)}),all=weights.reduce(function(a,b){return a+b},0),remaining=d.total*100;
   for(var i=0;i<parts.length;i++){
     var cents=i===parts.length-1?remaining:Math.min(remaining,Math.floor(d.total*100*(all?weights[i]/all:1/parts.length)));remaining-=cents;
     push('purchase',parts[i],{id:parts.length===1?d.id:d.id+'-'+(i+1),revenue:cents/100});
   }
   goal('rules_order_created',{order_price:d.total,currency:'RUB'});
   try{localStorage.setItem(key,'1')}catch(_e){try{sessionStorage.setItem(key,'1')}catch(_e2){}}
 })},
 listItem:function(p,list,position){safe(function(){var item=product(p,1,{list:list,position:position});if(item)window.dataLayer.push(event('impressions',[item]))})},
 listClick:function(e,link,p,list,position){safe(function(){var c={list:list,position:position};remember(p,c);push('click',[product(p,1,c)]);follow(e,link)})},
 goal:goal
};
try{if(/(?:^|\/)checkout\.html$/.test(location.pathname))goal('rules_checkout_opened')}catch(_e){}
})();
