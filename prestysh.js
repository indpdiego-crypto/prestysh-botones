(async function prestyshMain(){
/* ===== CONFIGURACION (permisos) =====
   Clave: usuario de NinoxNet (en minusculas). '*' = cualquier otro usuario.
   dep: depositos que ve (3 Flores, 1 La Salada, 2 Fabrica). stock/conj: que pestañas ve. editar: botones - y +. */
var PERMISOS={
 'marcos':{dep:[3],stock:true,conj:true,editar:false},
 '*':{dep:[3,1,2],stock:true,conj:true,editar:true}
};
var VERSION='2.0';
if(!window.__pInPopup&&location.hostname.indexOf('ninox.com.ar')<0){alert('Abrí primero tu página de NinoxNet (prestysh.ninox.com.ar) y apretá el botón de nuevo.');return;}

/* ===== PUNTO DE VENTA: cuadro "Cantidad por artículo" ===== */
var PVBODY=window.__pInPopup?null:document.getElementById('m_articulostabla_tabla_body');
if(PVBODY){
 if(window.__pW){try{window.__pW.close();}catch(e){}window.__pW=null;}
 /* F7 = Recargo 5% (otra vez F7 = 0) */
 if(!window.__pF7){window.__pF7=1;
  var toast=function(t,ok){var d=document.getElementById('nx-pf7');if(!d){d=document.createElement('div');d.id='nx-pf7';document.body.appendChild(d);}
   d.style.cssText='position:fixed;right:18px;top:16px;z-index:2147483647;padding:10px 14px;border-radius:8px;font:15px Arial,sans-serif;box-shadow:0 4px 16px #0008;'+(ok?'background:#163d22;color:#bff0c9;border:1px solid #2f7a45':'background:#4a1616;color:#ffd0d0;border:1px solid #8a2a2a');
   d.textContent=t;clearTimeout(d._t);d._t=setTimeout(function(){d.remove();},2600);};
  var esF7=function(e){return e.key==='F7'||e.keyCode===118||e.which===118;},ultimo=0;
  var recargo=function(){
   var i=document.getElementById('m_venta_recargo_porcentaje');if(!i){toast('No encontré la casilla de Recargo % en esta pantalla.',false);return;}
   if(i.disabled||i.readOnly){toast('Tu usuario no tiene permiso para poner recargo.',false);return;}
   var v=parseFloat(String(i.value||'0').replace(',','.'))||0,nv=(v===5)?0:5;i.value=nv;
   if(window.jQuery){window.jQuery(i).trigger('input').trigger('change');}else{i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));}
   toast(nv?'✔ Recargo 5% puesto (F7 de nuevo para sacarlo)':'✔ Recargo sacado (0%)',true);};
  /* Se escucha al apretar y, por si el navegador se "come" el apretar, también al soltar. */
  window.addEventListener('keydown',function(e){if(!esF7(e))return;e.preventDefault();e.stopPropagation();if(e.repeat)return;ultimo=Date.now();recargo();},true);
  window.addEventListener('keyup',function(e){if(!esF7(e))return;e.preventDefault();e.stopPropagation();if(Date.now()-ultimo<1500)return;recargo();},true);}
 if(window.__resumenPV){window.__resumenPV.refresh(true);return;}
 (function(){
  var body=PVBODY,cli=document.getElementById('detalle_cliente'),ref=cli||document.getElementById('m_articulostabla_tabla');
  function boxOf(el){var e=el;for(var i=0;e&&i<6;i++,e=e.parentElement){var s=getComputedStyle(e);if(s.borderTopStyle!=='none'&&parseFloat(s.borderTopWidth)>0||(s.backgroundColor&&s.backgroundColor!=='rgba(0, 0, 0, 0)'&&s.backgroundColor!=='transparent'))return e;}return el;}
  var src=boxOf(document.querySelector('#detalle_cliente_datos p')||ref);
  var s=getComputedStyle(src),txt=getComputedStyle(document.querySelector('#detalle_cliente_datos p')||src);
  var p=document.createElement('div');p.id='nx-resumen-pv';
  p.style.cssText='margin:6px 0 8px;padding:6px 12px 8px;box-sizing:border-box;width:100%;'+
   'background:'+s.backgroundColor+';border:'+s.borderTopWidth+' '+s.borderTopStyle+' '+s.borderTopColor+';border-radius:'+s.borderTopLeftRadius+';'+
   'color:'+txt.color+';font-family:'+txt.fontFamily+';font-size:13px;line-height:1.5';
  if(cli&&cli.parentNode)cli.parentNode.insertBefore(p,cli.nextSibling);else ref.parentNode.insertBefore(p,ref.nextSibling);
  function num(v){v=String(v||'').trim();if(v.indexOf(',')>=0)v=v.replace(/\./g,'').replace(',','.');var n=parseFloat(v);return isNaN(n)?0:n;}
  function val(tr,c){var e=tr.querySelector('.'+c);if(!e)return '';return (/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)?e.value:e.textContent).trim();}
  function esc(x){return String(x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  var last='',LN='border-bottom:1px solid rgba(127,127,127,.18)';
  function refresh(force){
   if(!document.body.contains(p)){clearInterval(t);window.__resumenPV=null;return;}
   var orden=[],g={};
   [].forEach.call(body.querySelectorAll('tr'),function(tr){var cod=val(tr,'item-Codigo'),art=val(tr,'item-Articulo'),q=num(val(tr,'item-Cantidad'));if(!cod&&!art)return;var k=cod||art;if(!g[k]){g[k]={n:art||cod,q:0};orden.push(k);}g[k].q+=q;});
   var sig=JSON.stringify(orden.map(function(k){return [k,g[k].n,g[k].q];}));
   if(sig===last&&!force)return;last=sig;
   var tot=orden.reduce(function(a,k){return a+g[k].q;},0);
   p.innerHTML='<div style="display:flex;justify-content:space-between;opacity:.7;font-size:11px;text-transform:uppercase;letter-spacing:.04em;margin-bottom:2px"><span>Cantidad por artículo</span><span>'+(orden.length?orden.length+' artículo'+(orden.length>1?'s':'')+' · '+tot.toLocaleString('es-AR')+' prendas':'')+'</span></div>'+
    (orden.length?'<div style="display:inline-grid;grid-template-columns:auto auto;column-gap:18px">'+orden.map(function(k){return '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:420px;'+LN+'">'+esc(g[k].n)+'</span><b style="text-align:right;'+LN+'">'+g[k].q.toLocaleString('es-AR')+'</b>';}).join('')+'</div>':'<div style="opacity:.6">Todavía no cargaste artículos.</div>');
  }
  var t=setInterval(refresh,500);
  window.__resumenPV={refresh:refresh};
  refresh(true);
 })();
 return;
}

/* ===== STOCK Y CONJUNTOS ===== */
var ND=window.__pInPopup?window.__pNX:((typeof nxdata!=='undefined'&&nxdata)||window.nxdata||{});
var USR=String(ND.usuario||'').toLowerCase();
var P=PERMISOS[USR]||PERMISOS['*'];
if(!P||(!P.stock&&!P.conj)){alert('Tu usuario no tiene permiso para usar este botón.');return;}
var TODOS=[{id:3,n:'Flores Prestysh'},{id:1,n:'La Salada Ocean'},{id:2,n:'Fabrica'}];
var DEPS=TODOS.filter(function(d){return P.dep.indexOf(d.id)>=0;});
/* Conjuntos: cuántos se pueden armar = la prenda que menos hay, por color y talle */
var CONJS=[
 {n:'CONJUNTO CLÁSICO',sh:'SHTS001',re:'REME001',a:'short',b:'remera'},
 {n:'CONJUNTO BAGGY LISO',sh:'SHTS002',re:'REME001',a:'bermuda',b:'remera'},
 {n:'CONJUNTO DOS VIVOS',sh:'SHTS003',re:'REME002',a:'bermuda',b:'remera'}
];
var W=window.__pInPopup?window:(window.__pW||null);window.__pW=null;
/* Ventana nueva: el programa se muda adentro de ella, así sigue andando aunque esta pestaña cambie de página (por ejemplo al ir al punto de venta). */
if(!window.__pInPopup&&W&&!W.closed){
 var SRC=prestyshMain.toString().replace(/<\/script/gi,'<\\/script');
 W.document.open();W.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Prestysh</title></head><body style="background:#16181d;color:#e6e6e6;font-family:Arial;padding:20px;font-size:16px">Cargando stock...<script>window.__pInPopup=1;window.__pNX='+JSON.stringify({usuario:String(ND.usuario||''),origin:location.origin})+';setTimeout(function(){('+SRC+')();},0);<\/script></body></html>');W.document.close();
 return;
}
var OVER=null;
/* Sin ventana nueva (celular, o el navegador la bloqueó): se abre encima de la página, en pantalla completa. */
if(!W||W.closed){
 var old=document.getElementById('prestysh-over');if(old)old.remove();
 var vp=document.querySelector('meta[name=viewport]'),vpOld=vp?vp.getAttribute('content'):null;
 if(!vp){vp=document.createElement('meta');vp.name='viewport';document.head.appendChild(vp);}
 vp.setAttribute('content','width=device-width, initial-scale=1');
 OVER=document.createElement('div');OVER.id='prestysh-over';
 OVER.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100%;z-index:2147483647;background:#16181d';
 var ifr=document.createElement('iframe');ifr.style.cssText='border:0;width:100%;height:100%;display:block;background:#16181d';
 OVER.appendChild(ifr);document.body.appendChild(OVER);
 var bodyOv=document.body.style.overflow;document.body.style.overflow='hidden';
 W=ifr.contentWindow;
 OVER.cerrar=function(){OVER.remove();document.body.style.overflow=bodyOv;if(vpOld===null)vp.remove();else vp.setAttribute('content',vpOld);};
}
var ORIGIN=window.__pInPopup?window.__pNX.origin:location.origin;
W.document.open();W.document.write('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Prestysh</title></head><body style="background:#16181d;color:#e6e6e6;margin:0"></body></html>');W.document.close();
function msg(t){W.document.body.innerHTML='<p style="font-family:Arial;padding:20px;font-size:16px">'+t+'</p>'+(OVER?'<p style="padding:0 20px"><button onclick="parent.document.getElementById(\'prestysh-over\').cerrar()" style="padding:10px 16px;font-size:15px">✕ Cerrar</button></p>':'');}
msg('Cargando stock...');
function sleep(ms){return new Promise(function(r){setTimeout(r,ms);});}
async function J(u){var err;for(var i=0;i<8;i++){try{var r=await fetch(u,{credentials:'include',cache:'no-store'});if(r.ok){var t=await r.text();return JSON.parse(t);}err=new Error('HTTP '+r.status);}catch(e){err=e;}await sleep(800+i*400);}throw err;}
function dt(cols,extra,len){var p=new URLSearchParams();p.set('draw','1');cols.forEach(function(c,i){p.set('columns['+i+'][data]',c[0]);p.set('columns['+i+'][name]',c[1]);p.set('columns['+i+'][searchable]','true');p.set('columns['+i+'][orderable]',c[1]?'true':'false');p.set('columns['+i+'][search][value]','');p.set('columns['+i+'][search][regex]','false');});
 p.set('order[0][column]','1');p.set('order[0][dir]','asc');p.set('start','0');p.set('length',len||'100000');p.set('search[value]','');p.set('search[regex]','false');for(var k in extra)p.set(k,extra[k]);return p.toString();}
var SC=[["0",""],["1",""],["2","Sucursal"],["3","Deposito"],["4","Codigo"],["5","Descripcion"],["6","colornombre"],["7","tallenombre"],["8","Cantidad"],["","FechaModificacion"],["",""]];
var AC=[["",""],["1","Codigo"],["2","Descripcion"],["3","PrecioVenta"],["4","PrecioCosto"],["5","ControlStock"],["","DescuentaSinStock"],["","Web"],["","Creado"],["","Modificado"],["",""]];
var rows={},TOT={},arts={},lista,TEMPS=[],tempArts={},fallas=[];
async function leerStock(d){var j=await J(ORIGIN+'/Stk/jsGetPagedStock?'+dt(SC,{filtro:JSON.stringify({sucursal:d.id,deposito:d.id,tipo:"1",tipof:"venta"})}));
 if(j.recordsTotal>j.data.length)throw new Error('faltan filas en '+d.n);rows[d.id]=j.data;TOT[d.id]=Number(j.total);
 j.data.forEach(function(r){var a=arts[r[4]];if(!a)a=arts[r[4]]={id:r[1],c:r[4],d:r[5],colors:[],sizes:[],hex:{},cid:{},tid:{},dep:null,temps:[]};if(r[6]&&a.colors.indexOf(r[6])<0)a.colors.push(r[6]);if(r[7]&&a.sizes.indexOf(r[7])<0)a.sizes.push(r[7]);});}
try{
 for(var i=0;i<DEPS.length;i++){msg('Leyendo stock de '+DEPS[i].n+'...');await leerStock(DEPS[i]);}
 msg('Leyendo lista de artículos...');
 var la=await J(ORIGIN+'/Articulos/GetPaged?'+dt(AC,{filtro:JSON.stringify({tags:"",tipof:"venta",eliminado:"0"})},'5000'));
 if(la.recordsTotal>la.data.length)throw new Error('faltan artículos');lista=la.data;
 msg('Leyendo temporadas...');
 var th=await (await fetch(ORIGIN+'/Articulos/Tags',{credentials:'include',cache:'no-store'})).text();
 TEMPS=[].map.call(new DOMParser().parseFromString(th,'text/html').querySelectorAll('table tbody tr'),function(tr){return {id:tr.cells[0].textContent.trim(),n:tr.cells[1].textContent.trim()};}).filter(function(t){return /VERANO|INVIERNO|OTO[ÑN]O|PRIMAVERA|TEMPORADA/i.test(t.n);});
 for(var ti=0;ti<TEMPS.length;ti++){tempArts[TEMPS[ti].n]=(await J(ORIGIN+'/Articulos/GetPaged?'+dt(AC,{filtro:JSON.stringify({tags:TEMPS[ti].id,tipof:"venta",eliminado:"0"})},'5000'))).data.map(function(r){return r[1];});}
}catch(e){msg('No pude leer el stock. ¿Iniciaste sesión en NinoxNet? ('+e.message+')');return;}
lista.forEach(function(r){var a=arts[r[1]];if(!a)a=arts[r[1]]={id:r[0],c:r[1],d:r[2],colors:[],sizes:[],hex:{},cid:{},tid:{},dep:null,temps:[]};a.id=r[0];a.d=r[2];});
TEMPS.forEach(function(t){tempArts[t.n].forEach(function(c){if(arts[c])arts[c].temps.push(t.n);});});
var SIN='Sin temporada',TODAS=TEMPS.map(function(t){return t.n;}).concat([SIN]);
var codes=Object.keys(arts).sort();
for(var n=0;n<codes.length;n++){var a=arts[codes[n]];msg('Leyendo talles y colores ('+(n+1)+' de '+codes.length+'): '+a.c+'...');
 try{var cv=await J(ORIGIN+'/articulocurva/curvaver?articuloId='+a.id);
  var cs=cv.colores.map(function(x){a.hex[x.nombre]=x.hex;a.cid[x.nombre]=x.colorId;return x.nombre;});
  var ss=cv.talles.slice().sort(function(x,y){return x.indice-y.indice;}).map(function(x){a.tid[x.nombre]=x.talleId;return x.nombre;});
  a.colors=cs.concat(a.colors.filter(function(c){return cs.indexOf(c)<0;}));a.sizes=ss.concat(a.sizes.filter(function(s){return ss.indexOf(s)<0;}));
  a.dep={};(cv.depositos||[]).forEach(function(x){a.dep[x.depositoId]=Number(x.total);});
 }catch(e){fallas.push(a.c);}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function fmt(n){return Number(n).toLocaleString('es-AR');}
function hexOf(c){for(var k in arts){if(arts[k].hex[c])return arts[k].hex[c];}return '#ccc';}
function dot(a,c){var h=a.hex[c]||hexOf(c);if(!a.hex[c]&&c.indexOf(' CON ')>0){var p=c.split(' CON ');return '<span class="dot" style="background:linear-gradient(90deg,'+esc(hexOf(p[0]))+' 50%,'+esc(hexOf(p[1]))+' 50%)"></span>';}return '<span class="dot" style="background:'+esc(h)+'"></span>';}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');}
function visible(a,sel){if(!a.temps.length)return sel.indexOf(SIN)>=0;return a.temps.some(function(t){return sel.indexOf(t)>=0;});}
function cantidades(dep){var q={},sinVar={};rows[dep].forEach(function(r){var v=Number(r[10])||0;if(!r[6]&&!r[7]){sinVar[r[4]]=(sinVar[r[4]]||0)+v;}else{var k=r[4]+'|'+(r[6]||'')+'|'+(r[7]||'');q[k]=(q[k]||0)+v;}});return {q:q,sinVar:sinVar};}
/* cambios pendientes: CH[dep]['COD|COLOR|TALLE']=delta */
var CH={};DEPS.forEach(function(d){CH[d.id]={};});
var OFF={},OPEN={},cur=DEPS[0].id,tab=P.stock?'stock':'conj',BUSCA='',MOD=false,SK=null;
function CEL(){return W.innerWidth<700;}
var f=new Date();function hoy(){var f=new Date();return ('0'+f.getDate()).slice(-2)+'/'+('0'+(f.getMonth()+1)).slice(-2)+'/'+f.getFullYear();}
var fecha=hoy()+' '+('0'+f.getHours()).slice(-2)+':'+('0'+f.getMinutes()).slice(-2);
function buildStock(dep,sel,box){
 var C=cantidades(dep.id),q=C.q,sinVar=C.sinVar,ch=CH[dep.id],ed=!!P.editar&&MOD,cel=CEL();
 function cell(v,k,puede){var d=ch[k]||0,n=v+d;var num='<b class="'+(d?'chg':'')+'">'+fmt(n)+(d?'<small>('+(d>0?'+':'')+d+')</small>':'')+'</b>';
  var btn=ed&&puede&&!cel;
  var inner=(btn?'<button class="m ed" data-k="'+esc(k)+'" data-d="-1"'+(n<=0?' disabled':'')+'>−</button>':'')+num+(box?'<span class="box"></span>':'')+(btn?'<button class="p ed" data-k="'+esc(k)+'" data-d="1">+</button>':'');
  return '<td class="num'+(n?'':' zero')+(ed&&puede&&cel?' tap':'')+'"'+(ed&&puede?' data-k="'+esc(k)+'"':'')+'><div class="cel">'+inner+'</div></td>';}
 var html='',total=0,otros=[],nvis=0,b=norm(BUSCA);
 function pick(k,off){return '<input type="checkbox" class="ar" value="'+esc(k)+'"'+(off?'':' checked')+'>';}
 codes.forEach(function(k){var a=arts[k];if(!visible(a,sel))return;if(b&&norm(a.c+' '+a.d).indexOf(b)<0)return;var off=!!OFF[k];
  if(!a.colors.length&&!a.sizes.length){if(lista.some(function(r){return r[1]===k;})||sinVar[k]){otros.push([k,a.d,sinVar[k]||0,off]);if(!off)total+=sinVar[k]||0;}return;}
  nvis++;var colors=a.colors.length?a.colors:[''],sizes=a.sizes.length?a.sizes:[''];
  var t='<table><tr><th>Color</th>'+sizes.map(function(s){return '<th>'+esc(s||'Único')+'</th>';}).join('')+'<th class="tc">Total</th></tr>';
  var ct=sizes.map(function(){return 0;}),g=0;
  colors.forEach(function(c){var rt=0;t+='<tr><td class="color">'+(c?dot(a,c):'')+esc(c||'Único')+'</td>';sizes.forEach(function(s,i){var key=k+'|'+c+'|'+s,v=(q[key]||0),n=v+(ch[key]||0);rt+=n;ct[i]+=n;t+=cell(v,key,a.cid[c]!=null&&a.tid[s]!=null);});g+=rt;t+='<td class="num tc'+(rt?'':' zero')+'">'+fmt(rt)+'</td></tr>';});
  t+='<tr class="tot"><td>Total</td>'+ct.map(function(v){return '<td class="num">'+fmt(v)+'</td>';}).join('')+'<td class="num tc">'+fmt(g)+'</td></tr></table>';
  var abierto=!!(BUSCA||OPEN[k]);
  html+='<div class="art'+(off?' off':'')+(abierto?'':' cerr')+'" data-art="'+esc(k)+'"><h2><label>'+pick(k,off)+esc(k)+' '+esc(a.d)+'</label>'+(a.temps.length?' <small>('+esc(a.temps.join(', '))+')</small>':'')+(off?' <em>(no se imprime)</em>':'')+'<span class="cnt">'+fmt(g)+' <i>'+(abierto?'▲':'▼')+'</i></span></h2>'+t+'</div>';
  if(!off)total+=g;});
 if(otros.length){var todosOff=otros.every(function(o){return o[3];});html+='<div class="art otros'+(todosOff?' off':'')+'"><h2>OTROS</h2><table><tr><th>Código</th><th>Descripción</th><th>Stock</th></tr>'+otros.map(function(o){return '<tr'+(o[3]?' class="off"':'')+'><td><label>'+pick(o[0],o[3])+esc(o[0])+'</label></td><td>'+esc(o[1])+'</td><td class="num'+(o[2]?'':' zero')+'">'+fmt(o[2])+'</td></tr>';}).join('')+'</table></div>';}
 return {html:html,total:total,n:nvis+otros.length};}
function buildConj(dep,det,box){
 var C=cantidades(dep.id).q,html='',total=0,res=[];
 CONJS.forEach(function(cj,ix){var r=buildConj1(C,det,box,cj,CH[dep.id],ix);html+=r.html;total+=r.total;res.push(cj.n.replace('CONJUNTO ','').toLowerCase()+' '+fmt(r.total));});
 return {html:html,total:total,res:res};}
function buildConj1(C,det,box,CONJ,ch,ix){
 var A=arts[CONJ.sh],B=arts[CONJ.re];if(!A||!B)return {html:'<div class="art"><h2>'+esc(CONJ.n)+'</h2><p>No encontré '+esc(!A?CONJ.sh:CONJ.re)+' en NinoxNet.</p></div>',total:0};
 var pa=CONJ.a,pb=CONJ.b;
 var T=A.sizes.concat(B.sizes.filter(function(s){return A.sizes.indexOf(s)<0;}));
 var cols=A.colors.concat(B.colors.filter(function(c){return A.colors.indexOf(c)<0;})).sort(),pares=[],soloS=[],soloR=[];
 function v(art,c,t){return C[art+'|'+c+'|'+t]||0;}
 var orig=v;v=function(art,c,t){var k=art+'|'+c+'|'+t;return orig(art,c,t)+(ch[k]||0);};
 var ed=!!P.editar&&MOD,cel=CEL();
 cols.forEach(function(c){var a=0,b=0;T.forEach(function(t){a+=orig(CONJ.sh,c,t);b+=orig(CONJ.re,c,t);});if(a&&b)pares.push(c);else if(a)soloS.push(c);else if(b)soloR.push(c);});
 var ct=T.map(function(){return 0;}),g=0;
 var t='<div class="art"><h2>'+esc(CONJ.n)+' = '+esc(A.d)+' + '+esc(B.d)+'</h2><table><tr><th>Color</th>'+T.map(function(x){return '<th>'+esc(x)+'</th>';}).join('')+'<th class="tc">Total</th></tr>';
 pares.forEach(function(c){var rt=0;t+='<tr><td class="color">'+dot(A.hex[c]?A:B,c)+esc(c)+'</td>';
  T.forEach(function(x,i){var a=v(CONJ.sh,c,x),b=v(CONJ.re,c,x),n=Math.min(a,b);rt+=n;ct[i]+=n;var falta=n===0&&(a||b)?(a?'falta '+pb:'falta '+pa):'';
   var n0=Math.min(orig(CONJ.sh,c,x),orig(CONJ.re,c,x)),dn=n-n0,mov=(ch[CONJ.sh+'|'+c+'|'+x]||ch[CONJ.re+'|'+c+'|'+x]);
   var puede=ed&&A.cid[c]!=null&&A.tid[x]!=null&&B.cid[c]!=null&&B.tid[x]!=null,ck='CJ|'+ix+'|'+c+'|'+x,btn=puede&&!cel;
   var num='<b class="'+(mov?'chg':'')+'">'+fmt(n)+(dn?'<small>('+(dn>0?'+':'')+dn+')</small>':'')+'</b>';
   t+='<td class="num'+(n?'':' zero')+(puede&&cel?' tap':'')+'"'+(puede?' data-k="'+esc(ck)+'"':'')+'><div class="cel">'+(btn?'<button class="m ed" data-k="'+esc(ck)+'" data-d="-1"'+(n<=0?' disabled':'')+'>−</button>':'')+num+(box?'<span class="box"></span>':'')+(btn?'<button class="p ed" data-k="'+esc(ck)+'" data-d="1">+</button>':'')+'</div>'+(det?'<div class="det">'+pa+' '+fmt(a)+' · '+pb.slice(0,3)+' '+fmt(b)+'</div>':'')+(falta&&!det?'<div class="det">'+falta+'</div>':'')+'</td>';});
  g+=rt;t+='<td class="num tc'+(rt?'':' zero')+'">'+fmt(rt)+'</td></tr>';});
 t+='<tr class="tot"><td>Total</td>'+ct.map(function(x){return '<td class="num">'+fmt(x)+'</td>';}).join('')+'<td class="num tc">'+fmt(g)+'</td></tr></table>';
 var nn=[];if(soloS.length)nn.push('Solo hay '+pa+' (sin '+pb+'): '+soloS.join(', '));if(soloR.length)nn.push('Solo hay '+pb+' (sin '+pa+'): '+soloR.join(', '));
 if(nn.length)t+='<div class="nota">'+esc(nn.join('  ·  '))+'</div>';
 return {html:t+'</div>',total:g};}
var css='*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#111;background:#fff;margin:0;padding:16px 16px 90px}.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}.bar button{padding:10px 16px;font-size:15px;border:1px solid #2d6cdf;background:#fff;color:#2d6cdf;border-radius:6px;cursor:pointer}.bar button.on{background:#2d6cdf;color:#fff}.bar .tab{border-color:#888;color:#333}.bar .tab.on{background:#555;color:#fff}.bar .sep{width:14px}.bar .print{margin-left:auto;background:#1a7f37;border-color:#1a7f37;color:#fff}.bar .x{background:#444!important;border-color:#444!important;color:#fff!important}header{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #000;margin-bottom:12px;padding-bottom:6px;gap:10px;flex-wrap:wrap}header h1{font-size:20px;margin:0}header span{font-size:12px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.grid.una{grid-template-columns:1fr}.art{break-inside:avoid;page-break-inside:avoid;margin-bottom:6px}.art h2{font-size:14px;margin:0 0 4px;text-align:center}.art h2 .cnt{display:none}table{width:100%;border-collapse:collapse;font-size:13px}th,td{border:1px solid #999;padding:4px 6px}th{background:#e9e9e9;text-align:center}td.num{text-align:center;font-weight:bold;font-size:14px}td.num.zero{color:#b5b5b5;font-weight:normal}td.color{white-space:nowrap}.dot{display:inline-block;width:10px;height:10px;border-radius:50%;border:1px solid #666;margin-right:5px;vertical-align:middle}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}tr.tot td{background:#f4f4f4;font-weight:bold}.ok{color:#1a7f37;font-weight:bold}.warn{color:#b00;font-weight:bold}.opts{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;margin:0 0 14px;padding:10px 12px;background:#f4f6fa;border-radius:6px;font-size:15px}.opts label{cursor:pointer;white-space:nowrap}.opts input[type=checkbox]{width:17px;height:17px;vertical-align:-3px;margin-right:4px}.opts a{color:#2d6cdf;cursor:pointer;font-size:13px;text-decoration:underline}.search{flex:1;min-width:220px;max-width:380px;padding:9px 12px;font-size:15px;border-radius:6px;border:1px solid #999}.cel{display:flex;align-items:center;justify-content:center;gap:7px}.cel b{min-width:2ch}.box{display:inline-block;width:38px;height:24px;border:1.5px solid #333;border-radius:3px;background:#fff}.m,.p{width:26px;height:26px;border-radius:5px;border:0;font-size:18px;font-weight:bold;line-height:24px;color:#fff;cursor:pointer;padding:0}.m{background:#b3261e}.p{background:#1a7f37}.m:disabled{opacity:.25;cursor:default}.chg{color:#c58a00}.chg small{display:block;font-size:11px;font-weight:normal}.det{font-size:10px;font-weight:normal;color:#777}.nota{font-size:12px;color:#555;margin-top:8px}.art h2 small{font-weight:normal;font-size:11px;color:#555}.art h2 label{cursor:pointer}input.ar{width:17px;height:17px;vertical-align:-3px;margin:0 6px 0 0;cursor:pointer}.art.off table,.art.off h2 small{opacity:.3}.art.off h2 label{color:#999;text-decoration:line-through}.art h2 em{font-weight:normal;font-size:11px;color:#b00}tr.off td{opacity:.35;text-decoration:line-through}#save{position:fixed;left:16px;right:16px;bottom:12px;display:none;align-items:center;gap:12px;padding:12px 14px;background:#2b2410;border:1px solid #8a6d1a;border-radius:8px;font-size:15px;color:#ffe7a3;z-index:5}#save .g{margin-left:auto;background:#1a7f37;color:#fff;border:0;padding:10px 18px;border-radius:6px;font-size:15px;font-weight:bold;cursor:pointer}#save .c{background:#444;color:#fff;border:0;padding:10px 14px;border-radius:6px;font-size:15px;cursor:pointer}#save span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#aviso{margin:0 0 12px;padding:10px 12px;border-radius:6px;display:none}.chk{margin-left:auto;display:flex;flex-direction:column;align-items:flex-start;gap:4px}.chk label{padding:4px 10px}.modl{border-radius:6px;border:2px solid transparent}.modl.on{border-color:#c58a00}#sheet,#fondo{display:none}'+
 '@media print{.bar,.opts,.art.off,tr.off,input.ar,.art h2 em,.ed,#save,#aviso,#sheet,#fondo{display:none!important}.art.cerr table{display:table!important}body{padding:0}@page{size:A4;margin:10mm}}'+
 '@media screen{html,body{background:#16181d!important;color:#e6e6e6}th{background:#2a2e36;color:#eee}th,td{border-color:#4a4f58}tr.tot td{background:#22262d}td.num.zero{color:#5c616b}.opts{background:#22262d}.bar button{background:#16181d;color:#6fa0ff}.bar .tab{color:#ddd}.bar .tab.on{background:#555;color:#fff}.bar button.on{background:#2d6cdf;color:#fff}.bar .print{background:#1a7f37;color:#fff}header{border-bottom-color:#888}.det,.nota,.art h2 small{color:#9aa0aa}.box{background:#16181d;border-color:#aaa}.dot{border-color:#aaa}.search{background:#111;color:#eee;border-color:#555}.chg{color:#ffd54a}.opts a{color:#6fa0ff}.ok{color:#4cc36b}.warn{color:#ff6b6b}.art.off h2 label{color:#777}'+
 'tr.selrow td{background:#2a2f37}td.selcel{outline:3px solid #ffd54a;outline-offset:-3px}}'+
 /* fila marcada al pasar el mouse: un gris apenas mas claro */
 '@media screen and (hover:hover){tr:hover td{background:#262a31}tr.tot:hover td{background:#2c313a}}'+
 /* celular */
 '@media screen and (max-width:700px){body{padding:10px 10px 150px}.bar{gap:6px}.bar .tab{flex:1 1 40%;padding:11px 0;font-size:15px}.bar .sep{display:none}.bar button[data-id]{flex:1 1 28%;padding:10px 2px;font-size:13px}.bar .print{display:none}.bar .x{flex:0 0 auto;padding:10px 14px}.opts{padding:8px;gap:8px 12px;font-size:14px}.search{min-width:0;max-width:none;flex:1 1 100%;font-size:16px;padding:11px 12px}.opts .chk{flex:1 1 100%;margin:0;align-items:stretch}.opts .modl{flex:1 1 100%;display:flex;justify-content:space-between;align-items:center;padding:11px 12px;background:#2a2e36;border-radius:10px;font-size:16px}.opts .modl input{order:2;width:24px;height:24px;margin:0}.opts .cas{display:none}header h1{font-size:17px}.grid{grid-template-columns:1fr!important;gap:10px}.art{background:#1f232a;border-radius:12px;padding:8px;margin:0}.art h2{text-align:left;display:flex;align-items:center;gap:6px;margin:2px 4px 8px;font-size:14px;cursor:pointer}.art h2 label{pointer-events:none;flex:1}.art h2 input.ar,.art h2 small,.art h2 em{display:none}.art h2 .cnt{display:inline;color:#9aa0aa;font-weight:normal;white-space:nowrap}.art.cerr h2{margin:6px 4px}.art.cerr table{display:none}.otros h2 .cnt{display:none}table{font-size:14px}th,td{padding:8px 2px}td.num{font-size:16px}td.color{font-size:13px;padding-left:5px;max-width:110px;overflow:hidden;text-overflow:ellipsis}.tc{display:none}.det{font-size:9px}#save{left:8px;right:8px;bottom:10px;flex-wrap:wrap;border-radius:14px}#save span{flex:1 1 100%;white-space:normal;line-height:1.5}#save .g{flex:2;margin:0}#save .c{flex:1}'+
 '#fondo{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:8}#sheet{position:fixed;left:0;right:0;bottom:0;background:#252a33;border-top-left-radius:22px;border-top-right-radius:22px;padding:14px 18px 26px;box-shadow:0 -8px 30px #000a;z-index:9;text-align:center}#sheet .h{width:44px;height:5px;background:#666;border-radius:3px;margin:0 auto 12px}#sheet .t{font-size:15px;color:#bbb}#sheet .t b{color:#fff;font-size:17px}#sheet .big{display:flex;align-items:center;justify-content:center;gap:22px;margin:16px 0 12px}#sheet .big button{width:78px;height:78px;border-radius:18px;border:0;font-size:44px;font-weight:bold;color:#fff;padding:0}#sheet .big .sm{background:#b3261e}#sheet .big .sm:disabled{opacity:.3}#sheet .big .sp{background:#1a7f37}#sheet .v{font-size:42px;font-weight:bold;min-width:90px}#sheet .v small{display:block;font-size:15px;color:#ffd54a;font-weight:normal;min-height:18px}#sheet .ok{width:100%;background:#2d6cdf;color:#fff;border:0;border-radius:12px;padding:14px;font-size:16px;font-weight:bold}}';
var D=W.document;D.open();
var tabs=(P.stock?'<button class="tab" data-tab="stock">📦 Stock</button>':'')+(P.conj?'<button class="tab" data-tab="conj">👕 Conjuntos</button>':'');
D.write('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Prestysh</title><style>'+css+'</style></head><body><div class="bar">'+tabs+(OVER?'<button class="x" id="cerrar">✕</button>':'')+'<span class="sep"></span>'+DEPS.map(function(d){return '<button data-id="'+d.id+'">'+esc(d.n)+'</button>';}).join('')+'<button class="print" id="print">Imprimir / Guardar PDF</button></div>'+
 '<div class="opts" id="ostock"><input class="search" id="busca" placeholder="🔍 Buscar artículo (código o nombre)..."><span id="nres"></span><b class="cas">Temporadas:</b>'+TODAS.map(function(t){return '<label class="cas"><input type="checkbox" class="tp" checked value="'+esc(t)+'">'+esc(t)+'</label>';}).join('')+'<a class="cas" id="all">Todas</a><a class="cas" id="none">Ninguna</a> <b class="cas">Artículos:</b> <a class="cas" id="aall">Todos</a> <a class="cas" id="anone">Ninguno</a><div class="chk">'+(P.editar?'<label class="modl" id="modl"><input type="checkbox" id="mod"><b>Modificar stock</b></label>':'')+'<label class="cas"><input type="checkbox" id="cas"><b>Casilleros para completar</b></label></div></div>'+
 '<div class="opts" id="oconj"><label><input type="checkbox" id="det"><b>Ver cuántas prendas de cada una hay</b></label><div class="chk">'+(P.editar?'<label class="modl" id="modl2"><input type="checkbox" id="mod2"><b>Modificar stock</b></label>':'')+'<label class="cas"><input type="checkbox" id="cas2"><b>Casilleros para completar</b></label></div></div>'+
 '<div id="aviso"></div><header><h1 id="tit"></h1><span id="sub"></span><span id="tsel"></span></header><div class="grid" id="grid"></div>'+
 '<div id="save">✏️ <span id="lst"></span><button class="c" id="undo">Deshacer</button><button class="g" id="guardar">Guardar en NinoxNet</button></div><div id="fondo"></div><div id="sheet"></div></body></html>');
D.close();
function $(id){return D.getElementById(id);}
var CB=D.querySelectorAll('.tp');
function readSel(){return [].filter.call(CB,function(c){return c.checked;}).map(function(c){return c.value;});}
function verif(dep){var C=cantidades(dep).q,s=0;for(var k in C)s+=C[k];var sv=cantidades(dep).sinVar;for(var k2 in sv)s+=sv[k2];return s===TOT[dep];}
function pend(){var l=[],ch=CH[cur];for(var k in ch){if(ch[k]){var p=k.split('|');l.push(p[0]+' '+p[1]+' '+p[2]+' '+(ch[k]>0?'+':'')+ch[k]);}}return l;}
function marcarSel(){if(!SK)return;[].forEach.call(D.querySelectorAll('td[data-k]'),function(td){if(td.getAttribute('data-k')===SK){td.classList.add('selcel');td.parentNode.classList.add('selrow');}});}
function show(){var d=DEPS.filter(function(x){return x.id==cur;})[0],sel=readSel(),todas=sel.length===TODAS.length;
 $('ostock').style.display=tab==='stock'?'':'none';$('oconj').style.display=tab==='conj'?'':'none';
 ['modl','modl2'].forEach(function(i){if($(i))$(i).className='modl'+(MOD?' on':'');});['mod','mod2'].forEach(function(i){if($(i))$(i).checked=MOD;});
 var p;if(tab==='stock'){var box=$('cas').checked&&!CEL();p=buildStock(d,sel,box);$('grid').className='grid'+(box||(P.editar&&MOD)?' una':'');
  $('nres').textContent=BUSCA?(p.n+' encontrado'+(p.n===1?'':'s')):'';
  $('tit').textContent='Stock '+d.n;
  $('sub').innerHTML='Fecha: '+fecha+' &nbsp;·&nbsp; Total: '+fmt(p.total)+' prendas &nbsp;'+(verif(d.id)&&!fallas.length?'<span class="ok">✔ verificado con NinoxNet</span>':'<span class="warn">⚠ revisar'+(fallas.length?' (no se leyó: '+esc(fallas.join(', '))+')':'')+'</span>');
  var quit=Object.keys(OFF);$('tsel').textContent=(todas?'':'Temporadas: '+(sel.length?sel.join(', '):'ninguna'))+(quit.length?' · Quitados: '+quit.join(', '):'');
  $('grid').innerHTML=!sel.length?'<p>Tildá al menos una temporada.</p>':p.html||'<p>No hay artículos'+(BUSCA?' que coincidan con «'+esc(BUSCA)+'»':'')+'.</p>';
  marcarSel();
 }else{p=buildConj(d,$('det').checked,$('cas2').checked&&!CEL());$('grid').className='grid una';$('tit').textContent='Stock Conjuntos '+d.n;$('sub').innerHTML='Fecha: '+fecha+' &nbsp;·&nbsp; Total: <b>'+fmt(p.total)+' conjuntos</b> ('+esc(p.res.join(' · '))+')';$('tsel').textContent='';$('grid').innerHTML=p.html;marcarSel();}
 D.title=(tab==='conj'?'Conjuntos ':'Stock ')+d.n+' '+fecha.slice(0,10).replace(/\//g,'-');
 [].forEach.call(D.querySelectorAll('.bar button[data-id]'),function(b){b.className=(b.getAttribute('data-id')==cur)?'on':'';});
 [].forEach.call(D.querySelectorAll('.bar button[data-tab]'),function(b){b.className='tab'+(b.getAttribute('data-tab')===tab?' on':'');});
 var l=pend();$('save').style.display=l.length&&!SK?'flex':'none';$('lst').textContent='Cambios sin guardar en '+d.n+': '+l.join(' · ');}
function aviso(html,ok){var a=$('aviso');a.style.display=html?'block':'none';a.style.background=ok?'#163d22':'#4a1616';a.style.color='#fff';a.innerHTML=html||'';}
/* clave de casillero: 'COD|COLOR|TALLE' (prenda) o 'CJ|n|COLOR|TALLE' (conjunto = las 2 prendas juntas) */
function claves(k){if(k.indexOf('CJ|')!==0)return [k];var p=k.split('|'),cj=CONJS[+p[1]];return [cj.sh+'|'+p[2]+'|'+p[3],cj.re+'|'+p[2]+'|'+p[3]];}
function aplicar(k,dd){var ch=CH[cur];claves(k).forEach(function(x){ch[x]=(ch[x]||0)+dd;if(!ch[x])delete ch[x];});}
function valor(k){var q=cantidades(cur).q,ch=CH[cur],ks=claves(k);return {v:Math.min.apply(null,ks.map(function(x){return q[x]||0;})),n:Math.min.apply(null,ks.map(function(x){return (q[x]||0)+(ch[x]||0);}))};}
function keep(fn){var y=W.scrollY;fn();show();W.scrollTo(0,y);}
/* panel de abajo del celular: − y + grandes */
function sheet(){var s=$('sheet');if(!SK){s.style.display='none';$('fondo').style.display='none';return;}
 var p=SK.split('|'),cj=p[0]==='CJ',nom=cj?CONJS[+p[1]].n:arts[p[0]].d,col=cj?p[2]:p[1],tal=cj?p[3]:p[2],vv=valor(SK),v=vv.v,n=vv.n,dd=n-v,dep=DEPS.filter(function(x){return x.id==cur;})[0];
 s.innerHTML='<div class="h"></div><div class="t">'+esc(nom)+' · <b>'+esc(col)+'</b> · talle <b>'+esc(tal)+'</b><br>'+esc(dep.n)+'</div><div class="big"><button class="sm"'+(n<=0?' disabled':'')+'>−</button><div class="v">'+fmt(n)+'<small>'+(dd?'era '+fmt(v)+' ('+(dd>0?'+':'')+dd+')':'')+'</small></div><button class="sp">+</button></div><button class="ok">Listo</button>';
 s.style.display='block';$('fondo').style.display='block';
 function cambia(x){keep(function(){aplicar(SK,x);});sheet();}
 s.querySelector('.sm').onclick=function(){cambia(-1);};s.querySelector('.sp').onclick=function(){cambia(1);};
 s.querySelector('.ok').onclick=cerrarSheet;}
function cerrarSheet(){SK=null;keep(function(){});sheet();}
$('fondo').onclick=cerrarSheet;
if(OVER)$('cerrar').onclick=function(){if(pend().length&&!W.confirm('Tenés cambios sin guardar. ¿Cerrar igual?'))return;OVER.cerrar();};
[].forEach.call(D.querySelectorAll('.bar button[data-id]'),function(b){b.onclick=function(){if(pend().length&&!W.confirm('Tenés cambios sin guardar en este depósito. ¿Los descarto?'))return;CH[cur]={};cur=Number(b.getAttribute('data-id'));aviso('');show();};});
[].forEach.call(D.querySelectorAll('.bar button[data-tab]'),function(b){b.onclick=function(){tab=b.getAttribute('data-tab');show();};});
$('print').onclick=function(){W.print();};
[].forEach.call(CB,function(c){c.onchange=show;});$('cas').onchange=show;$('det').onchange=show;$('cas2').onchange=show;
['mod','mod2'].forEach(function(i){if($(i))$(i).onchange=function(){var c=this;keep(function(){MOD=c.checked;});};});
$('busca').oninput=function(){BUSCA=this.value.trim();show();};
$('all').onclick=function(){[].forEach.call(CB,function(c){c.checked=true;});show();};
$('none').onclick=function(){[].forEach.call(CB,function(c){c.checked=false;});show();};
$('aall').onclick=function(){OFF={};show();};
$('anone').onclick=function(){OFF={};codes.forEach(function(k){OFF[k]=1;});show();};
$('grid').onchange=function(e){var c=e.target;if(!c.classList||!c.classList.contains('ar'))return;keep(function(){if(c.checked)delete OFF[c.value];else OFF[c.value]=1;});};
$('grid').onclick=function(e){
 var b=e.target.closest&&e.target.closest('button.ed');
 if(b){if(b.disabled)return;var k=b.getAttribute('data-k'),dd=Number(b.getAttribute('data-d'));keep(function(){aplicar(k,dd);});return;}
 if(!CEL())return;
 var td=e.target.closest&&e.target.closest('td.tap');
 if(td&&MOD){SK=td.getAttribute('data-k');keep(function(){});sheet();
  var sc=D.querySelector('td.selcel'),sh=$('sheet');if(sc){var r=sc.getBoundingClientRect(),lim=W.innerHeight-sh.offsetHeight-12;if(r.bottom>lim)W.scrollBy(0,r.bottom-lim);else if(r.top<8)W.scrollBy(0,r.top-8);}
  return;}
 var h=e.target.closest&&e.target.closest('.art h2');
 if(h){var k2=h.parentNode.getAttribute('data-art');if(!k2||BUSCA)return;keep(function(){if(OPEN[k2])delete OPEN[k2];else OPEN[k2]=1;});}};
$('undo').onclick=function(){keep(function(){CH[cur]={};});};
$('guardar').onclick=async function(){
 var d=DEPS.filter(function(x){return x.id==cur;})[0],ch=CH[cur],ing=[],egr=[];
 for(var k in ch){if(!ch[k])continue;var p=k.split('|'),a=arts[p[0]];var it={ArticuloId:Number(a.id),Nombre:a.d,Cantidad:Math.abs(ch[k]),Precio:0,Serial:'',ColorId:a.cid[p[1]],ColorNombre:p[1],TalleId:a.tid[p[2]],TalleNombre:p[2]};(ch[k]>0?ing:egr).push(it);}
 if(!ing.length&&!egr.length)return;
 if(!W.confirm('Se va a guardar en NinoxNet, depósito '+d.n+':\n\n'+pend().join('\n')+'\n\n¿Confirmás?'))return;
 var g=$('guardar');g.disabled=true;g.textContent='Guardando...';var hechos=[],error='';
 async function enviar(action,items,tipo){var dto={SucursalId:d.id,DepositoId:d.id,Fecha:hoy(),Detalle:'Botón Prestysh ('+(USR||'?')+')',VerificarDuplicados:false,Articulos:items};
  var r=await fetch(ORIGIN+'/Stk/'+action,{method:'POST',credentials:'include',headers:{'Content-Type':'application/json','X-Requested-With':'XMLHttpRequest'},body:JSON.stringify({dto:dto})});
  var t=await r.text();if(!r.ok)throw new Error(tipo+': error '+r.status);var id=String(t).replace(/["\s]/g,'');if(!/^\d+$/.test(id))throw new Error(tipo+': NinoxNet respondió algo raro');hechos.push('<a style="color:#9fd3ff" target="_blank" href="'+ORIGIN+'/StockHistorial/ver/'+id+'">'+tipo+' n° '+id+'</a>');}
 try{if(ing.length)await enviar('ajIngresoStock',ing,'Ingreso');if(egr.length)await enviar('ajEgresoStock',egr,'Egreso');}catch(e){error=e.message;}
 try{await leerStock(d);}catch(e){}
 CH[cur]={};var f2=new Date();fecha=hoy()+' '+('0'+f2.getHours()).slice(-2)+':'+('0'+f2.getMinutes()).slice(-2);
 g.disabled=false;g.textContent='Guardar en NinoxNet';
 aviso(error?'⚠ No se pudo guardar todo: '+esc(error)+(hechos.length?'<br>Se guardó: '+hechos.join(', '):'')+'<br>Revisá el stock antes de volver a intentar.':'✔ Guardado en NinoxNet: '+hechos.join(', ')+'. El stock de arriba ya está actualizado.',!error);
 show();W.scrollTo(0,0);};
var lastW=W.innerWidth;W.addEventListener('resize',function(){if(W.innerWidth!==lastW){lastW=W.innerWidth;show();}});
if(!DEPS.length){D.body.innerHTML='<p style="padding:20px">Tu usuario no tiene depósitos asignados.</p>';return;}
show();
})();
