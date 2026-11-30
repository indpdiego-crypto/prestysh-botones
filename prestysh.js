(async function(){
/* ===== CONFIGURACION (permisos) =====
   Clave: usuario de NinoxNet (en minusculas). '*' = cualquier otro usuario.
   dep: depositos que ve (3 Flores, 1 La Salada, 2 Fabrica). stock/conj: que pestañas ve. editar: botones - y +. */
var PERMISOS={
 'marcos':{dep:[3,1,2],stock:true,conj:true,editar:false},
 '*':{dep:[3,1,2],stock:true,conj:true,editar:true}
};
var VERSION='1.1';
if(location.hostname.indexOf('ninox.com.ar')<0){alert('Abrí primero tu página de NinoxNet (prestysh.ninox.com.ar) y apretá el botón de nuevo.');return;}
var ND=(typeof nxdata!=='undefined'&&nxdata)||window.nxdata||{};
var USR=String(ND.usuario||'').toLowerCase();
var P=PERMISOS[USR]||PERMISOS['*'];
if(!P||(!P.stock&&!P.conj)){alert('Tu usuario no tiene permiso para usar este botón.');return;}
var TODOS=[{id:3,n:'Flores Prestysh'},{id:1,n:'La Salada Ocean'},{id:2,n:'Fabrica'}];
var DEPS=TODOS.filter(function(d){return P.dep.indexOf(d.id)>=0;});
var CONJ={sh:'SHTS001',re:'REME001'};
var W=window.__pW||window.open('','_blank');window.__pW=null;
if(!W){alert('El navegador bloqueó la ventana nueva. Permití ventanas emergentes para esta página y probá otra vez.');return;}
var ORIGIN=location.origin;
W.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Prestysh</title></head><body style="background:#16181d;color:#e6e6e6;margin:0"></body></html>');W.document.close();
function msg(t){W.document.body.innerHTML='<p style="font-family:Arial;padding:20px;font-size:16px">'+t+'</p>';}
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
var OFF={},cur=DEPS[0].id,tab=P.stock?'stock':'conj',BUSCA='';
var f=new Date();function hoy(){var f=new Date();return ('0'+f.getDate()).slice(-2)+'/'+('0'+(f.getMonth()+1)).slice(-2)+'/'+f.getFullYear();}
var fecha=hoy()+' '+('0'+f.getHours()).slice(-2)+':'+('0'+f.getMinutes()).slice(-2);
function buildStock(dep,sel,box){
 var C=cantidades(dep.id),q=C.q,sinVar=C.sinVar,ch=CH[dep.id],ed=!!P.editar;
 function cel(v,k,puede){var d=ch[k]||0,n=v+d;var num='<b class="'+(d?'chg':'')+'">'+fmt(n)+(d?'<small>('+(d>0?'+':'')+d+')</small>':'')+'</b>';
  var inner=(ed&&puede?'<button class="m ed" data-k="'+esc(k)+'" data-d="-1"'+(n<=0?' disabled':'')+'>−</button>':'')+num+(box?'<span class="box"></span>':'')+(ed&&puede?'<button class="p ed" data-k="'+esc(k)+'" data-d="1">+</button>':'');
  return '<td class="num'+(n?'':' zero')+'"><div class="cel">'+inner+'</div></td>';}
 var html='',total=0,otros=[],nvis=0,b=norm(BUSCA);
 function pick(k,off){return '<input type="checkbox" class="ar" value="'+esc(k)+'"'+(off?'':' checked')+'>';}
 codes.forEach(function(k){var a=arts[k];if(!visible(a,sel))return;if(b&&norm(a.c+' '+a.d).indexOf(b)<0)return;var off=!!OFF[k];
  if(!a.colors.length&&!a.sizes.length){if(lista.some(function(r){return r[1]===k;})||sinVar[k]){otros.push([k,a.d,sinVar[k]||0,off]);if(!off)total+=sinVar[k]||0;}return;}
  nvis++;var colors=a.colors.length?a.colors:[''],sizes=a.sizes.length?a.sizes:[''];
  var t='<div class="art'+(off?' off':'')+'"><h2><label>'+pick(k,off)+esc(k)+' '+esc(a.d)+'</label>'+(a.temps.length?' <small>('+esc(a.temps.join(', '))+')</small>':'')+(off?' <em>(no se imprime)</em>':'')+'</h2><table><tr><th>Color</th>'+sizes.map(function(s){return '<th>'+esc(s||'Único')+'</th>';}).join('')+'<th>Total</th></tr>';
  var ct=sizes.map(function(){return 0;}),g=0;
  colors.forEach(function(c){var rt=0;t+='<tr><td class="color">'+(c?dot(a,c):'')+esc(c||'Único')+'</td>';sizes.forEach(function(s,i){var key=k+'|'+c+'|'+s,v=(q[key]||0),n=v+(ch[key]||0);rt+=n;ct[i]+=n;t+=cel(v,key,a.cid[c]!=null&&a.tid[s]!=null);});g+=rt;t+='<td class="num'+(rt?'':' zero')+'">'+fmt(rt)+'</td></tr>';});
  t+='<tr class="tot"><td>Total</td>'+ct.map(function(v){return '<td class="num">'+fmt(v)+'</td>';}).join('')+'<td class="num">'+fmt(g)+'</td></tr></table></div>';
  if(!off)total+=g;html+=t;});
 if(otros.length){var todosOff=otros.every(function(o){return o[3];});html+='<div class="art'+(todosOff?' off':'')+'"><h2>OTROS</h2><table><tr><th>Código</th><th>Descripción</th><th>Stock</th></tr>'+otros.map(function(o){return '<tr'+(o[3]?' class="off"':'')+'><td><label>'+pick(o[0],o[3])+esc(o[0])+'</label></td><td>'+esc(o[1])+'</td><td class="num'+(o[2]?'':' zero')+'">'+fmt(o[2])+'</td></tr>';}).join('')+'</table></div>';}
 return {html:html,total:total,n:nvis+otros.length};}
function buildConj(dep,det,box){
 var C=cantidades(dep.id).q,A=arts[CONJ.sh],B=arts[CONJ.re];if(!A||!B)return {html:'<p>No encontré el short o la remera clásica.</p>',total:0};
 var T=A.sizes.concat(B.sizes.filter(function(s){return A.sizes.indexOf(s)<0;}));
 var cols=A.colors.concat(B.colors.filter(function(c){return A.colors.indexOf(c)<0;})).sort(),pares=[],soloS=[],soloR=[];
 function v(art,c,t){return C[art+'|'+c+'|'+t]||0;}
 cols.forEach(function(c){var a=0,b=0;T.forEach(function(t){a+=v(CONJ.sh,c,t);b+=v(CONJ.re,c,t);});if(a&&b)pares.push(c);else if(a)soloS.push(c);else if(b)soloR.push(c);});
 var ct=T.map(function(){return 0;}),g=0;
 var t='<div class="art"><h2>CONJUNTO CLÁSICO = '+esc(A.d)+' + '+esc(B.d)+'</h2><table><tr><th>Color</th>'+T.map(function(x){return '<th>'+esc(x)+'</th>';}).join('')+'<th>Total</th></tr>';
 pares.forEach(function(c){var rt=0;t+='<tr><td class="color">'+dot(A.hex[c]?A:B,c)+esc(c)+'</td>';
  T.forEach(function(x,i){var a=v(CONJ.sh,c,x),b=v(CONJ.re,c,x),n=Math.min(a,b);rt+=n;ct[i]+=n;var falta=n===0&&(a||b)?(a?'falta remera':'falta short'):'';
   t+='<td class="num'+(n?'':' zero')+'"><div class="cel"><b>'+fmt(n)+'</b>'+(box?'<span class="box"></span>':'')+'</div>'+(det?'<div class="det">short '+fmt(a)+' · rem '+fmt(b)+'</div>':'')+(falta&&!det?'<div class="det">'+falta+'</div>':'')+'</td>';});
  g+=rt;t+='<td class="num'+(rt?'':' zero')+'">'+fmt(rt)+'</td></tr>';});
 t+='<tr class="tot"><td>Total</td>'+ct.map(function(x){return '<td class="num">'+fmt(x)+'</td>';}).join('')+'<td class="num">'+fmt(g)+'</td></tr></table>';
 var nn=[];if(soloS.length)nn.push('Solo hay short (sin remera): '+soloS.join(', '));if(soloR.length)nn.push('Solo hay remera (sin short): '+soloR.join(', '));
 if(nn.length)t+='<div class="nota">'+esc(nn.join('  ·  '))+'</div>';
 return {html:t+'</div>',total:g};}
var css='*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#111;background:#fff;margin:0;padding:16px 16px 90px}.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}.bar button{padding:10px 16px;font-size:15px;border:1px solid #2d6cdf;background:#fff;color:#2d6cdf;border-radius:6px;cursor:pointer}.bar button.on{background:#2d6cdf;color:#fff}.bar .tab{border-color:#888;color:#333}.bar .tab.on{background:#555;color:#fff}.bar .sep{width:14px}.bar .print{margin-left:auto;background:#1a7f37;border-color:#1a7f37;color:#fff}header{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #000;margin-bottom:12px;padding-bottom:6px;gap:10px;flex-wrap:wrap}header h1{font-size:20px;margin:0}header span{font-size:12px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.grid.una{grid-template-columns:1fr}.art{break-inside:avoid;page-break-inside:avoid;margin-bottom:6px}.art h2{font-size:14px;margin:0 0 4px;text-align:center}table{width:100%;border-collapse:collapse;font-size:13px}th,td{border:1px solid #999;padding:4px 6px}th{background:#e9e9e9;text-align:center}td.num{text-align:center;font-weight:bold;font-size:14px}td.num.zero{color:#b5b5b5;font-weight:normal}td.color{white-space:nowrap}.dot{display:inline-block;width:10px;height:10px;border-radius:50%;border:1px solid #666;margin-right:5px;vertical-align:middle}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}tr.tot td{background:#f4f4f4;font-weight:bold}.ok{color:#1a7f37;font-weight:bold}.warn{color:#b00;font-weight:bold}.opts{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;margin:0 0 14px;padding:10px 12px;background:#f4f6fa;border-radius:6px;font-size:15px}.opts label{cursor:pointer;white-space:nowrap}.opts input[type=checkbox]{width:17px;height:17px;vertical-align:-3px;margin-right:4px}.opts a{color:#2d6cdf;cursor:pointer;font-size:13px;text-decoration:underline}.search{flex:1;min-width:220px;max-width:380px;padding:9px 12px;font-size:15px;border-radius:6px;border:1px solid #999}.cel{display:flex;align-items:center;justify-content:center;gap:7px}.cel b{min-width:2ch}.box{display:inline-block;width:38px;height:24px;border:1.5px solid #333;border-radius:3px;background:#fff}.m,.p{width:26px;height:26px;border-radius:5px;border:0;font-size:18px;font-weight:bold;line-height:24px;color:#fff;cursor:pointer;padding:0}.m{background:#b3261e}.p{background:#1a7f37}.m:disabled{opacity:.25;cursor:default}.chg{color:#c58a00}.chg small{display:block;font-size:11px;font-weight:normal}.det{font-size:10px;font-weight:normal;color:#777}.nota{font-size:12px;color:#555;margin-top:8px}.art h2 small{font-weight:normal;font-size:11px;color:#555}.art h2 label{cursor:pointer}input.ar{width:17px;height:17px;vertical-align:-3px;margin:0 6px 0 0;cursor:pointer}.art.off table,.art.off h2 small{opacity:.3}.art.off h2 label{color:#999;text-decoration:line-through}.art h2 em{font-weight:normal;font-size:11px;color:#b00}tr.off td{opacity:.35;text-decoration:line-through}#save{position:fixed;left:16px;right:16px;bottom:12px;display:none;align-items:center;gap:12px;padding:12px 14px;background:#2b2410;border:1px solid #8a6d1a;border-radius:8px;font-size:15px;color:#ffe7a3}#save .g{margin-left:auto;background:#1a7f37;color:#fff;border:0;padding:10px 18px;border-radius:6px;font-size:15px;font-weight:bold;cursor:pointer}#save .c{background:#444;color:#fff;border:0;padding:10px 14px;border-radius:6px;font-size:15px;cursor:pointer}#save span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#aviso{margin:0 0 12px;padding:10px 12px;border-radius:6px;display:none}@media print{.bar,.opts,.art.off,tr.off,input.ar,.art h2 em,.ed,#save,#aviso{display:none!important}body{padding:0}@page{size:A4;margin:10mm}}@media screen{html,body{background:#16181d!important;color:#e6e6e6}th{background:#2a2e36;color:#eee}th,td{border-color:#4a4f58}tr.tot td{background:#22262d}td.num.zero{color:#5c616b}.opts{background:#22262d}.bar button{background:#16181d;color:#6fa0ff}.bar .tab{color:#ddd}.bar .tab.on{background:#555;color:#fff}.bar button.on{background:#2d6cdf;color:#fff}.bar .print{background:#1a7f37;color:#fff}header{border-bottom-color:#888}.det,.nota,.art h2 small{color:#9aa0aa}.box{background:#16181d;border-color:#aaa}.dot{border-color:#aaa}.search{background:#111;color:#eee;border-color:#555}.chg{color:#ffd54a}.opts a{color:#6fa0ff}.ok{color:#4cc36b}.warn{color:#ff6b6b}.art.off h2 label{color:#777}}@media (max-width:700px){.grid{grid-template-columns:1fr}}';
var D=W.document;D.open();
var tabs=(P.stock?'<button class="tab" data-tab="stock">📦 Stock</button>':'')+(P.conj?'<button class="tab" data-tab="conj">👕 Conjuntos</button>':'');
D.write('<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Prestysh</title><style>'+css+'</style></head><body><div class="bar">'+tabs+'<span class="sep"></span>'+DEPS.map(function(d){return '<button data-id="'+d.id+'">'+esc(d.n)+'</button>';}).join('')+'<button class="print" id="print">Imprimir / Guardar PDF</button></div>'+
 '<div class="opts" id="ostock"><input class="search" id="busca" placeholder="🔍 Buscar artículo (código o nombre)..."><span id="nres"></span><b>Temporadas:</b>'+TODAS.map(function(t){return '<label><input type="checkbox" class="tp" checked value="'+esc(t)+'">'+esc(t)+'</label>';}).join('')+'<a id="all">Todas</a><a id="none">Ninguna</a> <b>Artículos:</b> <a id="aall">Todos</a> <a id="anone">Ninguno</a><label style="margin-left:auto"><input type="checkbox" id="cas"><b>Casilleros para completar</b></label></div>'+
 '<div class="opts" id="oconj"><label><input type="checkbox" id="det"><b>Ver cuántos shorts y remeras hay</b></label><label><input type="checkbox" id="cas2"><b>Casilleros para completar</b></label></div>'+
 '<div id="aviso"></div><header><h1 id="tit"></h1><span id="sub"></span><span id="tsel"></span></header><div class="grid" id="grid"></div>'+
 '<div id="save">✏️ <span id="lst"></span><button class="c" id="undo">Deshacer</button><button class="g" id="guardar">Guardar en NinoxNet</button></div></body></html>');
D.close();
function $(id){return D.getElementById(id);}
var CB=D.querySelectorAll('.tp');
function readSel(){return [].filter.call(CB,function(c){return c.checked;}).map(function(c){return c.value;});}
function verif(dep){var C=cantidades(dep).q,s=0;for(var k in C)s+=C[k];var sv=cantidades(dep).sinVar;for(var k2 in sv)s+=sv[k2];return s===TOT[dep];}
function pend(){var l=[],ch=CH[cur];for(var k in ch){if(ch[k]){var p=k.split('|');l.push(p[0]+' '+p[1]+' '+p[2]+' '+(ch[k]>0?'+':'')+ch[k]);}}return l;}
function show(){var d=DEPS.filter(function(x){return x.id==cur;})[0],sel=readSel(),todas=sel.length===TODAS.length;
 $('ostock').style.display=tab==='stock'?'':'none';$('oconj').style.display=tab==='conj'?'':'none';
 var p;if(tab==='stock'){var box=$('cas').checked;p=buildStock(d,sel,box);$('grid').className='grid'+(box||P.editar?' una':'');
  $('nres').textContent=BUSCA?(p.n+' encontrado'+(p.n===1?'':'s')):'';
  $('tit').textContent='Stock '+d.n;
  $('sub').innerHTML='Fecha: '+fecha+' &nbsp;·&nbsp; Total: '+fmt(p.total)+' prendas &nbsp;'+(verif(d.id)&&!fallas.length?'<span class="ok">✔ verificado con NinoxNet</span>':'<span class="warn">⚠ revisar'+(fallas.length?' (no se leyó: '+esc(fallas.join(', '))+')':'')+'</span>');
  var quit=Object.keys(OFF);$('tsel').textContent=(todas?'':'Temporadas: '+(sel.length?sel.join(', '):'ninguna'))+(quit.length?' · Quitados: '+quit.join(', '):'');
  $('grid').innerHTML=!sel.length?'<p>Tildá al menos una temporada.</p>':p.html||'<p>No hay artículos'+(BUSCA?' que coincidan con «'+esc(BUSCA)+'»':'')+'.</p>';
 }else{p=buildConj(d,$('det').checked,$('cas2').checked);$('grid').className='grid una';$('tit').textContent='Stock Conjuntos '+d.n;$('sub').innerHTML='Fecha: '+fecha+' &nbsp;·&nbsp; Total: <b>'+fmt(p.total)+' conjuntos</b>';$('tsel').textContent='';$('grid').innerHTML=p.html;}
 D.title=(tab==='conj'?'Conjuntos ':'Stock ')+d.n+' '+fecha.slice(0,10).replace(/\//g,'-');
 [].forEach.call(D.querySelectorAll('.bar button[data-id]'),function(b){b.className=(b.getAttribute('data-id')==cur)?'on':'';});
 [].forEach.call(D.querySelectorAll('.bar button[data-tab]'),function(b){b.className='tab'+(b.getAttribute('data-tab')===tab?' on':'');});
 var l=pend();$('save').style.display=l.length&&tab==='stock'?'flex':'none';$('lst').textContent='Cambios sin guardar en '+d.n+': '+l.join(' · ');}
function aviso(html,ok){var a=$('aviso');a.style.display=html?'block':'none';a.style.background=ok?'#163d22':'#4a1616';a.style.color='#fff';a.innerHTML=html||'';}
function keep(fn){var y=W.scrollY;fn();show();W.scrollTo(0,y);}
[].forEach.call(D.querySelectorAll('.bar button[data-id]'),function(b){b.onclick=function(){if(pend().length&&!W.confirm('Tenés cambios sin guardar en este depósito. ¿Los descarto?'))return;CH[cur]={};cur=Number(b.getAttribute('data-id'));aviso('');show();};});
[].forEach.call(D.querySelectorAll('.bar button[data-tab]'),function(b){b.onclick=function(){tab=b.getAttribute('data-tab');show();};});
$('print').onclick=function(){W.print();};
[].forEach.call(CB,function(c){c.onchange=show;});$('cas').onchange=show;$('det').onchange=show;$('cas2').onchange=show;
$('busca').oninput=function(){BUSCA=this.value.trim();show();};
$('all').onclick=function(){[].forEach.call(CB,function(c){c.checked=true;});show();};
$('none').onclick=function(){[].forEach.call(CB,function(c){c.checked=false;});show();};
$('aall').onclick=function(){OFF={};show();};
$('anone').onclick=function(){OFF={};codes.forEach(function(k){OFF[k]=1;});show();};
$('grid').onchange=function(e){var c=e.target;if(!c.classList||!c.classList.contains('ar'))return;keep(function(){if(c.checked)delete OFF[c.value];else OFF[c.value]=1;});};
$('grid').onclick=function(e){var b=e.target.closest&&e.target.closest('button.ed');if(!b||b.disabled)return;var k=b.getAttribute('data-k'),dd=Number(b.getAttribute('data-d'));keep(function(){var ch=CH[cur];ch[k]=(ch[k]||0)+dd;if(!ch[k])delete ch[k];});};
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
if(!DEPS.length){D.body.innerHTML='<p style="padding:20px">Tu usuario no tiene depósitos asignados.</p>';return;}
show();
})();
