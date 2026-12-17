(async function prestyshMain(){
/* ===== CONFIGURACION (permisos) =====
   Clave: usuario de NinoxNet (en minusculas). '*' = cualquier otro usuario.
   dep: depositos que ve (3 Flores, 1 La Salada, 2 Fabrica). stock/conj: que pestañas ve. editar: botones - y +. */
var PERMISOS={
 'marcos':{dep:[3],stock:true,conj:true,editar:false},
 '*':{dep:[3,1,2],stock:true,conj:true,editar:true}
};
var VERSION='2.10.4';
/* v2.8: botón con funciones elegidas (por ejemplo el de Flores). El instalador pone window.__pPerm={clave:false,...,dep:[3]}.
   Sin __pPerm (el botón de Diego y el de su hermano) está todo prendido como siempre.
   v2.9: botón "remoto": window.__pPerm='remoto:flores' -> las llaves se leen de permisos-flores.json del repo cada vez que lo tocan
   (así se cambian sin reinstalar). Si no se puede leer, queda solo el Stock del local, sin modificar. */
/* v2.10: los permisos de los botones de los locales se guardan en NinoxNet, en el cliente "ZZ PRESTYSH BOTONES (NO USAR)" (campo Observaciones = OtrosDatos).
   Diego los cambia desde su botón (pestaña "Botones de los locales"). Si NinoxNet no contesta, se usa permisos-<nombre>.json de GitHub (como antes). */
var CFG_ID=31;
async function leerCfg(base){var r=await fetch(base+'Cliente/jsGetSimple?id='+CFG_ID+'&t='+Date.now(),{credentials:'include',cache:'no-store',headers:{'Accept':'application/json','X-Requested-With':'XMLHttpRequest'}});
 if(!r.ok)throw new Error('NinoxNet '+r.status);var d=JSON.parse(await r.text());if(!d||!/PRESTYSH BOTONES/i.test(d.Nombre||''))throw new Error('no está el cliente de configuración');
 var j=JSON.parse(d.OtrosDatos||'{}');if(!j||typeof j.botones!=='object')throw new Error('formato');return {d:d,j:j};}
if(typeof window.__pPerm==='string'&&window.__pPerm.indexOf('remoto:')===0){
 var pNom=window.__pPerm.slice(7).replace(/[^a-z0-9_-]/gi,'').toLowerCase()||'flores',pNx=null;
 try{pNx=await leerCfg(location.origin+'/');}catch(e){window.__pCfgErr=String(e);}
 if(pNx){var pB=pNx.j.botones[pNom];
  if(pB&&Array.isArray(pB.dep)&&pB.dep.length)window.__pPerm=pB;
  else{window.__pPerm={__soloLo:1,st_stock:true,editar:false,dep:(pB&&pB.dep&&pB.dep.length?pB.dep:[3])};setTimeout(function(){alert('Este botón no tiene permisos cargados. Pedile a Diego que lo revise.');},50);}
 }
 else try{
  var pR=await fetch('https://raw.githubusercontent.com/indpdiego-crypto/prestysh-botones/main/permisos-'+pNom+'.json?t='+Date.now(),{cache:'no-store'});
  if(!pR.ok)throw new Error(pR.status);
  var pJ=await pR.json();
  if(!pJ||typeof pJ!=='object'||!Array.isArray(pJ.dep)||!pJ.dep.length)throw new Error('formato');
  window.__pPerm=pJ;
 }catch(e){
  window.__pPermErr=String(e);window.__pPerm={__soloLo:1,st_stock:true,editar:false,dep:[3]};
  setTimeout(function(){alert('No se pudo conectar bien con internet: por ahora se abre solo el Stock. Probá de nuevo en un rato.');},50);
 }
}
var PF=(window.__pPerm&&typeof window.__pPerm==='object')?window.__pPerm:null;
/* __soloLo: modo de emergencia, solo lo que diga true explícito */
function OK(k){return !PF||(PF.__soloLo?PF[k]===true:PF[k]!==false);}
if(!window.__pInPopup&&location.hostname.indexOf('ninox.com.ar')<0){alert('Abrí primero tu página de NinoxNet (prestysh.ninox.com.ar) y apretá el botón de nuevo.');return;}

/* ===== ETIQUETAS: en la pantalla del ingreso (/StockHistorial/ver/...) ===== */
if(!window.__pInPopup&&window.bcgen&&/\/stockhistorial\/ver\//i.test(location.pathname)){
 /* v2.9.3: el botón abre una ventana "Cargando..." antes de saber dónde está; acá no se usa: se cierra sola */
 if(window.__pW){try{window.__pW.close();}catch(e){}window.__pW=null;}
 var BC=window.bcgen,old=document.getElementById('nx-etiq');if(old){old.scrollIntoView({behavior:'smooth'});return;}
 var esc2=function(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
 var lote=null;try{lote=BC.generarLoteHistorial();}catch(e){}
 if(!lote||!lote.length){alert('No pude armar las etiquetas de este ingreso. Usá el botón "Codigos de barra" de NinoxNet.');return;}
 var box=document.createElement('div');box.id='nx-etiq';
 box.style.cssText='margin:10px 0 14px;padding:12px 16px;background:#1b1f26;color:#ddd;border:2px solid #e08a1e;border-radius:10px;font:14px Arial,sans-serif';
 var tot=function(){return [].reduce.call(box.querySelectorAll('input[data-i]'),function(a,i){return a+(parseInt(i.value,10)||0);},0);};
 box.innerHTML='<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button type="button" id="nx-etiq-ir" style="background:#e08a1e;color:#fff;border:0;border-radius:8px;padding:12px 20px;font-size:19px;font-weight:bold;cursor:pointer">🏷 Imprimir etiquetas (<span id="nx-etiq-n"></span>)</button>'+
  '<span id="nx-etiq-msg" style="font-size:14px;opacity:.8">Una etiqueta por prenda. Si querés menos o más, cambiá el número.</span><label style="font-size:13px;opacity:.85">Hoja: <select id="nx-etiq-giro" style="background:#111;color:#fff;border:1px solid #555;border-radius:4px;padding:3px"><option value="90">Vertical</option><option value="270">Vertical (dada vuelta)</option><option value="0">Como viene de NinoxNet</option></select></label><button type="button" id="nx-etiq-x" style="margin-left:auto;background:none;border:1px solid #555;color:#bbb;border-radius:6px;padding:6px 10px;cursor:pointer">✕</button></div>'+
  '<table style="width:100%;border-collapse:collapse;margin-top:10px;font-size:14px"><tr style="color:#9aa0aa;font-size:12px;text-transform:uppercase"><td style="padding:4px 8px">Artículo</td><td>Color</td><td>Talle</td><td>Código</td><td style="text-align:center">Etiquetas</td></tr>'+
  lote.map(function(it,i){var a=it.articulo||{};return '<tr style="border-top:1px solid #333"><td style="padding:5px 8px">'+esc2(it.descripcion)+'</td><td>'+esc2(a.ColorNombre||'')+'</td><td>'+esc2(a.TalleNombre||'')+'</td><td style="opacity:.7">'+esc2(it.barcode)+'</td><td style="text-align:center"><input data-i="'+i+'" type="number" min="0" value="'+(parseInt(it.cantidad,10)||0)+'" style="width:60px;background:#111;border:1px solid #555;color:#fff;text-align:center;border-radius:4px;padding:3px"></td></tr>';}).join('')+'</table>';
 var dest=document.querySelector('#w_stockhistorial_ver_tab');dest=dest&&dest.closest('.panel,.box,.card,.container,.container-fluid')||document.querySelector('.container,.container-fluid')||document.body;
 dest.insertBefore(box,dest.firstChild);box.scrollIntoView({behavior:'smooth'});
 var nEl=box.querySelector('#nx-etiq-n'),msg=box.querySelector('#nx-etiq-msg');nEl.textContent=tot();
 box.oninput=function(){nEl.textContent=tot();};
 box.querySelector('#nx-etiq-x').onclick=function(){box.remove();};
 /* v2.9.3: siempre empieza en Vertical (antes recordaba la última elección y podía quedar en otra) */
 var sel=box.querySelector('#nx-etiq-giro');sel.value='90';try{localStorage.removeItem('nxPrestyshEtiqGiro');}catch(e){}
 var cargarPdfLib=function(){if(window.PDFLib)return Promise.resolve();return new Promise(function(ok,mal){var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';s.onload=ok;s.onerror=function(){mal(new Error('no cargó pdf-lib'));};document.head.appendChild(s);setTimeout(function(){mal(new Error('tardó'));},15000);});};
 box.querySelector('#nx-etiq-ir').onclick=async function(){
  var b=this,arr=[];
  lote.forEach(function(it,i){var q=parseInt(box.querySelector('input[data-i="'+i+'"]').value,10)||0;if(q<=0)return;var a=it.articulo||{};
   var o={descripcion:String(it.descripcion||'').replace(/=/g,'-'),barcode:String(it.barcode),cantidad:String(q),codigo:String(it.codigo||a.Codigo||'').replace(/=/g,'-')};
   if(it.descripcion2)o.descripcion2=String(it.descripcion2).replace(/=/g,'-');if(it.custom)o.custom=String(it.custom).replace(/=/g,'-');
   if(it.precio1)o.precio1=it.precio1;if(it.precio2)o.precio2=it.precio2;if(it.precio3)o.precio3=it.precio3;
   if(a.TalleNombre)o.talleNombre=a.TalleNombre;if(a.ColorNombre)o.colorNombre=a.ColorNombre;arr.push(o);});
  if(!arr.length){alert('No hay etiquetas para imprimir (todas en 0).');return;}
  b.disabled=true;msg.textContent='Preparando etiquetas…';
  try{
   var tpl=(BC.Plantilla&&BC.Plantilla.PdfTemplateNombre)||BC.defaultPdfTemplate||'articulos';
   var r=await fetch((window.baseUrl||'/')+'pdf/CodigosBarras',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({Template:tpl,Articulos:arr})});
   if(!r.ok)throw new Error('NinoxNet respondió '+r.status);
   var blob=await r.blob(),giro=Number(sel.value)||0;
   /* v2.5.2: la etiqueta es ancha (104 x 25 mm) y Chrome la pone en "Horizontal". Se gira la hoja del PDF para que Chrome elija "Vertical" solo. */
   if(giro){try{msg.textContent='Preparando etiquetas (vertical)…';await cargarPdfLib();var PL=window.PDFLib,doc=await PL.PDFDocument.load(await blob.arrayBuffer());
    /* v2.9.3: se arma un PDF nuevo con hojas de verdad verticales (angostas y altas) y la etiqueta dibujada girada, así Edge elige "Vertical" solo */
    var pgs=doc.getPages(),ok3=pgs.every(function(p){return !(p.getRotation().angle||0);});
    if(ok3){var nd=await PL.PDFDocument.create(),em=await nd.embedPages(pgs);
     em.forEach(function(e){var w=e.width,h=e.height,np=nd.addPage([h,w]);
      if(giro===90)np.drawPage(e,{x:0,y:w,rotate:PL.degrees(-90)});else np.drawPage(e,{x:h,y:0,rotate:PL.degrees(90)});});
     blob=new Blob([await nd.save()],{type:'application/pdf'});}
    else{pgs.forEach(function(p){p.setRotation(PL.degrees(((p.getRotation().angle||0)+giro)%360));});blob=new Blob([await doc.save()],{type:'application/pdf'});}
    }catch(e){console.warn('Prestysh: no pude girar el PDF',e);}}
   var url=URL.createObjectURL(blob);
   var fr=document.createElement('iframe');fr.style.cssText='position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0';
   fr.onload=function(){setTimeout(function(){try{fr.contentWindow.focus();fr.contentWindow.print();msg.textContent='✔ Listo: elegí Imprimir en la ventana.';}catch(e){window.open(url,'_blank');msg.textContent='Se abrió el PDF en otra pestaña: imprimilo con Ctrl+P.';}b.disabled=false;},400);};
   fr.src=url;document.body.appendChild(fr);setTimeout(function(){fr.remove();URL.revokeObjectURL(url);},300000);
  }catch(e){b.disabled=false;msg.textContent='';alert('No pude preparar las etiquetas ('+e.message+'). Usá el botón "Codigos de barra" de NinoxNet.');}};
 return;
}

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
   var v=parseFloat(String(i.value||'0').replace(',','.'))||0,nv=(v===5)?0:5;
   var vt0=document.getElementById('m_venta_total'),antes=vt0?String(vt0.value||vt0.textContent):'';
   i.value=nv;
   if(window.jQuery){window.jQuery(i).trigger('input').trigger('change');}else{i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));}
   /* v2.9.1: con el 5% puesto, el pago mixto queda con todo en transferencia (cuando NinoxNet termina de recalcular el total) */
   var n=0,esp=setInterval(function(){var vt=document.getElementById('m_venta_total'),ahora=vt?String(vt.value||vt.textContent):'';n++;
    if(ahora!==antes||n>=15){clearInterval(esp);if(window.__pMixtoTr)window.__pMixtoTr(!!nv);}},100);
   toast(nv?'✔ Recargo 5% puesto (F7 de nuevo para sacarlo)':'✔ Recargo sacado (0%)',true);};
  /* Se escucha al apretar y, por si el navegador se "come" el apretar, también al soltar. */
  window.addEventListener('keydown',function(e){if(!esF7(e))return;e.preventDefault();e.stopPropagation();if(e.repeat)return;ultimo=Date.now();recargo();},true);
  window.addEventListener('keyup',function(e){if(!esF7(e))return;e.preventDefault();e.stopPropagation();if(Date.now()-ultimo<1500)return;recargo();},true);}
 /* F6 = borrar todos los artículos de la venta (pregunta antes) */
 if(!window.__pF6&&OK('pv_borrar')){window.__pF6=1;
  window.__pBorrarTodo=function(){
   var filas=[].filter.call((document.getElementById('m_articulostabla_tabla_body')||PVBODY).querySelectorAll('tr'),function(tr){var c=tr.querySelector('.item-Codigo,.item-Articulo');return c&&(c.value||c.textContent||'').trim();}).length;
   if(!filas){alert('No hay artículos para borrar.');return;}
   if(!confirm('¿Borrar TODOS los artículos de esta venta?'))return;
   var t=window.mPvVenta&&window.mPvVenta.mArticulosTabla;
   if(t&&typeof t.limpiar==='function'){try{t.limpiar();if(typeof t.onChange==='function')t.onChange();}catch(e){alert('No pude borrar los artículos ('+e.message+').');}}
   else alert('No pude borrar los artículos en esta pantalla.');
   if(window.__resumenPV)window.__resumenPV.refresh(true);};
  var esF6=function(e){return e.key==='F6'||e.keyCode===117||e.which===117;},ult6=0;
  window.addEventListener('keydown',function(e){if(!esF6(e))return;e.preventDefault();e.stopPropagation();if(e.repeat)return;ult6=Date.now();window.__pBorrarTodo();},true);
  window.addEventListener('keyup',function(e){if(!esF6(e))return;e.preventDefault();e.stopPropagation();if(Date.now()-ult6<1500)return;window.__pBorrarTodo();},true);}
 /* v2.2: avisos, cancelar última venta, cobro mixto y ticket sin internet */
 var pvToast=function(t,ok,ms){var d=document.getElementById('nx-pf7');if(!d){d=document.createElement('div');d.id='nx-pf7';document.body.appendChild(d);}
  d.style.cssText='position:fixed;right:18px;top:16px;z-index:2147483647;max-width:420px;padding:10px 14px;border-radius:8px;font:15px Arial,sans-serif;box-shadow:0 4px 16px #0008;'+(ok?'background:#163d22;color:#bff0c9;border:1px solid #2f7a45':'background:#4a1616;color:#ffd0d0;border:1px solid #8a2a2a');
  d.textContent=t;clearTimeout(d._t);d._t=setTimeout(function(){d.remove();},ms||3500);};
 var pvNum=function(v){v=String(v==null?'':v).trim();if(v.indexOf(',')>=0)v=v.replace(/\./g,'').replace(',','.');var n=parseFloat(v);return isNaN(n)?0:n;};
 var pvPlata=function(v){return parseInt(String(v==null?'':v).split(',')[0].replace(/[^\d]/g,''),10)||0;};
 var pvPesos=function(n){return '$'+Math.round(n).toLocaleString('es-AR',{maximumFractionDigits:0});};
 var pvEsc=function(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
 var ULT='nxPrestyshUltimaVenta',REI='nxPrestyshReimprimir';
 /* v2.10.1: reimprimir la última venta (aunque haya sido SIN ticket): se guarda la venta y la imprime NinoxNet con su propia impresora */
 var pvGuardaReimp=function(dto){try{localStorage.removeItem(REI);if(dto&&(dto.Articulos||[]).length)localStorage.setItem(REI,JSON.stringify({ts:Date.now(),id:dto.FacturaId||null,total:pvNum(dto.Total),dto:dto}));}catch(e){}};
 window.__pReimprimir=function(){
  var u=null;try{u=JSON.parse(localStorage.getItem(REI)||'null');}catch(e){}
  if(!u||!u.dto||Date.now()-u.ts>12*3600e3){pvToast('No hay una venta reciente para reimprimir en esta compu.',false,5000);return;}
  var PV=window.mPvVenta||{},on=null;try{on=(0,eval)('typeof PrintService==="undefined"?null:PrintService.Online()');}catch(e){}
  var pdf=!!(PV.settings&&PV.settings.pvconfig&&PV.settings.pvconfig.PdfLocal);
  if(on!==true&&!pdf){pvToast('⚠ No se puede reimprimir: la impresora de NinoxNet (NxPrinter) no está conectada.',false,7000);return;}
  if(typeof PV.flushImpresionPendiente!=='function'){pvToast('⚠ No pude reimprimir en esta pantalla. Buscá la venta en Ventas de NinoxNet.',false,7000);return;}
  var a=PV._vrImpresionPendiente,b=PV._vrImpresionYaHecha;
  try{PV._vrImpresionPendiente=u.dto;PV.flushImpresionPendiente();
   pvToast('🔁 Reimprimiendo la venta de '+pvPesos(u.total)+' ('+new Date(u.ts).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'})+')',true,5000);}
  catch(e){pvToast('⚠ No pude reimprimir ('+e.message+').',false,7000);}
  PV._vrImpresionPendiente=a;PV._vrImpresionYaHecha=b;};
 /* "3 bermudas y 7 remeras" */
 var pvResumenArts=function(arts){var g={},o=[];(arts||[]).forEach(function(a){var w=String(a.Nombre||a.ArticuloDescripcion||'').trim().split(/\s+/)[0].toLowerCase()||'artículo';var q=pvNum(a.Cantidad);if(!g[w]){g[w]=0;o.push(w);}g[w]+=q;});
  var p=o.map(function(w){var q=g[w];return q+' '+(q===1?w:(/s$/.test(w)?w:w+'s'));});return p.length>1?p.slice(0,-1).join(', ')+' y '+p[p.length-1]:(p[0]||'');};
 /* Ticket propio cuando la venta no se pudo guardar por falta de internet */
 var pvTicket=function(dto){try{
  var arts=(dto&&dto.Articulos)||[],tot=pvNum(dto&&dto.Total),f=new Date(),med=(dto&&dto.Medios)||[];
  var L=arts.map(function(a){var ct=[a.ColorNombre,a.TalleNombre].filter(Boolean).join(' ');return '<tr><td>'+pvNum(a.Cantidad)+' '+pvEsc(a.Nombre||a.ArticuloDescripcion||'')+(ct?'<br><small>'+pvEsc(ct)+'</small>':'')+'</td><td class="r">'+pvPesos(pvNum(a.Total))+'</td></tr>';}).join('');
  var M=med.length?med.map(function(m){var t=m.Tipo||m.tipo;return '<tr><td>'+pvEsc(t===1?'Efectivo':(m.Nombre||m.nombre||'Pago'))+'</td><td class="r">'+pvPesos(pvNum(m.Importe!=null?m.Importe:m.importe))+'</td></tr>';}).join(''):'';
  var html='<!doctype html><html><head><meta charset="utf-8"><style>@page{size:80mm auto;margin:3mm}body{font:12px "Courier New",monospace;color:#000;margin:0;width:72mm}h1{font-size:16px;text-align:center;margin:0 0 2px}.c{text-align:center}table{width:100%;border-collapse:collapse}td{vertical-align:top;padding:1px 0}.r{text-align:right;white-space:nowrap;padding-left:6px}hr{border:0;border-top:1px dashed #000;margin:5px 0}small{font-size:11px}</style></head><body>'+
   '<h1>PRESTYSH</h1><div class="c">'+f.toLocaleDateString('es-AR')+' '+f.toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'})+'</div><hr><table>'+L+'</table><hr><table><tr><td><b>TOTAL</b></td><td class="r"><b>'+pvPesos(tot)+'</b></td></tr>'+M+'</table><hr><div class="c"><b>Detalle de compra</b><br>No válido como factura</div></body></html>';
  var fr=document.createElement('iframe');fr.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(fr);
  var d=fr.contentWindow.document;d.open();d.write(html);d.close();
  setTimeout(function(){try{fr.contentWindow.focus();fr.contentWindow.print();}catch(e){}setTimeout(function(){fr.remove();},60000);},300);
  pvToast('⚠ Sin internet: la venta quedó guardada para sincronizar. Se mandó a imprimir el detalle para el cliente.',false,9000);
 }catch(e){pvToast('No pude imprimir el detalle ('+e.message+').',false);}};
 if(!window.__pEv&&window.mPvVenta&&window.mPvVenta.el&&window.jQuery){window.__pEv=1;
  var $el=window.jQuery(window.mPvVenta.el);
  $el.on('venta:nueva',function(e,dto){pvGuardaReimp(dto);if(window.__pMixtoLimpiar)window.__pMixtoLimpiar();try{if(!dto||!dto.FacturaId||!(dto.Articulos||[]).length)return;
   localStorage.setItem(ULT,JSON.stringify({suc:dto.SucursalId||null,id:dto.FacturaId,total:pvNum(dto.Total),arts:dto.Articulos,res:pvResumenArts(dto.Articulos),ts:Date.now()}));
   if(window.__pExtraRefresh)window.__pExtraRefresh(true);}catch(x){}});
  /* v2.5.3: sin internet, que imprima NinoxNet su propio ticket (NinoxNet lo trae apagado: config PvImprimirSinConexion).
     'venta:error' se dispara justo antes de que NinoxNet decida si imprime, así que se prende acá. */
  $el.on('venta:error',function(e,dto){pvGuardaReimp(dto);if(window.__pMixtoLimpiar)window.__pMixtoLimpiar();if(!OK('pv_ticket'))return;var s=window.mPvVenta&&window.mPvVenta.settings;
   if(s&&s.imprime&&!(dto&&dto.Electronica)){try{if(!s.config)s.config={};s.config.PvImprimirSinConexion=true;
     pvToast('⚠ Sin internet: la venta quedó guardada para sincronizar. Se imprime el ticket de NinoxNet.',false,9000);return;}catch(x){}}
   pvTicket(dto);});
  try{var s0=window.mPvVenta.settings;if(s0&&OK('pv_ticket')){if(!s0.config)s0.config={};s0.config.PvImprimirSinConexion=true;}}catch(x){}}
 window.__pTicketPrueba=pvTicket;
 window.__pCancelarUltima=function(){
  var u=null;try{u=JSON.parse(localStorage.getItem(ULT)||'null');}catch(e){}
  if(!u){alert('No hay una venta reciente para cancelar.');return;}
  if(!confirm('¿Cancelar esta venta?\n\nSe ELIMINA en NinoxNet (igual que el botón Eliminar) la venta de '+pvPesos(u.total)+' ('+u.res+') y sus artículos vuelven a la pantalla.'))return;
  var t=window.mPvVenta&&window.mPvVenta.mArticulosTabla;
  if(!t||typeof t.agregarArrayTabla!=='function'){alert('No puedo cargar artículos en esta pantalla.');return;}
  var b=document.getElementById('nx-cancelar');if(b){b.disabled=true;b.textContent='Eliminando…';}window.__pAnulando=1;
  window.jQuery.ajax({url:(window.baseUrl||'/')+'venta/ajEliminar',type:'POST',data:{id:u.id},
   success:function(){window.__pAnulando=0;localStorage.removeItem(ULT);localStorage.removeItem(REI);
    try{t.agregarArrayTabla(u.arts);if(typeof t.onChange==='function')t.onChange();}catch(e){alert('La venta se eliminó, pero no pude volver a cargar los artículos ('+e.message+'). Cargalos a mano: '+u.res);}
    pvToast('✔ Venta eliminada. Los artículos ya están cargados de nuevo ('+u.res+').',true,6000);if(window.__pExtraRefresh)window.__pExtraRefresh(true);},
   error:function(r){window.__pAnulando=0;var m=r&&r.responseJSON&&r.responseJSON.Mensaje;alert('NinoxNet no dejó eliminar la venta'+(m?': '+m:'.')+'\nNo se tocó nada.');if(window.__pExtraRefresh)window.__pExtraRefresh(true);}});};
 /* Cobro mixto: efectivo + transferencia */
 /* v2.5.3: buscar el cuadro de formas de pago de NinoxNet aunque no esté en window.mediosPago */
 var pvMP=function(){var c=[window.mediosPago],pv=window.mPvVenta||{};
  for(var k in pv){try{c.push(pv[k]);}catch(e){}}
  [].forEach.call(document.querySelectorAll('[id*="medios"],[id*="Medios"],[id*="pago"],[id*="Pago"]'),function(el){try{var a=el.__vue_app__;if(a&&a._instance&&a._instance.proxy)c.push(a._instance.proxy);if(el.__vue__)c.push(el.__vue__);if(el._vnode&&el._vnode.component)c.push(el._vnode.component.proxy);}catch(e){}});
  for(var i=0;i<c.length;i++){var o=c[i];try{if(o&&typeof o==='object'&&typeof o.cargarMediosPago==='function')return o;}catch(e){}}
  for(var k2 in window){try{var w=window[k2];if(w&&typeof w==='object'&&w!==window&&!w.nodeType&&typeof w.cargarMediosPago==='function')return w;}catch(e){}}return null;};
 var pvCtaId=function(c){return c&&(c.cuentaBancariaId||c.CuentaBancariaId||c.id||c.Id);};
 var pvCta=function(mp){mp=mp||{};var cs=mp.cuentasBancarias||[],br=(mp.botonesRapidos||[]).filter(function(b){return String(b.tipo||b.Tipo||'').toLowerCase()==='transferencia'&&(b.cuentaBancariaId||b.CuentaBancariaId);})[0];
  var id=br&&(br.cuentaBancariaId||br.CuentaBancariaId);var c=(id&&cs.filter(function(x){return String(pvCtaId(x))===String(id);})[0])||cs[0]||null;
  if(c)return {cuentaBancariaId:pvCtaId(c),descripcion:c.descripcion||c.Descripcion||c.nombre||c.Nombre||''};
  return id?{cuentaBancariaId:id,descripcion:br.nombre||br.Nombre||'Transferencia'}:null;};
 window.__pCobrar=async function(ef,tr){
  var mp=pvMP();
  if(!mp){alert('No encontré el cuadro de formas de pago de NinoxNet en esta pantalla (mandale una foto a Claude). Por ahora cargá la transferencia a mano.');return;}
  var cta=pvCta(mp);
  if(tr>0&&!cta&&typeof mp.getConfig==='function'){try{await mp.getConfig();}catch(e){}cta=pvCta(mp);}
  if(tr>0&&!cta){alert('NinoxNet no tiene una cuenta para transferencias en este punto de venta (se configura en Configuración › Módulos › Medios de pago). Por ahora cargala a mano.');return;}
  var hoy=typeof mp.getFechaHoy==='function'?mp.getFechaHoy():null,arr=[];
  if(ef>0)arr.push({id:0,tipo:1,nombre:'Efectivo',importe:ef,importePesos:ef});
  if(tr>0)arr.push({id:0,tipo:8,nombre:'Transferencia',importe:tr,importePesos:tr,detalle:cta.descripcion||cta.nombre||'',
   transferencia:{cuentaBancariaId:cta.cuentaBancariaId,cuentaBancariaDestinoId:null,importe:tr,importePesos:tr,numero:'',detalle:'',fecha:hoy,acreditado:mp.transferenciaAcreditadaDefault!==false}});
  /* v2.7.0: NinoxNet tiene 2 cuadros de pagos: el nuevo (window.mediosPago) y el viejo (mPvVenta.wMedios).
     La caja usa UNO solo (variable nuevoMediosPago). Si se cargan los pagos en el que no usa, NinoxNet no los ve
     (eso pasaba en Ocean: "falta $-58.800" y después "falta cobrar $58.800"). Ahora se cargan en el que usa
     la caja, se le pasa el total y SOLO se cobra si NinoxNet dice que no falta ni sobra nada. */
  var PV=window.mPvVenta||{},base=null;
  try{if(typeof PV.getTotalBase==='function')base=parseFloat((PV.getTotalBase()-((PV.m_venta&&PV.m_venta.retenciones)||0)).toFixed(2));}catch(e){}
  var nuevo=null;try{nuevo=(0,eval)('typeof nuevoMediosPago==="undefined"?null:nuevoMediosPago');}catch(e){}
  var pendNx=function(){try{if(typeof PV.mediosGetPendiente==='function')return pvNum(PV.mediosGetPendiente());}catch(e){}return pvNum(mp.pendiente);};
  var aPagar=function(){try{if(base>0){if(typeof PV.mediosAPagar==='function')PV.mediosAPagar(base);else if(typeof mp.aPagar==='function')mp.aPagar(base);}}catch(e){}};
  var arrViejo=[];
  if(ef>0)arrViejo.push({Id:0,Tipo:1,Nombre:'Efectivo',Importe:ef});
  if(tr>0)arrViejo.push({Id:0,Tipo:8,Nombre:'Transferencia',Importe:tr,Detalle:cta.descripcion||'',CuentaBancariaId:cta.cuentaBancariaId,
   Transferencia:{CuentaBancariaId:cta.cuentaBancariaId,Importe:tr,Numero:'',Detalle:'',Fecha:hoy,Acreditado:true}});
  var cargarNuevo=function(){mp.cargarMediosPago(arr);aPagar();if(typeof mp.calcularTotales==='function')mp.calcularTotales();
   if(typeof mp.callback==='function'&&typeof mp._buildCallbackData==='function')mp.callback(mp._buildCallbackData({agregadoRapido:true}));aPagar();};
  var usoViejo=false,cargarViejo=function(){usoViejo=true;PV.mediosCargarMediosPago(arrViejo);aPagar();};
  var puedeViejo=typeof PV.mediosCargarMediosPago==='function'&&PV.wMedios;
  try{
   if(nuevo===false&&puedeViejo)cargarViejo();
   else{cargarNuevo();
    /* si lo que NinoxNet lee como pendiente no es el del cuadro nuevo, la caja usa el cuadro viejo */
    if(nuevo!==true&&puedeViejo&&Math.abs(pendNx()-pvNum(mp.pendiente))>0.01){cargarViejo();}}}
  catch(e){alert('No pude cargar las formas de pago ('+e.message+'). Cobrá a mano con F5.');return;}
  var pend=pendNx(),modo=nuevo===false?'viejo':(nuevo===true?'nuevo':'?');
  if(Math.abs(pend)>1){pvToast(pend>0?'No cobré: NinoxNet dice que falta cobrar '+pvPesos(pend)+' (total '+pvPesos(base||0)+', cuadro '+modo+'). Cargá los pagos a mano y cobrá con F5, y mandale una foto de esto a Diego.':'No cobré: sobran '+pvPesos(-pend)+' (NinoxNet tiene el total en '+pvPesos(base||0)+'). Revisá los montos.',false,12000);return;}
  /* v2.7.1: en la caja vieja, NinoxNet usa el botón de abajo (Contado / Cta Cte / Otro). Con "Contado" guarda TODO como efectivo
     e ignora los pagos cargados (pasó en Ocean). Para que use efectivo + transferencia hay que poner "Otro" (mixto = 7). */
  if(usoViejo||nuevo===false){try{if(typeof PV.setFormapago==='function')PV.setFormapago(7);}catch(e){}
   var tfp=0;try{tfp=typeof PV.mediosGetTipoFormaPago==='function'?+PV.mediosGetTipoFormaPago():0;}catch(e){}
   if(tfp!==7){pvToast('No cobré: no pude poner la forma de pago "Otro" (quedó '+(tfp===1?'Contado':tfp)+') y NinoxNet lo guardaría todo como efectivo. Tocá "Otro" abajo a la derecha, cargá los pagos y cobrá con F5.',false,14000);return;}}
  /* y que NinoxNet tenga de verdad los pagos que va a guardar */
  var its=[];try{if(typeof PV.mediosGetItems==='function')its=PV.mediosGetItems()||[];}catch(e){}
  var sIt=0,hayTr=false,hayEf=false;its.forEach(function(i){sIt+=pvNum(i.Importe!=null?i.Importe:i.importe);var tp=+(i.Tipo!=null?i.Tipo:i.tipo);if(tp===8)hayTr=true;if(tp===1)hayEf=true;});
  if(typeof PV.mediosGetItems==='function'&&(Math.abs(sIt-(ef+tr))>1||(tr>0&&!hayTr)||(ef>0&&!hayEf))){pvToast('No cobré: NinoxNet no tiene bien cargados los pagos (tiene '+pvPesos(sIt)+(tr>0&&!hayTr?', sin la transferencia':'')+'). Cargalos a mano y cobrá con F5, y mandale una foto de esto a Diego.',false,14000);return;}
  var errV=null;try{if(typeof PV.mediosValidar==='function')errV=PV.mediosValidar();}catch(e){}
  if(errV){pvToast('No cobré: NinoxNet dice: '+String(errV).replace(/<[^>]+>/g,' ')+'. Cargá los pagos a mano y cobrá con F5.',false,12000);return;}
  if(window.mPvVenta&&typeof window.mPvVenta.guardarVenta==='function'){window.mPvVenta.guardarVenta();}
  else pvToast('Formas de pago cargadas. Apretá F5 para cobrar.',true);};
 /* v2.5: cartel "No hay stock" -> botón para cargar lo que falta y cobrar */
 if(!window.__pSinStock){window.__pSinStock=1;
  var SDK='nxPrestyshPVDep',SDEPS=[{id:3,n:'Flores'},{id:1,n:'La Salada Ocean'},{id:2,n:'Fábrica'}],ultClick=null;
  var sUsr=String((window.nxdata&&window.nxdata.usuario)||(typeof nxdata!=='undefined'&&nxdata&&nxdata.usuario)||'').toLowerCase(),sP=PERMISOS[sUsr]||PERMISOS['*'];
  if(PF){sP={dep:PF.dep||sP.dep,editar:true};SDEPS=SDEPS.filter(function(d){return !PF.dep||PF.dep.indexOf(d.id)>=0;});}
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button,a,.btn,input[type=button],input[type=submit]');if(!b||b.closest('#nx-sinstock')||b.closest('.modal'))return;var bt=(b.innerText||b.value||b.title||'')+' '+(b.id||'');if(!/imprim|cobr|factur|guardar|finaliz|confirm|aceptar|pagar/i.test(bt)){ultClick=null;return;}ultClick={el:b,t:Date.now()};},true);
  var sRe=/No hay stock para el art[ií]culo:\s*(\S+)\s+([\s\S]*?)\.?\s*Faltante:\s*(\d+)/gi;
  var sF=function(u,o,paso){o=o||{};/* XMLHttpRequest con tiempo máximo (como el resto del punto de venta) */
   return new Promise(function(ok,mal){var x=new XMLHttpRequest();x.open(o.method||'GET',u,true);x.timeout=25000;x.withCredentials=true;
    var h=o.headers||{};for(var k in h)x.setRequestHeader(k,h[k]);
    x.onload=function(){ok({ok:x.status>=200&&x.status<300,status:x.status,t:x.responseText});};
    x.ontimeout=function(){mal(new Error('NinoxNet no contestó ('+paso+')'));};x.onerror=function(){mal(new Error(paso+': sin conexión'));};
    x.send(o.body||null);});};
  var sJ=async function(u,paso){var r=await sF(u,{},paso);
   /* v2.10.3: 409 = NinoxNet dice 'muchas consultas, espere unos segundos' */
   for(var i=0;i<3&&(r.status===409||r.status===429);i++){await new Promise(function(k){setTimeout(k,[6000,12000,20000][i]);});r=await sF(u,{},paso);}
   if(!r.ok)throw new Error(paso+': error '+r.status);try{return JSON.parse(r.t);}catch(e){throw new Error(paso+': NinoxNet respondió algo raro (¿se cerró la sesión?)');}};
  var sDT=function(extra){var C=[["",""],["1","Codigo"],["2","Descripcion"]],p=new URLSearchParams();p.set('draw','1');C.forEach(function(c,i){p.set('columns['+i+'][data]',c[0]);p.set('columns['+i+'][name]',c[1]);p.set('columns['+i+'][searchable]','true');p.set('columns['+i+'][orderable]','false');p.set('columns['+i+'][search][value]','');p.set('columns['+i+'][search][regex]','false');});
   p.set('order[0][column]','1');p.set('order[0][dir]','asc');p.set('start','0');p.set('length','5000');p.set('search[value]','');p.set('search[regex]','false');for(var k in extra)p.set(k,extra[k]);return p.toString();};
  var sOk=function(v){v=Number(v);return SDEPS.some(function(d){return d.id===v;})?v:null;};
  var sDepIni=function(){/* 1) la sucursal con la que NinoxNet abrió este punto de venta */
   var mp=pvMP()||{},v=sOk(mp.sucursalId);if(v)return v;
   var pv=window.mPvVenta||{};for(var k in pv){try{if(/sucursal/i.test(k)&&sOk(pv[k]))return sOk(pv[k]);var o=pv[k];if(o&&typeof o==='object'&&!o.nodeType){for(var k2 in o){if(/sucursal(id)?$/i.test(k2)&&sOk(o[k2]))return sOk(o[k2]);}}}catch(e){}}
   try{var u=JSON.parse(localStorage.getItem(ULT)||'null');if(u&&sOk(u.suc))return sOk(u.suc);}catch(e){}
   var g=null;try{g=Number(localStorage.getItem(SDK))||null;}catch(e){}if(g)return g;var tx=(document.body.innerText||'').toUpperCase(),f=tx.indexOf('FLORES')>=0,o=/OCEAN|SALADA/.test(tx);return f&&!o?3:(o&&!f?1:null);};
  var sCerrar=function(m){var x=m&&m.querySelector('[data-dismiss="modal"],.close,button.close');if(x){x.click();return;}if(window.jQuery&&m&&m.classList.contains('modal'))window.jQuery(m).modal('hide');else if(m)m.style.display='none';};
  var sCargar=async function(box,faltas,m){var dep=box._dep,bt=box.querySelector('.nx-ss-go'),ms=box.querySelector('.nx-ss-msg');
   if(!dep){ms.textContent='Elegí primero de qué local es esta caja.';return;}
   bt.disabled=true;bt.style.opacity='.6';box._busy=1;ms.textContent='Cargando el stock en NinoxNet…';
   var guardando=false;
   try{ms.textContent='1 de 3: buscando los artículos…';var la=await sJ('/Articulos/GetPaged?'+sDT({filtro:JSON.stringify({tags:"",tipof:"venta",eliminado:"0"})}),'buscando artículos'),byC={};la.data.forEach(function(r){byC[String(r[1]).toUpperCase()]=r;});
    var items=[],no=[],curvas={};
    for(var i=0;i<faltas.length;i++){var f=faltas[i],r=byC[f.cod.toUpperCase()];if(!r){no.push(f.cod);continue;}
     ms.textContent='2 de 3: leyendo colores y talles de '+f.cod+'…';
     var cv=curvas[r[0]]||(curvas[r[0]]=await sJ('/articulocurva/curvaver?articuloId='+r[0],'leyendo colores y talles')),best=null,rest=' '+f.rest.toUpperCase().replace(/\s+/g,' ').trim();
     (cv.colores||[]).forEach(function(c){(cv.talles||[]).forEach(function(t){var s=' '+String(c.nombre).toUpperCase()+' '+String(t.nombre).toUpperCase();if(rest.slice(-s.length)===s&&(!best||s.length>best.s.length))best={c:c,t:t,s:s};});});
     if(!best){no.push(f.cod+' '+f.rest);continue;}
     items.push({ArticuloId:Number(r[0]),Nombre:r[2],Cantidad:f.q,Precio:0,Serial:'',ColorId:best.c.colorId,ColorNombre:best.c.nombre,TalleId:best.t.talleId,TalleNombre:best.t.nombre});}
    if(no.length)throw new Error('no encontré en NinoxNet: '+no.join(', '));
    var dto={SucursalId:dep,DepositoId:dep,Fecha:(function(d){return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear();})(new Date()),Detalle:'Botón Prestysh ('+(sUsr||'?')+') - faltante en venta',VerificarDuplicados:false,Articulos:items};
    ms.textContent='3 de 3: guardando en NinoxNet ('+(SDEPS.filter(function(d){return d.id===dep;})[0]||{}).n+')…';guardando=true;
    var rr=await sF('/Stk/ajIngresoStock',{method:'POST',headers:{'Content-Type':'application/json','X-Requested-With':'XMLHttpRequest'},body:JSON.stringify({dto:dto})},'guardando el stock');
    var tt=rr.t;if(!rr.ok||!/^\d+$/.test(String(tt).replace(/["\s]/g,'')))throw new Error('NinoxNet no aceptó la carga (error '+rr.status+')');guardando=false;
    /* v2.5.3: sacar el botón usado, así la próxima vez que salga el cartel aparece uno nuevo */
    box._busy=0;box.remove();
    var n=items.reduce(function(a,x){return a+x.Cantidad;},0);sCerrar(m);
    var u=ultClick&&Date.now()-ultClick.t<120000&&document.body.contains(ultClick.el)?ultClick.el:null;
    if(u){pvToast('✔ Cargué '+n+' prenda'+(n>1?'s':'')+' al stock. Cobrando de nuevo…',true,5000);setTimeout(function(){u.click();},700);}
    else pvToast('✔ Cargué '+n+' prenda'+(n>1?'s':'')+' al stock. Apretá Imprimir de nuevo.',true,8000);
   }catch(e){box._busy=0;bt.disabled=false;bt.style.opacity='1';ms.textContent=guardando?'⚠ '+e.message+'. Puede que se haya cargado igual: mirá en 🕒 Movimientos del botón antes de intentar de nuevo.':'⚠ No se cargó nada: '+e.message+'.';}};
  var sMirar=function(){var cands=[].slice.call(document.querySelectorAll('.modal,.swal2-popup,.sweet-alert,.bootbox,[role=dialog]'));
   if(!cands.some(function(m){return m.getClientRects().length&&/No hay stock para el art/i.test(m.innerText||'');})){/* sin modal conocido: subir desde el texto hasta un cuadro fijo */
    var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),nd;while((nd=w.nextNode())){if(/No hay stock para el art/i.test(nd.nodeValue)){var e=nd.parentElement;while(e&&e!==document.body&&getComputedStyle(e).position!=='fixed')e=e.parentElement;if(e&&e!==document.body&&cands.indexOf(e)<0)cands.push(e);break;}}}
   [].forEach.call(cands,function(m){if(!m.getClientRects().length){var oc=m.querySelector('#nx-sinstock');if(oc&&!oc._busy)oc.remove();return;}var old=m.querySelector('#nx-sinstock');if(old&&old._busy)return;var cl=m.cloneNode(true),co=cl.querySelector('#nx-sinstock');if(co)co.remove();var tx=cl.textContent||'';if(!/No hay stock para el art/i.test(tx)){if(old)old.remove();return;}if(old){if(old._tx===tx)return;old.remove();}
    var faltas=[],x;sRe.lastIndex=0;while((x=sRe.exec(tx)))faltas.push({cod:x[1],rest:x[2],q:Number(x[3])});if(!faltas.length)return;
    var n=faltas.reduce(function(a,f){return a+f.q;},0),box=document.createElement('div');box.id='nx-sinstock';box._dep=sDepIni();box._tx=tx;
    box.style.cssText='margin:12px 16px 16px;font:14px Arial,sans-serif;text-align:center';
    var pint=function(){box.querySelectorAll('[data-sd]').forEach(function(b){var on=Number(b.getAttribute('data-sd'))===box._dep;b.style.background=on?'#2d6cdf':'transparent';b.style.color=on?'#fff':'inherit';});};
    box.innerHTML=(sP&&sP.editar&&OK('pv_sinstock')?'<button type="button" class="nx-ss-go" style="width:100%;background:#1a7f37;color:#fff;border:3px solid #7fe39b;border-radius:10px;padding:13px;font-size:18px;font-weight:bold;cursor:pointer">➕ Cargar '+(n===1?'la prenda que falta':'las '+n+' prendas que faltan')+' y cobrar<small style="display:block;font-size:13px;font-weight:normal;margin-top:3px">'+pvEsc(faltas.map(function(f){var w=f.rest.trim().split(/\s+/),o=faltas.filter(function(g){return g.cod===f.cod;}).map(function(g){return g.rest.trim().split(/\s+/);}),k=0;
      if(o.length>1){while(k<w.length-1&&o.every(function(v){return v[k]===w[k]&&k<v.length-1;}))k++;}else k=Math.max(0,w.length-2);return f.q+' '+w.slice(k).join(' ');}).join(' · '))+'</small></button>'+
     '<div style="margin-top:8px">Local de esta caja: '+SDEPS.map(function(d){return '<button type="button" data-sd="'+d.id+'" style="border:1px solid #888;border-radius:14px;padding:4px 10px;margin:2px;cursor:pointer;font-size:13px">'+pvEsc(d.n)+'</button>';}).join('')+'</div>'+
     '<div class="nx-ss-msg" style="margin-top:6px;font-size:13px;opacity:.85">Suma esas prendas al stock de NinoxNet (queda anotado como "faltante en venta").</div>'
     :'<div style="opacity:.8">Tu usuario no puede cargar stock: pedile a Diego que lo cargue.</div>');
    var body=m.querySelector('.modal-body')||m.querySelector('.modal-content')||m;body.appendChild(box);pint();
    box.onclick=function(e){var b=e.target.closest('button');if(!b)return;e.stopPropagation();
     if(b.hasAttribute('data-sd')){box._dep=Number(b.getAttribute('data-sd'));try{localStorage.setItem(SDK,String(box._dep));}catch(x){}pint();return;}
     if(b.classList.contains('nx-ss-go'))sCargar(box,faltas,m);};});};
  new MutationObserver(function(){clearTimeout(window.__pSSt);window.__pSSt=setTimeout(sMirar,150);}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['style','class']});
  window.__pSinStockMirar=sMirar;
  /* v2.6: botones Ingresar / Egresar stock rápido, abajo de "Total Envio" (local = el de esta caja) */
  var RQ={arts:null,cv:{},stk:null,stkDep:null,stkT:0};
  var rqDT=function(cols,extra){var p=new URLSearchParams();p.set('draw','1');cols.forEach(function(c,i){p.set('columns['+i+'][data]',c[0]);p.set('columns['+i+'][name]',c[1]);p.set('columns['+i+'][searchable]','true');p.set('columns['+i+'][orderable]',c[1]?'true':'false');p.set('columns['+i+'][search][value]','');p.set('columns['+i+'][search][regex]','false');});
   p.set('order[0][column]','1');p.set('order[0][dir]','asc');p.set('start','0');p.set('length','100000');p.set('search[value]','');p.set('search[regex]','false');for(var k in extra)p.set(k,extra[k]);return p.toString();};
  var rqSC=[["0",""],["1",""],["2","Sucursal"],["3","Deposito"],["4","Codigo"],["5","Descripcion"],["6","colornombre"],["7","tallenombre"],["8","Cantidad"],["","FechaModificacion"],["",""]];
  var rqU=function(s){return String(s==null?'':s).trim().toUpperCase();};
  var rqArts=async function(){if(RQ.arts)return RQ.arts;var la=await sJ('/Articulos/GetPaged?'+sDT({filtro:JSON.stringify({tags:"",tipof:"venta",eliminado:"0"})}),'leyendo artículos');
   RQ.arts=la.data.map(function(r){var pr=parseFloat(String(r[3]==null?'':r[3]).replace(/[^\d.,-]/g,'').replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.'));return {id:Number(r[0]),cod:String(r[1]),nom:String(r[2]||''),pr:isNaN(pr)?0:pr};});return RQ.arts;};
  var rqStock=async function(dep){if(RQ.stk&&RQ.stkDep===dep&&Date.now()-RQ.stkT<60000)return RQ.stk;
   var j=await sJ('/Stk/jsGetPagedStock?'+rqDT(rqSC,{filtro:JSON.stringify({sucursal:dep,deposito:dep,tipo:"1",tipof:"venta"})}),'leyendo el stock');
   var m={},porArt={};(j.data||[]).forEach(function(r){var v=Number(r[10])||0,k=rqU(r[4])+'|'+rqU(r[6])+'|'+rqU(r[7]);m[k]=(m[k]||0)+v;porArt[rqU(r[4])]=(porArt[rqU(r[4])]||0)+v;});
   RQ.stk={m:m,art:porArt};RQ.stkDep=dep;RQ.stkT=Date.now();return RQ.stk;};
  var rqCurva=async function(a){if(RQ.cv[a.id])return RQ.cv[a.id];var cv=await sJ('/articulocurva/curvaver?articuloId='+a.id,'leyendo colores y talles');
   var o={col:(cv.colores||[]).map(function(c){return {id:c.colorId,n:String(c.nombre),h:/^#?[0-9a-f]{3,8}$/i.test(String(c.hex||''))?(String(c.hex).charAt(0)==='#'?'':'#')+c.hex:''};}),tal:(cv.talles||[]).slice().sort(function(x,y){return (x.indice||0)-(y.indice||0);}).map(function(t){return {id:t.talleId,n:String(t.nombre),ind:t.indice};})};
   RQ.cv[a.id]=o;return o;};
  /* el buscador de códigos de barra del punto de venta ($.nxBarCodeSearch), para entender lo que lee el lector */
  var rqBC=function(){var seen=[],found=null;
   var mira=function(o,d){if(found||!o||typeof o!=='object'||o.nodeType||o===window||d>4||seen.indexOf(o)>=0)return;seen.push(o);
    try{if(typeof o.search==='function'&&o.settings&&Array.isArray(o.settings.lista)&&o.settings.lista.length&&o.settings.lista[0]&&('Codigo' in o.settings.lista[0])){found=o;return;}}catch(e){return;}
    if(Array.isArray(o)&&o.length>40)return;if(window.jQuery&&o instanceof window.jQuery)return;
    var ks;try{ks=Object.keys(o);}catch(e){return;}
    for(var i=0;i<ks.length&&!found;i++){var v;try{v=o[ks[i]];}catch(e){continue;}if(v&&typeof v==='object')mira(v,d+1);}};
   mira(window.mPvVenta,0);return found;};
  window.__pStockRapido=function(tipo){
   if(!sP||!sP.editar||(tipo==='ing'&&!OK('pv_ingresar'))||(tipo==='egr'&&!OK('pv_egresar'))){alert('Este botón no puede cargar stock: pedile a Diego que lo cargue.');return;}
   var old=document.getElementById('nx-rq');if(old)old.remove();
   /* v2.6.5: 'cam' = cambio: dos lados (me devuelve = ingreso / se lleva = egreso) con el mismo buscador y lector */
   var CAM=tipo==='cam',ING=tipo==='ing'||CAM,COL=ING?'#1a7f37':'#b02a37',BCOL=CAM?'#d9822b':COL,dep=sDepIni(),CART={},orden=[],actual=null;
   var LADOS={dev:{CART:CART,orden:orden,actual:null},lle:{CART:{},orden:[],actual:null}},LADO='dev';
   var ov=document.createElement('div');ov.id='nx-rq';
   ov.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483600;background:rgba(0,0,0,.45);display:flex;align-items:flex-start;justify-content:center;overflow:auto;font:15px Arial,sans-serif;color:#222';
   ov.innerHTML='<div class="rq-box" style="background:#fff;margin:40px 12px;width:760px;max-width:96vw;border:3px solid '+BCOL+';border-radius:12px;padding:16px 20px;box-shadow:0 8px 30px rgba(0,0,0,.35)">'+
    '<div style="display:flex;align-items:center;gap:10px"><b style="font-size:22px;color:'+BCOL+'">'+(CAM?'🔄 Cambio de prenda':ING?'⬆ Ingresar stock':'⬇ Egresar stock')+'</b><span class="rq-dep" style="font-size:13px;color:#666"></span><button type="button" class="rq-x" style="margin-left:auto;background:none;border:1px solid #bbb;border-radius:6px;padding:4px 10px;cursor:pointer;font-size:16px">✕</button></div>'+
    '<div class="rq-elegir" style="display:none;margin:8px 0;font-size:14px"></div>'+
    (CAM?'<div class="rq-lados" style="display:flex;gap:8px;margin-top:10px"><button type="button" data-lado="dev" style="flex:1;border-radius:8px;padding:10px;font-size:16px;font-weight:bold;cursor:pointer;border:3px solid #1a7f37">⬅ ME DEVUELVE <small style="display:block;font-weight:normal;font-size:12px">vuelve al stock</small></button><button type="button" data-lado="lle" style="flex:1;border-radius:8px;padding:10px;font-size:16px;font-weight:bold;cursor:pointer;border:3px solid #b02a37">➡ SE LLEVA <small style="display:block;font-weight:normal;font-size:12px">sale del stock</small></button></div>':'')+
    '<input class="rq-busc" placeholder="Escribí el nombre o el código, o pasá la prenda por el lector" autocomplete="off" style="margin-top:10px;width:100%;box-sizing:border-box;font-size:18px;padding:10px 12px;border:2px solid '+COL+';border-radius:6px;color:#111;background:#fff">'+
    '<div class="rq-res" style="border:1px solid #ddd;border-top:0;max-height:260px;overflow:auto"></div>'+
    '<div class="rq-grid" style="margin-top:12px;overflow:auto"></div>'+
    '<div class="rq-lst" style="display:none;background:#f6faf7;border:1px solid #d5e6da;border-radius:6px;padding:8px 12px;margin-top:12px;font-size:14px;line-height:1.7"></div>'+
    '<div class="rq-msg" style="margin-top:8px;font-size:14px;color:#555"></div>'+
    '<div style="display:flex;gap:10px;margin-top:12px"><button type="button" class="rq-go" style="background:'+COL+';color:#fff;border:0;border-radius:8px;padding:11px 20px;font-size:17px;font-weight:bold;cursor:pointer"></button><button type="button" class="rq-x" style="background:#888;color:#fff;border:0;border-radius:8px;padding:11px 20px;font-size:17px;font-weight:bold;cursor:pointer">Cancelar</button></div></div>';
   document.body.appendChild(ov);
   var $q=function(s){return ov.querySelector(s);},bus=$q('.rq-busc'),res=$q('.rq-res'),grid=$q('.rq-grid'),lst=$q('.rq-lst'),ms=$q('.rq-msg'),go=$q('.rq-go');
   /* que las teclas de este cuadro no lleguen al punto de venta (F5 cobra, el lector, etc.) */
   ov.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='F5'||e.keyCode===116)e.preventDefault();if(e.key==='Escape')cerrar();});
   ov.addEventListener('keyup',function(e){e.stopPropagation();});ov.addEventListener('keypress',function(e){e.stopPropagation();});
   /* v2.10.2: si se hizo clic fuera de las casillas, una flechita vuelve a la última casilla (o al buscador) */
   var ultK=null;ov.addEventListener('focusin',function(e){var t=e.target;if(t===bus)ultK=null;else if(t.classList.contains('rq-q'))ultK=t.getAttribute('data-k');});
   var flechas=function(e){if(!ov.isConnected){window.removeEventListener('keydown',flechas,true);return;}
    if(!/^Arrow(Up|Down|Left|Right)$/.test(e.key)||(e.target.tagName==='INPUT'&&ov.contains(e.target)))return;
    e.preventDefault();e.stopPropagation();var n=[].filter.call(grid.querySelectorAll('.rq-q'),function(x){return x.getAttribute('data-k')===ultK;})[0]||(res.querySelector('.rq-r')?null:grid.querySelector('.rq-q'))||bus;n.focus();n.select();};
   window.addEventListener('keydown',flechas,true);
   var cerrar=function(){if(ov._busy)return;var n=total();if(n&&!confirm(CAM?'¿Cerrar sin hacer el cambio?':'¿Cerrar sin '+(ING?'ingresar':'egresar')+' las '+n+' prendas?'))return;ov.remove();};
   var depN=function(){return (SDEPS.filter(function(d){return d.id===dep;})[0]||{}).n||'';};
   var pintaDep=function(){$q('.rq-dep').textContent=dep?'· '+depN():'';var el=$q('.rq-elegir');
    if(dep){el.style.display='none';return;}el.style.display='block';
    el.innerHTML='No sé de qué local es esta caja. Elegilo una vez (queda guardado): '+SDEPS.map(function(d){return '<button type="button" data-sd="'+d.id+'" style="border:1px solid #888;background:#f3f3f3;border-radius:14px;padding:4px 10px;margin:2px;cursor:pointer">'+pvEsc(d.n)+'</button>';}).join('');};
   var guardaLado=function(){LADOS[LADO]={CART:CART,orden:orden,actual:actual};};
   var lado=function(s){guardaLado();LADO=s;CART=LADOS[s].CART;orden=LADOS[s].orden;actual=LADOS[s].actual;ING=s==='dev';COL=ING?'#1a7f37':'#b02a37';
    [].forEach.call(ov.querySelectorAll('[data-lado]'),function(b){var on=b.getAttribute('data-lado')===s,c=b.getAttribute('data-lado')==='dev'?'#1a7f37':'#b02a37';b.style.background=on?c:'#fff';b.style.color=on?'#fff':c;});
    bus.style.borderColor=COL;bus.placeholder=(ING?'Lo que DEVUELVE: ':'Lo que SE LLEVA: ')+'escribí el nombre o el código, o pasá la prenda por el lector';
    if(actual&&CART[actual])pintaGrid(actual);else grid.innerHTML='';res.innerHTML='';pintaLst();bus.focus();};
   var totalDe=function(L){var n=0;L.orden.forEach(function(id){var c=L.CART[id];for(var k in c.q)n+=c.q[k]||0;});return n;};
   var total=function(){if(CAM){guardaLado();return totalDe(LADOS.dev)+totalDe(LADOS.lle);}var n=0;orden.forEach(function(id){var c=CART[id];for(var k in c.q)n+=c.q[k]||0;});return n;};
   var stockDe=function(a,c,t){if(!RQ.stk||RQ.stkDep!==dep)return null;return RQ.stk.m[rqU(a.cod)+'|'+rqU(c)+'|'+rqU(t)]||0;};
   var pasa=function(){if(CAM){guardaLado();var L=LADOS.lle,o2=[];L.orden.forEach(function(id){var c=L.CART[id];c.cv.col.forEach(function(co){c.cv.tal.forEach(function(ta){var q=c.q[co.id+'|'+ta.id]||0,s=stockDe(c.a,co.n,ta.n);if(q>0&&s!==null&&q>s)o2.push(c.a.nom+' '+co.n+' '+ta.n+' (hay '+s+', se lleva '+q+')');});});});return o2;}
    if(ING)return [];var out=[];orden.forEach(function(id){var c=CART[id];c.cv.col.forEach(function(co){c.cv.tal.forEach(function(ta){var q=c.q[co.id+'|'+ta.id]||0,s=stockDe(c.a,co.n,ta.n);if(q>0&&s!==null&&q>s)out.push(c.a.nom+' '+co.n+' '+ta.n+' (hay '+s+', sacás '+q+')');});});});return out;};
   /* v2.6.5: lista con Había / Agregás o Sacás / Queda (antes y después) */
   var pintaLst=function(){var n=total();
    if(CAM){var nd=totalDe(LADOS.dev),nl=totalDe(LADOS.lle);go.textContent='✔ Hacer el cambio (entra '+nd+', sale '+nl+')';go.style.background=BCOL;}
    else go.textContent=(ING?'✔ Ingresar ':'✔ Egresar ')+n+' prenda'+(n===1?'':'s');
    go.disabled=!n;go.style.opacity=n?'1':'.5';
    if(!CAM)guardaLado();var lados=CAM?['dev','lle']:[LADO],H='',plata={dev:0,lle:0},sinPrecio=false;
    var TH='border:1px solid #d5dbe0;padding:3px 9px;background:#eef1f4;font-size:13px',TD='border:1px solid #e2e6ea;padding:3px 9px;text-align:center';
    lados.forEach(function(s){var L=LADOS[s],ent=CAM?s==='dev':ING,filas='',sub=0;
     L.orden.forEach(function(id){var c=L.CART[id];c.cv.col.forEach(function(co){c.cv.tal.forEach(function(ta){var q=c.q[co.id+'|'+ta.id]||0;if(!q)return;sub+=q;var h=stockDe(c.a,co.n,ta.n);
      if(c.a.pr>0)plata[s]+=q*c.a.pr;else sinPrecio=true;
      filas+='<tr class="rq-it" data-id="'+id+'" data-l="'+s+'" style="cursor:pointer"><td style="'+TD+';text-align:left"><span style="display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px;border:1px solid #999;background:'+(co.h||'#ddd')+'"></span>'+pvEsc(c.a.nom+' '+co.n+' '+ta.n)+'</td><td style="'+TD+';color:#777">'+(h===null?'…':h)+'</td><td style="'+TD+';font-weight:bold;color:'+(ent?'#1a7f37':'#b02a37')+'">'+(ent?'+':'−')+q+'</td><td style="'+TD+';font-weight:bold;font-size:16px;'+(h!==null&&!ent&&q>h?'color:#b02a37':'')+'">'+(h===null?'…':h+(ent?q:-q))+'</td></tr>';});});});
     if(!sub)return;
     H+='<div style="margin-top:6px"><b>'+(CAM?(s==='dev'?'⬅ Me devuelve (vuelve al stock)':'➡ Se lleva (sale del stock)'):'Para '+(ING?'ingresar':'egresar'))+' · '+sub+' prenda'+(sub===1?'':'s')+'</b></div>'+
      '<table style="border-collapse:collapse;margin-top:3px;background:#fff"><tr><th style="'+TH+';text-align:left">Prenda</th><th style="'+TH+'">Había</th><th style="'+TH+'">'+(ent?'Agregás':'Sacás')+'</th><th style="'+TH+'">Queda</th></tr>'+filas+'</table>';});
    if(!H){lst.style.display='none';return;}lst.style.display='block';
    if(CAM&&totalDe(LADOS.dev)&&totalDe(LADOS.lle)&&!sinPrecio){var df=plata.lle-plata.dev;H+='<div style="margin-top:8px;font-size:16px">Diferencia de precio (lista de NinoxNet): <b>'+(Math.abs(df)<1?'$0 · mismo precio, no se cobra nada':(df>0?'cobrale '+pvPesos(df):'devolvele '+pvPesos(-df)))+'</b></div>';}
    var p=pasa();if(p.length)H+='<div style="color:#b02a37;margin-top:4px">⚠ '+(CAM?'Se lleva':'Sacás')+' más de lo que hay: '+pvEsc(p.join(' · '))+'</div>';
    lst.innerHTML=H;};
   /* v2.10.2: al redibujar (p. ej. cuando termina de cargar el stock) se queda en la misma casilla; si no, las flechitas dejaban de andar */
   var pintaGrid=function(id,flash){var f=document.activeElement,mismo=actual===id&&f&&f.tagName==='INPUT'&&grid.contains(f),k=mismo&&f.getAttribute('data-k'),dc=mismo&&f.getAttribute('data-c'),v=mismo&&f.value,s1=mismo&&f.selectionStart,s2=mismo&&f.selectionEnd;
    dibGrid(id,flash);if(!mismo)return;var n=[].filter.call(grid.querySelectorAll('input'),function(x){return k?x.getAttribute('data-k')===k:x.getAttribute('data-c')===dc;})[0];
    if(n){if(!k)n.value=v;n.focus();try{n.setSelectionRange(s1,s2);}catch(e){}}};
   var dibGrid=function(id,flash){var c=CART[id];actual=id;
    var H='<div style="font-weight:bold;font-size:16px;margin-bottom:6px">'+pvEsc(c.a.cod+' · '+c.a.nom)+' <span style="font-weight:normal;color:#666;font-size:14px">— escribí cuántas de cada una</span></div>';
    if(!c.cv.col.length||!c.cv.tal.length){grid.innerHTML=H+'<div style="color:#b02a37">Este artículo no tiene colores y talles en NinoxNet: cargalo desde Stock de NinoxNet.</div>';return;}
    var CV='border:1px solid #ddd;padding:4px 6px;text-align:center;background:#fff8e1',CI='width:54px;font-size:16px;text-align:center;padding:3px;border-radius:4px;color:#111;background:#fff;border:2px dashed #e0a800';
    H+='<table style="border-collapse:collapse;font-size:15px"><tr><th style="border:1px solid #ddd;padding:5px 8px;background:#f3f5f7"></th><th style="'+CV+';font-size:12px;color:#8a6100" title="Poné un número y se llena toda la tabla">CURVA<br><input class="rq-cv" data-c="*" inputmode="numeric" style="'+CI+'"></th>'+c.cv.tal.map(function(t){return '<th style="border:1px solid #ddd;padding:5px 8px;background:#f3f5f7;font-size:13px">'+pvEsc(t.n)+'</th>';}).join('')+'<th style="border:1px solid #ddd;padding:5px 8px;background:#f3f5f7;font-size:13px">Total</th></tr>'+
     c.cv.col.map(function(co){var st=0;return '<tr><td style="border:1px solid #ddd;padding:5px 8px;font-weight:600;text-align:left;white-space:nowrap"><span style="display:inline-block;width:16px;height:16px;border-radius:50%;vertical-align:-3px;margin-right:7px;border:1px solid #999;background:'+(co.h||'repeating-linear-gradient(45deg,#ddd 0 3px,#fff 3px 6px)')+'"></span>'+pvEsc(co.n)+'</td><td style="'+CV+'"><input class="rq-cv" data-c="'+co.id+'" inputmode="numeric" title="Poné un número y se llena toda la fila" style="'+CI+'"></td>'+c.cv.tal.map(function(ta){var k=co.id+'|'+ta.id,q=c.q[k]||0,s=stockDe(c.a,co.n,ta.n);st+=q;
      return '<td style="border:1px solid #ddd;padding:4px 6px;text-align:center"><input class="rq-q" data-k="'+k+'" inputmode="numeric" value="'+(q||'')+'" title="'+(s===null?'':'Hay '+s+' en '+pvEsc(depN()))+'" style="'+QB+'background:'+(flash===k?'#fff3b0':'#fff')+';'+estilo(q,s)+'"></td>';}).join('')+'<td class="rq-st" style="border:1px solid #ddd;padding:5px 8px;text-align:center;font-weight:bold">'+st+'</td></tr>';}).join('')+'</table>';
    grid.innerHTML=H;};
   var QB='width:54px;font-size:16px;text-align:center;padding:3px;border-radius:4px;color:#111;';
   var estilo=function(q,s){if(!ING&&q>0&&s!==null&&q>s)return 'border:2px solid #b02a37;color:#b02a37;font-weight:bold';return q>0?'border:2px solid '+COL+';font-weight:bold':'border:1px solid #bbb';};
   var abrir=async function(a,suma){res.innerHTML='';
    try{if(!CART[a.id]){CART[a.id]={a:a,cv:{col:[],tal:[]},q:{},p:rqCurva(a)};orden.push(a.id);ms.textContent='Leyendo colores y talles de '+a.cod+'…';}
     var c=CART[a.id],fk=null;try{c.cv=await c.p;}catch(e2){delete CART[a.id];orden=orden.filter(function(x){return x!==a.id;});throw e2;}if(/^Leyendo colores/.test(ms.textContent))ms.textContent='';
     if(suma){var co=null,ta=null;c.cv.col.forEach(function(x){if((suma.cid!=null&&x.id==suma.cid)||(!co&&suma.cn&&rqU(x.n)===rqU(suma.cn)))co=x;});c.cv.tal.forEach(function(x){if((suma.tid!=null&&x.id==suma.tid)||(!ta&&suma.tn&&rqU(x.n)===rqU(suma.tn)))ta=x;});
      if(co&&ta){fk=co.id+'|'+ta.id;c.q[fk]=(c.q[fk]||0)+1;ms.innerHTML='<span style="color:'+COL+'">＋1 '+pvEsc(c.a.nom+' '+co.n+' '+ta.n)+'</span>';}}
     pintaGrid(a.id,fk);pintaLst();
     if(!suma){var f=grid.querySelector('.rq-q');if(f)f.focus();}else bus.focus();}
    catch(e){ms.innerHTML='<span style="color:#b02a37">⚠ '+pvEsc(e.message)+'</span>';}};
   var busca=function(t){var w=rqU(t).split(/\s+/).filter(Boolean);if(!w.length||!RQ.arts)return [];
    return RQ.arts.filter(function(a){var s=rqU(a.cod+' '+a.nom);return w.every(function(x){return s.indexOf(x)>=0;});}).slice(0,10);};
   /* v2.10.2: selI = artículo marcado con las flechitas en la lista del buscador */
   var selI=0,movio=false;
   var pintaRes=function(){var L=busca(bus.value);if(selI>=L.length)selI=0;if(!bus.value.trim()){res.innerHTML='';return;}
    res.innerHTML=L.length?L.map(function(a,i){var s=RQ.stk&&RQ.stkDep===dep?RQ.stk.art[rqU(a.cod)]||0:null;return '<div class="rq-r" data-id="'+a.id+'" style="padding:7px 12px;border-top:1px solid #eee;cursor:pointer;'+(i===selI?'background:#cfe8d6;font-weight:bold':'')+'">'+pvEsc(a.cod+' · '+a.nom)+(s===null?'':'<small style="color:#888;margin-left:8px;font-weight:normal">stock acá: '+s+'</small>')+'</div>';}).join(''):'<div style="padding:7px 12px;color:#888">No encontré ningún artículo con "'+pvEsc(bus.value)+'"</div>';};
   var lector=function(t){/* lo que lee el lector: código de barras de una prenda -> suma 1 */
    var bc=null;try{bc=rqBC();}catch(e){}if(!bc)return null;var r=null;try{r=bc.search(t);}catch(e){}if(!r||!r.articulo)return null;
    var ar=r.articulo,cod=rqU(ar.Codigo),a=(RQ.arts||[]).filter(function(x){return rqU(x.cod)===cod;})[0];if(!a)return null;
    var cv=r.curva,s={};if(cv){for(var k in cv){if(/^colorid$/i.test(k))s.cid=cv[k];else if(/^talleid$/i.test(k))s.tid=cv[k];else if(/^(colornombre|color)$/i.test(k)&&typeof cv[k]==='string')s.cn=cv[k];else if(/^(tallenombre|talle)$/i.test(k)&&typeof cv[k]==='string')s.tn=cv[k];}}
    return {a:a,s:cv?s:null};};
   bus.addEventListener('input',function(){selI=0;movio=false;pintaRes();});
   bus.addEventListener('keydown',function(e){
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();var rs=res.querySelectorAll('.rq-r');
     if(rs.length){movio=true;selI=Math.max(0,Math.min(rs.length-1,selI+(e.key==='ArrowDown'?1:-1)));pintaRes();var m=res.querySelectorAll('.rq-r')[selI];if(m)m.scrollIntoView({block:'nearest'});}
     else if(e.key==='ArrowDown'){var f0=grid.querySelector('.rq-q');if(f0){f0.focus();f0.select();}}
     return;}
    if(e.key!=='Enter')return;e.preventDefault();var t=bus.value.trim();if(!t)return;
    if(movio){var el=busca(t)[selI];movio=false;if(el){bus.value='';abrir(el);return;}}
    var ex=(RQ.arts||[]).filter(function(x){return rqU(x.cod)===rqU(t);})[0];
    if(ex){bus.value='';abrir(ex);return;}
    /* v2.6.7: el lector se entiende con camDecodificar (buscador del PV, ArticuloSearch o código + color + talle) */
    camDecodificar(t).then(function(d){
     if(d&&d.co&&d.ta){bus.value='';res.innerHTML='';abrir(d.a,{cid:d.co.id,tid:d.ta.id});return;}
     if(d&&d.a){bus.value='';res.innerHTML='';abrir(d.a);ms.textContent='Leí '+d.a.cod+' pero no el color y talle (código '+t+'): escribilo en la tabla.';return;}
     var L=busca(t);if(L.length){bus.value='';abrir(L[0]);}else{ms.innerHTML='<span style="color:#b02a37">No reconocí "'+pvEsc(t)+'". Si es un código de barras, mandale una foto de esto a Diego.</span>';bus.select();}
    },function(e){ms.innerHTML='<span style="color:#b02a37">⚠ '+pvEsc(e.message)+'</span>';});});
   ov.addEventListener('input',function(e){var i=e.target;
    if(i.classList.contains('rq-cv')&&CART[actual]){/* v2.6.2: curva = el mismo número en todos los talles de ese color (o de todos) */
     var c0=CART[actual],v0=parseInt(String(i.value).replace(/\D/g,''),10)||0,dc=i.dataset.c,txt=String(i.value).replace(/\D/g,'');
     c0.cv.col.forEach(function(co){if(dc!=='*'&&String(co.id)!==dc)return;c0.cv.tal.forEach(function(ta){c0.q[co.id+'|'+ta.id]=v0;});});
     pintaGrid(actual);pintaLst();var ni=grid.querySelector('.rq-cv[data-c="'+dc+'"]');if(ni){ni.value=txt;ni.focus();}return;}
    if(!i.classList.contains('rq-q')||!CART[actual])return;var c=CART[actual],v=parseInt(String(i.value).replace(/\D/g,''),10)||0;if(String(v||'')!==i.value)i.value=v||'';
    c.q[i.dataset.k]=v;var p=i.dataset.k.split('|'),co=c.cv.col.filter(function(x){return String(x.id)===p[0];})[0],ta=c.cv.tal.filter(function(x){return String(x.id)===p[1];})[0];
    i.style.cssText=QB+'background:#fff;'+estilo(v,stockDe(c.a,co.n,ta.n));
    var tr=i.closest('tr'),st=0;[].forEach.call(tr.querySelectorAll('.rq-q'),function(x){st+=parseInt(x.value,10)||0;});tr.querySelector('.rq-st').textContent=st;pintaLst();});
   ov.addEventListener('keydown',function(e){var i=e.target;if(!i.classList||!(i.classList.contains('rq-q')||i.classList.contains('rq-cv')))return;
    /* v2.6.1: Enter = siguiente; flechitas = moverse por la tabla como en NinoxNet */
    /* v2.6.3: también la columna Curva (se mueve por la posición en la tabla) */
    var td=i.closest('td,th'),tr=td&&td.parentNode,tb=tr&&tr.closest('table');if(!tb)return;
    var rows=[].slice.call(tb.rows),ri=rows.indexOf(tr),ci=td.cellIndex,inp=function(r,c){var cl=rows[r]&&rows[r].cells[c];return cl?cl.querySelector('input'):null;},to=null;
    if(e.key==='Enter'){var all=[].slice.call(grid.querySelectorAll('input')),x=all.indexOf(i);to=all[x+1]||null;if(!to){e.preventDefault();bus.focus();return;}}
    else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){var d=e.key==='ArrowRight'?1:-1;for(var c=ci+d;c>=0&&c<tr.cells.length;c+=d){to=inp(ri,c);if(to)break;}}
    else if(e.key==='ArrowDown'||e.key==='ArrowUp'){var d2=e.key==='ArrowDown'?1:-1;for(var r=ri+d2;r>=0&&r<rows.length;r+=d2){to=inp(r,ci);if(to)break;}if(!to&&d2<0){e.preventDefault();bus.focus();return;}}
    else return;
    e.preventDefault();if(to){to.focus();to.select();}},true);
   ov.addEventListener('click',function(e){var b=e.target.closest('.rq-x,.rq-r,.rq-it,[data-sd],.rq-go,[data-lado]');if(!b){if(e.target===ov)cerrar();return;}
    if(b.classList.contains('rq-x')){cerrar();return;}
    if(b.hasAttribute('data-lado')){lado(b.getAttribute('data-lado'));return;}
    if(CAM&&b.classList.contains('rq-it')&&b.getAttribute('data-l')!==LADO)lado(b.getAttribute('data-l'));
    if(b.hasAttribute('data-sd')){dep=Number(b.getAttribute('data-sd'));try{localStorage.setItem(SDK,String(dep));}catch(x){}pintaDep();cargaStock();return;}
    if(b.classList.contains('rq-r')||b.classList.contains('rq-it')){var id=Number(b.getAttribute('data-id'));var a=CART[id]?CART[id].a:(RQ.arts||[]).filter(function(x){return x.id===id;})[0];bus.value='';if(a)abrir(a);return;}
    if(b.classList.contains('rq-go'))enviar();});
   var cargaStock=async function(){if(!dep)return;try{await rqStock(dep);if(CART[actual])pintaGrid(actual);pintaRes();pintaLst();}catch(e){}};
   var enviar=async function(){if(ov._busy)return;if(!dep){ms.innerHTML='<span style="color:#b02a37">Elegí primero de qué local es esta caja.</span>';return;}
    var itemsDe=function(L){var it=[];L.orden.forEach(function(id){var c=L.CART[id];c.cv.col.forEach(function(co){c.cv.tal.forEach(function(ta){var q=c.q[co.id+'|'+ta.id]||0;if(q>0)it.push({ArticuloId:c.a.id,Nombre:c.a.nom,Cantidad:q,Precio:0,Serial:'',ColorId:co.id,ColorNombre:co.n,TalleId:ta.id,TalleNombre:ta.n});});});});return it;};
    guardaLado();
    if(CAM){var iD=itemsDe(LADOS.dev),iL=itemsDe(LADOS.lle);if(!iD.length&&!iL.length)return;
     if((!iD.length||!iL.length)&&!confirm(!iD.length?'No cargaste lo que te DEVUELVE. ¿Hacer solo la salida?':'No cargaste lo que SE LLEVA. ¿Hacer solo la entrada?'))return;
     var pc=pasa();if(pc.length&&!confirm('Se lleva más de lo que figura en el stock:\n\n'+pc.join('\n')+'\n\n¿Hacer el cambio igual?'))return;
     ov._busy=1;go.disabled=true;go.style.opacity='.6';var hecho=[];
     try{var fch=(function(d){return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear();})(new Date());
      var paso=async function(ing,it){ms.textContent='Guardando '+(ing?'lo que devuelve':'lo que se lleva')+' en NinoxNet ('+depN()+')…';
       var rr=await sF('/Stk/'+(ing?'ajIngresoStock':'ajEgresoStock'),{method:'POST',headers:{'Content-Type':'application/json','X-Requested-With':'XMLHttpRequest'},body:JSON.stringify({dto:{SucursalId:dep,DepositoId:dep,Fecha:fch,Detalle:'Botón Prestysh ('+(sUsr||'?')+') - cambio ('+(ing?'devuelve':'se lleva')+')',VerificarDuplicados:false,Articulos:it}})},'guardando el cambio');
       var id=String(rr.t).replace(/["\s]/g,'');if(!rr.ok||!/^\d+$/.test(id))throw new Error('NinoxNet no aceptó '+(ing?'la entrada':'la salida')+' (error '+rr.status+')');hecho.push((ing?'entrada n° ':'salida n° ')+id);};
      if(iD.length)await paso(true,iD);if(iL.length)await paso(false,iL);
      var a=iD.reduce(function(s,x){return s+x.Cantidad;},0),b=iL.reduce(function(s,x){return s+x.Cantidad;},0);
      RQ.stk=null;ov._busy=0;ov.remove();pvToast('✔ Cambio hecho en '+depN()+': entraron '+a+' y salieron '+b+' ('+hecho.join(', ')+')',true,7000);}
     catch(e){ov._busy=0;go.disabled=false;go.style.opacity='1';ms.innerHTML='<span style="color:#b02a37">⚠ '+pvEsc(e.message)+'. '+(hecho.length?'Ya se guardó la '+hecho.join(', ')+': NO repitas esa parte; mirá en 🕒 Movimientos.':'Puede que se haya guardado igual: mirá en 🕒 Movimientos antes de intentar de nuevo.')+'</span>';}
     return;}
    var items=itemsDe({CART:CART,orden:orden});
    if(!items.length)return;var n=total(),p=pasa();
    if(p.length&&!confirm('Vas a sacar más de lo que figura en el stock:\n\n'+p.join('\n')+'\n\n¿Egresar igual?'))return;
    ov._busy=1;go.disabled=true;go.style.opacity='.6';ms.textContent='Guardando en NinoxNet ('+depN()+')…';var guardando=true;
    try{var dto={SucursalId:dep,DepositoId:dep,Fecha:(function(d){return ('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear();})(new Date()),Detalle:'Botón Prestysh ('+(sUsr||'?')+') - '+(ING?'ingreso':'egreso')+' rápido en caja',VerificarDuplicados:false,Articulos:items};
     var rr=await sF('/Stk/'+(ING?'ajIngresoStock':'ajEgresoStock'),{method:'POST',headers:{'Content-Type':'application/json','X-Requested-With':'XMLHttpRequest'},body:JSON.stringify({dto:dto})},'guardando el stock');
     var id=String(rr.t).replace(/["\s]/g,'');if(!rr.ok||!/^\d+$/.test(id))throw new Error('NinoxNet no aceptó la carga (error '+rr.status+')');
     RQ.stk=null;ov._busy=0;ov.remove();pvToast('✔ '+(ING?'Ingresé ':'Egresé ')+n+' prenda'+(n===1?'':'s')+' en '+depN()+' ('+(ING?'Ingreso':'Egreso')+' n° '+id+')',true,6000);}
    catch(e){ov._busy=0;go.disabled=false;go.style.opacity='1';ms.innerHTML='<span style="color:#b02a37">'+pvEsc(guardando?'⚠ '+e.message+'. Puede que se haya cargado igual: mirá en 🕒 Movimientos del botón antes de intentar de nuevo.':'⚠ No se cargó nada: '+e.message)+'</span>';}};
   pintaDep();if(CAM)lado('dev');else pintaLst();bus.focus();
   ms.textContent='Cargando artículos…';rqArts().then(function(){ms.textContent='';pintaRes();}).catch(function(e){ms.innerHTML='<span style="color:#b02a37">⚠ '+pvEsc(e.message)+'</span>';});cargaStock();};
  var rqPoner=function(){if(document.getElementById('nx-rq-btns'))return;
   var lab=null,cands=document.querySelectorAll('span,label,div,td,th');for(var i=0;i<cands.length;i++){var c=cands[i];if(c.children.length===0&&/^\s*Total\s+Env[ií]o\s*:?\s*$/i.test(c.textContent||'')){lab=c;break;}}
   var fila=lab?(lab.closest('.input-group,.form-group,tr')||lab.parentElement):null;
   if(!fila){var ie=document.getElementById('m_venta_envio');if(ie)fila=ie.closest('.input-group,.form-group,tr')||ie.parentElement;}
   var d=document.createElement('div');d.id='nx-rq-btns';d.style.cssText='display:flex;gap:10px;margin:8px 0;font-family:Arial,sans-serif';
   var B='color:#fff;border:0;border-radius:7px;padding:9px 18px;font-size:15px;font-weight:bold;cursor:pointer';
   d.innerHTML=(OK('pv_ingresar')?'<button type="button" data-rq="ing" style="background:#1a7f37;'+B+'">⬆ Ingresar stock</button>':'')+(OK('pv_egresar')?'<button type="button" data-rq="egr" style="background:#b02a37;'+B+'">⬇ Egresar stock</button>':'');
   if(!d.innerHTML)d.style.margin='0';
   d.onclick=function(e){var b=e.target.closest('[data-rq]');if(b){e.preventDefault();e.stopPropagation();window.__pStockRapido(b.getAttribute('data-rq'));}};
   if(fila&&fila.tagName==='TR'){var tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=20;td.appendChild(d);tr.appendChild(td);fila.parentNode.insertBefore(tr,fila.nextSibling);}
   else if(fila&&fila.parentNode)fila.parentNode.insertBefore(d,fila.nextSibling);
   else{var ex=document.getElementById('nx-extra-pv');if(ex)ex.insertBefore(d,ex.firstChild);}};
  /* v2.6.6: cuadro CAMBIOS siempre abierto: lo que devuelve entra a la venta con -1 y lo que se lleva con +1 (venta común de NinoxNet: la plata y el stock cuadran) */
  var camLeer=function(t){var bc=null;try{bc=rqBC();}catch(e){}if(!bc)return null;var r=null;try{r=bc.search(t);}catch(e){}if(!r||!r.articulo)return null;
   var cod=rqU(r.articulo.Codigo),a=(RQ.arts||[]).filter(function(x){return rqU(x.cod)===cod;})[0];if(!a)return null;
   var cv=r.curva,s={};if(cv){for(var k in cv){if(/^colorid$/i.test(k))s.cid=cv[k];else if(/^talleid$/i.test(k))s.tid=cv[k];else if(/^(colornombre|color)$/i.test(k)&&typeof cv[k]==='string')s.cn=cv[k];else if(/^(tallenombre|talle)$/i.test(k)&&typeof cv[k]==='string')s.tn=cv[k];}}
   return {a:a,s:cv?s:null};};
  var camAgregar=function(a,co,ta,q){var t=window.mPvVenta&&window.mPvVenta.mArticulosTabla;if(!t||typeof t.agregarItem!=='function')throw new Error('no encontré la tabla de la venta de NinoxNet');
   var tiene=function(){var it=(t.Articulos&&t.Articulos.Items)||[];var x=it.filter(function(i){return +i.ArticuloId===+a.id&&(i.ColorId||null)==co.id&&(i.TalleId||null)==ta.id;})[0];return x?parseFloat(x.Cantidad)||0:null;};
   var antes=tiene();t.agregarItem(a.id,ta.id,co.id,q);
   try{t.Articulos.Totales();}catch(e){}try{if(typeof t.onChange==='function')t.onChange();}catch(e){}
   var desp=tiene();if(desp===null||desp===antes)throw new Error('NinoxNet no agregó '+a.nom+' '+co.n+' '+ta.n+' (¿está en este punto de venta?)');};
  var camPoner=function(){var bt=document.getElementById('nx-rq-btns');if(!bt||document.getElementById('nx-cambios'))return;
   if(!sP||!sP.editar||!OK('pv_cambios'))return;
   var bx=document.createElement('div');bx.id='nx-cambios';bx.style.cssText='margin:4px 0 8px;font:14px Arial,sans-serif;max-width:640px';
   /* v2.6.6: cada lado en su propio cuadro (devuelve arriba, se lleva abajo) */
   var fila=function(k,t,c,bg,ph){return '<div style="border:2px solid '+c+';border-radius:10px;padding:6px 10px;margin-top:6px;background:'+bg+'"><div style="display:flex;align-items:center;gap:8px"><b style="width:118px;flex:none;color:'+c+';font-size:13px">'+t+'</b><input data-cl="'+k+'" placeholder="'+ph+'" autocomplete="off" style="flex:1;min-width:0;font-size:15px;padding:5px 8px;border:2px solid '+c+';border-radius:5px;color:#111;background:#fff"></div><div data-rs="'+k+'" style="margin-left:126px;background:#fff;color:#111;border-radius:5px;max-height:220px;overflow:auto"></div><div data-cr="'+k+'"></div><div class="cam-msg" data-cm="'+k+'" style="font-size:13px;margin-top:3px"></div></div>';};
   bx.innerHTML='<b style="color:#d9822b;font-size:14px">🔄 CAMBIOS</b> <span style="font-size:12px;opacity:.75">lector o nombre + Enter: se agrega a esta venta</span>'+
    fila('dev','⬅ DEVUELVE (−1)','#1a7f37','rgba(26,127,55,.08)','Prenda que trae el cliente')+fila('lle','➡ SE LLEVA (+1)','#b02a37','rgba(176,42,55,.07)','Prenda nueva que se lleva');
   bt.parentNode.insertBefore(bx,bt.nextSibling);
   /* v2.6.8: cuando se guarda la venta (la lista de NinoxNet queda vacía), se limpian los dos cuadros */
   var camLimpiar=function(){[].forEach.call(bx.querySelectorAll('[data-cm],[data-cr],[data-rs]'),function(x){x.innerHTML='';});[].forEach.call(bx.querySelectorAll('[data-cl]'),function(x){x.value='';});};
   var camN=-1,camT=setInterval(function(){if(!document.body.contains(bx)){clearInterval(camT);return;}
    var T=window.mPvVenta&&window.mPvVenta.mArticulosTabla,n=T&&T.Articulos&&T.Articulos.Items?T.Articulos.Items.length:-1;
    if(n===0&&camN>0)camLimpiar();camN=n;},700);
   var CK='dev',msgEl=function(){return bx.querySelector('[data-cm="'+CK+'"]');},ok=function(h,c){msgEl().innerHTML='<span style="color:'+(c||'#1a7f37')+'">'+h+'</span>';};
   ['keydown','keyup','keypress'].forEach(function(ev){bx.addEventListener(ev,function(e){e.stopPropagation();if(ev==='keydown'&&(e.key==='F5'||e.keyCode===116))e.preventDefault();});});
   /* v2.9.1: después de agregar, NinoxNet se lleva el cursor a su buscador: lo traemos de vuelta para seguir leyendo con el lector */
   var volver=function(el){if(!el)return;el.focus();[0,60,150,300,600,1000,1600].forEach(function(ms){setTimeout(function(){var a=document.activeElement;if(a!==el&&!(a&&a!==document.body&&bx.contains(a))){try{el.focus();}catch(e){}}},ms);});};
   var cierraGrid=function(k){var g=bx.querySelector('[data-cr="'+k+'"]');g.innerHTML='';};
   var grid=async function(k,a){var g=bx.querySelector('[data-cr="'+k+'"]'),cv;try{cv=await rqCurva(a);}catch(e){ok('⚠ '+pvEsc(e.message),'#b02a37');return;}
    if(!cv.col.length||!cv.tal.length){ok('⚠ '+pvEsc(a.nom)+' no tiene colores y talles','#b02a37');return;}
    var C='border:1px solid #ccc;padding:2px 4px;text-align:center';
    g.innerHTML='<div style="margin:4px 0 2px 126px;font-size:13px"><b>'+pvEsc(a.cod+' '+a.nom)+'</b> — escribí cuántas y Enter</div><table style="margin-left:126px;border-collapse:collapse;font-size:13px;background:#fff;color:#111"><tr><th style="'+C+'"></th>'+cv.tal.map(function(t){return '<th style="'+C+'">'+pvEsc(t.n)+'</th>';}).join('')+'</tr>'+
     cv.col.map(function(co){return '<tr><td style="'+C+';text-align:left;white-space:nowrap"><span style="display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:5px;border:1px solid #999;background:'+(co.h||'#ddd')+'"></span>'+pvEsc(co.n)+'</td>'+cv.tal.map(function(ta){return '<td style="'+C+'"><input class="cam-q" data-c="'+co.id+'" data-t="'+ta.id+'" inputmode="numeric" style="width:38px;font-size:14px;text-align:center;padding:1px"></td>';}).join('')+'</tr>';}).join('')+'</table>';
    g._a=a;g._cv=cv;var f=g.querySelector('.cam-q');if(f)f.focus();};
   var agregar=function(k,a,co,ta,q){var sg=k==='dev'?-1:1;camAgregar(a,co,ta,sg*q);ok((k==='dev'?'⬅ Devuelve ':'➡ Se lleva ')+q+' '+pvEsc(a.nom+' '+co.n+' '+ta.n)+(k==='dev'?' (−'+q+' en la venta)':' (+'+q+' en la venta)'),k==='dev'?'#1a7f37':'#b02a37');};
   bx.addEventListener('keydown',async function(e){var i=e.target;if(e.key!=='Enter')return;e.preventDefault();
    var gz=i.closest&&i.closest('[data-cr]');CK=gz?gz.getAttribute('data-cr'):(i.getAttribute('data-cl')||CK);
    try{
     if(i.classList.contains('cam-q')){var g=i.closest('[data-cr]'),k=g.getAttribute('data-cr'),n=0;
      [].forEach.call(g.querySelectorAll('.cam-q'),function(x){var q=parseInt(x.value,10)||0;if(q<=0)return;var co=g._cv.col.filter(function(c){return String(c.id)===x.dataset.c;})[0],ta=g._cv.tal.filter(function(t){return String(t.id)===x.dataset.t;})[0];agregar(k,g._a,co,ta,q);n+=q;});
      if(!n){var all=[].slice.call(g.querySelectorAll('.cam-q')),nx=all[all.indexOf(i)+1];if(nx)nx.focus();return;}
      cierraGrid(k);volver(bx.querySelector('[data-cl="'+k+'"]'));return;}
     var k2=i.getAttribute('data-cl');if(!k2)return;var t=i.value.trim();if(!t)return;
     bx.querySelector('[data-rs="'+k2+'"]').innerHTML='';
     await rqArts();
     var d=await camDecodificar(t);
     if(d&&d.co&&d.ta){i.value='';cierraGrid(k2);agregar(k2,d.a,d.co,d.ta,1);volver(i);return;}
     var ex=(d&&d.a)||(RQ.arts||[]).filter(function(x){return rqU(x.cod)===rqU(t);})[0];
     if(!ex){var w=rqU(t).split(/\s+/);ex=(RQ.arts||[]).filter(function(a){var s=rqU(a.cod+' '+a.nom);return w.every(function(x){return s.indexOf(x)>=0;});})[0];}
     if(!ex){ok('No reconocí "'+pvEsc(t)+'". Si es un código de barras, mandale una foto de esto a Diego.','#b02a37');i.select();return;}
     i.value='';msgEl().innerHTML=d&&d.a&&d.rest?'<span style="color:#b8650f">Leí '+pvEsc(d.a.cod)+' pero no el color y talle (código '+pvEsc(t)+'): elegilo en la tabla.</span>':'';grid(k2,ex);
    }catch(er){ok('⚠ '+pvEsc(er.message),'#b02a37');}});
   /* v2.6.7: lista de artículos mientras escribís (como en Ingresar stock) */
   bx.addEventListener('input',function(e){var i=e.target,k=i.getAttribute&&i.getAttribute('data-cl');if(!k)return;var rs=bx.querySelector('[data-rs="'+k+'"]'),v=i.value.trim();
    if(!v){rs.innerHTML='';return;}
    var pinta=function(){var w=rqU(v).split(/\s+/).filter(Boolean),L=(RQ.arts||[]).filter(function(a){var s=rqU(a.cod+' '+a.nom);return w.every(function(x){return s.indexOf(x)>=0;});}).slice(0,8);
     if(i.value.trim()!==v)return;
     rs.innerHTML=L.length?L.map(function(a,n){return '<div data-ra="'+a.id+'" style="padding:5px 10px;border-top:1px solid #eee;cursor:pointer;font-size:14px;'+(n===0?'background:#eef6f0;font-weight:bold':'')+'">'+pvEsc(a.cod+' · '+a.nom)+'</div>';}).join(''):(/^[A-Za-z]+\d{5,}$/.test(v)?'':'<div style="padding:5px 10px;color:#888;font-size:13px">No encontré ningún artículo con "'+pvEsc(v)+'"</div>');};
    if(RQ.arts)pinta();else rqArts().then(pinta,function(er){rs.innerHTML='<div style="padding:5px 10px;color:#b02a37;font-size:13px">⚠ '+pvEsc(er.message)+'</div>';});});
   bx.addEventListener('click',function(e){var r=e.target.closest&&e.target.closest('[data-ra]');if(!r)return;var rs=r.closest('[data-rs]'),k=rs.getAttribute('data-rs');CK=k;
    var a=(RQ.arts||[]).filter(function(x){return String(x.id)===r.getAttribute('data-ra');})[0];rs.innerHTML='';bx.querySelector('[data-cl="'+k+'"]').value='';if(a){msgEl().innerHTML='';grid(k,a);}});};
  /* v2.6.7: entender el código de barras: 1) el buscador del PV, 2) ArticuloSearch de NinoxNet, 3) código del artículo + números de color y talle */
  var camDecodificar=async function(t){var tU=rqU(t).replace(/\s+/g,'');
   var l=camLeer(t);if(l&&l.s){var cv0=await rqCurva(l.a),c0=null,t0=null;cv0.col.forEach(function(x){if((l.s.cid!=null&&x.id==l.s.cid)||(!c0&&l.s.cn&&rqU(x.n)===rqU(l.s.cn)))c0=x;});cv0.tal.forEach(function(x){if((l.s.tid!=null&&x.id==l.s.tid)||(!t0&&l.s.tn&&rqU(x.n)===rqU(l.s.tn)))t0=x;});if(c0&&t0)return {a:l.a,co:c0,ta:t0};}
   try{var T=window.mPvVenta&&window.mPvVenta.mArticulosTabla,r=T&&typeof T.ArticuloSearch==='function'?T.ArticuloSearch(t):null;
    if(r&&typeof r==='object'){var f={};(function mira(o,d){if(!o||typeof o!=='object'||d>3)return;for(var k in o){var v;try{v=o[k];}catch(e){continue;}if(/^articuloid$/i.test(k)&&f.aid==null)f.aid=v;else if(/^codigo$/i.test(k)&&typeof v==='string'&&f.cod==null)f.cod=v;else if(/^colorid$/i.test(k)&&f.cid==null)f.cid=v;else if(/^talleid$/i.test(k)&&f.tid==null)f.tid=v;else if(v&&typeof v==='object'&&!v.nodeType)mira(v,d+1);}})(r,0);
     var a1=(RQ.arts||[]).filter(function(x){return (f.aid!=null&&x.id==f.aid)||(f.cod&&rqU(x.cod)===rqU(f.cod));})[0];
     if(a1&&f.cid!=null&&f.tid!=null){var cv1=await rqCurva(a1),c1=cv1.col.filter(function(x){return x.id==f.cid;})[0],t1=cv1.tal.filter(function(x){return x.id==f.tid;})[0];if(c1&&t1)return {a:a1,co:c1,ta:t1};}}}catch(e){}
   var a=null;(RQ.arts||[]).forEach(function(x){var c=rqU(x.cod);if(c&&tU.indexOf(c)===0&&(!a||c.length>rqU(a.cod).length))a=x;});if(!a)return null;
   var rest=tU.slice(rqU(a.cod).length);if(!rest)return {a:a};if(!/^\d+$/.test(rest))return {a:a,rest:rest};
   var cv=await rqCurva(a),best=[];
   cv.col.forEach(function(co,ci){cv.tal.forEach(function(ta,ti){for(var s=1;s<rest.length;s++){var cp=Number(rest.slice(0,s)),tp=Number(rest.slice(s)),pc=0,pt=0;
     if(cp===Number(co.id))pc=3;else if(cp===ci+1)pc=1;
     if(tp===Number(ta.id))pt=3;else if(ta.ind!=null&&tp===Number(ta.ind))pt=2;else if(tp===ti+1)pt=1;
     if(pc&&pt)best.push({co:co,ta:ta,p:pc+pt+(s===3&&rest.length===5?1:0)});}});});
   if(!best.length)return {a:a,rest:rest};var top=Math.max.apply(null,best.map(function(b){return b.p;})),w=best.filter(function(b){return b.p===top;}),u=[];
   w.forEach(function(b){if(!u.some(function(x){return x.co===b.co&&x.ta===b.ta;}))u.push(b);});
   return u.length===1?{a:a,co:u[0].co,ta:u[0].ta}:{a:a,rest:rest};};
  setInterval(function(){try{rqPoner();camPoner();}catch(e){}},1000);setTimeout(function(){try{rqPoner();camPoner();}catch(e){}},300);}
 if(window.__resumenPV){window.__resumenPV.refresh(true);if(window.__pExtraRefresh)window.__pExtraRefresh(true);return;}
 (function(){
  var body=PVBODY,cli=document.getElementById('detalle_cliente'),ref=cli||document.getElementById('m_articulostabla_tabla');
  function boxOf(el){var e=el;for(var i=0;e&&i<6;i++,e=e.parentElement){var s=getComputedStyle(e);if(s.borderTopStyle!=='none'&&parseFloat(s.borderTopWidth)>0||(s.backgroundColor&&s.backgroundColor!=='rgba(0, 0, 0, 0)'&&s.backgroundColor!=='transparent'))return e;}return el;}
  var src=boxOf(document.querySelector('#detalle_cliente_datos p')||ref);
  var s=getComputedStyle(src),txt=getComputedStyle(document.querySelector('#detalle_cliente_datos p')||src);
  /* v2.4: NinoxNet con fondo claro (tema blanco) -> colores oscuros */
  function claro(c){var m=/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c||'');if(!m||m[4]==='0')return null;return (0.299*m[1]+0.587*m[2]+0.114*m[3])>150;}
  var LT=claro(s.backgroundColor);if(LT===null)LT=claro(getComputedStyle(document.body).backgroundColor);if(LT===null)LT=false;
  function K(d,l){return LT?l:d;}
  var p=document.createElement('div');p.id='nx-resumen-pv';
  p.style.cssText='margin:6px 0 8px;padding:6px 12px 8px;box-sizing:border-box;width:100%;'+
   'background:'+s.backgroundColor+';border:'+s.borderTopWidth+' '+s.borderTopStyle+' '+s.borderTopColor+';border-radius:'+s.borderTopLeftRadius+';'+
   'color:'+txt.color+';font-family:'+txt.fontFamily+';font-size:13px;line-height:1.5';
  if(cli&&cli.parentNode)cli.parentNode.insertBefore(p,cli.nextSibling);else ref.parentNode.insertBefore(p,ref.nextSibling);
  if(!OK('pv_resumen'))p.style.display='none';
  function num(v){v=String(v||'').trim();if(v.indexOf(',')>=0)v=v.replace(/\./g,'').replace(',','.');var n=parseFloat(v);return isNaN(n)?0:n;}
  function val(tr,c){var e=tr.querySelector('.'+c);if(!e)return '';return (/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)?e.value:e.textContent).trim();}
  function esc(x){return String(x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function pesos(n){return '$'+Math.round(n).toLocaleString('es-AR',{maximumFractionDigits:0});}
  var last='',LN='border-bottom:1px solid rgba(127,127,127,.18)';
  function keyOf(tr){var cod=val(tr,'item-Codigo'),art=val(tr,'item-Articulo').replace(/\s+/g,' ');var bc=(/^[A-Za-z]{2,}\d{3}/.exec(cod.replace(/\s+/g,''))||[])[0];return bc?bc.toUpperCase():(art||cod).toUpperCase().split(' ').slice(0,3).join(' ');}
  /* v2.9.2: renglones de la venta de NinoxNet (mArticulosTabla.Articulos.Items) con su clave de artículo */
  function pvItems(){var T=window.mPvVenta&&window.mPvVenta.mArticulosTabla,L=T&&T.Articulos&&T.Articulos.Items,r=[];if(!L)return r;
   L.forEach(function(it){if(!it||it.esComponenteKit)return;var tr=it.tr&&(it.tr[0]||it.tr);if(!tr||!tr.querySelector)return;r.push({it:it,tr:tr,k:keyOf(tr)});});return r;}
  /* poner/sacar el precio de la Lista curva solo en los renglones de un artículo (como hace NinoxNet en aplicarPorcentajeItems) */
  function curvaUno(k,op,sacar){var T=window.mPvVenta.mArticulosTabla,sl=document.getElementById('m_venta_lista'),cur=sl?sl.value:'',n=0,mal=0;
   pvItems().forEach(function(x){if(x.k!==k)return;var it=x.it,pr;
    if(sacar){if(it._nxOrig==null)return;pr=Number(it._nxOrig);}
    else{var o={lista:op.value},oc={lista:cur};if(+it.ColorId){o.colorId=+it.ColorId;oc.colorId=+it.ColorId;}if(+it.TalleId){o.talleId=+it.TalleId;oc.talleId=+it.TalleId;}
     var p3=Number(T.getPrecioLista(+it.ArticuloId,o))||0,pc=Number(T.getPrecioLista(+it.ArticuloId,oc))||0,ac=parseFloat(it.Precio)||0;
     if(!p3){mal++;return;}pr=(pc>0&&ac>0)?ac*p3/pc:p3;if(it._nxOrig==null||String(it.Precio)!==it._nxCurva)it._nxOrig=ac;}
    it.Precio=pr.toFixed(2);it.PrecioReal=parseFloat(it.Precio);it.precioEditado=!sacar||undefined;
    if(sacar){delete it._nxCurva;delete it._nxOrig;}else it._nxCurva=it.Precio;
    var ip=x.tr.querySelector('.item-Precio');if(ip)ip.value=it.Precio;
    try{var $tr=window.jQuery(x.tr);$tr.find('.item-Precio').val(it.Precio);$tr.find('.item-Editable:first').trigger('change',{actualizarPrecio:false,validarPrecio:false});}catch(e){window.__pCurvaErr=e.message;}
    n++;});
   try{if(T.Articulos.actualizar)pvItems().forEach(function(x){if(x.k===k)T.Articulos.actualizar(x.it,{actualizarPrecio:false,validarPrecio:false});});}catch(e){}
   try{T.Articulos.Totales();}catch(e){}try{if(typeof T.onChange==='function')T.onChange();}catch(e){}
   return {n:n,mal:mal};}
  function refresh(force){
   if(!document.body.contains(p)){clearInterval(t);window.__resumenPV=null;return;}
   var orden=[],g={};
   /* v2.6.5: una sola fila por artículo aunque el lector cargue el código de barras (SHTS00200101) o el nombre traiga color/talle */
   function pref(a,b){var x=a.split(' '),y=b.split(' '),r=[];for(var i=0;i<x.length&&i<y.length&&x[i]===y[i];i++)r.push(x[i]);return r.length?r.join(' '):a;}
   [].forEach.call(body.querySelectorAll('tr'),function(tr){var cod=val(tr,'item-Codigo'),art=val(tr,'item-Articulo').replace(/\s+/g,' '),q=num(val(tr,'item-Cantidad'));if(!cod&&!art)return;var k=keyOf(tr);if(!g[k]){g[k]={n:art||cod,q:0,m:0,ps:[]};orden.push(k);}else if(art)g[k].n=pref(g[k].n,art);g[k].q+=q;var pu=num(val(tr,'item-Precio'));g[k].m+=q*pu;if(pu>0&&g[k].ps.indexOf(Math.round(pu))<0)g[k].ps.push(Math.round(pu));});
   var vt=document.getElementById('m_venta_total'),rp=document.getElementById('m_venta_recargo_porcentaje');
   var vtot=vt?num(vt.value||vt.textContent):0,ya=rp&&num(rp.value)===5,t5=ya?vtot:vtot*1.05,dif=t5-(ya?vtot/1.05:vtot);
   /* v2.5.4: botón Precio curva = elegir la Lista 3 en el selector de listas de NinoxNet */
   var sl=document.getElementById('m_venta_lista'),lo=sl?[].slice.call(sl.options):[];
   var lc=lo.filter(function(o){return /curva/i.test(o.text);})[0]||lo.filter(function(o){return /\b3\b/.test(o.text);})[0]||lo.filter(function(o){return o.value==='3';})[0]||null;
   var enCurva=!!(lc&&sl.value===lc.value);
   /* v2.9.1: Precio unidad (Lista 2) y botón Imprime / No imprime (el #m_venta_imprimir de NinoxNet) */
   var lu=lo.filter(function(o){return /unidad|unitari/i.test(o.text);})[0]||lo.filter(function(o){return /\b2\b/.test(o.text);})[0]||lo.filter(function(o){return o.value==='2';})[0]||null;
   if(lu&&lc&&lu.value===lc.value)lu=null;
   var enUni=!!(lu&&sl.value===lu.value);
   var imB=document.getElementById('m_venta_imprimir'),imOn=imB?imB.classList.contains('active'):null;
   /* v2.9.3: solo el recuadro "Cantidad por artículo" se pone rojo transparente cuando NO imprime; si imprime queda normal (ya no hay velo en toda la pantalla) */
   var vel=document.getElementById('nx-velo');if(vel)vel.remove();
   var noImp=imOn===false,rj=K('.20','.12');
   p.style.backgroundImage=noImp?'linear-gradient(rgba(214,40,30,'+rj+'),rgba(214,40,30,'+rj+'))':'';
   p.style.boxShadow=noImp?'inset 0 0 0 2px rgba(179,38,30,.55)':'';
   /* v2.9.2: precio curva de a un artículo */
   var IT=pvItems(),cvK={};IT.forEach(function(x){if(x.it._nxCurva&&String(x.it.Precio)===x.it._nxCurva)cvK[x.k]=1;});
   var sig=JSON.stringify([orden.map(function(k){return [k,g[k].n,g[k].q,g[k].ps,!!cvK[k]];}),vtot,ya,sl?sl.value:'',imOn]);
   function precioTx(k){var ps=g[k].ps.slice().sort(function(a,b){return a-b;});if(!ps.length)return '';return 'x&nbsp;&nbsp;'+(ps.length>2?pesos(ps[0])+' a '+pesos(ps[ps.length-1]):ps.map(pesos).join(' / '));}
   var efv=ya?vtot/1.05:vtot;
   if(sig===last&&!force)return;last=sig;
   var tot=orden.reduce(function(a,k){return a+g[k].q;},0),c1=!!(lc&&!enCurva&&OK('pv_curva')&&IT.length&&window.mPvVenta.mArticulosTabla.getPrecioLista);
   var H='opacity:.7;font-size:11px;text-transform:uppercase;letter-spacing:.04em';
   var tkB=(imB?'<button type="button" id="nx-imprime" style="margin-left:8px;'+(imOn?'background:rgba(26,127,55,.18);border:2px solid #1a7f37;color:'+K('#8fd19e','#1a6b30'):'background:rgba(179,38,30,.16);border:2px solid #b3261e;color:'+K('#ff9b9b','#9b1c14'))+';border-radius:6px;padding:6px 14px;font-size:14px;font-weight:bold;cursor:pointer">'+(imOn?'🖨 CON TICKET':'🚫 SIN TICKET')+'</button>':'')+
    '<button type="button" id="nx-reimp" title="Vuelve a sacar el ticket de la última venta de esta compu" style="margin-left:8px;background:'+K('#14263a','#fff')+';border:2px solid '+K('#4a90d9','#1f5fa8')+';color:'+K('#9fd0ff','#1f5fa8')+';border-radius:6px;padding:6px 14px;font-size:14px;font-weight:bold;cursor:pointer">🔁 Reimprimir última venta</button>';
   p.innerHTML='<div style="display:flex;justify-content:space-between;'+H+';font-size:13px;margin-bottom:4px"><span>Cantidad por artículo</span><span>'+(orden.length?orden.length+' artículo'+(orden.length>1?'s':'')+' · '+tot.toLocaleString('es-AR')+' prendas':'')+'</span></div>'+
    (orden.length?'<div style="display:flex;gap:24px;align-items:center;flex-wrap:wrap"><div style="display:inline-grid;grid-template-columns:auto auto auto'+(c1?' auto':'')+';column-gap:30px;align-items:center"><span style="'+H+'">Artículo</span><span style="'+H+';text-align:right">Cant.</span><span style="'+H+'">Precio c/u</span>'+(c1?'<span></span>':'')+orden.map(function(k){return '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:520px;font-size:21px;color:'+K('#fff','#111')+';padding:3px 0;'+LN+'">'+esc(g[k].n)+'</span><b style="text-align:right;font-size:23px;color:'+K('#ffd54a','#c27c00')+';'+LN+'">'+g[k].q.toLocaleString('es-AR')+'</b><span style="font-size:20px;white-space:nowrap;color:'+K('#9fd0ff','#1f5fa8')+';padding:3px 0;'+LN+'">'+precioTx(k)+'</span>'+(c1?'<span style="padding:3px 0;'+LN+'"><button type="button" class="nx-cv1" data-k="'+esc(k)+'" style="border:0;border-radius:5px;padding:4px 10px;font-size:13px;font-weight:bold;color:#fff;cursor:pointer;white-space:nowrap;background:'+(cvK[k]?'#1a7f37">✔ Curva · tocá para volver':'#6b4fb3">🏷 Precio curva')+'</button></span>':'');}).join('')+'</div>'+
     '<div style="margin-left:auto;min-width:120px;padding:12px 18px;text-align:center;border-radius:10px;'+K('background:#2a2410;border:2px solid #ffd54a','background:#fff8e1;border:2px solid #e0a800')+'"><b style="display:block;font-size:44px;line-height:1;color:'+K('#ffd54a','#c27c00')+'">'+tot.toLocaleString('es-AR')+'</b><span style="font-size:16px;font-weight:bold;color:'+K('#fff','#111')+'">artículo'+(tot===1?'':'s')+'</span></div></div>'+
     '<div style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap">'+
     '<div style="flex:5 1 280px;padding:6px 14px 9px;border-radius:8px;'+(ya?K('background:#163d22;border:2px solid #2f7a45','background:#e3f4e8;border:2px solid #2f7a45'):K('background:#4a2a0c;border:2px solid #f08c2e','background:#fff1e0;border:2px solid #f08c2e'))+'"><div style="font-size:14px;font-weight:bold;letter-spacing:.08em;color:'+(ya?K('#bff0c9','#1a6b30'):K('#ffc58a','#8a4b00'))+'">🏦 TRANSFERENCIA</div>'+
     '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px"><span style="font-size:17px;color:'+(ya?K('#bff0c9','#1a6b30'):K('#ffc58a','#8a4b00'))+'">Total con 5%<small style="display:block;font-size:13px;margin-top:2px">'+(ya?'✔ El 5% ya está puesto':'⚠ No está puesto · F7 para ponerlo')+'</small></span><span><b style="font-size:32px;color:'+K('#fff','#111')+'">'+pesos(t5)+'</b><b style="font-size:20px;margin-left:10px;color:'+(ya?K('#8fd19e','#1a7f37'):K('#ffb35c','#c25e00'))+'">+'+pesos(dif)+'</b></span></div></div>'+
     '<div style="flex:6 1 320px;display:flex;flex-direction:column;justify-content:center;padding:10px 18px;border-radius:10px;'+K('background:#14263a;border:4px solid #4a90d9','background:#eaf2fb;border:4px solid #1f5fa8')+'"><span style="font-size:17px;font-weight:bold;letter-spacing:.08em;color:'+K('#9fd0ff','#1f5fa8')+'">'+(efv<0?'↩ DEVOLVERLE AL CLIENTE':'💵 EFECTIVO')+'</span><b style="font-size:40px;line-height:1.1;color:'+(efv<0?'#b3261e':K('#fff','#111'))+'">'+pesos(Math.abs(efv))+'</b><small style="font-size:14px;opacity:.8">'+(efv<0?'Cambio: lo nuevo es más barato':'Sin recargo')+'</small></div></div>'+
     '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px"><button type="button" id="nx-borrar-todo"'+(OK('pv_borrar')?'':' hidden')+' style="background:#9b2c2c;color:#fff;border:0;border-radius:6px;padding:8px 14px;font-size:14px;font-weight:bold;cursor:pointer">🗑 Borrar todos los artículos (F6)</button>'+(lc&&OK('pv_curva')?'<button type="button" id="nx-curva" style="margin-left:8px;'+(enCurva?'background:#1a7f37;border:2px solid #7fe39b':'background:#6b4fb3;border:2px solid transparent')+';color:#fff;border-radius:6px;padding:6px 14px;font-size:14px;font-weight:bold;cursor:pointer">'+(enCurva?'✔ Precio curva puesto · tocá para volver':'🏷 Precio curva')+'</button>':'')+
     (lu&&OK('pv_curva')?'<button type="button" id="nx-unidad" style="margin-left:8px;'+(enUni?'background:#1a7f37;border:2px solid #7fe39b':'background:#1f5fa8;border:2px solid transparent')+';color:#fff;border-radius:6px;padding:6px 14px;font-size:14px;font-weight:bold;cursor:pointer">'+(enUni?'✔ Precio unidad':'👕 Precio unidad')+'</button>':'')+
     tkB+
     '<span style="margin-left:auto;font-size:13px;opacity:.75">Total NinoxNet: <b style="font-size:17px;color:'+K('#fff','#111')+'">'+pesos(vtot)+'</b></span></div>'
     :'<div style="display:flex;align-items:center;flex-wrap:wrap"><span style="opacity:.6;margin-right:12px">Todavía no cargaste artículos.</span>'+tkB+'</div>');
   var br=p.querySelector('#nx-reimp');if(br)br.onclick=function(){if(br.disabled)return;br.disabled=true;br.style.opacity='.5';setTimeout(function(){br.disabled=false;br.style.opacity='1';},2500);window.__pReimprimir();};
   var bt=p.querySelector('#nx-borrar-todo');if(bt)bt.onclick=function(){window.__pBorrarTodo();};
   var ponLista=function(op,esta,nom){
    var pv=window.mPvVenta||{},def=String((pv.settings&&pv.settings.ListaPrecio)||'');
    if(esta&&(!def||def===op.value))def=(lo.filter(function(o){return o.value!==op.value&&o.value!=='';})[0]||{}).value||'';
    var v=esta?def:op.value;if(!v)return;
    if(window.jQuery&&window.jQuery.fn&&window.jQuery.fn.jquery){window.jQuery(sl).val(v).trigger('change');}
    else{sl.value=v;sl.dispatchEvent(new Event('change',{bubbles:true}));}
    pvToast(esta?'✔ Volvió a la lista normal':'✔ '+nom+' puesto ('+op.text.trim()+')',true);refresh(true);};
   var bc=p.querySelector('#nx-curva');if(bc)bc.onclick=function(){ponLista(lc,enCurva,'Precio curva');};
   [].forEach.call(p.querySelectorAll('.nx-cv1'),function(b){b.onclick=function(){var k=b.getAttribute('data-k'),sacar=!!cvK[k];try{var r=curvaUno(k,lc,sacar);
     if(!r.n)pvToast(r.mal?'⚠ Este artículo no tiene precio en la lista curva':'⚠ No pude cambiar el precio',false);else pvToast(sacar?'✔ Volvió al precio normal: '+g[k].n:'✔ Precio curva puesto: '+g[k].n,true);}catch(e){pvToast('⚠ No pude cambiar el precio ('+e.message+')',false);}
     setTimeout(function(){refresh(true);},200);};});
   var bu=p.querySelector('#nx-unidad');if(bu)bu.onclick=function(){ponLista(lu,enUni,'Precio unidad');};
   var bi=p.querySelector('#nx-imprime');if(bi)bi.onclick=function(){var b=document.getElementById('m_venta_imprimir');if(!b)return;var a=b.classList.contains('active');
    try{b.click();}catch(e){}
    setTimeout(function(){if(b.classList.contains('active')===a){var jb=window.jQuery&&window.jQuery(b);if(jb&&typeof jb.toggleClass==='function')jb.toggleClass('active').trigger('btn:toggle');else b.classList.toggle('active');}
     var on=b.classList.contains('active');try{if(window.mPvVenta&&window.mPvVenta.settings)window.mPvVenta.settings.imprime=on;}catch(e){}
     pvToast(on?'🖨 CON TICKET: va a imprimir':'🚫 SIN TICKET: no va a imprimir',on);refresh(true);},150);};
  }
  /* Cuadro extra: cancelar última venta + cobro mixto */
  var ex=document.createElement('div');ex.id='nx-extra-pv';ex.style.cssText=p.style.cssText;
  p.parentNode.insertBefore(ex,p.nextSibling);
  var IN='width:120px;background:'+K('#111','#fff')+';border:1px solid '+K('#555','#aaa')+';border-radius:4px;padding:6px 8px;text-align:right;font-size:18px;color:'+K('#fff','#111');
  var BQ='background:'+K('#2a2e36','#eef0f3')+';border:1px solid '+K('#555','#bbb')+';color:'+K('#ddd','#333')+';border-radius:6px;padding:6px 10px;font-size:13px;font-weight:bold;cursor:pointer';
  ex.innerHTML='<button type="button" id="nx-cancelar" style="display:none;width:25%;min-width:230px;text-align:left;background:#6b4fb3;color:#fff;border:0;border-radius:8px;padding:7px 12px;font-size:15px;font-weight:bold;cursor:pointer;margin-bottom:8px"></button>'+
   '<div style="opacity:.7;font-size:11px;text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px">Cobrar con transferencia o mixto</div>'+
   '<div style="display:flex;flex-wrap:wrap;gap:10px 24px;align-items:center"><div>'+
   '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">'+
   '<label style="font-size:15px">💵 Efectivo <input id="nx-ef" inputmode="numeric" style="'+IN+'"></label>'+
   '<label style="font-size:15px">🏦 Transferencia <input id="nx-tr" inputmode="numeric" style="'+IN+'"></label>'+
   '</div>'+
   '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px">'+
   '<button type="button" data-q="tr" style="'+BQ+'">Todo transferencia</button><button type="button" data-q="mi" style="'+BQ+'">Mitad y mitad</button><button type="button" data-q="ef" style="'+BQ+'">Borrar</button>'+
   '<span id="nx-falta" style="font-size:14px;margin-left:6px"></span>'+
   '</div></div>'+
   '<button type="button" id="nx-confirmar" style="background:#337ab7;border:1px solid #2e6da4;color:#fff;border-radius:8px;font-size:30px;line-height:1.15;font-weight:bold;padding:14px 64px;cursor:pointer">Confirmar<small id="nx-conf-tx" style="display:block;font-size:14px;font-weight:normal;margin-top:3px"></small></button>'+
   '<button type="button" id="nx-cobrar" style="margin-left:auto;background:#1a7f37;color:#fff;border:0;border-radius:8px;padding:9px 18px;font-size:16px;font-weight:bold;cursor:pointer">Cobrar mixto</button></div>';
  if(!OK('pv_mixto'))[].forEach.call(ex.children,function(c){if(c.id!=='nx-cancelar')c.style.display='none';});
  var ef=ex.querySelector('#nx-ef'),tr=ex.querySelector('#nx-tr'),fa=ex.querySelector('#nx-falta'),lastTot=-1;
  /* v2.9.1: primero el total de la pantalla (ya trae el recargo); el del cuadro de medios puede quedar viejo */
  function totalPV(){var vt=document.getElementById('m_venta_total'),v=vt?pvNum(vt.value||vt.textContent):0;if(v>0)return v;var mp=pvMP();return mp&&pvNum(mp.apagar)>0?pvNum(mp.apagar):0;}
  function fmt(n){return n>0?Math.round(n).toLocaleString('es-AR'):'';}
  var ctx=ex.querySelector('#nx-conf-tx'),ultCob=0,habia=false;
  window.__pMixtoLimpiar=function(){ef.value='';tr.value='';falta();};
  function falta(){var T=totalPV(),s=pvPlata(ef.value)+pvPlata(tr.value),d=T-s;
   ctx.textContent=s>0?[pvPlata(ef.value)?'💵 '+pvPesos(pvPlata(ef.value)):'',pvPlata(tr.value)?'🏦 '+pvPesos(pvPlata(tr.value)):''].filter(Boolean).join(' + '):'igual que el de abajo (F5)';
   if(!ef.value&&!tr.value){fa.innerHTML='<span style="opacity:.6">Total a cobrar: '+pvPesos(T)+'</span>';return;}
   fa.innerHTML=Math.abs(d)<1?'<span style="color:'+K('#8fd19e','#1a7f37')+'">✔ Cubre el total ('+pvPesos(T)+')</span>':(d>0?'<span style="color:'+K('#ffb35c','#c25e00')+'">Falta: '+pvPesos(d)+'</span>':'<span style="color:'+K('#ff9b9b','#b3261e')+'">Sobra: '+pvPesos(-d)+'</span>');}
  window.__pMixtoTr=function(on){if(!document.body.contains(ex)||!OK('pv_mixto'))return;var vt=document.getElementById('m_venta_total'),T=vt?pvNum(vt.value||vt.textContent):0;
   ef.value='';tr.value=on&&T>0?fmt(T):'';falta();};
  ef.oninput=function(){var T=totalPV(),v=pvPlata(ef.value);tr.value=v>0&&v<T?fmt(T-v):(v>=T?'':tr.value);falta();};
  tr.oninput=function(){var T=totalPV(),v=pvPlata(tr.value);ef.value=v>0&&v<T?fmt(T-v):(v>=T?'':ef.value);falta();};
  ex.onclick=function(e){var b=e.target.closest('button');if(!b)return;
   if(b.id==='nx-cancelar'){window.__pCancelarUltima();return;}
   var T=totalPV();
   if(b.dataset.q==='tr'){ef.value='';tr.value=fmt(T);}
   else if(b.dataset.q==='mi'){var h=Math.round(T/2);ef.value=fmt(h);tr.value=fmt(T-h);}
   else if(b.dataset.q==='ef'){ef.value='';tr.value='';}
   if(b.dataset.q){falta();return;}
   /* v2.10.1: Confirmar grande: sin montos = el Confirmar de NinoxNet; con montos = cobra con esos montos */
   if(b.id==='nx-confirmar'&&pvPlata(ef.value)+pvPlata(tr.value)<=0){var PV=window.mPvVenta||{},bv=PV.btnVender&&PV.btnVender[0];
    if(PV.vendiendo)return;
    if(bv){if(!bv.disabled)bv.click();}else if(typeof PV.guardarVenta==='function')PV.guardarVenta();else pvToast('No encontré el Confirmar de NinoxNet. Cobrá con F5.',false);return;}
   if(b.id==='nx-cobrar'||b.id==='nx-confirmar'){if((window.mPvVenta&&window.mPvVenta.vendiendo)||Date.now()-ultCob<600)return;var e1=pvPlata(ef.value),t1=pvPlata(tr.value);if(e1+t1<=0){alert('Escribí cuánto es en efectivo y cuánto en transferencia.');return;}
    if(Math.abs(T-e1-t1)>=1&&!confirm('Lo que escribiste ('+pvPesos(e1+t1)+') no es igual al total ('+pvPesos(T)+'). ¿Cobrar igual?'))return;
    ultCob=Date.now();window.__pCobrar(e1,t1);}};
  window.__pExtraRefresh=function(force){if(!document.body.contains(ex)){window.__pExtraRefresh=null;return;}
   var u=null;try{u=JSON.parse(localStorage.getItem(ULT)||'null');}catch(e){}
   var cb=ex.querySelector('#nx-cancelar');
   if(window.__pAnulando){}else if(OK('pv_cancelar')&&u&&Date.now()-u.ts<12*3600e3){var h=new Date(u.ts);cb.style.display='block';cb.disabled=false;cb.innerHTML='↩ Cancelar venta '+pvPesos(u.total)+'<small style="display:block;font-weight:normal;font-size:13px;opacity:.9">'+pvEsc(u.res)+' · hoy '+h.toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'})+'</small>';}
   else cb.style.display='none';
   ex.style.display=(OK('pv_mixto')||cb.style.display!=='none')?'':'none';
   var hay=pvItems().length>0;if(habia&&!hay){ef.value='';tr.value='';lastTot=-1;}habia=hay;
   var T=totalPV();if(force||T!==lastTot){lastTot=T;falta();}};
  var t=setInterval(function(){refresh();if(window.__pExtraRefresh)window.__pExtraRefresh();},500);
  window.__resumenPV={refresh:refresh};
  refresh(true);window.__pExtraRefresh(true);
 })();
 return;
}

/* ===== STOCK Y CONJUNTOS ===== */
var ND=window.__pInPopup?window.__pNX:((typeof nxdata!=='undefined'&&nxdata)||window.nxdata||{});
var USR=String(ND.usuario||'').toLowerCase();
var P=PERMISOS[USR]||PERMISOS['*'];
/* v2.8: pestañas y locales según el botón (el de Flores trae __pPerm); sin __pPerm, como siempre */
if(PF)P={dep:(PF.dep&&PF.dep.length?PF.dep:P.dep),stock:OK('st_stock'),conj:OK('st_conj'),editar:PF.editar===true,mov:OK('st_mov'),vent:OK('st_vent'),plan:OK('st_plan')};
else P={dep:P.dep,stock:P.stock,conj:P.conj,editar:P.editar,mov:true,vent:true,plan:P.stock};
if(!P||(!P.stock&&!P.conj&&!P.mov&&!P.vent&&!P.plan)){alert('Este botón no tiene ninguna pestaña prendida.');return;}
var TODOS=[{id:3,n:'Flores Prestysh'},{id:1,n:'La Salada Ocean'},{id:2,n:'Fabrica'}];
var DEPS=TODOS.filter(function(d){return P.dep.indexOf(d.id)>=0;});
/* Conjuntos: cuántos se pueden armar = la prenda que menos hay, por color y talle */
var CONJS=[
 {n:'CONJUNTO CLÁSICO',sh:'SHTS001',re:'REME001',a:'short',b:'remera'},
 {n:'CONJUNTO BAGGY LISO',sh:'SHTS002',re:'REME001',a:'bermuda',b:'remera'},
 {n:'CONJUNTO DOS VIVOS',sh:'SHTS003',re:'REME002',a:'bermuda',b:'remera'},
 /* musculosa + bermuda baggy con vivos: los códigos se buscan por nombre al cargar (uno por cada musculosa) */
 {n:'CONJUNTO MUSCULOSA + BAGGY VIVOS',sh:'SHTS003',re:'MUSCULOSA',a:'bermuda',b:'musculosa',busca:1}
];
var W=window.__pInPopup?window:(window.__pW||null);window.__pW=null;
/* Ventana nueva: el programa se muda adentro de ella, así sigue andando aunque esta pestaña cambie de página (por ejemplo al ir al punto de venta). */
if(!window.__pInPopup&&W&&!W.closed){
 var SRC=prestyshMain.toString().replace(/<\/script/gi,'<\\/script');
 W.document.open();W.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Prestysh</title></head><body style="background:#16181d;color:#e6e6e6;font-family:Arial;padding:20px;font-size:16px">Cargando stock...<script>window.__pInPopup=1;window.__pPerm='+JSON.stringify(PF)+';window.__pNX='+JSON.stringify({usuario:String(ND.usuario||''),origin:location.origin})+';setTimeout(function(){('+SRC+')();},0);<\/script></body></html>');W.document.close();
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
/* v2.10.3: pedidos a NinoxNet con pausa entre uno y otro. 409 = 'muchas consultas, espere unos segundos': se espera y se sigue más despacio. 403 = no insistir, mostrar lo que dice NinoxNet. */
var SINACC=[],GAP=250,prox=0,ult409=0,alEsperar=null;
async function pide(u){var err;for(var i=0;i<6;i++){var t0=Math.max(Date.now(),prox);prox=t0+GAP;if(t0>Date.now())await sleep(t0-Date.now());
 var r,t;try{r=await fetch(u,{credentials:'include',cache:'no-store'});t=await r.text();}catch(e){err=e;await sleep(1000+i*1000);continue;}
 if(r.redirected&&/\/Account\/Login/i.test(String(r.url))){err=new Error('se cerró la sesión: entrá de nuevo a NinoxNet');err.fin=1;throw err;}
 if(r.ok)return t;
 err=new Error('HTTP '+r.status);err.st=r.status;
 if(r.status===409||r.status===429){err.message='NinoxNet recibió muchas consultas juntas (HTTP '+r.status+'): esperá unos minutos y probá de nuevo';if(i===5)break;if(Date.now()-ult409>3000)GAP=Math.min(2000,Math.max(800,GAP*2));ult409=Date.now();var sg=[6,12,20,30,45][i];prox=Math.max(prox,Date.now()+sg*1000);if(alEsperar)alEsperar(sg);}
 else if(r.status===403||r.status===401){var m=String(t||'').replace(/<(style|script|title)[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ').replace(/[<>&]/g,' ').replace(/\s+/g,' ').trim().slice(0,250);err.message='NinoxNet no dio permiso (HTTP '+r.status+')'+(m?': '+m:'');throw err;}
 else await sleep(1000+i*1000);}throw err;}
async function J(u){return JSON.parse(await pide(u));}
/* v2.10.3: talles y colores de cada artículo guardados 6 horas en la compu (antes se pedían todos, uno por uno, cada vez que se abría) */
var CVK='nxPrestyshCurvas',CVC={};try{CVC=JSON.parse(W.localStorage.getItem(CVK)||'{}')||{};}catch(e){CVC={};}
async function curvaDe(a){var c=CVC[a.id];if(c&&Date.now()-c.t<6*3600e3&&a.colors.every(function(x){return c.v.colores.some(function(y){return y.nombre===x;});})&&a.sizes.every(function(x){return c.v.talles.some(function(y){return y.nombre===x;});}))return c.v;
 var cv=await J(ORIGIN+'/articulocurva/curvaver?articuloId='+a.id);CVC[a.id]={t:Date.now(),v:{colores:cv.colores,talles:cv.talles}};return cv;}
function dt(cols,extra,len){var p=new URLSearchParams();p.set('draw','1');cols.forEach(function(c,i){p.set('columns['+i+'][data]',c[0]);p.set('columns['+i+'][name]',c[1]);p.set('columns['+i+'][searchable]','true');p.set('columns['+i+'][orderable]',c[1]?'true':'false');p.set('columns['+i+'][search][value]','');p.set('columns['+i+'][search][regex]','false');});
 p.set('order[0][column]','1');p.set('order[0][dir]','asc');p.set('start','0');p.set('length',len||'100000');p.set('search[value]','');p.set('search[regex]','false');for(var k in extra)p.set(k,extra[k]);return p.toString();}
var SC=[["0",""],["1",""],["2","Sucursal"],["3","Deposito"],["4","Codigo"],["5","Descripcion"],["6","colornombre"],["7","tallenombre"],["8","Cantidad"],["","FechaModificacion"],["",""]];
var AC=[["",""],["1","Codigo"],["2","Descripcion"],["3","PrecioVenta"],["4","PrecioCosto"],["5","ControlStock"],["","DescuentaSinStock"],["","Web"],["","Creado"],["","Modificado"],["",""]];
var rows={},TOT={},arts={},lista,TEMPS=[],tempArts={},fallas=[];
async function leerStock(d){var j=await J(ORIGIN+'/Stk/jsGetPagedStock?'+dt(SC,{filtro:JSON.stringify({sucursal:d.id,deposito:d.id,tipo:"1",tipof:"venta"})}));
 if(j.recordsTotal>j.data.length)throw new Error('faltan filas en '+d.n);rows[d.id]=j.data;TOT[d.id]=Number(j.total);
 j.data.forEach(function(r){var a=arts[r[4]];if(!a)a=arts[r[4]]={id:r[1],c:r[4],d:r[5],colors:[],sizes:[],hex:{},cid:{},tid:{},dep:null,temps:[]};if(r[6]&&a.colors.indexOf(r[6])<0)a.colors.push(r[6]);if(r[7]&&a.sizes.indexOf(r[7])<0)a.sizes.push(r[7]);});}
alEsperar=function(sg){msg('NinoxNet pidió esperar unos segundos porque recibió muchas consultas. Sigo solo en '+sg+' segundos, no cierres...');};
try{
 /* v2.10.4: si NinoxNet no le da acceso a una sucursal a este usuario, se saltea ese local y se muestran los demás */
 var hayDep=[],err403=null;for(var i=0;i<DEPS.length;i++){msg('Leyendo stock de '+DEPS[i].n+'...');
  try{await leerStock(DEPS[i]);hayDep.push(DEPS[i]);}catch(e){if(e.st!==403||!/sucursal/i.test(e.message))throw e;err403=e;SINACC.push(DEPS[i]);}}
 if(err403&&!hayDep.length)throw err403;DEPS=hayDep;
 msg('Leyendo lista de artículos...');
 var la=await J(ORIGIN+'/Articulos/GetPaged?'+dt(AC,{filtro:JSON.stringify({tags:"",tipof:"venta",eliminado:"0"})},'5000'));
 if(la.recordsTotal>la.data.length)throw new Error('faltan artículos');lista=la.data;
 msg('Leyendo temporadas...');
 var th=await pide(ORIGIN+'/Articulos/Tags');
 TEMPS=[].map.call(new DOMParser().parseFromString(th,'text/html').querySelectorAll('table tbody tr'),function(tr){return {id:tr.cells[0].textContent.trim(),n:tr.cells[1].textContent.trim()};}).filter(function(t){return /VERANO|INVIERNO|OTO[ÑN]O|PRIMAVERA|TEMPORADA/i.test(t.n);});
 for(var ti=0;ti<TEMPS.length;ti++){tempArts[TEMPS[ti].n]=(await J(ORIGIN+'/Articulos/GetPaged?'+dt(AC,{filtro:JSON.stringify({tags:TEMPS[ti].id,tipof:"venta",eliminado:"0"})},'5000'))).data.map(function(r){return r[1];});}
}catch(e){msg('No pude leer el stock: '+(e.st||e.fin?e.message:'¿iniciaste sesión en NinoxNet? ('+e.message+')')+'.<br><br><span style="font-size:13px;opacity:.7">Prestysh v'+VERSION+'</span>');return;}
lista.forEach(function(r){var a=arts[r[1]];if(!a)a=arts[r[1]]={id:r[0],c:r[1],d:r[2],colors:[],sizes:[],hex:{},cid:{},tid:{},dep:null,temps:[]};a.id=r[0];a.d=r[2];});
TEMPS.forEach(function(t){tempArts[t.n].forEach(function(c){if(arts[c])arts[c].temps.push(t.n);});});
var SIN='Sin temporada',TODAS=TEMPS.map(function(t){return t.n;}).concat([SIN]);
var codes=Object.keys(arts).sort();
var corta=0;for(var n=0;n<codes.length;n++){var a=arts[codes[n]];if(corta){fallas.push(a.c);continue;}msg('Leyendo talles y colores ('+(n+1)+' de '+codes.length+'): '+a.c+'...');
 try{var cv=await curvaDe(a);
  var cs=cv.colores.map(function(x){a.hex[x.nombre]=x.hex;a.cid[x.nombre]=x.colorId;return x.nombre;});
  var ss=cv.talles.slice().sort(function(x,y){return x.indice-y.indice;}).map(function(x){a.tid[x.nombre]=x.talleId;return x.nombre;});
  a.colors=cs.concat(a.colors.filter(function(c){return cs.indexOf(c)<0;}));a.sizes=ss.concat(a.sizes.filter(function(s){return ss.indexOf(s)<0;}));
  a.dep={};(cv.depositos||[]).forEach(function(x){a.dep[x.depositoId]=Number(x.total);});
 }catch(e){fallas.push(a.c);if(e.st===403||e.st===409||e.st===429||e.fin)corta=1;}}
try{W.localStorage.setItem(CVK,JSON.stringify(CVC));}catch(e){}
alEsperar=function(sg){var p=D.getElementById('vprog');if(p)p.textContent='NinoxNet pidió esperar. Sigo solo en '+sg+' segundos...';};
(function(){var out=[];CONJS.forEach(function(cj){if(!cj.busca){out.push(cj);return;}
 function nd(c){return String((arts[c]||{}).d||'').toUpperCase();}
 var bv=codes.filter(function(c){return /BAGGY/.test(nd(c))&&/VIVO/.test(nd(c));})[0]||cj.sh;
 var ms=codes.filter(function(c){return /MUSCULOSA/.test(nd(c))&&(arts[c].colors.length||arts[c].sizes.length);});
 if(!ms.length){out.push(cj);return;}
 ms.forEach(function(m){out.push({n:ms.length>1?'CONJUNTO MUSCULOSA ('+m+') + BAGGY VIVOS':cj.n,sh:bv,re:m,a:cj.a,b:cj.b});});});
 CONJS=out;})();
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function fmt(n){return Number(n).toLocaleString('es-AR');}
function hexOf(c){for(var k in arts){if(arts[k].hex[c])return arts[k].hex[c];}return '#ccc';}
function dot(a,c){var h=a.hex[c]||hexOf(c);if(!a.hex[c]&&c.indexOf(' CON ')>0){var p=c.split(' CON ');return '<span class="dot" style="background:linear-gradient(90deg,'+esc(hexOf(p[0]))+' 50%,'+esc(hexOf(p[1]))+' 50%)"></span>';}return '<span class="dot" style="background:'+esc(h)+'"></span>';}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');}
function visible(a,sel){if(!a.temps.length)return sel.indexOf(SIN)>=0;return a.temps.some(function(t){return sel.indexOf(t)>=0;});}
function cantidades(dep){if(dep==='multi'){var qm={},sm={};SELD.forEach(function(id){var c=cantidades(id);for(var k in c.q)qm[k]=(qm[k]||0)+c.q[k];for(var k2 in c.sinVar)sm[k2]=(sm[k2]||0)+c.sinVar[k2];});return {q:qm,sinVar:sm};}
 var q={},sinVar={};rows[dep].forEach(function(r){var v=Number(r[10])||0;if(!r[6]&&!r[7]){sinVar[r[4]]=(sinVar[r[4]]||0)+v;}else{var k=r[4]+'|'+(r[6]||'')+'|'+(r[7]||'');q[k]=(q[k]||0)+v;}});return {q:q,sinVar:sinVar};}
/* cambios pendientes: CH[dep]['COD|COLOR|TALLE']=delta */
var CH={multi:{}};DEPS.forEach(function(d){CH[d.id]={};});
/* depósitos tildados: con uno solo se puede modificar; con varios se ve el stock sumado */
var SELD=DEPS.length?[DEPS[0].id]:[];
function corto(n){return String(n).replace(/ Prestysh$/i,'').replace(/^La Salada /i,'');}
function DEP(){if(cur==='multi')return {id:'multi',n:SELD.map(function(id){return DEPS.filter(function(x){return x.id==id;})[0].n;}).join(' + ')};return DEPS.filter(function(x){return x.id==cur;})[0];}
function EDIT(){return !!P.editar&&MOD&&cur!=='multi';}
var OFF={},OPEN={},cur=DEPS.length?DEPS[0].id:0,tab=P.stock?'stock':(P.conj?'conj':(P.vent?'vent':(P.mov?'mov':'plan'))),BUSCA='',MOD=false,SK=null;
function CEL(){return W.innerWidth<700;}
var f=new Date();function hoy(){var f=new Date();return ('0'+f.getDate()).slice(-2)+'/'+('0'+(f.getMonth()+1)).slice(-2)+'/'+f.getFullYear();}
var fecha=hoy()+' '+('0'+f.getHours()).slice(-2)+':'+('0'+f.getMinutes()).slice(-2);
function buildStock(dep,sel,box){
 var C=cantidades(dep.id),q=C.q,sinVar=C.sinVar,ch=CH[dep.id],ed=EDIT(),cel=CEL();
 function cell(v,k,puede){var d=ch[k]||0,n=v+d;var num='<b class="'+(d?'chg':'')+'">'+fmt(n)+(d?'<small>('+(d>0?'+':'')+d+')</small>':'')+'</b>';
  var btn=ed&&puede&&!cel;
  var inner=(btn?'<button class="m ed" data-k="'+esc(k)+'" data-d="-1"'+(n<=0?' disabled':'')+'>−</button>':'')+num+(box?'<span class="box"></span>':'')+(btn?'<button class="p ed" data-k="'+esc(k)+'" data-d="1">+</button>':'');
  return '<td class="num'+(n?'':' zero')+(ed&&puede&&cel?' tap':'')+'" data-q="'+esc(k)+'"'+(ed&&puede?' data-k="'+esc(k)+'"':'')+'><div class="cel">'+inner+'</div></td>';}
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
 var C=cantidades(dep.id).q,html='',total=0,res=[],M=dep.id==='multi'?SELD.map(function(id){return cantidades(id).q;}):null;
 CONJS.forEach(function(cj,ix){var r=buildConj1(C,det,box,cj,CH[dep.id],ix,M);html+=r.html;total+=r.total;res.push(cj.n.replace('CONJUNTO ','').toLowerCase()+' '+fmt(r.total));});
 return {html:html,total:total,res:res};}
function buildConj1(C,det,box,CONJ,ch,ix,M){
 /* con varios locales: en cada local se arman los conjuntos por separado y después se suman */
 function arm(c,x,a,b){return M?M.reduce(function(s,qm){return s+Math.min(qm[CONJ.sh+'|'+c+'|'+x]||0,qm[CONJ.re+'|'+c+'|'+x]||0);},0):Math.min(a,b);}
 var A=arts[CONJ.sh],B=arts[CONJ.re];if(!A||!B)return {html:'<div class="art"><h2>'+esc(CONJ.n)+'</h2><p>No encontré '+esc(!A?CONJ.sh:CONJ.re)+' en NinoxNet.</p></div>',total:0};
 var pa=CONJ.a,pb=CONJ.b;
 var T=A.sizes.concat(B.sizes.filter(function(s){return A.sizes.indexOf(s)<0;}));
 var cols=A.colors.concat(B.colors.filter(function(c){return A.colors.indexOf(c)<0;})).sort(),pares=[],soloS=[],soloR=[];
 function v(art,c,t){return C[art+'|'+c+'|'+t]||0;}
 var orig=v;v=function(art,c,t){var k=art+'|'+c+'|'+t;return orig(art,c,t)+(ch[k]||0);};
 var ed=EDIT(),cel=CEL();
 cols.forEach(function(c){var a=0,b=0;T.forEach(function(t){a+=orig(CONJ.sh,c,t);b+=orig(CONJ.re,c,t);});if(a&&b)pares.push(c);else if(a)soloS.push(c);else if(b)soloR.push(c);});
 var ct=T.map(function(){return 0;}),g=0,AV={},ar=ARM[ix];
 var t='<div class="art'+(ar?' arma':'')+'" data-cj="'+ix+'"><h2>'+esc(CONJ.n)+' = '+esc(A.d)+' + '+esc(B.d)+' <span class="armb"><button type="button" class="armbt sur'+(ar&&ar.m==='sur'?' on':'')+'" data-ix="'+ix+'" data-m="sur">🎯 Armar 1 por talle color surtido</button><button type="button" class="armbt col'+(ar&&ar.m==='col'?' on':'')+'" data-ix="'+ix+'" data-m="col">🎨 Armar 1 por talle en colores elegidos</button></span></h2><table class="cjt"><tr><th>Color</th>'+T.map(function(x){return '<th>'+esc(x)+'</th>';}).join('')+'<th class="tc">Total</th></tr>';
 pares.forEach(function(c){var rt=0;t+='<tr><td class="color">'+dot(A.hex[c]?A:B,c)+esc(c)+'</td>';
  T.forEach(function(x,i){var a=v(CONJ.sh,c,x),b=v(CONJ.re,c,x),n=arm(c,x,a,b);AV[c+'|'+x]=n;rt+=n;ct[i]+=n;var falta=n===0&&(a||b)?(a?'falta '+pb:'falta '+pa):'';
   var n0=M?n:Math.min(orig(CONJ.sh,c,x),orig(CONJ.re,c,x)),dn=n-n0,mov=(ch[CONJ.sh+'|'+c+'|'+x]||ch[CONJ.re+'|'+c+'|'+x]);
   var puede=ed&&A.cid[c]!=null&&A.tid[x]!=null&&B.cid[c]!=null&&B.tid[x]!=null,ck='CJ|'+ix+'|'+c+'|'+x,btn=puede&&!cel;
   var num='<b class="'+(mov?'chg':'')+'">'+fmt(n)+(dn?'<small>('+(dn>0?'+':'')+dn+')</small>':'')+'</b>';
   t+='<td class="num'+(n?'':' zero')+(puede&&cel?' tap':'')+'" data-q="'+esc('CJ|'+ix+'|'+c+'|'+x)+'"'+(puede?' data-k="'+esc(ck)+'"':'')+'><div class="cel">'+(btn?'<button class="m ed" data-k="'+esc(ck)+'" data-d="-1"'+(n<=0?' disabled':'')+'>−</button>':'')+num+(box?'<span class="box"></span>':'')+(btn?'<button class="p ed" data-k="'+esc(ck)+'" data-d="1">+</button>':'')+'</div>'+(det?'<div class="det">'+pa+' '+fmt(a)+' · '+pb.slice(0,3)+' '+fmt(b)+'</div>':'')+(falta&&!det?'<div class="det">'+falta+'</div>':'')+'</td>';});
  g+=rt;t+='<td class="num tc'+(rt?'':' zero')+'">'+fmt(rt)+'</td></tr>';});
 t+='<tr class="tot"><td>Total</td>'+ct.map(function(x){return '<td class="num">'+fmt(x)+'</td>';}).join('')+'<td class="num tc">'+fmt(g)+'</td></tr></table>';
 var nn=[];if(soloS.length)nn.push('Solo hay '+pa+' (sin '+pb+'): '+soloS.join(', '));if(soloR.length)nn.push('Solo hay '+pb+' (sin '+pa+'): '+soloR.join(', '));
 if(nn.length)t+='<div class="nota">'+esc(nn.join('  ·  '))+'</div>';
 if(ar)t+=armPanel(ix,CONJ,pares,T,AV,A,B,ar);
 return {html:t+'</div>',total:g};}
/* v2.9.2: armar 1 conjunto por talle (curva). 'sur' = colores mezclados con 1 negro si hay; 'col' = solo los colores tildados, repartidos */
var ARM={};
/* N curvas: res[talle] = [color de la curva 1, curva 2, ...] (null = no alcanzó el stock). Nunca pasa el stock. */
function armarCurva(pares,T,AV,m,cols,N){
 var pool=m==='sur'?pares.slice():pares.filter(function(c){return cols[c];});
 var res={},uso={},rem={},neg=pool.filter(function(c){return /NEGR/i.test(c);});
 for(var kk in AV)rem[kk]=AV[kk]||0;
 function R(c,x){return rem[c+'|'+x]||0;}
 var tal=T.filter(function(x){return pares.some(function(c){return (AV[c+'|'+x]||0)>0;});});
 tal.forEach(function(x){res[x]=[];});
 function poner(x,c){res[x].push(c);if(c){rem[c+'|'+x]--;uso[c]=(uso[c]||0)+1;}}
 for(var k=0;k<(N||1);k++){
  if(m==='sur'&&neg.length){var cand=tal.filter(function(x){return neg.some(function(c){return R(c,x)>0;});});
   /* v2.9.3: el negro va primero a un talle que todavía no tenga negro */
   cand=cand.filter(function(x){return neg.some(function(c){return R(c,x)>0&&res[x].indexOf(c)<0;});});
   if(cand.length){var tn=function(x){return res[x].some(function(c){return c&&/NEGR/i.test(c);})?1:0;};
    cand.sort(function(x,y){return tn(x)-tn(y)||neg.reduce(function(s,c){return s+R(c,y);},0)-neg.reduce(function(s,c){return s+R(c,x);},0);});
    var x0=cand[0];poner(x0,neg.filter(function(c){return R(c,x0)>0&&res[x0].indexOf(c)<0;})[0]);}}
  /* v2.9.3: en cada talle no se repite un color entre curvas, salvo que no haya otro */
  tal.forEach(function(x){if(res[x].length>k)return;var d=pool.filter(function(c){return R(c,x)>0;});if(!d.length){poner(x,null);return;}
   var rp=function(c){return res[x].indexOf(c)>=0?1:0;},nz=function(c){return m==='sur'&&/NEGR/i.test(c)&&d.length>1?1:0;};
   d.sort(function(a,b){return rp(a)-rp(b)||nz(a)-nz(b)||(uso[a]||0)-(uso[b]||0)||R(b,x)-R(a,x);});poner(x,d[0]);});}
 return {tal:tal,res:res};}
function armPanel(ix,CONJ,pares,T,AV,A,B,ar){
 var nom=CONJ.n.replace(/^CONJUNTO /,'');
 var h='<div class="armp '+ar.m+'"><div class="armt">'+(ar.m==='sur'?'🎯 Curva color surtido — ':'🎨 Curva en colores elegidos — ')+esc(nom)+'</div>';
 if(ar.m==='col')h+='<div class="armc">Tocá los colores: '+pares.map(function(c){return '<button type="button" class="armk'+(ar.cols[c]?' on':'')+'" data-ix="'+ix+'" data-c="'+esc(c)+'">'+dot(A.hex[c]?A:B,c)+esc(c)+'</button>';}).join('')+'</div>';
 if(ar.m==='col'&&!Object.keys(ar.cols).some(function(c){return ar.cols[c];}))return h+'<div class="armn">Elegí uno o más colores.</div></div>';
 var N=ar.n||1,r=armarCurva(pares,T,AV,ar.m,ar.cols,N),ok=0,falt=0;
 if(!r.tal.length)return h+'<div class="armn">No hay ningún conjunto completo para armar.</div></div>';
 var cu=[];for(var k=0;k<N;k++)cu.push(k);
 var q='<div class="armq"><button type="button" class="armmas" data-ix="'+ix+'" data-d="-1"'+(N<=1?' disabled':'')+'>−</button><span class="armnn">Preparando <b>'+N+'</b> curva'+(N===1?'':'s')+'</span><button type="button" class="armmas" data-ix="'+ix+'" data-d="1">+</button></div>';h=h.replace('</div>','</div>'+q);
 h+='<div class="armw"><table class="armtb"><tr><th>Talle</th>'+cu.map(function(k){return '<th>'+(N===1?'Color':'Curva '+(k+1))+'</th>';}).join('')+'</tr>'+r.tal.map(function(x){
  return '<tr><td><b>'+esc(x)+'</b></td>'+cu.map(function(k){var c=r.res[x][k];if(c)ok++;else falt++;return '<td>'+(c?dot(A.hex[c]?A:B,c)+esc(c):'<span class="warn">no hay</span>')+'</td>';}).join('')+'</tr>';}).join('')+'</table></div>';
 var sinN=ar.m==='sur'?cu.filter(function(k){return !r.tal.some(function(x){return r.res[x][k]&&/NEGR/i.test(r.res[x][k]);});}).length:0;
 h+='<div class="arms">'+N+' curva'+(N===1?'':'s')+' = '+ok+' conjunto'+(ok===1?'':'s')+(falt?' <span class="warn">(faltan '+falt+': no alcanza el stock)</span>':'')+'.'+(ar.m==='sur'?(sinN?' <span class="warn">'+(sinN===N?'No hay negro: van todas de color.':sinN+' curva'+(sinN===1?'':'s')+' sin negro (no alcanza).')+'</span>':' Cada curva lleva 1 negro.'):'')+'</div>';
 return h+'<button type="button" class="armpr" data-ix="'+ix+'">🖨 Imprimir esta lista</button></div>';}
var css='*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#111;background:#fff;margin:0;padding:16px 16px 90px}.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}.bar button{padding:10px 16px;font-size:15px;border:1px solid #2d6cdf;background:#fff;color:#2d6cdf;border-radius:6px;cursor:pointer}.bar button.on{background:#2d6cdf;color:#fff}.bar .tab{border-color:#888;color:#333}.bar .tab.on{background:#555;color:#fff}.bar .sep{width:14px}.bar .print{margin-left:auto;background:#1a7f37;border-color:#1a7f37;color:#fff}.bar .x{background:#444!important;border-color:#444!important;color:#fff!important}header{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #000;margin-bottom:12px;padding-bottom:6px;gap:10px;flex-wrap:wrap}header h1{font-size:20px;margin:0}header span{font-size:12px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.grid.una{grid-template-columns:1fr}.art{break-inside:avoid;page-break-inside:avoid;margin-bottom:6px}.art h2{font-size:14px;margin:0 0 4px;text-align:center}.art h2 .cnt{display:none}table{width:100%;border-collapse:collapse;font-size:13px}th,td{border:1px solid #999;padding:4px 6px}th{background:#e9e9e9;text-align:center}td.num{text-align:center;font-weight:bold;font-size:14px}td.num.zero{color:#b5b5b5;font-weight:normal}td.color{white-space:nowrap}.dot{display:inline-block;width:10px;height:10px;border-radius:50%;border:1px solid #666;margin-right:5px;vertical-align:middle}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}tr.tot td{background:#f4f4f4;font-weight:bold}.ok{color:#1a7f37;font-weight:bold}.warn{color:#b00;font-weight:bold}.opts{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;margin:0 0 14px;padding:10px 12px;background:#f4f6fa;border-radius:6px;font-size:15px}.opts label{cursor:pointer;white-space:nowrap}.opts input[type=checkbox]{width:17px;height:17px;vertical-align:-3px;margin-right:4px}.opts a{color:#2d6cdf;cursor:pointer;font-size:13px;text-decoration:underline}.search{flex:1;min-width:220px;max-width:380px;padding:9px 12px;font-size:15px;border-radius:6px;border:1px solid #999}.cel{display:flex;align-items:center;justify-content:center;gap:7px}.cel b{min-width:2ch}.box{display:inline-block;width:38px;height:24px;border:1.5px solid #333;border-radius:3px;background:#fff}.m,.p{width:26px;height:26px;border-radius:5px;border:0;font-size:18px;font-weight:bold;line-height:24px;color:#fff;cursor:pointer;padding:0}.m{background:#b3261e}.p{background:#1a7f37}.m:disabled{opacity:.25;cursor:default}.chg{color:#c58a00}.chg small{display:block;font-size:11px;font-weight:normal}.det{font-size:10px;font-weight:normal;color:#777}.nota{font-size:12px;color:#555;margin-top:8px}.art h2 small{font-weight:normal;font-size:11px;color:#555}.art h2 label{cursor:pointer}input.ar{width:17px;height:17px;vertical-align:-3px;margin:0 6px 0 0;cursor:pointer}.art.off table,.art.off h2 small{opacity:.3}.art.off h2 label{color:#999;text-decoration:line-through}.art h2 em{font-weight:normal;font-size:11px;color:#b00}tr.off td{opacity:.35;text-decoration:line-through}#save{position:fixed;left:16px;right:16px;bottom:12px;display:none;align-items:center;gap:12px;padding:12px 14px;background:#2b2410;border:1px solid #8a6d1a;border-radius:8px;font-size:15px;color:#ffe7a3;z-index:5}#save .g{margin-left:auto;background:#1a7f37;color:#fff;border:0;padding:10px 18px;border-radius:6px;font-size:15px;font-weight:bold;cursor:pointer}#save .c{background:#444;color:#fff;border:0;padding:10px 14px;border-radius:6px;font-size:15px;cursor:pointer}#save span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#aviso{margin:0 0 12px;padding:10px 12px;border-radius:6px;display:none}.chk{margin-left:auto;display:flex;flex-direction:column;align-items:flex-start;gap:4px}.chk label{padding:4px 10px}.modl{border-radius:6px;border:2px solid transparent}.modl.on{border-color:#c58a00}#sheet,#fondo{display:none}'+
 '@media print{.bar,.opts,.art.off,tr.off,input.ar,.art h2 em,.ed,#save,#aviso,#sheet,#fondo{display:none!important}.art.cerr table{display:table!important}body{padding:0}@page{size:A4;margin:10mm}}'+
 '@media screen{html,body{background:#16181d!important;color:#e6e6e6}th{background:#2a2e36;color:#eee}th,td{border-color:#4a4f58}tr.tot td{background:#22262d}td.num.zero{color:#5c616b}.opts{background:#22262d}.bar button{background:#16181d;color:#6fa0ff}.bar .tab{color:#ddd}.bar .tab.on{background:#555;color:#fff}.bar button.on{background:#2d6cdf;color:#fff}.bar .print{background:#1a7f37;color:#fff}header{border-bottom-color:#888}.det,.nota,.art h2 small{color:#9aa0aa}.box{background:#16181d;border-color:#aaa}.dot{border-color:#aaa}.search{background:#111;color:#eee;border-color:#555}.chg{color:#ffd54a}.opts a{color:#6fa0ff}.ok{color:#4cc36b}.warn{color:#ff6b6b}.art.off h2 label{color:#777}'+
 'tr.selrow td{background:#2a2f37}td.selcel{outline:3px solid #ffd54a;outline-offset:-3px}}'+
 /* fila marcada al pasar el mouse: un gris apenas mas claro */
 '@media screen and (hover:hover){tr:hover td{background:#262a31}tr.tot:hover td{background:#2c313a}}'+
 /* celular */
 '@media screen and (max-width:700px){body{padding:10px 10px 150px}.bar{gap:6px}.bar .tab{flex:1 1 40%;padding:11px 0;font-size:15px}.bar .sep{display:none}.bar button[data-id]{flex:1 1 28%;padding:10px 2px;font-size:13px}.bar .print{display:none}.bar .x{flex:0 0 auto;padding:10px 14px}.opts{padding:8px;gap:8px 12px;font-size:14px}.search{min-width:0;max-width:none;flex:1 1 100%;font-size:16px;padding:11px 12px}.opts .chk{flex:1 1 100%;margin:0;align-items:stretch}.opts .modl{flex:1 1 100%;display:flex;justify-content:space-between;align-items:center;padding:11px 12px;background:#2a2e36;border-radius:10px;font-size:16px}.opts .modl input{order:2;width:24px;height:24px;margin:0}.opts .cas{display:none}header h1{font-size:17px}.grid{grid-template-columns:1fr!important;gap:10px}.art{background:#1f232a;border-radius:12px;padding:8px;margin:0}.art h2{text-align:left;display:flex;align-items:center;gap:6px;margin:2px 4px 8px;font-size:14px;cursor:pointer}.art h2 label{pointer-events:none;flex:1}.art h2 input.ar,.art h2 small,.art h2 em{display:none}.art h2 .cnt{display:inline;color:#9aa0aa;font-weight:normal;white-space:nowrap}.art.cerr h2{margin:6px 4px}.art.cerr table{display:none}.otros h2 .cnt{display:none}table{font-size:14px}th,td{padding:8px 2px}td.num{font-size:16px}td.color{font-size:13px;padding-left:5px;max-width:110px;overflow:hidden;text-overflow:ellipsis}.tc{display:none}.det{font-size:9px}#save{left:8px;right:8px;bottom:10px;flex-wrap:wrap;border-radius:14px}#save span{flex:1 1 100%;white-space:normal;line-height:1.5}#save .g{flex:2;margin:0}#save .c{flex:1}'+
 '#fondo{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:8}#sheet{position:fixed;left:0;right:0;bottom:0;background:#252a33;border-top-left-radius:22px;border-top-right-radius:22px;padding:14px 18px 26px;box-shadow:0 -8px 30px #000a;z-index:9;text-align:center}#sheet .h{width:44px;height:5px;background:#666;border-radius:3px;margin:0 auto 12px}#sheet .t{font-size:15px;color:#bbb}#sheet .t b{color:#fff;font-size:17px}#sheet .big{display:flex;align-items:center;justify-content:center;gap:22px;margin:16px 0 12px}#sheet .big button{width:78px;height:78px;border-radius:18px;border:0;font-size:44px;font-weight:bold;color:#fff;padding:0}#sheet .big .sm{background:#b3261e}#sheet .big .sm:disabled{opacity:.3}#sheet .big .sp{background:#1a7f37}#sheet .v{font-size:42px;font-weight:bold;min-width:90px}#sheet .v small{display:block;font-size:15px;color:#ffd54a;font-weight:normal;min-height:18px}#sheet .ok{width:100%;background:#2d6cdf;color:#fff;border:0;border-radius:12px;padding:14px;font-size:16px;font-weight:bold}}';
/* v2.1: varios locales sumados, cartel al pasar el mouse, marcar fila/columna, pestaña Movimientos */
css+='.bar .ck{display:inline-block;width:14px;height:14px;border:1.5px solid currentColor;border-radius:3px;margin-right:6px;vertical-align:-2px;font-size:11px;line-height:12px;text-align:center}.bar button.on .ck:after{content:"✓"}'+
 '.bar button[data-id="1"],.chips button[data-ml="1"]{border:2px solid #29a9e0;color:#1689bf}.bar button[data-id="1"].on,.chips button[data-ml="1"].on{background:#29a9e0;color:#fff}.bar button[data-id="3"],.chips button[data-ml="3"]{border:2px solid #8e44d6;color:#7b2fc4}.bar button[data-id="3"].on,.chips button[data-ml="3"].on{background:#8e44d6;color:#fff}'+
  '.bar button[data-id="2"],.chips button[data-ml="2"]{border:2px solid #e08a1e;color:#e08a1e}.bar button[data-id="2"].on,.chips button[data-ml="2"].on{background:#e08a1e;color:#fff}'+ '#sumas{display:none;gap:10px;margin:0 0 12px;flex-wrap:wrap}#sumas div{background:#f4f6fa;border-radius:8px;padding:8px 14px;font-size:14px;color:#555;min-width:150px}#sumas b{display:block;font-size:22px;color:#111;margin-top:2px}#sumas .tt{background:#e3f4e8;border:1px solid #2f7a45}'+
 '#tip{position:fixed;display:none;z-index:20;background:#ffd54a;color:#111;font:bold 14px Arial,sans-serif;padding:6px 10px;border-radius:6px;white-space:nowrap;box-shadow:0 2px 8px #0009;pointer-events:none}#tip:before{content:"";position:absolute;left:-6px;top:50%;margin-top:-6px;border:6px solid transparent;border-left:0;border-right-color:#ffd54a}#tip.izq:before{left:auto;right:-6px;border:6px solid transparent;border-right:0;border-left-color:#ffd54a}'+
 '.chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.chips button{padding:7px 14px;border-radius:18px;border:1px solid #999;background:#fff;color:#333;font-size:14px;cursor:pointer}.chips button.on{background:#2d6cdf;border-color:#2d6cdf;color:#fff}.rango{padding:7px 10px;border-radius:6px;font-size:14px}'+
 '.mres{display:flex;gap:10px;margin:0 0 12px;flex-wrap:wrap}.mres div{flex:1;min-width:140px;background:#f4f6fa;border-radius:8px;padding:8px 14px;font-size:14px;color:#555}.mres b{display:block;font-size:22px;margin-top:2px}.mres .mp b{color:#1a7f37}.mres .mn b{color:#b3261e}'+
 'table.mov td,table.mov th{text-align:left;padding:7px 8px}table.mov tr.mv{cursor:pointer}.qq{display:inline-block;min-width:46px;text-align:center;font-weight:bold;border-radius:4px;padding:2px 4px}.qq.qp{background:#dff3e4;color:#1a7f37}.qq.qm{background:#fbe3e1;color:#b3261e}.qq.qn{background:#eee;color:#555}.loc{display:inline-block;padding:2px 8px;border-radius:10px;font-size:12px;background:#eee}tr.mdet td{background:#f7f7f7;font-size:12px;padding:6px 10px 10px 30px}tr.mdet table{width:auto;min-width:60%}tr.mdet td td{padding:3px 8px;background:transparent}'+
 '@media screen{#sumas div,.mres div{background:#22262d;color:#9aa0aa}#sumas b{color:#fff}#sumas .tt{background:#163d22;border-color:#2f7a45;color:#bff0c9}.chips button{background:#2a2e36;border-color:#444;color:#ddd}.chips button.on{background:#2d6cdf;border-color:#2d6cdf;color:#fff}.rango{background:#111;color:#eee;border:1px solid #555}.mres .mp b{color:#8fd19e}.mres .mn b{color:#ff9b9b}.qq.qp{background:#163d22;color:#8fd19e}.qq.qm{background:#5a1f1f;color:#ff9b9b}.qq.qn{background:#2a2e36;color:#bbb}.loc{background:#2a2e36}tr.mdet td{background:#1f232a}'+
 'tr.hlrow td{background:#3a3418!important}td.hlcol{background:#3a3418!important}th.hlh{background:#ffd54a!important;color:#111!important}tr.hlrow td.hlx{background:#ffd54a!important;color:#111!important}tr.hlrow td.hlx b{color:#111!important;font-size:19px}tr.hlrow td.color{color:#ffd54a}}'+
 '@media screen and (max-width:700px){.bar .tab{flex:1 1 30%}.bar button[data-id]{font-size:12px}.bar .ck{margin-right:3px}#sumas div{min-width:0;flex:1 1 30%;padding:6px 8px}#sumas b{font-size:18px}table.mov{font-size:12px}table.mov td,table.mov th{padding:6px 4px}table.mov .mu{display:none}.chips button{padding:7px 10px;font-size:13px}}';
/* v2.4: casilla "Sumar stock de locales" y botón Actualizar */
css+='.bar .ck{display:none}body.suma .bar .ck{display:inline-block}.bar .sumar{display:flex;align-items:center;gap:6px;padding:8px 12px;border:1px dashed #6fa0ff;border-radius:6px;font-size:14px;cursor:pointer;color:#6fa0ff}.bar .sumar input{width:17px;height:17px;margin:0}body.suma .bar .sumar{border-style:solid;background:#1c2a45;color:#fff}.bar .act{background:#2a2e36!important;border-color:#6fa0ff!important;color:#fff!important}.bar .act:disabled{opacity:.5}'+
 '@media screen and (max-width:700px){.bar .sumar{flex:1 1 100%;justify-content:center;padding:10px}.bar .act{flex:1 1 100%;padding:11px 0}}';
/* v2.4: armar surtido y planillas */
css+='.opts .big{padding:6px 12px;border:2px solid #e08a1e;border-radius:8px;color:#b35f00}.opts .big.on{background:#3a2a12;color:#ffd08a}.tplan.on{background:#e08a1e!important;border-color:#e08a1e!important}'+
 '#psurt{border:2px solid #e08a1e;border-radius:12px;padding:12px 16px;margin:0 0 14px;background:#fff8ee}#psurt .st{font-size:18px;font-weight:bold;color:#b35f00;margin-bottom:4px}#psurt .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0;font-size:15px}#psurt .row>b{width:160px}'+
 '.chip{padding:7px 14px;border-radius:18px;border:1px solid #999;background:#fff;color:#333;font-size:14px;cursor:pointer;display:inline-flex;gap:6px;align-items:center}.chip.on{background:#2d6cdf;border-color:#2d6cdf;color:#fff}.chip.off{opacity:.45;text-decoration:line-through}.chips .add{border-style:dashed!important;border-color:#e08a1e!important;color:#b35f00!important;background:none!important}.chip .dot{margin:0}'+
 '#psurt input.n{width:90px;font-size:20px;padding:6px;text-align:center;border:1px solid #777;border-radius:6px}#psurt .go{background:#e08a1e;color:#fff;border:0;border-radius:8px;padding:11px 22px;font-size:17px;font-weight:bold;cursor:pointer}'+
 '#sres .sres{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap;margin-top:12px}#sres .stt{font-weight:bold;margin-bottom:6px}table.surt{width:auto}table.surt td,table.surt th{padding:5px 12px}.sok,.smal{border-radius:8px;padding:10px 14px;font-size:14px;line-height:1.5;max-width:440px}.sok{background:#e3f4e8;border:1px solid #2f7a45;color:#1a5c2c}.smal{background:#fff1e0;border:1px solid #f08c2e;color:#8a4b00}.spr{background:#1a7f37;color:#fff;border:0;border-radius:6px;padding:10px 16px;font-size:15px;margin-top:10px;cursor:pointer}'+
 '.ped{background:#fff;border:1px solid #999;color:#333;border-radius:6px;padding:6px 10px;font-size:13px;cursor:pointer}input.pq{width:46px;font-size:15px;text-align:center;border:1px solid #888;border-radius:4px;padding:3px;background:#fff;color:#111}input.pq.f{border-color:#c58a00;font-weight:bold}table.pt td.num{padding:3px 4px}'+
 '@media screen{.opts .big{color:#ffd08a}#psurt{background:#1d1a14}#psurt .st{color:#ffd08a}.chip{background:#2a2e36;border-color:#555;color:#ddd}.chip.on{background:#2d6cdf;border-color:#2d6cdf;color:#fff}.chips .add{color:#ffd08a!important}#psurt input.n{background:#111;color:#fff}.sok{background:#163d22;color:#bff0c9}.smal{background:#4a2a0c;color:#ffc58a}.ped{background:#22262d;border-color:#555;color:#bbb}input.pq{background:#111;color:#fff;border-color:#666}input.pq.f{border-color:#ffd54a;color:#ffd54a}}'+
 '@media print{#psurt,.ped{display:none!important}body.impsurt #psurt{display:block!important;border:0;padding:0;background:none}body.impsurt .sform,body.impsurt .spr,body.impsurt header,body.impsurt #grid,body.impsurt #sumas,body.impsurt .sok,body.impsurt .smal{display:none!important}input.pq{border:1px solid #333;width:40px;font-size:13px}table.pt tr.pv,.art.pv{display:none!important}}'+
 '@media screen and (max-width:700px){#psurt{padding:10px}#psurt .row>b{width:100%}#sres{overflow-x:auto}#sres .stt{font-size:14px}.bar .tab{flex:1 1 38%;font-size:14px;padding:10px 0;min-width:0}.bar button[data-id]{min-width:0}.opts label{white-space:normal}.opts .big{flex:1 1 100%}table.pt th,table.pt td{padding:4px 1px}input.pq{width:100%;min-width:30px;font-size:16px;padding:6px 0}#oplan .ped{flex:1}}';
/* v2.5: elegir artículos de la planilla */
css+='.psel{border:2px solid #e08a1e;border-radius:12px;padding:12px 16px;max-width:640px}.psel .ph{font-size:17px;margin-bottom:8px}.psel .ph b{color:#b35f00}.psel a{color:#2d6cdf;cursor:pointer;font-size:14px}.psel .search{width:100%;box-sizing:border-box;margin:4px 0 8px}'+
 '.psit{display:flex;align-items:center;gap:10px;padding:8px 4px;border-bottom:1px solid #ccc;font-size:15px;cursor:pointer}.psit input{width:19px;height:19px;margin:0}'+
 '@media screen{.psel{background:#1d1a14}.psel .ph b{color:#ffd08a}.psel a{color:#6fa0ff}.psit{border-color:#333}}';
/* v2.9.2: armar 1 por talle */
css+='.armb{display:inline-flex;gap:8px;margin-left:12px;vertical-align:middle;flex-wrap:wrap}.armbt{border:0;border-radius:8px;padding:7px 12px;font-size:13px;font-weight:bold;color:#fff;cursor:pointer}.armbt.sur{background:#e08a1e}.armbt.col{background:#2d6cdf}.armbt.on{outline:3px solid #ffd54a}'+
 '.armp{border-radius:10px;padding:10px 14px;margin-top:10px;text-align:left}.armp.sur{border:2px solid #e08a1e;background:#fff8ee}.armp.col{border:2px solid #2d6cdf;background:#eef4ff}.armt{font-size:16px;font-weight:bold;margin-bottom:6px}.armp.sur .armt{color:#b35f00}.armp.col .armt{color:#1f5fa8}'+
 '.armc{margin:0 0 8px;font-size:14px}.armk{padding:6px 12px;border-radius:16px;border:1px solid #999;background:#fff;color:#333;font-size:14px;margin:0 4px 4px 0;cursor:pointer}.armk.on{background:#2d6cdf;border-color:#2d6cdf;color:#fff}'+
 '.armq{display:flex;align-items:center;gap:12px;margin:4px 0 10px}.armmas{width:44px;height:44px;border-radius:10px;border:0;font-size:28px;font-weight:bold;color:#fff;background:#1a7f37;cursor:pointer;line-height:40px;padding:0}.armmas[data-d="-1"]{background:#b3261e}.armmas:disabled{opacity:.3;cursor:default}.armnn{font-size:22px;font-weight:bold;color:#c58a00}.armnn b{font-size:30px}.armw{overflow-x:auto}'+'table.armtb{width:auto}table.armtb td,table.armtb th{padding:5px 14px}.arms{margin-top:6px;font-size:14px}.armn{font-size:14px;opacity:.8}.armpr{margin-top:8px;background:#1a7f37;color:#fff;border:0;border-radius:6px;padding:8px 14px;font-size:14px;cursor:pointer}'+
 '@media screen{.armnn{color:#ffd54a}.armp.sur{background:#1d1a14}.armp.col{background:#141c2a}.armp.sur .armt{color:#ffd08a}.armp.col .armt{color:#9fd0ff}.arms{color:#bff0c9}.armk{background:#2a2e36;border-color:#555;color:#ddd}.armk.on{background:#2d6cdf;border-color:#2d6cdf;color:#fff}}'+
 '@media print{.armb,.armpr,.armc,.armq button{display:none!important}.armp{border:0;padding:0;background:none}body.imparm header,body.imparm #sumas,body.imparm .art:not(.prt),body.imparm .prt>table.cjt,body.imparm .prt>.nota{display:none!important}body.imparm .prt .armp{display:block!important}body:not(.imparm) .armp{display:none!important}}'+
 '@media screen and (max-width:700px){.armb{display:flex;margin:6px 0 0}.art h2 .armb{pointer-events:auto}.armbt{flex:1 1 45%;padding:10px 6px}}';
css+='.bar button[data-tab=perm].on{background:#7a3fd1!important;border-color:#7a3fd1!important;color:#fff!important}.pmwrap{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap}.pmside{width:250px;display:flex;flex-direction:column;gap:8px}.pmit{text-align:left;padding:11px 14px;border-radius:8px;border:2px solid transparent;background:#22262d;color:#e6e6e6;font-size:15px;cursor:pointer}.pmit small{display:block;opacity:.7;font-size:12px;margin-top:2px}.pmit.on{border-color:#b38bff}.pmit.pmnew{background:#1a7f37;color:#fff;font-weight:bold;text-align:center}.pmit.pmnew.on{border-color:#7fe39b}'+
 '.pmmain{flex:1;min-width:300px;background:#1d2027;border-radius:10px;padding:14px 18px}.pmmain h2{margin:0 0 10px;font-size:20px}.pmmain h3{font-size:13px;text-transform:uppercase;letter-spacing:.06em;opacity:.7;margin:16px 0 6px}.pmloc{font-size:15px}.pmchip{padding:6px 12px;border-radius:16px;border:1px solid #555;background:none;color:#ddd;margin:0 4px;font-size:14px;cursor:pointer}.pmchip.on{background:#6b4fb3;border-color:#6b4fb3;color:#fff}'+
 '.pmgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:4px 14px}.pmsw{display:flex;align-items:center;gap:9px;background:none;border:0;color:#e6e6e6;font-size:14px;padding:6px 0;cursor:pointer;text-align:left}.pmsw i{width:38px;height:20px;border-radius:10px;background:#555;position:relative;flex:none}.pmsw i:after{content:"";position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;background:#ddd}.pmsw.on i{background:#1a7f37}.pmsw.on i:after{left:20px;background:#fff}'+
 '.pmfoot{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:18px;padding-top:12px;border-top:1px solid #333}.pmbt{padding:10px 16px;border-radius:7px;border:0;font-weight:bold;font-size:15px;color:#fff;background:#2d6cdf;cursor:pointer}.pmbt.pmok{background:#1a7f37}.pmmsg{font-size:14px}.pmnom{display:block;margin-bottom:10px;font-size:15px}.pmnom input{padding:8px 10px;font-size:15px;border-radius:6px;border:1px solid #555;background:#111;color:#fff;width:240px}'+
 '.pmlink{margin-top:12px;background:#14263a;border:1px solid #4a90d9;border-radius:8px;padding:10px 12px;font-size:14px}.pmlink input{width:70%;margin-top:6px;padding:7px;background:#111;color:#9fd0ff;border:1px solid #555;border-radius:5px}.pmnota{margin-top:10px;font-size:13px;opacity:.8}.pmnota a{color:#6fa0ff}';
var SUMAR=false;
var D=W.document;D.open();
var tabs=(P.stock?'<button class="tab" data-tab="stock">📦 Stock</button>':'')+(P.conj?'<button class="tab" data-tab="conj">👕 Conjuntos</button>':'')+(P.mov?'<button class="tab" data-tab="mov">🕒 Movimientos</button>':'')+(P.vent?'<button class="tab" data-tab="vent">🛒 Ventas</button>':'')+(P.plan?'<button class="tab tplan" data-tab="plan">📝 Planillas</button>':'')+(!PF?'<button class="tab tperm" data-tab="perm">🔐 Botones de los locales</button>':'');
D.write('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Prestysh</title><style>'+css+'</style></head><body><div class="bar">'+tabs+(OVER?'<button class="x" id="cerrar">✕</button>':'')+'<span class="sep"></span>'+DEPS.map(function(d){return '<button data-id="'+d.id+'">'+(DEPS.length>1?'<span class="ck"></span>':'')+esc(d.n)+'</button>';}).join('')+(DEPS.length>1?'<label class="sumar" id="lsumar"><input type="checkbox" id="sumar">Sumar stock de locales</label>':'')+(SINACC.length?'<span id="sinacc" style="font-size:13px;color:#ffb84d;align-self:center">🔒 Sin acceso en NinoxNet: '+esc(SINACC.map(function(d){return d.n;}).join(', '))+'</span>':'')+'<button class="act" id="actu">🔄 Actualizar</button><button class="print" id="print">Imprimir / Guardar PDF</button></div>'+
 '<div class="opts" id="ostock"><input class="search" id="busca" placeholder="🔍 Buscar artículo (código o nombre)..."><span id="nres"></span><b class="cas">Temporadas:</b>'+TODAS.map(function(t){return '<label class="cas"><input type="checkbox" class="tp" checked value="'+esc(t)+'">'+esc(t)+'</label>';}).join('')+'<a class="cas" id="all">Todas</a><a class="cas" id="none">Ninguna</a> <b class="cas">Artículos:</b> <a class="cas" id="aall">Todos</a> <a class="cas" id="anone">Ninguno</a><div class="chk">'+(P.editar?'<label class="modl" id="modl"><input type="checkbox" id="mod"><b>Modificar stock</b></label>':'')+'<label class="cas"><input type="checkbox" id="cas"><b>Casilleros para completar</b></label></div></div>'+
 '<div class="opts" id="oconj"><label><input type="checkbox" id="det"><b>Ver cuántas prendas de cada una hay</b></label><div class="chk">'+(P.editar?'<label class="modl" id="modl2"><input type="checkbox" id="mod2"><b>Modificar stock</b></label>':'')+'<label class="cas"><input type="checkbox" id="cas2"><b>Casilleros para completar</b></label></div></div>'+
 '<div class="opts" id="omov"><div class="chips"><b>Local:</b>'+(DEPS.length>1?'<button data-ml="all">Todos</button>':'')+DEPS.map(function(d){return '<button data-ml="'+d.id+'">'+esc(d.n)+'</button>';}).join('')+'</div><label>Desde: <select class="rango" id="rango"><option value="0">Hoy</option><option value="1">Ayer y hoy</option><option value="7">Últimos 7 días</option><option value="30">Últimos 30 días</option></select></label></div>'+
 '<div class="opts" id="ovent"><div class="chips"><b>Local:</b>'+(DEPS.length>1?'<button data-ml="all">Todos</button>':'')+DEPS.map(function(d){return '<button data-ml="'+d.id+'">'+esc(d.n)+'</button>';}).join('')+'</div><label>Desde: <select class="rango" id="vrango"><option value="0">Hoy</option><option value="1">Ayer y hoy</option><option value="7">Últimos 7 días</option><option value="30">Últimos 30 días</option></select></label></div>'+
 '<div class="opts" id="oplan"><b>Planillas:</b><span class="chips" id="pchips"></span><span style="flex:1"></span><button type="button" class="ped" id="pelg">✅ Elegir artículos</button><button type="button" class="ped" id="pren">✏️ Cambiar nombre</button><button type="button" class="ped" id="pvac">Vaciar números</button><button type="button" class="ped" id="pdel">🗑 Borrar planilla</button></div>'+
 '<div id="aviso"></div><header><h1 id="tit"></h1><span id="sub"></span><span id="tsel"></span></header><div id="sumas"></div><div class="grid" id="grid"></div><div id="tip"></div>'+
 '<div id="save">✏️ <span id="lst"></span><button class="c" id="undo">Deshacer</button><button class="g" id="guardar">Guardar en NinoxNet</button></div><div id="fondo"></div><div id="sheet"></div></body></html>');
D.close();
function $(id){return D.getElementById(id);}
var CB=D.querySelectorAll('.tp');
function readSel(){return [].filter.call(CB,function(c){return c.checked;}).map(function(c){return c.value;});}
function verif(dep){var C=cantidades(dep).q,s=0;for(var k in C)s+=C[k];var sv=cantidades(dep).sinVar;for(var k2 in sv)s+=sv[k2];return s===(dep==='multi'?SELD.reduce(function(a,id){return a+TOT[id];},0):TOT[dep]);}
function pend(){var l=[],ch=CH[cur];for(var k in ch){if(ch[k]){var p=k.split('|');l.push(p[0]+' '+p[1]+' '+p[2]+' '+(ch[k]>0?'+':'')+ch[k]);}}return l;}
function marcarSel(){if(!SK)return;[].forEach.call(D.querySelectorAll('td[data-k]'),function(td){if(td.getAttribute('data-k')===SK){td.classList.add('selcel');td.parentNode.classList.add('selrow');}});}
function sumas(fn){/* total de cada local tildado + total sumado */
 if(cur!=='multi'){$('sumas').style.display='none';return;}
 var tot=0,h=SELD.map(function(id){var dd=DEPS.filter(function(x){return x.id==id;})[0],t=fn(dd);tot+=t;return '<div>'+esc(dd.n)+'<b>'+fmt(t)+'</b></div>';}).join('');
 $('sumas').innerHTML=h+'<div class="tt">TOTAL SUMADO<b>'+fmt(tot)+(tab==='conj'?' conjuntos':' prendas')+'</b></div>';$('sumas').style.display='flex';}
function show(){var d=DEP(),sel=readSel(),todas=sel.length===TODAS.length;
 $('ostock').style.display=tab==='stock'?'':'none';$('oconj').style.display=tab==='conj'?'':'none';$('omov').style.display=tab==='mov'?'':'none';$('ovent').style.display=tab==='vent'?'':'none';$('tip').style.display='none';
 var sinLoc=tab==='mov'||tab==='plan'||tab==='vent'||tab==='perm';
 /* v2.9.1: el fondo toma el color del local elegido (Ocean celeste, Fábrica naranja, Flores violeta); sumados o sin local = normal */
 var TINT={1:'41,169,224',2:'224,138,30',3:'142,68,214'},tc=(!sinLoc&&SELD.length===1)?TINT[SELD[0]]:null;
 var tst=D.getElementById('ptint');if(!tst){tst=D.createElement('style');tst.id='ptint';D.head.appendChild(tst);}
 tst.textContent=tc?'@media screen{html,body{background:linear-gradient(rgba('+tc+',.2),rgba('+tc+',.2)) fixed,#16181d!important}}':'';
 [].forEach.call(D.querySelectorAll('.bar button[data-id]'),function(b){b.className=(SELD.indexOf(Number(b.getAttribute('data-id')))>=0)?'on':'';b.style.display=sinLoc?'none':'';});if($('lsumar'))$('lsumar').style.display=sinLoc?'none':'';$('actu').style.display=tab==='plan'||tab==='perm'?'none':'';$('print').style.display=tab==='perm'?'none':'';
 $('oplan').style.display=tab==='plan'?'':'none';
 [].forEach.call(D.querySelectorAll('.bar button[data-tab]'),function(b){b.className='tab'+(b.getAttribute('data-tab')===tab?' on':'');});
 if(tab==='mov'){$('sumas').style.display='none';$('save').style.display='none';renderMov();return;}
 if(tab==='vent'){$('sumas').style.display='none';$('save').style.display='none';renderVent();return;}
 if(tab==='plan'){renderPlan();return;}
 if(tab==='perm'){$('sumas').style.display='none';$('save').style.display='none';renderPerm();return;}
 var multiMod=cur==='multi'&&MOD&&P.editar?' &nbsp;<span class="warn">Para modificar stock, dejá tildado un solo local.</span>':'';
 ['modl','modl2'].forEach(function(i){if($(i))$(i).className='modl'+(MOD?' on':'');});['mod','mod2'].forEach(function(i){if($(i))$(i).checked=MOD;});
 var p;if(tab==='stock'){var box=$('cas').checked&&!CEL();p=buildStock(d,sel,box);$('grid').className='grid'+(box||EDIT()?' una':'');
  $('nres').textContent=BUSCA?(p.n+' encontrado'+(p.n===1?'':'s')):'';
  $('tit').textContent=(cur==='multi'?'Stock SUMADO: ':'Stock ')+d.n;
  $('sub').innerHTML='Última actualización: <b>'+fecha+'</b> &nbsp;·&nbsp; Total: <b>'+fmt(p.total)+' prendas</b> &nbsp;'+(verif(d.id)&&!fallas.length?'<span class="ok">✔ verificado con NinoxNet</span>':'<span class="warn">⚠ revisar'+(fallas.length?' (no se leyó: '+esc(fallas.join(', '))+')':'')+'</span>')+multiMod;
  sumas(function(dd){return buildStock(dd,sel,false).total;});
  var quit=Object.keys(OFF);$('tsel').textContent=(todas?'':'Temporadas: '+(sel.length?sel.join(', '):'ninguna'))+(quit.length?' · Quitados: '+quit.join(', '):'');
  $('grid').innerHTML=!sel.length?'<p>Tildá al menos una temporada.</p>':p.html||'<p>No hay artículos'+(BUSCA?' que coincidan con «'+esc(BUSCA)+'»':'')+'.</p>';
  marcarSel();
 }else{p=buildConj(d,$('det').checked,$('cas2').checked&&!CEL());$('grid').className='grid una';$('tit').textContent=(cur==='multi'?'Conjuntos SUMADOS: ':'Stock Conjuntos ')+d.n;$('sub').innerHTML='Última actualización: <b>'+fecha+'</b> &nbsp;·&nbsp; Total: <b>'+fmt(p.total)+' conjuntos</b> ('+esc(p.res.join(' · '))+')'+multiMod;$('tsel').textContent='';$('grid').innerHTML=p.html;marcarSel();
  sumas(function(dd){return buildConj(dd,false,false).total;});}
 D.title=(tab==='conj'?'Conjuntos ':'Stock ')+d.n+' '+fecha.slice(0,10).replace(/\//g,'-');
 var l=pend();$('save').style.display=l.length&&!SK?'flex':'none';$('lst').textContent='Cambios sin guardar en '+d.n+': '+l.join(' · ');}
function aviso(html,ok){var a=$('aviso');a.style.display=html?'block':'none';a.style.background=ok?'#163d22':'#4a1616';a.style.color='#fff';a.innerHTML=html||'';}
/* clave de casillero: 'COD|COLOR|TALLE' (prenda) o 'CJ|n|COLOR|TALLE' (conjunto = las 2 prendas juntas) */
function claves(k){if(k.indexOf('CJ|')!==0)return [k];var p=k.split('|'),cj=CONJS[+p[1]];return [cj.sh+'|'+p[2]+'|'+p[3],cj.re+'|'+p[2]+'|'+p[3]];}
function aplicar(k,dd){var ch=CH[cur];claves(k).forEach(function(x){ch[x]=(ch[x]||0)+dd;if(!ch[x])delete ch[x];});}
function valor(k){var q=cantidades(cur).q,ch=CH[cur],ks=claves(k);return {v:Math.min.apply(null,ks.map(function(x){return q[x]||0;})),n:Math.min.apply(null,ks.map(function(x){return (q[x]||0)+(ch[x]||0);}))};}
function keep(fn){var y=W.scrollY;fn();show();W.scrollTo(0,y);}
/* panel de abajo del celular: − y + grandes */
function sheet(){var s=$('sheet');if(!SK){s.style.display='none';$('fondo').style.display='none';return;}
 var p=SK.split('|'),cj=p[0]==='CJ',nom=cj?CONJS[+p[1]].n:arts[p[0]].d,col=cj?p[2]:p[1],tal=cj?p[3]:p[2],vv=valor(SK),v=vv.v,n=vv.n,dd=n-v,dep=DEP();
 s.innerHTML='<div class="h"></div><div class="t">'+esc(nom)+' · <b>'+esc(col)+'</b> · talle <b>'+esc(tal)+'</b><br>'+esc(dep.n)+'</div><div class="big"><button class="sm"'+(n<=0?' disabled':'')+'>−</button><div class="v">'+fmt(n)+'<small>'+(dd?'era '+fmt(v)+' ('+(dd>0?'+':'')+dd+')':'')+'</small></div><button class="sp">+</button></div><button class="ok">Listo</button>';
 s.style.display='block';$('fondo').style.display='block';
 function cambia(x){keep(function(){aplicar(SK,x);});sheet();}
 s.querySelector('.sm').onclick=function(){cambia(-1);};s.querySelector('.sp').onclick=function(){cambia(1);};
 s.querySelector('.ok').onclick=cerrarSheet;}
function cerrarSheet(){SK=null;keep(function(){});sheet();}
$('fondo').onclick=cerrarSheet;
if(OVER)$('cerrar').onclick=function(){if(pend().length&&!W.confirm('Tenés cambios sin guardar. ¿Cerrar igual?'))return;OVER.cerrar();};
/* tildar / destildar locales (siempre queda al menos uno) */
[].forEach.call(D.querySelectorAll('.bar button[data-id]'),function(b){b.onclick=function(){var id=Number(b.getAttribute('data-id')),i=SELD.indexOf(id),nue=SELD.slice();
 /* v2.4: sin la casilla "Sumar locales", tocar un local deja solo ese */
 if(!SUMAR){if(SELD.length===1&&SELD[0]===id)return;nue=[id];}
 else if(i>=0){if(nue.length===1)return;nue.splice(i,1);}else nue.push(id);
 if(pend().length&&!W.confirm('Tenés cambios sin guardar en este depósito. ¿Los descarto?'))return;CH[cur]={};
 SELD=DEPS.map(function(x){return x.id;}).filter(function(x){return nue.indexOf(x)>=0;});cur=SELD.length===1?SELD[0]:'multi';CH.multi={};SK=null;sheet();aviso('');show();};});
/* cartel al pasar el mouse: color · talle · total (y cuánto hay en cada local) */
function valDep(id,k){var q=cantidades(id).q,ch=CH[id]||{};return Math.min.apply(null,claves(k).map(function(x){return (q[x]||0)+(ch[x]||0);}));}
$('grid').onmouseover=function(e){var tip=$('tip');if(CEL()||tab==='mov'||tab==='perm'){tip.style.display='none';return;}
 var td=e.target.closest&&e.target.closest('td[data-q]');if(!td){tip.style.display='none';return;}
 var tb=td.closest('table'),col=(td.parentNode.cells[0].textContent||'').trim(),tal=(tb.rows[0].cells[td.cellIndex].textContent||'').trim(),k=td.getAttribute('data-q');
 var nb=td.querySelector('b'),n=nb?(nb.firstChild&&nb.firstChild.nodeValue||nb.textContent):'';
 var txt=col+' · '+tal+(cur==='multi'?' · TOTAL '+n+'  ('+SELD.map(function(id){return corto(DEPS.filter(function(x){return x.id==id;})[0].n)+' '+fmt(k.indexOf('CJ|')===0?(function(){var p=k.split('|'),cj=CONJS[+p[1]],q=cantidades(id).q;return Math.min(q[cj.sh+'|'+p[2]+'|'+p[3]]||0,q[cj.re+'|'+p[2]+'|'+p[3]]||0);})():valDep(id,k));}).join(' · ')+')':' → '+n);
 tip.textContent=txt;tip.style.display='block';var r=td.getBoundingClientRect(),x=r.right+10;
 if(x+tip.offsetWidth>W.innerWidth-6){x=r.left-tip.offsetWidth-10;tip.classList.add('izq');}else tip.classList.remove('izq');
 tip.style.left=Math.max(4,x)+'px';tip.style.top=(r.top+r.height/2-tip.offsetHeight/2)+'px';};
$('grid').onmouseleave=function(){$('tip').style.display='none';};
W.addEventListener('scroll',function(){$('tip').style.display='none';});
/* celular: al tocar un número se marcan su fila y su columna; tocando el color, la fila; tocando el talle, la columna */
var LASTHL=null;
function marcarHL(el){[].forEach.call(D.querySelectorAll('.hlrow,.hlcol,.hlx,.hlh'),function(x){x.classList.remove('hlrow','hlcol','hlx','hlh');});
 if(!el||el===LASTHL){LASTHL=null;return;}LASTHL=el;
 var tb=el.closest('table'),ci=el.cellIndex,isTh=el.tagName==='TH',isC=el.classList.contains('color');
 if(!isTh)el.parentNode.classList.add('hlrow');
 if(!isC&&ci>0){[].forEach.call(tb.rows,function(r){var c=r.cells[ci];if(c&&c.tagName==='TD')c.classList.add('hlcol');});tb.rows[0].cells[ci].classList.add('hlh');}
 if(!isTh&&!isC)el.classList.add('hlx');}
[].forEach.call(D.querySelectorAll('.bar button[data-tab]'),function(b){b.onclick=function(){tab=b.getAttribute('data-tab');show();};});
$('print').onclick=function(){W.print();};
if($('sumar'))$('sumar').onchange=function(){SUMAR=this.checked;D.body.classList.toggle('suma',SUMAR);
 if(!SUMAR&&SELD.length>1){if(pend().length&&!W.confirm('Tenés cambios sin guardar. ¿Los descarto?')){this.checked=SUMAR=true;D.body.classList.add('suma');return;}SELD=[SELD[0]];cur=SELD[0];CH.multi={};SK=null;sheet();}
 aviso('');show();};
/* Actualizar: vuelve a leer el stock de NinoxNet sin cerrar el botón */
$('actu').onclick=async function(){var b=this;
 if(tab==='mov'){MV.cache={};renderMov();return;}
 if(tab==='vent'){VT.cache={};renderVent();return;}
 if(pend().length&&!W.confirm('Tenés cambios sin guardar. Si actualizás se descartan. ¿Seguir?'))return;
 b.disabled=true;b.textContent='Actualizando...';var err='';try{W.localStorage.removeItem(CVK);}catch(e){}
 try{for(var i=0;i<DEPS.length;i++)await leerStock(DEPS[i]);}catch(e){err=e.message;}
 DEPS.forEach(function(d){CH[d.id]={};});CH.multi={};SK=null;sheet();MV.cache={};
 if(!err){var f2=new Date();fecha=hoy()+' '+('0'+f2.getHours()).slice(-2)+':'+('0'+f2.getMinutes()).slice(-2);}
 b.disabled=false;b.textContent='🔄 Actualizar';aviso(err?'⚠ No pude actualizar ('+esc(err)+'). Probá de nuevo.':'',false);
 keep(function(){});};
[].forEach.call(CB,function(c){c.onchange=show;});$('cas').onchange=show;$('det').onchange=show;$('cas2').onchange=show;
['mod','mod2'].forEach(function(i){if($(i))$(i).onchange=function(){var c=this;keep(function(){MOD=c.checked;});};});
$('busca').oninput=function(){BUSCA=this.value.trim();show();};
$('all').onclick=function(){[].forEach.call(CB,function(c){c.checked=true;});show();};
$('none').onclick=function(){[].forEach.call(CB,function(c){c.checked=false;});show();};
$('aall').onclick=function(){OFF={};show();};
$('anone').onclick=function(){OFF={};codes.forEach(function(k){OFF[k]=1;});show();};
$('grid').onchange=function(e){var c=e.target;if(!c.classList||!c.classList.contains('ar'))return;keep(function(){if(c.checked)delete OFF[c.value];else OFF[c.value]=1;});};
$('grid').onclick=function(e){
 if(tab==='mov'){var mr=e.target.closest&&e.target.closest('tr.mv');if(mr)detalleMov(mr);return;}
 if(tab==='plan'||tab==='vent'||tab==='perm')return;
 /* v2.9.2: armar 1 por talle */
 var ab=e.target.closest&&e.target.closest('button.armbt,button.armk,button.armpr,button.armmas');
 if(ab){e.preventDefault();e.stopPropagation();var ix=ab.getAttribute('data-ix');
  if(ab.classList.contains('armbt')){var m=ab.getAttribute('data-m');if(ARM[ix]&&ARM[ix].m===m)delete ARM[ix];else ARM[ix]={m:m,cols:(ARM[ix]&&ARM[ix].cols)||{},n:(ARM[ix]&&ARM[ix].n)||1};}
  else if(ab.classList.contains('armmas')){ARM[ix].n=Math.max(1,(ARM[ix].n||1)+Number(ab.getAttribute('data-d')));}else if(ab.classList.contains('armk')){var c=ab.getAttribute('data-c');ARM[ix].cols[c]=!ARM[ix].cols[c];}
  else{var art=ab.closest('.art');art.classList.add('prt');D.body.classList.add('imparm');W.print();setTimeout(function(){D.body.classList.remove('imparm');art.classList.remove('prt');},500);return;}
  keep(function(){});return;}
 var b=e.target.closest&&e.target.closest('button.ed');
 if(b){if(b.disabled)return;var k=b.getAttribute('data-k'),dd=Number(b.getAttribute('data-d'));keep(function(){aplicar(k,dd);});return;}
 if(!CEL())return;
 var td=e.target.closest&&e.target.closest('td.tap');
 if(td&&MOD){SK=td.getAttribute('data-k');keep(function(){});sheet();
  var sc=D.querySelector('td.selcel'),sh=$('sheet');if(sc){var r=sc.getBoundingClientRect(),lim=W.innerHeight-sh.offsetHeight-12;if(r.bottom>lim)W.scrollBy(0,r.bottom-lim);else if(r.top<8)W.scrollBy(0,r.top-8);}
  return;}
 var hc=e.target.closest&&e.target.closest('.art:not(.otros) td[data-q],.art:not(.otros) td.color,.art:not(.otros) th');
 if(hc&&!(hc.tagName==='TH'&&hc.classList.contains('tc'))){marcarHL(hc);return;}
 var h=e.target.closest&&e.target.closest('.art h2');
 if(h){var k2=h.parentNode.getAttribute('data-art');if(!k2||BUSCA)return;keep(function(){if(OPEN[k2])delete OPEN[k2];else OPEN[k2]=1;});}};
$('undo').onclick=function(){keep(function(){CH[cur]={};});};
$('guardar').onclick=async function(){
 var d=DEP(),ch=CH[cur],ing=[],egr=[];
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
/* ===== MOVIMIENTOS: historial de stock de NinoxNet (solo lectura) ===== */
var MV={loc:DEPS.length>1?'all':(DEPS.length?DEPS[0].id:0),dias:0,cache:{},det:{},cargando:''};
function ddmm(d){return ('0'+d.getDate()).slice(-2)+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+d.getFullYear();}
function movIds(){return MV.loc==='all'?DEPS.map(function(d){return d.id;}):[Number(MV.loc)];}
var TIPOS={INGRESO_MANUAL:'Agregado',EGRESO_MANUAL:'Sacado',EGRESO_FACTURA:'Venta',INGRESO_FACTURA:'Compra',INGRESO_NOTACREDITO:'Devolución',EGRESO_NOTACREDITO:'Nota de crédito',TRANSFERENCIA:'Transferencia',INGRESO_FABRICA:'Entró de fábrica',EGRESO_FABRICA:'Salió a fábrica',INGRESO_EXCEL:'Agregado (Excel)',EGRESO_EXCEL:'Sacado (Excel)'};
function signo(r,ids){var t=String(r.TipoText||'');if(/^INGRESO/.test(t))return 1;if(/^EGRESO/.test(t))return -1;
 if(t==='TRANSFERENCIA'){var o=ids.indexOf(r.SucursalId)>=0,d=ids.indexOf(r.SucursalDosId)>=0;return o&&!d?-1:(d&&!o?1:0);}return 0;}
async function leerMov(ids,dias){var h=new Date(),d=new Date();d.setDate(d.getDate()-dias);var all={};
 for(var i=0;i<ids.length;i++){for(var s=0;s<2;s++){var f={desde:ddmm(d),hasta:ddmm(h)};f[s?'sucursaldestino':'sucursalorigen']=ids[i];
  var j=await J(ORIGIN+'/stockhistorial/GetStockHistorial?'+new URLSearchParams({draw:'1',order:'Fecha',asc:'false',start:'0',length:'2000',filtro:JSON.stringify(f)}).toString());
  /* v2.4: sin ventas ni notas de crédito, solo ingresos, egresos y pases */
  (j.data||[]).forEach(function(r){if(/FACTURA$|NOTACREDITO$/.test(String(r.TipoText||''))&&!/^INGRESO_FACTURA$/.test(r.TipoText))return;all[r.StockHistorialProductoId]=r;});}}
 function ms(r){var m=/(\d+)/.exec(String(r.Fecha||''));return (m?+m[1]:0)+((r.Hora&&r.Hora.TotalMilliseconds)||0);}
 return Object.keys(all).map(function(k){return all[k];}).sort(function(a,b){return ms(b)-ms(a)||b.StockHistorialProductoId-a.StockHistorialProductoId;});}
function renderMov(){var ids=movIds(),key=MV.loc+'|'+MV.dias,nom=MV.loc==='all'?'todos los locales':DEPS.filter(function(x){return x.id==MV.loc;})[0].n;
 [].forEach.call(D.querySelectorAll('#omov button[data-ml]'),function(b){b.className=String(b.getAttribute('data-ml'))===String(MV.loc)?'on':'';});$('rango').value=String(MV.dias);
 $('tit').textContent='Movimientos de stock: '+nom;$('tsel').textContent='';D.title='Movimientos '+nom;
 var l=MV.cache[key];
 if(!l){$('sub').textContent='Leyendo NinoxNet...';$('grid').className='grid una';$('grid').innerHTML='<p>Cargando movimientos...</p>';
  if(MV.cargando===key)return;MV.cargando=key;
  leerMov(ids,MV.dias).then(function(x){MV.cache[key]=x;MV.cargando='';if(tab==='mov')renderMov();},function(e){MV.cargando='';if(tab==='mov'&&MV.loc+'|'+MV.dias===key)$('grid').innerHTML='<p class="warn">No pude leer los movimientos ('+esc(e.message)+'). Probá de nuevo.</p>';});return;}
 var mas=0,menos=0;l.forEach(function(r){var s=signo(r,ids),c=Number(r.Cantidad)||0;if(s>0)mas+=c;else if(s<0)menos+=c;});
 var f2=new Date();$('sub').innerHTML='Actualizado: '+('0'+f2.getHours()).slice(-2)+':'+('0'+f2.getMinutes()).slice(-2)+' &nbsp;·&nbsp; <a id="mrec" style="color:#6fa0ff;cursor:pointer;text-decoration:underline">Actualizar</a>';
 $('mrec').onclick=function(){delete MV.cache[key];renderMov();};
 var MAX=400,h='<div class="mres"><div class="mp">Agregado'+(MV.dias?'':' hoy')+'<b>+'+fmt(mas)+' prendas</b></div><div class="mn">Sacado'+(MV.dias?'':' hoy')+'<b>−'+fmt(menos)+' prendas</b></div><div>Movimientos<b>'+fmt(l.length)+'</b></div></div>';
 if(!l.length){$('grid').className='grid una';$('grid').innerHTML=h+'<p>No hay movimientos en este período.</p>';return;}
 h+='<table class="mov"><tr><th>Fecha y hora</th><th>Local</th><th>Qué pasó</th><th>Cant.</th><th class="mu">Usuario</th><th class="mu">Detalle</th></tr>';
 l.slice(0,MAX).forEach(function(r){var s=signo(r,ids),c=Number(r.Cantidad)||0,hh=r.Hora||{},hora=('0'+(hh.Hours||0)).slice(-2)+':'+('0'+(hh.Minutes||0)).slice(-2);
  var loc=r.TipoText==='TRANSFERENCIA'?corto(r.DepositoOrigen||r.SucursalOrigen||'')+' → '+corto(r.DepositoDestino||r.SucursalDestino||''):corto(r.DepositoOrigen||r.SucursalOrigen||'');
  var fe=String(r.FechaText||'').slice(0,5);
  h+='<tr class="mv" data-id="'+esc(r.StockHistorialProductoId)+'"><td>'+esc(fe)+' '+hora+' <span style="opacity:.6">▸</span></td><td><span class="loc">'+esc(loc)+'</span></td><td>'+esc(TIPOS[r.TipoText]||String(r.TipoText||'').replace(/_/g,' ').toLowerCase())+'</td><td><span class="qq '+(s>0?'qp':s<0?'qm':'qn')+'">'+(s>0?'+':s<0?'−':'')+fmt(c)+'</span></td><td class="mu">'+esc(r.Usuario||'')+'</td><td class="mu">'+esc(r.Detalle||'')+'</td></tr>';
  if(MV.det[r.StockHistorialProductoId]&&MV.det[r.StockHistorialProductoId].abierto)h+=filaDet(r.StockHistorialProductoId);});
 h+='</table>'+(l.length>MAX?'<p class="nota">Se muestran los últimos '+MAX+' de '+fmt(l.length)+'. Elegí un período más corto para ver el resto.</p>':'')+'<p class="nota">Tocá un movimiento para ver qué artículos, colores y talles fueron.</p>';
 $('grid').className='grid una';$('grid').innerHTML=h;}
function filaDet(id){var d=MV.det[id],A=d.ad&&d.ad.m;
 var cab=d.l&&d.l.length?'<tr><th>Artículo</th><th>Color</th><th>Talle</th>'+(A?'<th>Antes</th><th>Movió</th><th>Después</th>':'<th>Cant.</th>')+'</tr>':'';
 var t=d.l?(d.l.length?'<table>'+cab+d.l.map(function(x){var a=A&&A[x.cod+'|'+x.col+'|'+x.tal];
   return '<tr><td>'+esc(x.raw[1])+'</td><td>'+esc(x.raw[2])+'</td><td>'+esc(x.raw[3])+'</td>'+(a?'<td style="opacity:.7">'+fmt(a.antes)+'</td><td><b class="'+(a.mov>0?'qp':'qm')+'">'+(a.mov>0?'+':'−')+fmt(Math.abs(a.mov))+'</b></td><td><b style="font-size:16px">'+fmt(a.despues)+'</b></td>':'<td><b>'+esc(x.raw[4])+'</b></td>')+'</tr>';}).join('')+'</table>':'Sin detalle.'):'Cargando...';
 var nota=d.ad?(d.ad.err?'<div class="nota">No calculé antes y después: '+esc(d.ad.err)+'.</div>':'<div class="nota">Antes y después en '+esc(d.ad.loc)+', calculado con el stock de ahora y lo que se movió después.</div>'):(d.l&&d.l.length?'<div class="nota">Calculando antes y después…</div>':'');
 return '<tr class="mdet"><td colspan="6">'+t+nota+' <a target="_blank" style="color:#6fa0ff" href="'+ORIGIN+'/StockHistorial/ver/'+esc(id)+'">Abrir en NinoxNet</a></td></tr>';}
async function detalleMov(tr){var id=tr.getAttribute('data-id'),d=MV.det[id];
 if(d&&d.abierto){d.abierto=false;renderMov();return;}
 if(!d)d=MV.det[id]={};d.abierto=true;renderMov();if(d.l)return;
 try{d.l=await detRows(id);}catch(e){d.l=[];}
 if(tab==='mov')renderMov();
 if(d.l.length){try{await antesDespues(id);}catch(e){d.ad={err:e.message};}if(tab==='mov')renderMov();}}
[].forEach.call(D.querySelectorAll('#omov button[data-ml]'),function(b){b.onclick=function(){var v=b.getAttribute('data-ml');MV.loc=v==='all'?'all':Number(v);renderMov();};});
$('rango').onchange=function(){MV.dias=Number(this.value);renderMov();};
/* ===== v2.6.5: detalle de movimientos (compartido), VENTAS en cantidades y ANTES/DESPUÉS ===== */
var VDET={},HT={};
function UP(s){return String(s==null?'':s).trim().toUpperCase();}
async function detRows(id){if(VDET[id])return VDET[id];
 var t=await pide(ORIGIN+'/StockHistorial/ver/'+id);
 var tb=new DOMParser().parseFromString(t,'text/html').getElementById('w_stockhistorial_ver_tab');
 var l=tb?[].slice.call(tb.querySelectorAll('tbody tr')).map(function(r){return [].map.call(r.cells,function(c){return c.textContent.trim();});}).filter(function(c){return c[1]&&c[1]!=='Articulo';}).map(function(c){var p=c[1].split(' - ');return {raw:c,cod:UP(p[0]),nom:p.slice(1).join(' - ')||c[1],col:UP(c[2]),tal:UP(c[3]),q:Number(String(c[4]).replace(/\./g,'').replace(',','.'))||0};}):[];
 VDET[id]=l;return l;}
async function enTandas(L,fn,n,prog){var i=0,hechos=0,mal=0;async function w(){while(i<L.length){var x=L[i++];if(mal>=8){mal++;continue;}try{await fn(x);}catch(e){mal++;if(e.st===403||e.fin)mal+=8;}hechos++;if(prog)prog(hechos,L.length);}}var ws=[];for(var k=0;k<(n||6);k++)ws.push(w());await Promise.all(ws);return mal;}
/* todos los movimientos de un local (con ventas), del más nuevo al más viejo */
async function histTodo(id,dias){var key=id+'|'+dias,c=HT[key];if(c&&Date.now()-c.t<60000)return c.l;
 var h=new Date(),d=new Date();d.setDate(d.getDate()-dias);var all={};
 for(var s=0;s<2;s++){var f={desde:ddmm(d),hasta:ddmm(h)};f[s?'sucursaldestino':'sucursalorigen']=id;
  var j=await J(ORIGIN+'/stockhistorial/GetStockHistorial?'+new URLSearchParams({draw:'1',order:'Fecha',asc:'false',start:'0',length:'5000',filtro:JSON.stringify(f)}).toString());
  (j.data||[]).forEach(function(r){var o=all[r.StockHistorialProductoId]||r;if(!s)o._orig=id;all[r.StockHistorialProductoId]=o;});}
 var l=Object.keys(all).map(function(k){return all[k];}).sort(function(a,b){return b.StockHistorialProductoId-a.StockHistorialProductoId;});HT[key]={t:Date.now(),l:l};return l;}
/* signo de venta: venta suma, devolución resta; cambios hechos con el botón también cuentan */
/* v2.6.8: acepta cualquier egreso de venta (FACTURA, VENTA, TICKET, REMITO, PREVENTA...) y cualquier ingreso por devolución */
function signoVenta(r){var t=String(r.TipoText||'').toUpperCase(),de=String(r.Detalle||'');
 if(/^EGRESO/.test(t)&&/FACTURA|VENTA|TICKET|REMITO|COMPROBANTE|PEDIDO/.test(t))return 1;
 if(/^INGRESO/.test(t)&&/NOTACREDITO|NOTA_CREDITO|CREDITO|DEVOLUCION|CAMBIO/.test(t))return -1;
 if(/cambio \(se lleva\)/i.test(de))return 1;if(/cambio \(devuelve\)/i.test(de))return -1;return 0;}
var VT={loc:DEPS.length>1?'all':(DEPS.length?DEPS[0].id:0),dias:0,cache:{},cargando:''};
async function leerVentas(ids,dias,prog){var movs=[],vistos={},tipos={};
 for(var i=0;i<ids.length;i++){var l=await histTodo(ids[i],dias);l.forEach(function(r){
  /* v2.6.8: es de este local si NinoxNet lo trajo como "origen" de este local o si su SucursalId coincide (sin importar número o texto) */
  if(String(r.SucursalId)!==String(ids[i])&&String(r._orig)!==String(ids[i]))return;
  var tt=String(r.TipoText||'?');tipos[tt]=(tipos[tt]||0)+1;
  if(vistos[r.StockHistorialProductoId])return;var s=signoVenta(r);if(s){vistos[r.StockHistorialProductoId]=1;movs.push({r:r,s:s});}});}
 var Q={},vend=0,dev=0;
 var mal=await enTandas(movs,async function(m){var d=await detRows(m.r.StockHistorialProductoId);d.forEach(function(x){var k=x.cod+'|'+x.col+'|'+x.tal;Q[k]=(Q[k]||0)+m.s*x.q;if(!Q['N|'+x.cod])Q['N|'+x.cod]=x.nom;var qq=m.s*x.q;if(qq>0)vend+=qq;else dev-=qq;});},3,prog);if(mal)throw new Error('NinoxNet no dejó leer todas las ventas, así que no muestro un total incompleto');
 return {Q:Q,vend:vend,dev:dev,n:movs.length,tipos:tipos};}
function renderVent(){var ids=VT.loc==='all'?DEPS.map(function(d){return d.id;}):[Number(VT.loc)],key=VT.loc+'|'+VT.dias,nom=VT.loc==='all'?'todos los locales':DEPS.filter(function(x){return x.id==VT.loc;})[0].n;
 [].forEach.call(D.querySelectorAll('#ovent button[data-ml]'),function(b){b.className=String(b.getAttribute('data-ml'))===String(VT.loc)?'on':'';});$('vrango').value=String(VT.dias);
 var cuando=['hoy','ayer y hoy'][VT.dias]||('últimos '+VT.dias+' días');
 $('tit').textContent='Ventas ('+cuando+'): '+nom;$('tsel').textContent='';D.title='Ventas '+nom+' '+fecha.slice(0,10).replace(/\//g,'-');$('grid').className='grid una';
 var v=VT.cache[key];
 if(!v){$('sub').textContent='Leyendo NinoxNet...';$('grid').innerHTML='<p id="vprog">Leyendo ventas...</p>';
  if(VT.cargando===key)return;VT.cargando=key;
  leerVentas(ids,VT.dias,function(a,b){var p=$('vprog');if(p&&VT.cargando===key)p.textContent='Leyendo ventas... ('+a+' de '+b+')';}).then(function(x){VT.cache[key]=x;VT.cargando='';if(tab==='vent')renderVent();},function(e){VT.cargando='';if(tab==='vent'&&VT.loc+'|'+VT.dias===key)$('grid').innerHTML='<p class="warn">No pude leer las ventas ('+esc(e.message)+'). Probá de nuevo.</p>';});return;}
 var Q=v.Q,porArt={},tot=0;for(var k in Q){if(k.indexOf('N|')===0)continue;var p=k.split('|');if(!porArt[p[0]])porArt[p[0]]={};porArt[p[0]][p[1]+'|'+p[2]]=Q[k];}
 var lista=Object.keys(porArt).map(function(c){var s=0,m=porArt[c];for(var x in m)s+=m[x];return {c:c,s:s,m:m};}).filter(function(a){return a.s!==0;}).sort(function(a,b){return b.s-a.s;});
 lista.forEach(function(a){tot+=a.s;});
 var f2=new Date();$('sub').innerHTML='Actualizado: '+('0'+f2.getHours()).slice(-2)+':'+('0'+f2.getMinutes()).slice(-2)+' &nbsp;·&nbsp; Solo cantidades (sin plata). Ya descuenta devoluciones y cambios.';
 var h='<div class="mres"><div class="mp">Vendido'+(VT.dias?'':' hoy')+'<b>'+fmt(tot)+' prendas</b></div><div>Ventas<b>'+fmt(v.n)+'</b></div>'+(v.dev?'<div class="mn">Devueltas / cambiadas<b>'+fmt(v.dev)+'</b></div>':'')+'</div>';
 if(!lista.length){var tk=Object.keys(v.tipos||{});$('grid').innerHTML=h+'<p>No encontré ventas en este período.</p>'+(tk.length?'<p class="warn" style="font-size:13px">Movimientos que sí encontré en este local: '+tk.map(function(x){return esc(x)+' ('+v.tipos[x]+')';}).join(', ')+'. Si alguno es una venta, mandale una foto de esto a Diego.</p>':'<p style="font-size:13px;opacity:.75">NinoxNet no devolvió ningún movimiento de este local en este período.</p>');return;}
 lista.forEach(function(it){var a=arts[it.c]||arts[Object.keys(arts).filter(function(x){return UP(x)===it.c;})[0]]||null,m=it.m;
  var cs=[],ts=[];for(var kk in m){if(!m[kk])continue;var pp=kk.split('|');if(cs.indexOf(pp[0])<0)cs.push(pp[0]);if(ts.indexOf(pp[1])<0)ts.push(pp[1]);}
  if(a){var ac=a.colors.map(UP),at=a.sizes.map(UP);cs.sort(function(x,y){return (ac.indexOf(x)+1||99)-(ac.indexOf(y)+1||99);});ts=at.filter(function(t){return ts.indexOf(t)>=0;}).concat(ts.filter(function(t){return at.indexOf(t)<0;}));}
  var ct=ts.map(function(){return 0;});
  var t='<table><tr><th>Color</th>'+ts.map(function(x){return '<th>'+esc(x)+'</th>';}).join('')+'<th class="tc">Total</th></tr>'+cs.map(function(c){var rt=0;var cel=ts.map(function(x,i){var n=m[c+'|'+x]||0;rt+=n;ct[i]+=n;return '<td class="num'+(n?'':' zero')+'">'+(n?fmt(n):'')+'</td>';}).join('');
   var nc=a?(a.colors.filter(function(x){return UP(x)===c;})[0]||c):c;return '<tr><td class="color">'+(a?dot(a,nc):'')+esc(nc)+'</td>'+cel+'<td class="num tc">'+fmt(rt)+'</td></tr>';}).join('')+
   '<tr class="tot"><td>Total</td>'+ct.map(function(x){return '<td class="num">'+fmt(x)+'</td>';}).join('')+'<td class="num tc">'+fmt(it.s)+'</td></tr></table>';
  h+='<div class="art"><h2>'+esc(it.c)+' '+esc(a?a.d:(Q['N|'+it.c]||''))+'<span class="cnt">'+fmt(it.s)+'</span></h2>'+t+'</div>';});
 $('grid').innerHTML=h;}
[].forEach.call(D.querySelectorAll('#ovent button[data-ml]'),function(b){b.onclick=function(){var v=b.getAttribute('data-ml');VT.loc=v==='all'?'all':Number(v);renderVent();};});
$('vrango').onchange=function(){VT.dias=Number(this.value);renderVent();};
/* antes y después de un movimiento: stock de hoy menos lo que se movió después */
async function antesDespues(id){var d=MV.det[id],r=null;for(var k in MV.cache){(MV.cache[k]||[]).forEach(function(x){if(String(x.StockHistorialProductoId)===String(id))r=x;});}if(!r)return;
 var dep=r.SucursalId;if(r.TipoText==='TRANSFERENCIA'&&MV.loc!=='all'&&Number(MV.loc)===r.SucursalDosId)dep=r.SucursalDosId;
 var DD=DEPS.filter(function(x){return x.id===dep;})[0];if(!DD){d.ad={err:'ese local no está en tu lista'};return;}
 var m=/(\d+)/.exec(String(r.Fecha||'')),dias=m?Math.max(0,Math.ceil((Date.now()-Number(m[1]))/864e5)):MV.dias;
 var later=(await histTodo(dep,dias)).filter(function(x){return x.StockHistorialProductoId>r.StockHistorialProductoId;});
 if(later.length>300){d.ad={err:'hubo '+later.length+' movimientos después; es demasiado para calcularlo'};return;}
 await leerStock(DD);var now={};rows[dep].forEach(function(x){var kk=UP(x[4])+'|'+UP(x[6])+'|'+UP(x[7]);now[kk]=(now[kk]||0)+(Number(x[10])||0);});
 var dl={},mal=await enTandas(later,async function(x){var s=signo(x,[dep]);if(!s)return;(await detRows(x.StockHistorialProductoId)).forEach(function(y){var kk=y.cod+'|'+y.col+'|'+y.tal;dl[kk]=(dl[kk]||0)+s*y.q;});},3);if(mal)throw new Error('NinoxNet no dejó leer todos los movimientos');
 var s0=signo(r,[dep]),mine=await detRows(id),ad={};mine.forEach(function(y){var kk=y.cod+'|'+y.col+'|'+y.tal,des=(now[kk]||0)-(dl[kk]||0);ad[kk]={antes:des-s0*y.q,mov:s0*y.q,despues:des};});
 d.ad={m:ad,loc:corto(DD.n)};}
/* ===== v2.4: PLANILLAS para locales nuevos (casilleros vacíos para escribir) ===== */
var PKEY='nxPrestyshPlanillas',PL={list:[],cur:null};
try{var pl0=JSON.parse(W.localStorage.getItem(PKEY)||'null');if(pl0&&pl0.list)PL=pl0;}catch(e){}PL.elegir=false;PL.bq='';
function guardarPL(){try{W.localStorage.setItem(PKEY,JSON.stringify(PL));}catch(e){}}
function planAct(){return PL.list.filter(function(p){return p.id===PL.cur;})[0]||PL.list[0]||null;}
function totPlan(p){var s=0;for(var k in p.q)s+=Number(p.q[k])||0;return s;}
/* v2.10: pestaña "Botones de los locales" (solo en el botón de Diego): crear botones y prender/apagar permisos. Se guardan en NinoxNet (cliente CFG_ID). */
var PM={cfg:null,err:'',cur:null,ed:null,nuevo:false,msg:'',cargando:false,link:''};
var PKEYS=[['Punto de venta',[['pv_resumen','Cantidad por artículo'],['pv_mixto','Cobrar mixto'],['pv_borrar','Borrar todo (F6)'],['pv_curva','Precio curva / unidad'],['pv_cancelar','Cancelar venta'],['pv_ingresar','Ingresar stock'],['pv_egresar','Egresar stock'],['pv_cambios','Cambios'],['pv_sinstock','Vender sin stock'],['pv_ticket','Ticket sin internet']]],
 ['Ventana de stock',[['st_stock','Stock'],['st_conj','Conjuntos'],['st_mov','Movimientos'],['st_vent','Ventas'],['st_plan','Planillas'],['editar','Cambiar stock (− y +)']]]];
var PLOC=[{id:3,n:'Flores'},{id:1,n:'La Salada Ocean'},{id:2,n:'Fábrica'}];
function pmNom(k,b){return (b&&b.nombre)||String(k||'').charAt(0).toUpperCase()+String(k||'').slice(1);}
function pmOn(b,k){return k==='editar'?b[k]===true:b[k]!==false;}
function pmCuenta(b){var n=0,t=0;PKEYS.forEach(function(g){g[1].forEach(function(x){t++;if(pmOn(b,x[0]))n++;});});return n+' de '+t+' prendidos';}
function pmLink(k){return 'https://indpdiego-crypto.github.io/prestysh-botones/instalar.html?b='+encodeURIComponent(k);}
function pmCargar(){PM.cargando=true;PM.err='';leerCfg(ORIGIN+'/').then(function(c){PM.cfg=c;PM.cargando=false;var ks=Object.keys(c.j.botones);if(!PM.cur&&ks.length)PM.cur=ks[0];if(PM.cur&&!PM.nuevo)PM.ed=JSON.parse(JSON.stringify(c.j.botones[PM.cur]||{}));if(tab==='perm')renderPerm();},
 function(e){PM.cargando=false;PM.err=e.message;if(tab==='perm')renderPerm();});}
function renderPerm(){pmInit();$('grid').className='grid una';$('tit').textContent='🔐 Botones de los locales';$('sub').innerHTML='Solo vos ves esta pestaña. Los cambios le llegan al local la próxima vez que toque 🧩 Prestysh (no hay que reinstalar nada).';$('tsel').textContent='';
 if(!PM.cfg&&!PM.cargando&&!PM.err){pmCargar();}
 if(PM.cargando&&!PM.cfg){$('grid').innerHTML='<p>Leyendo los botones de NinoxNet...</p>';return;}
 if(PM.err&&!PM.cfg){$('grid').innerHTML='<p class="warn">No pude leer los permisos de NinoxNet ('+esc(PM.err)+').</p><button type="button" class="pmbt" data-pm="recargar">🔄 Probar de nuevo</button>';return;}
 var B=PM.cfg.j.botones,ks=Object.keys(B),b=PM.ed||{};
 var side='<div class="pmside">'+ks.map(function(k){var x=B[k];return '<button type="button" class="pmit'+(!PM.nuevo&&PM.cur===k?' on':'')+'" data-pm="ver" data-k="'+esc(k)+'"><b>'+esc(pmNom(k,x))+'</b><small>'+pmCuenta(x)+'</small></button>';}).join('')+
  '<button type="button" class="pmit pmnew'+(PM.nuevo?' on':'')+'" data-pm="nuevo">＋ Crear botón nuevo</button></div>';
 var h='<div class="pmmain">';
 if(PM.nuevo)h+='<h2>Botón nuevo</h2><label class="pmnom">Nombre: <input id="pmnom" maxlength="20" placeholder="Ej: Flores 2" value="'+esc(b.nombre||'')+'"></label>';
 else h+='<h2>Botón de '+esc(pmNom(PM.cur,b))+'</h2>';
 h+='<div class="pmloc"><b>Locales que ve:</b> '+PLOC.map(function(l){return '<button type="button" class="pmchip'+((b.dep||[]).indexOf(l.id)>=0?' on':'')+'" data-pm="loc" data-id="'+l.id+'">'+esc(l.n)+'</button>';}).join('')+'</div>';
 PKEYS.forEach(function(g){h+='<h3>'+esc(g[0])+'</h3><div class="pmgrid">'+g[1].map(function(x){var on=pmOn(b,x[0]);return '<button type="button" class="pmsw'+(on?' on':'')+'" data-pm="sw" data-k="'+x[0]+'"><i></i>'+esc(x[1])+'</button>';}).join('')+'</div>';});
 h+='<div class="pmfoot">'+(PM.nuevo?'<button type="button" class="pmbt pmok" data-pm="crear">✅ Crear botón</button>':'<button type="button" class="pmbt pmok" data-pm="guardar">💾 Guardar cambios</button>')+'<span class="pmmsg">'+PM.msg+'</span></div>';
 if(PM.link)h+='<div class="pmlink">Link para instalar en la compu del local (abrilo allá con Edge, una sola vez):<br><input readonly value="'+esc(PM.link)+'" onclick="this.select()"> <button type="button" class="pmbt" data-pm="copiar">📋 Copiar</button></div>';
 else if(!PM.nuevo&&PM.cur)h+='<div class="pmnota">Para instalarlo en otra compu: <a href="#" data-pm="verlink">ver el link de instalación</a></div>';
 $('grid').innerHTML='<div class="pmwrap">'+side+h+'</div></div>';
 var ni=$('pmnom');if(ni)ni.oninput=function(){PM.ed.nombre=this.value;};}
async function pmGuardar(nuevo){
 var b=PM.ed,key=PM.cur;
 if(!b.dep||!b.dep.length){PM.msg='<span class="warn">Elegí al menos un local.</span>';renderPerm();return;}
 if(nuevo){var nom=String(b.nombre||'').trim();key=nom.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
  if(!key){PM.msg='<span class="warn">Ponele un nombre al botón.</span>';renderPerm();return;}
  if(PM.cfg.j.botones[key]){PM.msg='<span class="warn">Ya hay un botón con ese nombre.</span>';renderPerm();return;}
  b.nombre=nom;}
 PM.msg='Guardando...';renderPerm();
 try{var c=await leerCfg(ORIGIN+'/');c.j.botones[key]=b;c.j.v=1;
  var dto=Object.assign({},c.d,{EntidadId:CFG_ID,OtrosDatos:JSON.stringify(c.j),Simple:true});
  var r=await fetch(ORIGIN+'/Cliente/jsEditSimple',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json','X-Requested-With':'XMLHttpRequest'},body:JSON.stringify({dto:dto})});
  if(!r.ok)throw new Error('NinoxNet respondió '+r.status);
  var c2=await leerCfg(ORIGIN+'/');if(JSON.stringify(c2.j.botones[key])!==JSON.stringify(b))throw new Error('no quedó guardado');
  PM.cfg=c2;PM.cur=key;PM.ed=JSON.parse(JSON.stringify(b));
  if(nuevo){PM.nuevo=false;PM.link=pmLink(key);PM.msg='<span class="ok">✔ Botón creado. Ahora instalalo en el local con el link de abajo.</span>';}
  else{PM.link='';PM.msg='<span class="ok">✔ Guardado. '+esc(pmNom(key,b))+' lo ve la próxima vez que toque el botón.</span>';}
 }catch(e){PM.msg='<span class="warn">No se guardó ('+esc(e.message)+'). Probá de nuevo.</span>';}
 renderPerm();}
function pmInit(){if(PM.init)return;PM.init=1;$('grid').addEventListener('click',function(e){if(tab!=='perm')return;var t=e.target.closest&&e.target.closest('[data-pm]');if(!t)return;e.preventDefault();var a=t.getAttribute('data-pm');
 if(a==='recargar'){PM.err='';PM.cfg=null;renderPerm();return;}
 if(a==='ver'){PM.nuevo=false;PM.cur=t.getAttribute('data-k');PM.ed=JSON.parse(JSON.stringify(PM.cfg.j.botones[PM.cur]));PM.msg='';PM.link='';renderPerm();return;}
 if(a==='nuevo'){PM.nuevo=true;PM.msg='';PM.link='';PM.ed={nombre:'',dep:[3]};PKEYS.forEach(function(g){g[1].forEach(function(x){PM.ed[x[0]]=false;});});PM.ed.st_stock=true;renderPerm();setTimeout(function(){var n=$('pmnom');if(n)n.focus();},30);return;}
 if(a==='loc'){var id=+t.getAttribute('data-id'),d=PM.ed.dep=(PM.ed.dep||[]).slice(),i=d.indexOf(id);if(i>=0)d.splice(i,1);else d.push(id);PM.msg='';renderPerm();return;}
 if(a==='sw'){var k=t.getAttribute('data-k');PM.ed[k]=!pmOn(PM.ed,k);PM.msg='';renderPerm();return;}
 if(a==='guardar'){pmGuardar(false);return;}
 if(a==='crear'){pmGuardar(true);return;}
 if(a==='verlink'){PM.link=pmLink(PM.cur);renderPerm();return;}
 if(a==='copiar'){var inp=t.parentNode.querySelector('input');inp.select();try{D.execCommand('copy');t.textContent='✔ Copiado';}catch(x){}return;}});}
function renderPlan(){var p=planAct();if(p)PL.cur=p.id;
 $('pchips').innerHTML=PL.list.map(function(x){return '<button type="button" class="chip'+(p&&x.id===p.id?' on':'')+'" data-pl="'+esc(x.id)+'">'+esc(x.n)+'</button>';}).join('')+'<button type="button" class="chip add" id="padd">＋ Agregar local</button>';
 ['pelg','pren','pdel','pvac'].forEach(function(i){$(i).style.display=p?'':'none';});
 $('sumas').style.display='none';$('save').style.display='none';$('tsel').textContent='';
 if(!p){$('tit').textContent='Planillas';$('sub').textContent='';D.title='Planillas';$('grid').className='grid una';$('grid').innerHTML='<p>Tocá <b>＋ Agregar local</b> y escribí el nombre del local. Vas a tener los mismos artículos, colores y talles, con los casilleros vacíos para completar.</p>';return;}
 $('tit').textContent='Planilla: '+p.n;D.title='Planilla '+p.n;
 $('sub').innerHTML='Mismos artículos, colores y talles que NinoxNet · los números los escribís vos · Total: <b id="ptot">'+fmt(totPlan(p))+' prendas</b> · <span class="nota">guardado en este equipo</span>';
 if(PL.elegir){planElegir(p);return;}
 var h='';planCodes().forEach(function(k){var a=arts[k];if(p.arts&&p.arts.indexOf(k)<0)return;
  var t='<table class="pt"><tr><th>Color</th>'+a.sizes.map(function(s){return '<th>'+esc(s)+'</th>';}).join('')+'<th class="tc">Total</th></tr>';
  a.colors.forEach(function(c){t+='<tr><td class="color">'+dot(a,c)+esc(c)+'</td>'+a.sizes.map(function(s){var key=k+'|'+c+'|'+s,v=p.q[key];return '<td class="num"><input class="pq'+(v?' f':'')+'" inputmode="numeric" data-k="'+esc(key)+'" value="'+(v?esc(v):'')+'"></td>';}).join('')+'<td class="num tc rt"></td></tr>';});
  t+='<tr class="tot"><td>Total</td>'+a.sizes.map(function(){return '<td class="num"></td>';}).join('')+'<td class="num tc"></td></tr></table>';
  h+='<div class="art" data-plan="'+esc(k)+'"><h2>'+esc(k)+' '+esc(a.d)+'</h2>'+t+'</div>';});
 $('grid').className='grid';$('grid').innerHTML=h||'<p>No hay artículos en esta planilla. Tocá <b>✅ Elegir artículos</b>.</p>';
 [].forEach.call(D.querySelectorAll('table.pt'),sumarPT);}
/* v2.5: elegir qué artículos van en cada planilla */
function planCodes(){return codes.filter(function(k){var a=arts[k];return a.colors.length&&a.sizes.length&&lista.some(function(r){return r[1]===k;});});}
function planElegir(p){var L=planCodes(),on=p.arts||L,bq=norm(PL.bq||'');
 $('grid').className='grid una';
 $('grid').innerHTML='<div class="psel"><div class="ph"><b>¿Qué artículos van en la planilla "'+esc(p.n)+'"?</b> <a id="pstodos">Todos</a> · <a id="psnin">Ninguno</a></div>'+
  '<input class="search" id="psbq" placeholder="🔍 Buscar (código o nombre)..." value="'+esc(PL.bq||'')+'">'+
  '<div id="pslist">'+L.map(function(k){var vis=!bq||norm(k+' '+arts[k].d).indexOf(bq)>=0;return '<label class="psit"'+(vis?'':' style="display:none"')+'><input type="checkbox" class="psa" value="'+esc(k)+'"'+(on.indexOf(k)>=0?' checked':'')+'> '+esc(k)+' '+esc(arts[k].d)+'</label>';}).join('')+'</div>'+
  '<button type="button" class="spr" id="psok">Listo (<span id="psn"></span> artículos)</button></div>';
 function cuenta(){var s=[].filter.call(D.querySelectorAll('input.psa'),function(c){return c.checked;}).map(function(c){return c.value;});$('psn').textContent=s.length;return s;}
 cuenta();$('pslist').onchange=cuenta;
 $('psbq').oninput=function(){PL.bq=this.value;var q=norm(this.value);[].forEach.call(D.querySelectorAll('label.psit'),function(l){l.style.display=!q||norm(l.textContent).indexOf(q)>=0?'':'none';});};
 function todos(v){[].forEach.call(D.querySelectorAll('label.psit'),function(l){if(l.style.display!=='none')l.querySelector('input').checked=v;});cuenta();}
 $('pstodos').onclick=function(){todos(true);};$('psnin').onclick=function(){todos(false);};
 $('psok').onclick=function(){var s=cuenta();if(!s.length){W.alert('Tildá al menos un artículo.');return;}p.arts=s.length===L.length?null:s;PL.elegir=false;PL.bq='';guardarPL();renderPlan();W.scrollTo(0,0);};
 $('psbq').focus();}
function sumarPT(tb){var R=tb.rows,nc=R[0].cells.length,ct=[],g=0;for(var i=1;i<R.length-1;i++){var rt=0;for(var j=1;j<nc-1;j++){var v=parseInt(R[i].cells[j].querySelector('input').value,10)||0;rt+=v;ct[j]=(ct[j]||0)+v;}R[i].cells[nc-1].textContent=rt?fmt(rt):'';R[i].classList.toggle('pv',!rt);g+=rt;}
 var L=R[R.length-1];for(var j2=1;j2<nc-1;j2++)L.cells[j2].textContent=ct[j2]?fmt(ct[j2]):'';L.cells[nc-1].textContent=g?fmt(g):'';var ar=tb.closest('.art');if(ar)ar.classList.toggle('pv',!g);}
$('grid').addEventListener('input',function(e){var i=e.target;if(tab!=='plan'||!i.classList.contains('pq'))return;var p=planAct();if(!p)return;
 var v=String(i.value).replace(/\D/g,'');if(v!==i.value)i.value=v;if(v&&+v)p.q[i.getAttribute('data-k')]=+v;else delete p.q[i.getAttribute('data-k')];
 i.classList.toggle('f',!!(v&&+v));guardarPL();sumarPT(i.closest('table'));var pt=$('ptot');if(pt)pt.textContent=fmt(totPlan(p))+' prendas';});
$('grid').addEventListener('keydown',function(e){var i=e.target;if(tab!=='plan'||!i.classList||!i.classList.contains('pq')||e.key!=='Enter')return;e.preventDefault();
 var all=[].slice.call(D.querySelectorAll('input.pq')),n=all[all.indexOf(i)+1];if(n){n.focus();n.select();}});
$('oplan').onclick=function(e){var b=e.target.closest('button');if(!b)return;var p=planAct();
 if(b.id==='padd'){var n=(W.prompt('Nombre del local nuevo:','')||'').trim();if(!n)return;var id='p'+Date.now();PL.list.push({id:id,n:n,q:{}});PL.cur=id;PL.elegir=true;guardarPL();renderPlan();return;}
 if(b.hasAttribute('data-pl')){PL.cur=b.getAttribute('data-pl');PL.elegir=false;guardarPL();renderPlan();return;}
 if(!p)return;
 if(b.id==='pelg'){PL.elegir=!PL.elegir;renderPlan();return;}
 if(b.id==='pren'){var n2=(W.prompt('Nuevo nombre del local:',p.n)||'').trim();if(n2){p.n=n2;guardarPL();renderPlan();}}
 else if(b.id==='pvac'){if(W.confirm('¿Borrar todos los números de la planilla "'+p.n+'"?')){p.q={};guardarPL();renderPlan();}}
 else if(b.id==='pdel'){if(W.confirm('¿Borrar la planilla "'+p.n+'" entera?')){PL.list=PL.list.filter(function(x){return x.id!==p.id;});PL.cur=PL.list.length?PL.list[0].id:null;guardarPL();renderPlan();}}};
var lastW=W.innerWidth;W.addEventListener('resize',function(){if(W.innerWidth!==lastW){lastW=W.innerWidth;show();}});
if(!DEPS.length){D.body.innerHTML='<p style="padding:20px">Tu usuario no tiene depósitos asignados.</p>';return;}
show();
})();
