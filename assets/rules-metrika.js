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
function product(p,qty){
 if(!p||typeof p.id!=='string'||!p.id||!Number.isInteger(qty)||qty<1)return null;
 var out={id:p.id.slice(0,100),quantity:qty};
 if(typeof p.name==='string'&&p.name.trim())out.name=p.name.slice(0,100);
 var price=Number(p.sale_price==null?p.price:p.sale_price);
 if(Number.isFinite(price)&&price>=0)out.price=price;
 if(typeof p.category==='string'&&p.category)out.category=p.category.slice(0,40);
 return out;
}
function push(action,products,fields){return safe(function(){
 var arr=products.filter(Boolean);if(!arr.length)return;
 var content={products:arr};if(fields)content.actionField=fields;
 var data={ecommerce:{currencyCode:'RUB'}};data.ecommerce[action]=content;
 if(JSON.stringify(data).length>7600)arr.forEach(function(x){delete x.name;delete x.category});
 window.dataLayer.push(data);
})}
function goal(name,params){return safe(function(){if(typeof window.ym==='function')window.ym(ID,'reachGoal',name,params||{})})}
window.RulesMetrics={
 view:function(p){safe(function(){push('detail',[product(p,1)]);goal('rules_product_view')})},
 add:function(p,qty){safe(function(){var x=product(p,qty);if(x){push('add',[x]);goal('rules_add_to_cart')}})},
 remove:function(p,qty){safe(function(){var x=product(p,qty);if(x)push('remove',[x])})},
 order:function(d,rows){safe(function(){
   if(!d||typeof d.id!=='string'||!d.id||!Number.isSafeInteger(d.total)||d.total<0||!Array.isArray(rows))return;
   var key='rules_metrika_order_v1:'+d.id,already=false;
   try{already=localStorage.getItem(key)==='1'}catch(_e){try{already=sessionStorage.getItem(key)==='1'}catch(_e2){}}
   if(already)return;
   var items=rows.map(function(x){return product(x.p,x.qty)}).filter(Boolean);
   if(!items.length)return;
   push('purchase',items,{id:d.id,revenue:d.total});
   goal('rules_order_created',{order_price:d.total,currency:'RUB'});
   try{localStorage.setItem(key,'1')}catch(_e){try{sessionStorage.setItem(key,'1')}catch(_e2){}}
 })},
 goal:goal
};
try{if(/(?:^|\/)checkout\.html$/.test(location.pathname))goal('rules_checkout_opened')}catch(_e){}
})();
