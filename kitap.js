/* Pratik Lokanta İngilizcesi — Cep kitabı (A6 cep ya da A4, arkalı önlü) PDF üretici. Yönetici sayfasından çağrılır.
   Veriyi index.html'den okur. Yalnızca uygulamadaki Türkçe ad, Türkçe okunuş, fotoğraf ve emoji kullanılır;
   İngilizce yazım basılmaz, metin uydurulmaz. Sayfalar ölçülerek bölünür, hiçbir yazı kesilmez. */
(function(){
var W=397,H=559,PX=2.5,PAD=23,GUT=11,LEVEL='Seviye 1',SIZE='a6',PW=105,PH=148,QM=3,QSZ=0;
var CATS=[['sebze','Sebzeler','🥕'],['et','Etler','🥩'],['ev','Ev yemekleri','🍲'],['sohbet','Kısa Sohbetler','💬'],['kelime','Kelimeler','🔤'],['seviye2','Seviye 2','🗣️']];
var SITE_URL='https://kanaatlokantasi.github.io/lokanta-ingilizcesi/';
var INK='#2a1a10',MUTE='#6b5a4c',LINE='#d9cfc2',BG='#fbf8f3',ACC='#a4470f';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function rgba(hex,a){var h=hex.replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');var n=parseInt(h,16);return'rgba('+(n>>16&255)+','+(n>>8&255)+','+(n&255)+','+a+')'}
function loadScript(u){return new Promise(function(res,rej){var s=document.createElement('script');s.src=u;s.onload=res;s.onerror=function(){rej(new Error('Kütüphane yüklenemedi: '+u))};document.head.appendChild(s)})}
function tick(){return new Promise(function(r){setTimeout(r,0)})}
function px(pt){return Math.round(pt*1.3333*100)/100}

function buildCSS(){return '.bk-page{width:'+W+'px;height:'+H+'px;position:relative;overflow:hidden;background:'+BG+';color:'+INK+';font-family:Georgia,"Times New Roman",serif;box-sizing:border-box;display:flex;flex-direction:column;padding:'+PAD+'px '+PAD+'px 18px '+PAD+'px}'+
'.bk-page *{box-sizing:border-box;margin:0;padding:0}.bk-s{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}'+
'.bk-box{flex:1;min-height:0;overflow:hidden;display:block}'+
'.bk-foot{flex:none;height:44px;display:flex;justify-content:space-between;align-items:flex-end;padding-top:5px;border-top:.5px solid '+LINE+'}'+
'.bk-foot.v{flex-direction:row-reverse}.bk-foot.v .tx{text-align:right}.bk-foot .tx{font-size:6.6px;line-height:1.35;color:'+MUTE+'}.bk-foot .tx b{font-weight:600;color:'+INK+'}'+
'.bk-qr{width:'+QSZ+'px;height:'+QSZ+'px;flex:none;background:#fff;background-size:contain;background-repeat:no-repeat;background-position:center;image-rendering:pixelated}'+
'.bk-head{margin:0 0 6px}.bk-head.next{margin-top:12px}'+
'.bk-head .no{font-size:7px;letter-spacing:.16em;color:'+MUTE+'}'+
'.bk-head .nm{font-size:19px;line-height:1.08;margin-top:1px}.bk-head .sb{font-size:8px;color:'+MUTE+';margin-top:2px}.bk-head .ru{height:1.5px;width:34px;margin-top:5px}'+
'.bk-cont{font-size:7px;letter-spacing:.12em;margin:0 0 6px;text-transform:uppercase;border-bottom:.5px solid '+LINE+';padding-bottom:3px}'+
'.bk-row{display:grid;column-gap:7.5px;margin:0 0 7.5px;align-items:start}'+
'.bk-cell .ph{width:100%;aspect-ratio:10/7;border-radius:3px;background-size:cover;background-position:center;display:flex;align-items:center;justify-content:center}'+
'.bk-cell .tr{margin-top:3px;line-height:1.2}.bk-cell .pr{line-height:1.22;margin-top:1px}'+
'.bk-li{display:flex;gap:9px;align-items:center;padding:5.5px 0;border-bottom:.5px solid '+LINE+'}'+
'.bk-li .em{flex:none;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px}'+
'.bk-li .lb{font-size:6.4px;font-weight:600;letter-spacing:.04em;margin-bottom:1px}.bk-li .tx{flex:1;min-width:0}.bk-li .tr{font-size:'+px(8)+'px;line-height:1.22}.bk-li .pr{font-size:'+px(7)+'px;line-height:1.25;margin-top:1.5px}'+
'.bk-tc{columns:2;column-gap:16px}.bk-toc{break-inside:avoid;display:flex;align-items:baseline;gap:6px;font-size:'+px(6.9)+'px;padding:.7px 0}.bk-toc .d{flex:1;border-bottom:1px dotted '+LINE+';transform:translateY(-2px)}.bk-toc.c{break-after:avoid;margin-top:4px;font-size:'+px(8)+'px;font-weight:bold}.bk-toc.s{padding-left:10px;color:#4a3b30}.bk-toc .pg{font-family:system-ui,sans-serif;font-size:'+px(6.8)+'px;color:'+MUTE+'}'+
'.bk-line{height:25px;border-bottom:.5px solid '+LINE+'}'+(SIZE==='a4'?A4CSS:'')}
var A4CSS='.a4 .bk-head .nm{font-size:27px}.a4 .bk-head .no{font-size:9px}.a4 .bk-head .sb{font-size:11px}.a4 .bk-head .ru{width:48px;height:2px}.a4 .bk-head{margin-bottom:10px}.a4 .bk-cont{font-size:9px}.a4 .bk-foot{height:76px}.a4 .bk-foot .tx{font-size:8.6px}.a4 .bk-li .lb{font-size:8px}.a4 .bk-li .em{width:38px;height:38px;font-size:21px}.a4 .bk-li .tr{font-size:'+px(10)+'px}.a4 .bk-li .pr{font-size:'+px(8.5)+'px}.a4 .bk-row{column-gap:12px;margin-bottom:12px}.a4 .bk-toc{font-size:'+px(10)+'px}.a4 .bk-toc.c{font-size:'+px(12)+'px}.a4 .bk-toc .pg{font-size:'+px(9.5)+'px}.a4 .bk-line{height:32px}';

function parseData(txt){
  var a=txt.indexOf('var IMG='),b=txt.indexOf('};',a);
  if(a<0||b<0)throw new Error('Görsel verisi bulunamadı');
  var IMG=JSON.parse(txt.slice(a+8,b+1));
  var s0=txt.indexOf('var S=['),s1=txt.indexOf('\n];',s0);
  if(s0<0||s1<0)throw new Error('Kelime verisi bulunamadı');
  var S=(new Function('return '+txt.slice(s0+6,s1+2)))();
  /* Uygulamayla aynı kural: sebze, et ve kelime kartlarında önce ham ürün fotoğrafı (PICS), yoksa yemek fotoğrafı (IMG) */
  var p0=txt.indexOf('var PICS={'),p1=txt.indexOf('};',p0),PICS={};
  if(p0>=0&&p1>p0)PICS=JSON.parse(txt.slice(p0+9,p1+1));
  S.forEach(function(sec){if(sec.cat==='ev'||sec.cat==='sohbet')return;sec.items.forEach(function(it){if(PICS[it[0]])it[6]=PICS[it[0]]})});
  var t0=txt.indexOf('var S2=['),t1=txt.indexOf('\n];',t0);
  var S2=t0<0?[]:(new Function('return '+txt.slice(t0+7,t1+2)))();
  return{IMG:IMG,S:S,S2:S2}
}
function imgKey(it,IMG){var k=it[5]||(it[4]==='noimg'?'':it[0]);return k&&IMG[k]?k:''}

function cellHTML(it,IMG,color,cols){
  var k=imgKey(it,IMG),F=SIZE==='a4'?{4:[10,8.5,44],5:[9,7.5,38],6:[8,7,32]}[cols]:(cols===3?[8,7,30]:[6.2,5.4,24]),nf=px(F[0]),pf=px(F[1]);
  var src=it[6]||(k?IMG[k]:'');
  var ph=src?'<div class="ph" style="background-image:url('+src+')"></div>':'<div class="ph" style="background:'+rgba(color,.12)+';font-size:'+F[2]+'px">'+esc(it[3]||'🍽️')+'</div>';
  return'<div class="bk-cell">'+ph+'<div class="tr" style="font-size:'+nf+'px">'+esc(it[0])+'</div><div class="pr bk-s" style="font-size:'+pf+'px;color:'+color+'">'+esc(it[2])+'</div></div>'
}
function listHTML(it,color){
  var m=/^(Siz|Müşteri): /.exec(it[0]),tx=m?it[0].slice(m[0].length):it[0];
  return'<div class="bk-li"><div class="em" style="background:'+rgba(color,.13)+'">'+esc(it[3]||'💬')+'</div><div class="tx">'+(m?'<div class="lb bk-s" style="color:'+color+'">'+m[1]+'</div>':'')+'<div class="tr">'+esc(tx)+'</div><div class="pr bk-s" style="color:'+color+'">'+esc(it[2])+'</div></div></div>'
}
function footHTML(verso){return'<div class="bk-foot'+(verso?' v':'')+'"><div class="tx bk-s"><b>Kanaat Lokantası</b><br>Pratik Lokanta İngilizcesi · '+LEVEL+'<br>Sayfa <b class="pn"></b> · Dinlemek için QR kodu okutun</div><div class="bk-qr"></div></div>'}

async function makeQR(){
  if(!window.qrcode)await loadScript('https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js');
  var q=window.qrcode(0,'M');q.addData(SITE_URL);q.make();
  var n=q.getModuleCount();
  function mk(m){var sz=(n+2*QM)*m,c=document.createElement('canvas');c.width=c.height=sz;var g=c.getContext('2d');
    g.fillStyle='#fff';g.fillRect(0,0,sz,sz);g.fillStyle='#000';
    for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(q.isDark(r,k))g.fillRect((QM+k)*m,(QM+r)*m,m,m);
    return{url:c.toDataURL('image/png'),css:Math.round(sz/PX*100)/100}}
  /* Her modül çıktıda tam sayıda piksel olsun: bulanıklık olmaz, ekrandan ve kağıttan okunur */
  return{s:mk(SIZE==='a4'?4:3),c:mk(SIZE==='a4'?6:4),b:mk(SIZE==='a4'?8:5)}
}

async function generate(opts){
  opts=opts||{};
  var prog=opts.onProgress||function(){},cats=opts.cats||CATS.map(function(c){return c[0]}),size=opts.size==='a4'?'a4':'a6',cols;
  SIZE=size;
  if(size==='a4'){W=794;H=1123;PX=2;PAD=40;GUT=22;PW=210;PH=297;cols=[4,5,6].indexOf(opts.cols)>=0?opts.cols:4}
  else{W=397;H=559;PX=2.5;PAD=23;GUT=11;PW=105;PH=148;cols=opts.cols===4?4:3}
  function chk(){if(opts.signal&&opts.signal.aborted)throw new Error('İptal edildi')}
  prog(0,'Kitap verisi okunuyor…');
  var base=opts.base||'index.html';
  var resp=await fetch(base+(base.indexOf('?')<0?'?':'&')+'t='+Date.now(),{cache:'no-store'});
  if(!resp.ok)throw new Error('index.html okunamadı ('+resp.status+')');
  var data=parseData(await resp.text());chk();
  prog(0.02,'Çizim kütüphaneleri yükleniyor…');
  if(!window.html2canvas)await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
  if(!(window.jspdf&&window.jspdf.jsPDF))await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
  var qrs=await makeQR(),qr=qrs.s.url;QSZ=qrs.s.css;chk();
  LEVEL=cats.indexOf('seviye2')>=0?(cats.length>1?'Seviye 1 ve 2':'Seviye 2'):'Seviye 1';
  var st=document.createElement('style');st.textContent=buildCSS();document.head.appendChild(st);
  var box=document.createElement('div');box.style.cssText='position:fixed;left:0;top:0;width:'+W+'px;height:'+H+'px;z-index:-9999;pointer-events:none';document.body.appendChild(box);
  var warn=[];
  try{
    /* 1) Bölümler */
    var secs=[];cats.forEach(function(ck){data.S.concat(data.S2).forEach(function(s){if(s.cat===ck)secs.push(s)})});
    /* 2) Sayfa yerleşimi: öğeler tek tek eklenir, sığmayan bir sonraki sayfaya geçer */
    var pages=[],cur=null,body=null,first=null;
    function newPage(kind){
      var p=document.createElement('div');p.className='bk-page'+(SIZE==='a4'?' a4':'');var recto=(pages.length+1)%2===1;p.style.paddingLeft=(recto?PAD+GUT:PAD)+'px';p.style.paddingRight=(recto?PAD:PAD+GUT)+'px';p.innerHTML='<div class="bk-box"></div>'+footHTML(!recto);
      p.querySelector('.bk-qr').style.backgroundImage='url('+qr+')';p.querySelector('.bk-qr').setAttribute('data-q','s');
      box.innerHTML='';box.appendChild(p);cur={el:p,kind:kind,sections:[]};body=p.querySelector('.bk-box');pages.push(cur);return cur
    }
    function over(){return body.scrollHeight>body.clientHeight+1}
    function place(el,secInfo,contLabel){
      body.appendChild(el);
      if(!over())return;
      body.removeChild(el);
      var carry=null;
      if(body.lastElementChild&&body.lastElementChild.classList.contains('bk-head')){carry=body.lastElementChild;body.removeChild(carry)}
      if(body.lastElementChild&&body.lastElementChild.classList.contains('bk-cont')){body.removeChild(body.lastElementChild)}
      if(!body.children.length&&!carry&&cur.kind==='sec'&&pages.length>0&&el.classList.contains('bk-head')){warn.push('Başlık sığmadı');body.appendChild(el);return}
      newPage('sec');
      if(carry){body.appendChild(carry);carry.classList.remove('next')}
      else if(contLabel){var cn=document.createElement('div');cn.className='bk-cont bk-s';cn.style.color=contLabel.color;cn.textContent=contLabel.text;body.appendChild(cn)}
      body.appendChild(el);
            if(over())warn.push('Sığmayan öğe: '+(el.textContent||'').slice(0,30))
    }
    newPage('cover');newPage('toc');
    newPage('sec');
    var tocEntries=[],l2started=false;
    secs.forEach(function(sec,si){
      chk();
      if(sec.cat==='seviye2'&&!l2started){l2started=true;if(body.children.length)newPage('sec')}
      var head=document.createElement('div');head.className='bk-head'+(body.children.length?' next':'');
      head.innerHTML='<div class="no bk-s">'+(sec.cat==='seviye2'?'SEVİYE 2 · ':'')+String(si+1).padStart(2,'0')+'</div><div class="nm" style="color:'+sec.color+'">'+esc(sec.title)+'</div>'+(sec.sub?'<div class="sb bk-s">'+esc(sec.sub)+'</div>':'')+'<div class="ru" style="background:'+sec.color+'"></div>';
      var ent={title:sec.title,cat:sec.cat,page:null,head:head};tocEntries.push(ent);
      place(head,null);
      var cl={text:sec.title+' · devam',color:sec.color};
      if(SIZE==='a4'&&sec.cat==='sohbet'){
        for(var j=0;j<sec.items.length;j+=2){var pr=document.createElement('div');pr.className='bk-row';pr.style.gridTemplateColumns='1fr 1fr';pr.style.columnGap='22px';pr.style.marginBottom='0';pr.innerHTML=sec.items.slice(j,j+2).map(function(it){return listHTML(it,sec.color)}).join('');place(pr,null,cl)}
      }else if(sec.cat==='sohbet'||sec.cat==='seviye2'){
        sec.items.forEach(function(it){var d=document.createElement('div');d.innerHTML=listHTML(it,sec.color);place(d.firstChild,null,cl)})
      }else{
        for(var i=0;i<sec.items.length;i+=cols){
          var row=document.createElement('div');row.className='bk-row';row.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';
          row.innerHTML=sec.items.slice(i,i+cols).map(function(it){return cellHTML(it,data.IMG,sec.color,cols)}).join('');
          place(row,null,cl)
        }
      }
      prog(0.05+0.2*(si+1)/secs.length,'Sayfalar yerleştiriliyor… ('+(si+1)+'/'+secs.length+')')
    });
    /* 3) Kapak ve içindekiler */
    var Z=SIZE==='a4'?1.9:1,zz=function(s){return Z===1?s:s.replace(/(\d*\.?\d+)px/g,function(m,n){return Math.round(n*Z*100)/100+'px'})};
    var coverEl=pages[0].el;
    coverEl.innerHTML=zz('<div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:20px 8px 14px"><div class="bk-s" style="font-size:9.5px;letter-spacing:.2em;color:'+ACC+'">KANAAT LOKANTASI</div><div><div style="font-size:35px;line-height:1.05">Pratik<br>Lokanta<br>İngilizcesi</div><div class="bk-s" style="font-size:11px;margin-top:14px;color:'+MUTE+'">'+LEVEL+(SIZE==='a4'?' · A4 kitap':' · Cep kitabı')+'</div></div><div style="display:flex;justify-content:space-between;align-items:flex-end"><div style="height:1.5px;width:44px;background:'+ACC+'"></div><div class="bk-qr" data-q="c" style="width:'+qrs.c.css/Z+'px;height:'+qrs.c.css/Z+'px;background-image:url('+qrs.c.url+')"></div></div></div>');
    /* Dolgu: toplam sayfa 4'ün katı olsun; sonuncu arka kapak */
    var contentCount=pages.length;
    var padN=0;while((contentCount+padN+1)%4!==0)padN++;
    for(var pn=0;pn<padN;pn++){var np=newPage('notes');var nb=np.el.querySelector('.bk-box');var l='';for(var q2=0;q2<(SIZE==='a4'?27:17);q2++)l+='<div class="bk-line"></div>';nb.innerHTML=zz('<div style="font-size:19px;margin-bottom:4px">Notlarım</div><div class="bk-s" style="font-size:8px;color:'+MUTE+';margin-bottom:10px">Yeni öğrendiğiniz kelimeleri ve müşteriden duyduklarınızı yazın.</div>')+l}
    var back=newPage('back');
    back.el.innerHTML=zz('<div style="flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:8px"><div style="font-size:20px">Kanaat Lokantası</div><div class="bk-s" style="font-size:9px;color:'+MUTE+';line-height:1.5">Selmanipak Caddesi No:9<br>Sultantepe Mahallesi, Üsküdar, İstanbul</div><div class="bk-qr" data-q="b" style="width:'+qrs.b.css/Z+'px;height:'+qrs.b.css/Z+'px;margin-top:10px;background-image:url('+qrs.b.url+')"></div><div class="bk-s" style="font-size:8px;color:'+MUTE+'">Dinleyerek öğrenmek için QR kodu okutun</div></div>');
    tocEntries.forEach(function(e){e.page=pages.findIndex(function(p){return p.el.contains(e.head)})+1});
    var total=pages.length;
    var toc=pages[1].el.querySelector('.bk-box');
    var tr='<div style="font-size:'+(17*Z)+'px;margin-bottom:2px">İçindekiler</div><div class="bk-s" style="font-size:'+(7.6*Z)+'px;color:'+MUTE+';line-height:1.4;margin-bottom:5px">Önce Türkçe adı, altında renkli yazıyla okunuşu yazılıdır. Okunuşu yazıldığı gibi okuyun. Sesli dinlemek için sayfa altındaki QR kodu okutun.</div>';
    tr+='<div class="bk-tc">';var lastCat='';tocEntries.forEach(function(e){
      if(e.cat!==lastCat){var ci=CATS.filter(function(c){return c[0]===e.cat})[0];tr+='<div class="bk-toc c" data-fs="'+px(SIZE==='a4'?12:8)+'"><span>'+ci[2]+' '+esc(ci[1])+'</span></div>';lastCat=e.cat}
      tr+='<div class="bk-toc s" data-fs="'+px(SIZE==='a4'?10:6.9)+'"><span>'+esc(e.title)+'</span><span class="d"></span><span class="pg">'+e.page+'</span></div>'
    });
    tr+='</div>';toc.innerHTML=tr;
    box.innerHTML='';box.appendChild(pages[1].el);
    var tf=1;while(toc.scrollHeight>toc.clientHeight+1&&tf>0.6){tf-=0.04;toc.querySelectorAll('.bk-toc').forEach(function(r2){r2.style.fontSize=(parseFloat(r2.getAttribute('data-fs'))*tf)+'px';r2.style.padding=(0.7*tf)+'px 0'})}
    if(toc.scrollHeight>toc.clientHeight+1)warn.push('İçindekiler sığmadı');
    /* sayfa numaraları */
    pages.forEach(function(p,i){var pn2=p.el.querySelector('.pn');if(pn2)pn2.textContent=i+1;if(p.kind==='cover'||p.kind==='back'){var f=p.el.querySelector('.bk-foot');if(f)f.remove()}});
    /* 4) Çizim ve PDF */
    prog(0.27,'Çizim kütüphaneleri hazır, sayfalar çiziliyor…');
    var thumbs=[],imgs=[];
    var qimg={};for(var qk in {s:1,c:1,b:1}){var im0=new Image();im0.src=qrs[qk].url;await im0.decode();qimg[qk]=im0}
    var pdf=new window.jspdf.jsPDF({unit:'mm',format:[PW,PH],orientation:'portrait',compress:true});
    for(var i2=0;i2<pages.length;i2++){
      chk();
      box.innerHTML='';box.appendChild(pages[i2].el);
      await tick();
      var pr0=pages[i2].el.getBoundingClientRect(),qpos=[];
      pages[i2].el.querySelectorAll('.bk-qr').forEach(function(qe){var rr=qe.getBoundingClientRect();qpos.push({k:qe.getAttribute('data-q'),x:Math.round((rr.left-pr0.left)*PX),y:Math.round((rr.top-pr0.top)*PX)});qe.style.backgroundImage='none'});
      var cv=await window.html2canvas(pages[i2].el,{scale:PX,backgroundColor:BG,logging:false,width:W,height:H,windowWidth:W,windowHeight:H,scrollX:0,scrollY:0,useCORS:true});
      var cx=cv.getContext('2d');cx.setTransform(1,0,0,1,0,0);cx.imageSmoothingEnabled=false;qpos.forEach(function(q){var qi=qimg[q.k];cx.drawImage(qi,q.x,q.y,qi.naturalWidth,qi.naturalHeight)});
      var jpg=cv.toDataURL('image/jpeg',0.9);var tc=document.createElement('canvas');tc.width=200;tc.height=Math.round(200*H/W);tc.getContext('2d').drawImage(cv,0,0,tc.width,tc.height);thumbs.push(tc.toDataURL('image/jpeg',0.6));imgs.push(jpg);cv.width=cv.height=0;
      if(i2>0)pdf.addPage([PW,PH],'portrait');
      pdf.addImage(jpg,'JPEG',0,0,PW,PH,undefined,'FAST');
      prog(0.27+0.73*(i2+1)/pages.length,'Sayfa '+(i2+1)+' / '+pages.length);
      await tick()
    }
    box.innerHTML='';
    return{blob:pdf.output('blob'),pages:pages.length,thumbs:thumbs,images:imgs,warnings:warn}
  }finally{box.remove();st.remove()}
}
window.KITAP={generate:generate,CATS:CATS,_parse:parseData,_css:buildCSS};
})();
