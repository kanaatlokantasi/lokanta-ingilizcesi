/* Lokanta Dövüşçüleri: oyun modülü (Sürüm 68). index.html içindeki window.LOKCTX ile çalışır. */
(function(){
'use strict';
var X=null,root=null,ST={},ADMIN=false,AC=null;
var NEED_SEC=3600,NEED_PCT=50,WIN=3,DRAW=1,PART=1,PER_C=0.1,MAX_PAIR_DAY=3,MAX_DAY=10,DUEL_MS=24*3600*1000;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function $(s,r){return (r||root).querySelector(s)}
function rnd(n){return Math.floor(Math.random()*n)}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=rnd(i+1),t=a[i];a[i]=a[j];a[j]=t}return a}
/* ---------- Karakterler ---------- */
var D=[
{n:'Jack',k:'Iron Pan',bg:'#ffe3b3',sk:'#e8b48a',hr:'#3b2a22',ou:'#d9342b',tr:'#ffffff',pa:'#2e3a59',st:'chef',ex:'mus',pr:'pan',an:'toss'},
{n:'Max',k:'Pide Master',bg:'#ffd9d9',sk:'#e3ad86',hr:'#1d1512',ou:'#f5f5f5',tr:'#f5f5f5',pa:'#2e3a59',st:'paper',ex:'mus',stripe:1,pr:'peel',an:'idle'},
{n:'Leo',k:'Kebab King',bg:'#ffd1c2',sk:'#d9a07a',hr:'#1d1512',ou:'#f08a24',tr:'#7a3a10',pa:'#3a2a22',st:'band',ex:'beard',pr:'skewer',an:'toss'},
{n:'Finn',k:'Chop Finn',bg:'#e7dfd6',sk:'#e0a77f',hr:'#241913',ou:'#f1f1f1',tr:'#ffffff',pa:'#2b2b30',st:'butch',ex:'beard',big:1,splat:1,pr:'leg',an:'throw',pl:'cleaver',pa2:'tilt'},
{n:'Sam',k:'Scoop Boss',bg:'#d8f0d0',sk:'#e8b48a',hr:'#14110f',ou:'#ffffff',tr:'#ffffff',pa:'#16161a',st:'sparse',ex:'',fat:1,sly:1,pr:'icecream',an:'wobi',pud:1},
{n:'Oscar',k:'Plate Breaker',bg:'#e2e6f0',sk:'#e9bf9c',hr:'#241913',ou:'#2f5fb8',tr:'#f4f4f4',pa:'#16161a',st:'messy',ex:'',gl:1,calm:1,pr:'plates',an:'wob'},
{n:'Zack',k:'Bubble Boss',bg:'#e6d9ff',sk:'#e9bf9c',hr:'#2a1d17',ou:'#efe6d2',tr:'#3b8ae0',pa:'#3a3f4a',st:'bandana',ex:'',thin:1,calm:1,bub:1,pr:'sponge',pl:'soap',pa2:'tilt',an:'scrub'},
{n:'Tom',k:'Gentleman Tom',bg:'#e3e8ff',sk:'#f0c4a0',hr:'#14110f',ou:'#ffffff',tr:'#e8edf3',pa:'#16161a',st:'slick',ex:'',tie:1,pr:'tray',an:'toss'},
{n:'Ray',k:'Big Ray',bg:'#ffe7d1',sk:'#d9a07a',hr:'#1d1512',ou:'#ffffff',tr:'#ffffff',pa:'#16161a',st:'chef',ex:'mus',sleeve:1,tat:1,knife:1},
{n:'Ben',k:'Flip Ben',bg:'#d9f7ff',sk:'#f0c4a0',hr:'#2a1d17',ou:'#ffffff',tr:'#1f1f24',pa:'#2b2b30',st:'quiff',ex:'',pr:'bottle',pl:'bottle2',an:'flip'},
{n:'Matthew',k:'Brick Matt',bg:'#f6e7c8',sk:'#eebd96',hr:'#241913',ou:'#ffffff',tr:'#f7f7f7',pa:'#15151a',st:'matt',ex:'',huge:1,calm:1,pr:'foodR',pl:'foodL',an:'teeter',pa2:'teeter2'},
{n:'Walt',k:'Tea Thunder',bg:'#dff4ea',sk:'#e8b48a',hr:'#4a3a30',ou:'#f3efe6',tr:'#2f4f3a',pa:'#2b2b30',st:'bald',ex:'mus',calm:1,pr:'teatray',pl:'kettle',an:'teeter',pa2:'tilt'}
];
var COLS=['#d9342b','#2f80ed','#12a58f','#7b4fd6','#ff7eb3','#f08a24','#ffffff'];
function stack(cols){var s='';for(var k=0;k<6;k++){var y=-4-k*9;s+='<ellipse cx="0" cy="'+y+'" rx="17" ry="3.6" fill="#fff" stroke="#9aa3ad" stroke-width="1"/><ellipse cx="0" cy="'+(y-3)+'" rx="10" ry="4.2" fill="'+cols[k]+'" stroke="rgba(0,0,0,.2)" stroke-width=".8"/><circle cx="'+(k%2?-4:4)+'" cy="'+(y-5)+'" r="1.7" fill="'+(k%3?'#3f9a3a':'#f5f1e0')+'"/>';}return s}
var TT='<ellipse cx="0" cy="-8" rx="22" ry="4.5" fill="#c9a24a" stroke="#8a6a1e" stroke-width="1"/><ellipse cx="0" cy="-9" rx="17" ry="2.6" fill="#e0bf68"/>';
[-15,-9,-3,3,9,15].forEach(function(x){TT+='<g transform="translate('+x+' 0)"><path d="M-2.8 -24 Q-4 -17 -2.2 -15 L-2.8 -9 H2.8 L2.2 -15 Q4 -17 2.8 -24Z" fill="#b83a1a" stroke="#7a2410" stroke-width=".7"/><rect x="-3" y="-24.6" width="6" height="2.4" fill="#f7efe0" opacity=".85"/></g>'});
var KT='<ellipse cx="0" cy="-8" rx="12" ry="9.5" fill="#c9ccd1" stroke="#7d838a" stroke-width="1.1"/><path d="M-10 -10 Q-19 -14 -17 -20" fill="none" stroke="#7d838a" stroke-width="2.4" stroke-linecap="round"/><path d="M11 -12 Q20 -8 12 0" fill="none" stroke="#6b4a2a" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="0" cy="-23" rx="8" ry="6.5" fill="#d6d9de" stroke="#7d838a" stroke-width="1.1"/><path d="M-6 -26 Q-12 -31 -10 -35" fill="none" stroke="#7d838a" stroke-width="2.2" stroke-linecap="round"/><circle cx="0" cy="-30" r="2.2" fill="#7d838a"/>';
var PL='';for(var q=0;q<7;q++){PL+='<ellipse cx="0" cy="'+(-3-q*4)+'" rx="15" ry="3.6" fill="#fff" stroke="#9aa3ad" stroke-width="1"/><ellipse cx="0" cy="'+(-4-q*4)+'" rx="9" ry="1.6" fill="#eef1f4"/>'}
var SC=['#ff9ec4','#fff1a8','#b6e3ff','#c9a7ff','#9be8b5','#ffb98a','#f6f0e8','#e86f6f','#a3d977'];
var IC='<polygon points="-8,-18 8,-18 0,3" fill="#d9a05b" stroke="#a8691f" stroke-width="1"/><line x1="-4" y1="-18" x2="2" y2="-4" stroke="#a8691f" stroke-width=".8"/><line x1="4" y1="-18" x2="-2" y2="-4" stroke="#a8691f" stroke-width=".8"/>';
for(var k=0;k<9;k++){IC+='<circle cx="'+(((k%2)?2.2:-2.2)+k*0.5)+'" cy="'+(-24-k*6.4)+'" r="'+(k<2?9:8)+'" fill="'+SC[k]+'" stroke="rgba(0,0,0,.18)" stroke-width="1"/>'}
IC+='<circle cx="4.5" cy="'+(-24-9*6.4-2)+'" r="3.4" fill="#d0202a"/>';
var P={
foodR:stack(['#f2e6c9','#a8561f','#5fae48','#d8362a','#f2b632','#8a4b2a']),foodL:stack(['#e8d29a','#c0392b','#7fc15a','#a8581c','#f4d9a0','#cf5a3c']),teatray:TT,kettle:KT,
pan:'<circle cx="0" cy="-14" r="11" fill="#555"/><rect x="-2" y="-4" width="4" height="10" fill="#3a3a3a"/>',
tray:'<ellipse cx="0" cy="-12" rx="16" ry="4" fill="#c9ccd1"/><rect x="-4" y="-22" width="8" height="9" rx="2" fill="#fff" stroke="#aaa"/>',
skewer:'<line x1="0" y1="2" x2="0" y2="-34" stroke="#9aa0a6" stroke-width="2"/><rect x="-5" y="-30" width="10" height="7" rx="3" fill="#b5532a"/><rect x="-5" y="-21" width="10" height="7" rx="3" fill="#c0392b"/><rect x="-5" y="-12" width="10" height="7" rx="3" fill="#b5532a"/>',
peel:'<rect x="-2" y="-62" width="4" height="68" fill="#a8743a" stroke="#7a5124" stroke-width=".8"/><rect x="-12" y="-80" width="24" height="20" rx="8" fill="#c68b4a" stroke="#7a5124" stroke-width="1"/><g class="toss"><path d="M-14 -86 Q0 -96 14 -86 Q0 -78 -14 -86Z" fill="#e3a548" stroke="#9a6a1e" stroke-width="1"/><ellipse cx="0" cy="-86" rx="7" ry="2" fill="#c0392b"/><circle cx="-3" cy="-86" r="1" fill="#2e9e5b"/></g>',
leg:'<ellipse cx="0" cy="-17" rx="11" ry="15" fill="#c0504d" stroke="#8b2f2c" stroke-width="1.2"/><ellipse cx="3" cy="-20" rx="4" ry="7" fill="#e07b78" opacity=".7"/><rect x="-2" y="-3" width="4" height="9" fill="#fff" stroke="#bbb"/><circle cx="-2.4" cy="7" r="2.6" fill="#fff" stroke="#bbb"/><circle cx="2.4" cy="7" r="2.6" fill="#fff" stroke="#bbb"/>',
cleaver:'<rect x="-2" y="-4" width="4" height="10" fill="#6b4226"/><rect x="-8" y="-24" width="16" height="20" rx="2" fill="#cfd5dc" stroke="#8a9199"/>',
icecream:IC,plates:PL,
sponge:'<rect x="-9" y="-13" width="18" height="12" rx="3" fill="#f4d24a" stroke="#b8941a"/><rect x="-9" y="-20" width="18" height="8" rx="3" fill="#2f9e5b" stroke="#1d7040"/><circle cx="-4" cy="-8" r="1.3" fill="#b8941a"/><circle cx="3" cy="-6" r="1.3" fill="#b8941a"/><circle cx="5" cy="-10" r="1" fill="#b8941a"/>',
soap:'<rect x="-5" y="-20" width="10" height="18" rx="3" fill="#35b6e8" stroke="#1e86ad"/><rect x="-2" y="-27" width="4" height="8" fill="#1e86ad"/><rect x="-2" y="-29" width="10" height="3" rx="1" fill="#1e86ad"/><circle cx="0" cy="-11" r="3" fill="#fff" opacity=".75"/>',
bottle:'<rect x="-4" y="-22" width="8" height="18" rx="3" fill="#2e9e5b"/><rect x="-2" y="-32" width="4" height="11" fill="#2e9e5b"/><rect x="-3" y="-34" width="6" height="3" fill="#d8c9a0"/>',
bottle2:'<rect x="-4" y="-22" width="8" height="18" rx="3" fill="#a8581c"/><rect x="-2" y="-32" width="4" height="11" fill="#a8581c"/><rect x="-3" y="-34" width="6" height="3" fill="#e5252a"/>'
};
function bub(x,y,r){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="rgba(255,255,255,.5)" stroke="#6bb8ee" stroke-width="1.2"/><circle cx="'+(x+r*.35)+'" cy="'+(y-r*.35)+'" r="'+(r*.28)+'" fill="#fff"/>'}
var FB=[[96,66,4,6,0],[106,56,3,-4,.5],[88,52,5,8,1.1],[24,62,4,-6,.3],[16,74,3,-3,.9],[34,50,5,-8,1.4]];
function bubbles(){var s='';FB.forEach(function(b){s+='<g class="fb" style="--bx:'+b[3]+'px;animation-delay:'+b[4]+'s">'+bub(b[0],b[1],b[2])+'</g>'});return s}
var DU=[[34,140,6,-16,0],[88,140,6,16,0],[46,143,5,-8,.1],[74,143,5,8,.1]];
function dust(){var s='';DU.forEach(function(a){s+='<g class="dust" style="--dx:'+a[3]+'px;animation-delay:'+a[4]+'s"><circle cx="'+a[0]+'" cy="'+a[1]+'" r="'+a[2]+'" fill="#d6cbbd"/></g>'});return s}
var RG='<g class="rage"><ellipse cx="60" cy="43" rx="19" ry="21" fill="#ff2a2a" opacity=".32"/><circle cx="52" cy="44" r="5.8" fill="#fff" stroke="#c4161c" stroke-width="1.4"/><circle cx="68" cy="44" r="5.8" fill="#fff" stroke="#c4161c" stroke-width="1.4"/><circle cx="51" cy="45" r="1.7" fill="#1a1210"/><circle cx="69" cy="43" r="1.7" fill="#1a1210"/><line x1="42" y1="33" x2="57" y2="41" stroke="#1a1210" stroke-width="4.2" stroke-linecap="round"/><line x1="78" y1="33" x2="63" y2="41" stroke="#1a1210" stroke-width="4.2" stroke-linecap="round"/><circle cx="45" cy="52" r="5" fill="#ff4d4d" opacity=".55"/><circle cx="75" cy="52" r="5" fill="#ff4d4d" opacity=".55"/><path d="M47 58 Q60 50 73 58 Q60 68 47 58Z" fill="#5a1010" stroke="#1a1210" stroke-width="1.4"/><path d="M50 56 L53 59 L56 55 L59 59 L62 55 L65 59 L68 55 L71 58" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><path d="M34 22 q-5 -6 0 -10 M86 22 q5 -6 0 -10" fill="none" stroke="#c4c9d0" stroke-width="2.4" stroke-linecap="round"/></g>';
function laugh(c){return '<g class="laugh"><circle cx="52" cy="44" r="5.6" fill="'+c.sk+'"/><circle cx="68" cy="44" r="5.6" fill="'+c.sk+'"/><path d="M46.5 45 Q52 38 57.5 45 M62.5 45 Q68 38 73.5 45" fill="none" stroke="#1a1210" stroke-width="2.6" stroke-linecap="round"/><path d="M46 36 Q52 32 58 36 M62 36 Q68 32 74 36" fill="none" stroke="#1a1210" stroke-width="2.4" stroke-linecap="round"/><path d="M46 51 Q60 74 74 51Z" fill="#5a1010" stroke="#1a1210" stroke-width="1.4" stroke-linejoin="round"/><path d="M48 52 H72" stroke="#fff" stroke-width="3.2"/><ellipse cx="60" cy="63" rx="6.5" ry="3.4" fill="#e8626b"/><path d="M41 47 q-3 6 0 9 q3 -3 0 -9Z M79 47 q3 6 0 9 q-3 -3 0 -9Z" fill="#6bb8ee"/></g>'}
function arm(c,x1,y1,x2,y2){
var w=c.huge?17:(c.fat?14:(c.big?13:(c.thin?8:11))),u=c.ou=='#ffffff'?'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="rgba(0,0,0,.2)" stroke-width="'+(w+2)+'" stroke-linecap="round"/>':'';
if(!c.sleeve)return u+'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c.ou+'" stroke-width="'+w+'" stroke-linecap="round"/>';
var mx=x1+(x2-x1)*.4,my=y1+(y2-y1)*.4;
var s='<line x1="'+x1+'" y1="'+y1+'" x2="'+mx+'" y2="'+my+'" stroke="rgba(0,0,0,.2)" stroke-width="14" stroke-linecap="round"/><line x1="'+x1+'" y1="'+y1+'" x2="'+mx+'" y2="'+my+'" stroke="'+c.ou+'" stroke-width="12" stroke-linecap="round"/><line x1="'+mx+'" y1="'+my+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c.sk+'" stroke-width="9" stroke-linecap="round"/>';
if(c.tat)s+='<line x1="'+mx+'" y1="'+my+'" x2="'+(x2-(x2-mx)*.15)+'" y2="'+(y2-(y2-my)*.15)+'" stroke="#2c4a8a" stroke-width="3" stroke-dasharray="3 2" opacity=".85"/>';
return s}
function chr(c,i){
var h=c.hr,f=c.fat,b=c.big,t=c.thin,H=c.huge,w=f||b,AL=H?[28,72,20,94]:(w?[36,70,28,90]:(t?[46,70,36,90]:[42,70,32,88])),AR=H?[92,72,100,94]:(w?[84,70,92,90]:(t?[74,70,84,90]:[78,70,88,88])),fr=H?10.5:(w?9:(t?6.5:8));
var s='<svg viewBox="0 0 120 150" role="img" aria-label="'+c.n+'"><ellipse cx="60" cy="143" rx="'+(H?42:(f?36:(b?33:(t?24:30))))+'" ry="5" fill="rgba(0,0,0,.16)"/><g'+(f?' transform="translate(60 143) scale(.88) translate(-60 -143)"':'')+'><g class="fg" style="animation-delay:'+(i*0.13)+'s">';
if(H)s+='<rect x="36" y="100" width="22" height="34" rx="8" fill="'+c.pa+'"/><rect x="62" y="100" width="22" height="34" rx="8" fill="'+c.pa+'"/><ellipse cx="46" cy="136" rx="15" ry="5.5" fill="#222"/><ellipse cx="74" cy="136" rx="15" ry="5.5" fill="#222"/>';
else if(w)s+='<rect x="42" y="98" width="16" height="36" rx="6" fill="'+c.pa+'"/><rect x="62" y="98" width="16" height="36" rx="6" fill="'+c.pa+'"/><ellipse cx="49" cy="136" rx="12" ry="5" fill="#222"/><ellipse cx="71" cy="136" rx="12" ry="5" fill="#222"/>';
else if(t)s+='<rect x="49" y="98" width="9" height="36" rx="4" fill="'+c.pa+'"/><rect x="62" y="98" width="9" height="36" rx="4" fill="'+c.pa+'"/><ellipse cx="52" cy="136" rx="9" ry="4.5" fill="#222"/><ellipse cx="68" cy="136" rx="9" ry="4.5" fill="#222"/>';
else s+='<rect x="44" y="98" width="14" height="36" rx="6" fill="'+c.pa+'"/><rect x="62" y="98" width="14" height="36" rx="6" fill="'+c.pa+'"/><ellipse cx="50" cy="136" rx="11" ry="5" fill="#222"/><ellipse cx="70" cy="136" rx="11" ry="5" fill="#222"/>';
if(H){s+='<path d="M24 68 Q24 56 38 56 H82 Q96 56 96 68 V108 Q96 128 78 128 H42 Q24 128 24 108Z" fill="'+c.ou+'" stroke="rgba(0,0,0,.24)"/><path d="M47 57 H73 L77 124 H43Z" fill="'+c.tr+'" stroke="rgba(0,0,0,.18)"/><path d="M47 57 L60 74 L47 84Z M73 57 L60 74 L73 84Z" fill="#fff" stroke="rgba(0,0,0,.25)"/><path d="M60 64 L55 70 L60 74 L65 70Z" fill="#111"/><path d="M60 74 L55 100 L60 110 L65 100Z" fill="#111"/><circle cx="44" cy="96" r="2" fill="#c8c8c8"/><circle cx="44" cy="110" r="2" fill="#c8c8c8"/>'}
else if(f){s+='<path d="M31 64 Q31 56 41 56 H79 Q89 56 89 64 V112 Q89 124 77 124 H43 Q31 124 31 112Z" fill="'+c.ou+'" stroke="rgba(0,0,0,.22)"/><line x1="60" y1="62" x2="60" y2="124" stroke="rgba(0,0,0,.25)"/><circle cx="55" cy="78" r="2" fill="#b9b9b9"/><circle cx="55" cy="94" r="2" fill="#b9b9b9"/><circle cx="55" cy="110" r="2" fill="#b9b9b9"/><path d="M52 56 L60 68 L68 56Z" fill="#e9eef3" stroke="rgba(0,0,0,.2)"/>'}
else if(b){s+='<rect x="33" y="58" width="54" height="48" rx="14" fill="'+c.ou+'" stroke="rgba(0,0,0,.2)"/><path d="M40 64 H80 L83 128 H37Z" fill="'+c.tr+'" stroke="rgba(0,0,0,.25)"/>';
if(c.splat)s+='<circle cx="50" cy="82" r="4.5" fill="#c9302c"/><circle cx="68" cy="98" r="5.5" fill="#c9302c"/><circle cx="54" cy="112" r="3.5" fill="#c9302c"/><path d="M60 72 q4 8 -1 14" fill="none" stroke="#c9302c" stroke-width="3" stroke-linecap="round"/><circle cx="72" cy="78" r="2.4" fill="#c9302c"/>'}
else if(t){s+='<rect x="55" y="56" width="10" height="10" fill="'+c.sk+'"/><rect x="44" y="60" width="32" height="44" rx="10" fill="'+c.ou+'" stroke="rgba(0,0,0,.18)"/><path d="M48 62 H72 L77 134 H43Z" fill="'+c.tr+'" stroke="rgba(0,0,0,.25)"/><path d="M49 64 L55 55 M71 64 L65 55" stroke="'+c.tr+'" stroke-width="3.4" stroke-linecap="round"/><rect x="52" y="92" width="16" height="13" rx="2" fill="rgba(0,0,0,.14)" stroke="rgba(0,0,0,.25)"/><path d="M46 88 L40 98 M74 88 L80 98" stroke="'+c.tr+'" stroke-width="3" stroke-linecap="round"/>'}
else{s+='<rect x="38" y="60" width="44" height="44" rx="12" fill="'+c.ou+'" stroke="rgba(0,0,0,.18)"/>';
if(c.stripe){s+='<path d="M43 62 H77 L79 118 H41Z" fill="#e23a3a" stroke="rgba(0,0,0,.25)"/>';[49,55,61,67,73].forEach(function(x){s+='<line x1="'+x+'" y1="64" x2="'+x+'" y2="116" stroke="#fff" stroke-width="3"/>'})}
else{s+='<rect x="47" y="64" width="26" height="34" rx="6" fill="'+c.tr+'" stroke="rgba(0,0,0,.15)"/>';
if(c.tie)s+='<path d="M54 64 L60 76 L66 64Z" fill="#fff"/><path d="M60 64 L56 70 L60 74 L64 70Z" fill="#b3162d"/><path d="M60 74 L57 92 L60 96 L63 92Z" fill="#b3162d"/>';
s+='<rect x="38" y="94" width="44" height="6" fill="'+c.pa+'"/>'}}
var pl=c.pl?'<g transform="translate('+AL[2]+' '+AL[3]+')"><g class="pw" style="--dpx:-18px;--dpr:-80deg"><g class="'+(c.pa2||'flip2')+'">'+P[c.pl]+'</g></g></g>':'';
var pr=c.pr?'<g transform="translate('+AR[2]+' '+AR[3]+')"><g class="pw" style="--dpx:18px;--dpr:80deg"><g class="'+c.an+'">'+P[c.pr]+'</g></g></g>':'';
var kn=c.knife?'<g transform="translate(88 88)"><g class="pw" style="--dpx:18px;--dpr:80deg"><g class="slash"><rect x="-3" y="-4" width="6" height="12" rx="2" fill="#5a3a22"/><path d="M-3 -4 L3 -4 L6 -50 L-1 -56Z" fill="#cfd5dc" stroke="#8a9199" stroke-width=".8"/></g></g></g>':'';
s+='<g class="fl">'+arm(c,AL[0],AL[1],AL[2],AL[3])+'<circle cx="'+AL[2]+'" cy="'+AL[3]+'" r="'+fr+'" fill="'+c.sk+'"/>'+(t?'':'<rect x="'+(AL[2]-6)+'" y="'+(AL[3]-8)+'" width="12" height="4" rx="2" fill="#e5252a"/>')+pl+'</g>';
s+='<g class="fr">'+arm(c,AR[0],AR[1],AR[2],AR[3])+'<circle cx="'+AR[2]+'" cy="'+AR[3]+'" r="'+fr+'" fill="'+c.sk+'"/>'+(t?'':'<rect x="'+(AR[2]-6)+'" y="'+(AR[3]-8)+'" width="12" height="4" rx="2" fill="#e5252a"/>')+pr+kn+'</g>';
if(H)s+='<ellipse cx="60" cy="63" rx="20" ry="8" fill="'+c.sk+'"/><ellipse cx="60" cy="43" rx="24" ry="22" fill="'+c.sk+'"/><circle cx="41" cy="52" r="6" fill="#ff8a7a" opacity=".35"/><circle cx="79" cy="52" r="6" fill="#ff8a7a" opacity=".35"/>';
else if(f)s+='<ellipse cx="60" cy="61" rx="17" ry="8" fill="'+c.sk+'"/><ellipse cx="60" cy="43" rx="23" ry="21" fill="'+c.sk+'"/>';
else if(t)s+='<ellipse cx="60" cy="42" rx="17" ry="21" fill="'+c.sk+'"/>';
else if(b)s+='<circle cx="60" cy="42" r="21.5" fill="'+c.sk+'"/>';
else s+='<circle cx="60" cy="42" r="20" fill="'+c.sk+'"/>';
var cap='<path d="M40 40 A20 20 0 0 1 80 40 Q60 29 40 40Z" fill="'+h+'"/>',st=c.st;
if(st=='bald')s+='<path d="M41 33 Q33 41 36 56 Q42 51 43 42Z" fill="'+h+'"/><path d="M79 33 Q87 41 84 56 Q78 51 77 42Z" fill="'+h+'"/><ellipse cx="52" cy="27" rx="7" ry="3" fill="#fff" opacity=".5" transform="rotate(-22 52 27)"/>';
if(st=='matt')s+='<path d="M36 42 A24 23 0 0 1 84 42 Q60 27 36 42Z" fill="'+h+'"/><ellipse cx="37" cy="46" rx="3.6" ry="7" fill="#b9b9c2"/><ellipse cx="83" cy="46" rx="3.6" ry="7" fill="#b9b9c2"/><path d="M40 62 Q50 68 60 68 Q70 68 80 62" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1.3"/>';
if(st=='chef')s+='<circle cx="47" cy="17" r="9" fill="#fff" stroke="rgba(0,0,0,.15)"/><circle cx="60" cy="11" r="11" fill="#fff" stroke="rgba(0,0,0,.15)"/><circle cx="73" cy="17" r="9" fill="#fff" stroke="rgba(0,0,0,.15)"/><rect x="43" y="22" width="34" height="9" rx="2" fill="#fff"/><rect x="43" y="27" width="34" height="4" fill="#e3e3e3"/>';
if(st=='slick')s+=cap;
if(st=='paper')s+=cap+'<path d="M43 32 L46 12 L60 19 L74 12 L77 32Z" fill="#fff" stroke="rgba(0,0,0,.25)"/><path d="M46 12 L60 19 L74 12" fill="none" stroke="rgba(0,0,0,.2)"/><rect x="43" y="29" width="34" height="4" fill="#e3e3e3"/>';
if(st=='butch')s+=cap+'<path d="M38 35 Q60 17 82 35 L82 39 Q60 31 38 39Z" fill="#fff" stroke="rgba(0,0,0,.25)"/><circle cx="60" cy="23" r="2" fill="#ddd"/>';
if(st=='bandana')s+='<ellipse cx="43" cy="44" rx="3" ry="6" fill="'+h+'"/><ellipse cx="77" cy="44" rx="3" ry="6" fill="'+h+'"/><path d="M42 38 A18 20 0 0 1 78 38 Q60 29 42 38Z" fill="#e5483a"/><rect x="42" y="32" width="36" height="7" rx="3" fill="#e5483a" stroke="rgba(0,0,0,.2)"/><circle cx="48" cy="35.5" r="1.3" fill="#fff"/><circle cx="56" cy="35.5" r="1.3" fill="#fff"/><circle cx="64" cy="35.5" r="1.3" fill="#fff"/><circle cx="72" cy="35.5" r="1.3" fill="#fff"/><path d="M78 35 L91 28 L89 41Z" fill="#e5483a"/><path d="M78 38 L93 40 L86 49Z" fill="#c93a2e"/>';
if(st=='sparse')s+='<ellipse cx="38" cy="44" rx="5" ry="10" fill="'+h+'"/><ellipse cx="82" cy="44" rx="5" ry="10" fill="'+h+'"/><path d="M45 28 Q50 22 56 26 M58 24 Q63 19 69 24 M70 27 Q74 24 78 30 M52 30 Q58 27 63 30" fill="none" stroke="'+h+'" stroke-width="1.6" stroke-linecap="round"/>';
if(st=='messy')s+=cap+'<path d="M40 36 L38 26 L46 30 L48 18 L56 28 L62 16 L68 28 L76 20 L76 32 L82 30 L80 40 Q60 30 40 36Z" fill="'+h+'"/>';
if(st=='quiff')s+=cap+'<path d="M44 28 Q56 6 82 22 Q70 22 66 30 Q56 24 44 30Z" fill="'+h+'"/>';
if(st=='band')s+='<path d="M40 38 L44 20 L52 30 L58 16 L64 30 L72 18 L76 30 L80 38 Q60 28 40 38Z" fill="'+h+'"/><rect x="40" y="32" width="40" height="6" rx="2" fill="#e5252a"/><path d="M40 34 L27 43 L32 47 L42 39Z" fill="#e5252a"/>';
var bc='#1a1210',by=c.calm?[38,39.5]:[37,41],bw=(H||st=='bald')?3.6:2.8,bcol=(st=='bald')?h:bc;
if(c.sly){s+='<path d="M47 45 Q52 41 57 45" fill="none" stroke="#1a1210" stroke-width="2.4" stroke-linecap="round"/><path d="M63 45 Q68 41 73 45" fill="none" stroke="#1a1210" stroke-width="2.4" stroke-linecap="round"/><circle cx="52" cy="45.5" r="1.8" fill="#1a1210"/><circle cx="68" cy="45.5" r="1.8" fill="#1a1210"/><path d="M45 38 Q51 34 57 38" fill="none" stroke="#1a1210" stroke-width="2.6" stroke-linecap="round"/><line x1="63" y1="40" x2="75" y2="37" stroke="#1a1210" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="60" cy="50" rx="3.6" ry="3" fill="#d79a74"/>'}
else s+='<ellipse cx="52" cy="44" rx="2.8" ry="3.3" fill="#1a1210"/><ellipse cx="68" cy="44" rx="2.8" ry="3.3" fill="#1a1210"/><line x1="46" y1="'+by[0]+'" x2="56" y2="'+by[1]+'" stroke="'+bcol+'" stroke-width="'+bw+'" stroke-linecap="round"/><line x1="74" y1="'+by[0]+'" x2="64" y2="'+by[1]+'" stroke="'+bcol+'" stroke-width="'+bw+'" stroke-linecap="round"/>';
if(t)s+='<path d="M46 50 Q49 56 53 57 M74 50 Q71 56 67 57" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.5" stroke-linecap="round"/>';
if(c.gl)s+='<circle cx="52" cy="44" r="6.5" fill="rgba(255,255,255,.25)" stroke="#1c1c22" stroke-width="1.8"/><circle cx="68" cy="44" r="6.5" fill="rgba(255,255,255,.25)" stroke="#1c1c22" stroke-width="1.8"/><line x1="58.5" y1="44" x2="61.5" y2="44" stroke="#1c1c22" stroke-width="1.8"/>';
if(c.ex=='mus')s+='<path d="M47 53 Q53 46 60 50 Q67 46 73 53 Q66 56 60 53 Q54 56 47 53Z" fill="'+h+'"/>';
else if(c.ex=='beard')s+='<path d="M41 48 Q60 76 79 48 Q60 58 41 48Z" fill="'+h+'"/>';
else if(c.sly)s+='<path d="M46 53 Q60 68 76 50 Q61 58 46 53Z" fill="#fff" stroke="#1a1210" stroke-width="1.6" stroke-linejoin="round"/>';
else s+='<path d="M52 54 Q60 60 68 54" fill="none" stroke="#1a1210" stroke-width="2.2" stroke-linecap="round"/>';
s+=RG+laugh(c);
if(c.crown)s+='<g transform="translate(0 '+(st=='chef'||st=='paper'?-16:-6)+')"><path d="M46 20 L50 6 L56 14 L60 2 L64 14 L70 6 L74 20Z" fill="#ffc83d" stroke="#d99a00" stroke-width="1.5"/></g>';
if(c.bub)s+=bubbles();
s+='<text class="argh" x="100" y="22" font-size="16" font-weight="500" fill="#d0202a" text-anchor="middle">ARGH!</text><text class="haha" x="100" y="22" font-size="15" font-weight="500" fill="#e8590c" text-anchor="middle">HA HA HA!</text></g>'+dust();
return s+'</g></svg>'}
function avSvg(i,col,crown,seed){var c=JSON.parse(JSON.stringify(D[i%D.length]||D[0]));if(col){if(c.thin)c.tr=col;else c.ou=col}if(crown)c.crown=1;return chr(c,seed||i)}
function avBox(i,col,cls,crown){var c=D[i%D.length]||D[0];return '<div class="gm-av '+(cls||'')+'" style="background:'+c.bg+'">'+avSvg(i,col,crown)+'</div>'}
function avName(i){var c=D[i%D.length]||D[0];return c.n+' "'+c.k+'"'}
/* ---------- Görünüm ---------- */
var CSS='.gm{max-width:640px;margin:0 auto;padding:6px 0 30px;color:#2b2320}.gm *{box-sizing:border-box}.gm button{font-family:inherit}'
+'.gm-ph{border-radius:20px;overflow:hidden;background:#f4efff;border:2px solid #4b2a8a;margin:8px 0}'
+'.gm-hd{background:linear-gradient(135deg,#4b2a8a,#8a3fd1);color:#fff;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:8px}'
+'.gm-hd b{font-size:17px;font-weight:700}.gm-hd span,.gm-hd button{font-size:13px;color:#fff;background:rgba(255,255,255,.18);border:0;border-radius:10px;padding:6px 10px;cursor:pointer}'
+'.gm-bd{padding:12px}.gm-btn{display:block;width:100%;text-align:center;background:#ff7a1a;color:#fff;border:0;border-radius:12px;padding:12px;font-size:16px;font-weight:700;margin-top:10px;cursor:pointer}'
+'.gm-btn.g{background:#12a58f}.gm-btn.p{background:#8a3fd1}.gm-btn.r{background:#e5252a}.gm-btn.o{background:#fff;color:#4b2a8a;border:2px solid #4b2a8a}'
+'.gm-card{background:#fff;border-radius:14px;padding:8px 10px;margin-bottom:8px;display:flex;align-items:center;gap:10px;border:2px solid #e6dcff;color:#2b2320}'
+'.gm-av{width:56px;flex:none;border-radius:12px;padding:4px 2px 0;overflow:visible}.gm-av svg,.gm-big svg,.gm-sm svg,.gm-vs svg{width:100%;height:auto;display:block;overflow:visible}'
+'.gm-av.s{width:40px}.gm-nm{font-size:15px;font-weight:700;color:#2b2320}.gm-nk{font-size:12px;color:#6a5a52}.gm-mid{flex:1;min-width:0}'
+'.gm-pill{font-size:12px;border-radius:10px;padding:3px 8px;background:#ffe9d1;color:#9a4a00;display:inline-block;margin:3px 3px 0 0}.gm-pill.b{background:#dff4ea;color:#17603f}.gm-pill.r{background:#ffd9d9;color:#8a1c1c}'
+'.gm-mini{background:#ff7a1a;color:#fff;border:0;border-radius:10px;padding:8px 12px;font-size:14px;font-weight:700;cursor:pointer;white-space:nowrap}.gm-mini.g{background:#12a58f}.gm-mini.p{background:#8a3fd1}'
+'.gm-sec{font-size:14px;font-weight:700;color:#4b2a8a;margin:12px 0 6px}.gm-note{font-size:12px;color:#6a5a52;margin:8px 0 0;text-align:center;line-height:1.5}'
+'.gm-st{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}.gm-st div{background:#fff;border:2px solid #e6dcff;border-radius:12px;padding:8px;text-align:center;font-size:12px;color:#6a5a52}.gm-st b{display:block;font-size:18px;color:#2b2320}'
+'.gm-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.gm-sm{border-radius:10px;padding:4px 2px 2px;text-align:center;border:3px solid transparent;font-size:11px;color:#2b2320;cursor:pointer;position:relative}.gm-sm.sel{border-color:#4b2a8a}.gm-sm.tk{opacity:.35;filter:grayscale(.7);cursor:not-allowed}.gm-sm .lk{display:block;font-size:10px;color:#9a1c1c;font-weight:700}'
+'.gm-big{width:150px;margin:0 auto;border-radius:16px;padding:14px 6px 0}.gm-sw{width:28px;height:28px;border-radius:50%;border:2px solid #4b2a8a;padding:0;cursor:pointer}'
+'.gm-bar{display:flex;gap:4px;margin:8px 0}.gm-bar i{flex:1;height:8px;border-radius:4px;background:#d9ccf5}.gm-bar i.ok{background:#3fb950}.gm-bar i.no{background:#e5252a}.gm-bar i.cur{background:#ff7a1a}'
+'.gm-pic{height:170px;border-radius:14px;background:#fff;display:flex;align-items:center;justify-content:center;margin:8px 0;overflow:hidden;border:2px solid #e6dcff}.gm-pic img{max-width:100%;max-height:100%;object-fit:contain}.gm-pic .e{font-size:84px;line-height:1}'
+'.gm-opt{display:block;width:100%;text-align:left;border-radius:12px;border:2px solid #d9ccf5;background:#fff;color:#2b2320;padding:13px 14px;font-size:18px;font-weight:700;margin-bottom:8px;cursor:pointer}.gm-opt.ok{background:#d6f5de;border-color:#3fb950}.gm-opt.no{background:#ffd9d9;border-color:#e5252a}'
+'.gm-og{display:grid;grid-template-columns:1fr 1fr;gap:8px}.gm-oi{border-radius:12px;border:3px solid #d9ccf5;background:#fff;height:120px;display:flex;align-items:center;justify-content:center;cursor:pointer;overflow:hidden;padding:0}.gm-oi img{max-width:100%;max-height:100%}.gm-oi .e{font-size:54px}.gm-oi.ok{border-color:#3fb950;background:#d6f5de}.gm-oi.no{border-color:#e5252a;background:#ffd9d9}'
+'.gm-top{display:flex;justify-content:space-between;align-items:center;font-size:14px;font-weight:700;color:#4b2a8a}.gm-tm{height:10px;border-radius:5px;background:#d9ccf5;overflow:hidden;margin:6px 0}.gm-tm i{display:block;height:100%;background:#ff7a1a;width:100%}'
+'.gm-vs{display:grid;grid-template-columns:1fr 34px 1fr;align-items:end;border-radius:14px;background:linear-gradient(#ffe3b3,#ffc98a);padding:16px 6px 6px}.gm-vs .x{font-size:20px;font-weight:700;color:#c4161c;text-align:center;padding-bottom:40px}'
+'.gm-hp{height:10px;border-radius:5px;background:#fff;overflow:hidden;margin:4px 0;border:1px solid #c9b8ef}.gm-hp i{display:block;height:100%;width:100%;background:#3fb950;transition:width .6s}'
+'.gm-sc{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.gm-sc div{background:#fff;border-radius:12px;padding:8px;text-align:center;font-size:13px;color:#2b2320;border:2px solid #e6dcff}.gm-sc b{display:block;font-size:20px}'
+'.gm-row{display:flex;align-items:center;gap:8px;background:#fff;border-radius:12px;padding:6px 10px;margin-bottom:6px;border:2px solid #e6dcff;color:#2b2320}.gm-row.me{border-color:#ff7a1a;background:#fff4e8}.gm-row .rk{width:22px;font-weight:700;font-size:15px;text-align:center}.gm-row .pt{font-weight:700;font-size:16px}'
+'.gm-days{display:flex;gap:5px;margin:8px 0 2px}.gm-days span{flex:1;text-align:center;font-size:11px;border-radius:8px;padding:5px 0;background:#e6dcff;color:#4b2a8a}.gm-days span.on{background:#ff7a1a;color:#fff}'
+'.gm-ng{display:grid;grid-template-columns:1fr 1fr;gap:8px}.gm-ng div{border-radius:12px;padding:12px;color:#fff;font-size:15px;font-weight:700;cursor:pointer}.gm-ng small{display:block;font-weight:400;font-size:12px;opacity:.95}.gm-ng .w{grid-column:1/3}'
+'.gm-lock{text-align:center;padding:18px 12px}.gm-lock .ic{font-size:48px}.gm-pg{height:12px;border-radius:6px;background:#e6dcff;overflow:hidden;margin:4px 0 10px}.gm-pg i{display:block;height:100%;background:#12a58f}'
+'.gm-mt{display:grid;grid-template-columns:1fr 1fr;gap:8px}.gm-mt button{border-radius:12px;border:3px solid #d9ccf5;background:#fff;min-height:84px;font-size:18px;font-weight:700;color:#2b2320;cursor:pointer;padding:4px;display:flex;align-items:center;justify-content:center}.gm-mt button img{max-width:100%;max-height:80px}.gm-mt button.sel{border-color:#ff7a1a;background:#fff4e8}.gm-mt button.done{border-color:#3fb950;background:#d6f5de;opacity:.5}.gm-mt button.bad{animation:gmsh .35s;border-color:#e5252a}'
+'@keyframes gmsh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}'
+'.gm .fg{animation:gmbob 1.1s ease-in-out infinite}@keyframes gmbob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}'
+'.gm .argh,.gm .haha,.gm .crm,.gm .dust,.gm .rage,.gm .laugh{opacity:0}.gm .toss,.gm .throw,.gm .flip,.gm .flip2,.gm .slash,.gm .wob,.gm .wobi,.gm .scrub,.gm .tilt,.gm .pw,.gm .fb{transform-box:fill-box;transform-origin:center}'
+'.gm .wob,.gm .wobi{transform-origin:50% 100%;animation:gmwob .7s ease-in-out infinite}.gm .wobi{animation-duration:1.1s}@keyframes gmwob{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}'
+'.gm .teeter,.gm .teeter2{transform-box:fill-box;transform-origin:50% 100%;animation:gmtw 1.3s ease-in-out infinite}.gm .teeter2{animation-delay:.35s}@keyframes gmtw{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}'
+'.gm .fb{opacity:0;animation:gmfl 3s ease-in infinite}@keyframes gmfl{0%{opacity:0;transform:translate(0,0) scale(.6)}15%{opacity:.95}100%{opacity:0;transform:translate(var(--bx),-70px) scale(1.15)}}'
+'.gm .win .fg{animation:gmdance .4s ease-in-out infinite}.gm .win .fl{transform:translate(-4px,-30px)}.gm .win .fr{transform:translate(4px,-30px)}@keyframes gmdance{0%,100%{transform:translateY(0) rotate(-6deg)}25%{transform:translateY(-8px) rotate(2deg)}50%{transform:translateY(-14px) rotate(6deg)}75%{transform:translateY(-6px) rotate(-2deg)}}'
+'.gm .win .laugh{opacity:1}.gm .win .haha{opacity:1;animation:gmpulse .4s ease-in-out infinite}'
+'.gm .lose .fg{animation:gmtant .5s ease-in-out infinite;transform-origin:60px 143px}@keyframes gmtant{0%,100%{transform:translateY(0) scale(1.07,.92)}18%{transform:translateY(-10px) scale(.96,1.05) rotate(-3deg)}40%{transform:translateY(-20px) scale(.95,1.07) rotate(3deg)}62%{transform:translateY(-8px) scale(1,1)}82%{transform:translateY(0) scale(1.1,.88)}}'
+'.gm .lose .wob,.gm .lose .wobi,.gm .lose .teeter,.gm .lose .teeter2{animation:none}.gm .lose .pw{animation:gmdrop .9s ease-in forwards}@keyframes gmdrop{0%{transform:translate(0,0) rotate(0)}60%{transform:translate(var(--dpx),46px) rotate(var(--dpr))}100%{transform:translate(var(--dpx),46px) rotate(var(--dpr))}}'
+'.gm .lose .dust{animation:gmdust .5s ease-out infinite}@keyframes gmdust{0%,62%{opacity:0;transform:scale(.3) translate(0,0)}72%{opacity:.9}100%{opacity:0;transform:scale(1.9) translate(var(--dx),-10px)}}'
+'.gm .lose .rage{opacity:1;animation:gmjit .12s linear infinite}@keyframes gmjit{0%{transform:translate(0,0)}25%{transform:translate(1.2px,-1px)}50%{transform:translate(-1.2px,1px)}75%{transform:translate(1px,1.2px)}}'
+'.gm .lose .argh{opacity:1;animation:gmpulse .5s ease-in-out infinite}@keyframes gmpulse{0%,100%{transform:scale(1) rotate(-4deg)}50%{transform:scale(1.2) rotate(4deg)}}'
+'.gm-vs .argh,.gm-vs .haha{display:none}.gm-vs>div{position:relative}.gm-say{position:absolute;top:18px;left:0;right:0;text-align:center;font-size:17px;font-weight:800;pointer-events:none;z-index:2}.gm-say.w{color:#e8590c;animation:gmpulse .4s ease-in-out infinite}.gm-say.l{color:#d0202a;animation:gmpulse .5s ease-in-out infinite}'
+'@media (prefers-reduced-motion:reduce){.gm .fg,.gm .wob,.gm .wobi,.gm .teeter,.gm .teeter2{animation:none}}';
/* ---------- Ses efektleri (tarayıcıda üretilir, ses dosyası yok) ---------- */
function ac(){try{if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C()}if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
function muted(){try{return localStorage.getItem('lokGameMute')==='1'}catch(e){return false}}
function noise(a,sec){var b=a.createBuffer(1,Math.max(1,Math.floor(a.sampleRate*sec)),a.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
function voice(a,t0,f1,f2,dur,vol,fm1,fm2){var o=a.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f1,t0);o.frequency.exponentialRampToValueAtTime(f2,t0+dur);
var b1=a.createBiquadFilter();b1.type='bandpass';b1.frequency.value=fm1;b1.Q.value=4;var b2=a.createBiquadFilter();b2.type='bandpass';b2.frequency.value=fm2;b2.Q.value=5;var g=a.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+0.06);g.gain.setValueAtTime(vol,t0+dur-0.1);g.gain.linearRampToValueAtTime(0,t0+dur);
o.connect(b1);o.connect(b2);b1.connect(g);b2.connect(g);g.connect(a.destination);o.start(t0);o.stop(t0+dur+0.05)}
function sfxWin(){if(muted())return;var a=ac();if(!a)return;var t0=a.currentTime;
var s=a.createBufferSource();s.buffer=noise(a,3.8);var bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2200;bp.Q.value=.5;var g=a.createGain();g.gain.setValueAtTime(0,t0);
for(var i=0;i<76;i++){var tt=t0+.2+i*.045;g.gain.linearRampToValueAtTime(.18+Math.random()*.3,tt+.008);g.gain.linearRampToValueAtTime(.03+Math.random()*.08,tt+.035)}g.gain.linearRampToValueAtTime(0,t0+3.8);
s.connect(bp);bp.connect(g);g.connect(a.destination);s.start(t0);
[[0,220,330],[.45,262,392],[.9,330,523]].forEach(function(n){voice(a,t0+n[0],n[1],n[2],.55,.22,800,1250);voice(a,t0+n[0]+.02,n[1]*1.5,n[2]*1.5,.55,.1,700,1100)})}
function sfxLose(){if(muted())return;var a=ac();if(!a)return;var t0=a.currentTime;voice(a,t0,420,90,.9,.3,700,1100);var s=a.createBufferSource();s.buffer=noise(a,.5);var bp=a.createBiquadFilter();bp.type='lowpass';bp.frequency.value=900;var g=a.createGain();g.gain.setValueAtTime(.25,t0);g.gain.linearRampToValueAtTime(0,t0+.5);s.connect(bp);bp.connect(g);g.connect(a.destination);s.start(t0)}
function blip(f,d,v){if(muted())return;var a=ac();if(!a)return;var t0=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(v||.12,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(g);g.connect(a.destination);o.start(t0);o.stop(t0+d)}
function sfxOk(){blip(660,.12);setTimeout(function(){blip(880,.16)},90)}function sfxBad(){blip(180,.25,.15)}
/* ---------- Yerel kayıt ---------- */
function loadST(){try{ST=JSON.parse(localStorage.getItem('lokGame')||'{}')||{}}catch(e){ST={}}if(!ST.seen)ST.seen={};if(!ST.wrong)ST.wrong={};if(!ST.claimed)ST.claimed={}}
function saveST(){try{localStorage.setItem('lokGame',JSON.stringify(ST))}catch(e){}}
function dayKey(d){d=d||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function weekKey(d){d=d||new Date();var x=new Date(d.getFullYear(),d.getMonth(),d.getDate());var wd=(x.getDay()+6)%7;x.setDate(x.getDate()-wd);return dayKey(x)}
function myId(){return X.devId()}
function myName(){return String(X.name()||'').trim()||'Öğrenci'}
function isAdmin(){try{return localStorage.getItem('lokAdminDev')==='1'}catch(e){return false}}
/* ---------- Veritabanı ---------- */
var FV=null;
function db(){return X.db().then(function(d){FV=window.firebase&&firebase.firestore&&firebase.firestore.FieldValue;return d})}
function inc(n){return FV?FV.increment(n):n}
function stamp(){return FV?FV.serverTimestamp():Date.now()}
function play(a){return db().then(function(d){return d.collection('players').doc(myId()).set(a,{merge:true})})}
function bumpStreak(){var today=dayKey(),y=new Date();y.setDate(y.getDate()-1);if(ST.lastDay===today)return;ST.streak=(ST.lastDay===dayKey(y))?(ST.streak||0)+1:1;ST.lastDay=today;saveST()}
/* ---------- Kelime havuzu ve sorular ---------- */
var POOL=null,STUDIED=null;
function pool(){if(POOL)return POOL;POOL={};var seen={};(X.S||[]).forEach(function(sec){if(!sec||sec.cat==='sohbet')return;(sec.items||[]).forEach(function(it){
if(!it||typeof it[0]!=='string'||typeof it[1]!=='string'||typeof it[2]!=='string')return;if(!it[2]||it[2].length>26||it[1].length>30||it[0].length>30)return;if(seen[it[0]])return;seen[it[0]]=1;
var ik=X.imgKey?X.imgKey(it):'';var im=(typeof it[6]==='string'&&it[6])?it[6]:((ik&&X.IMG&&X.IMG[ik])?X.IMG[ik]:'');if(!im)return;/* yalnızca uygulamada tanımlı gerçek fotoğrafı olan kelimeler; emoji/ikon atanmaz */POOL[it[0]]={tr:it[0],en:it[1],ok:it[2],emo:'',img:im,it:it}})});return POOL}
function studiedKeys(words){var P=pool(),o={};Object.keys(words||{}).forEach(function(k){var p=k.indexOf('|'),tr=p>-1?k.slice(p+1):k;if(P[tr])o[tr]=1});return Object.keys(o)}
function pickWords(cand,n,avoid){var now=Date.now(),av={};(avoid||[]).forEach(function(k){av[k]=1});
var sc=cand.map(function(k){var s=ST.seen[k]||0,w=ST.wrong[k]||0,r=Math.random();var pri=(s===0&&!av[k])?0:1;if(av[k]&&s===0)pri=0.6;return{k:k,v:pri*1e15+s+r}});sc.sort(function(a,b){return a.v-b.v});
return sc.slice(0,n).map(function(x){return x.k})}
function markSeen(keys){var now=Date.now();keys.forEach(function(k){ST.seen[k]=now});var ks=Object.keys(ST.seen);if(ks.length>400){ks.sort(function(a,b){return ST.seen[a]-ST.seen[b]});ks.slice(0,ks.length-400).forEach(function(k){delete ST.seen[k]})}saveST()}
function opts(key,type,n){var P=pool(),all=Object.keys(P),c=P[key],out=[key],used={};used[type==='p'?c.ok:key]=1;var g=0;
while(out.length<n&&g++<400){var k=all[rnd(all.length)],p=P[k];if(k===key)continue;var id=type==='p'?p.ok:k;if(used[id])continue;if(type==='s'&&!p.img)continue;used[id]=1;out.push(k)}return shuf(out)}
function mkQ10(keys){return keys.map(function(k,i){var t=(i%2===0)?'p':'s';return{k:k,t:t,o:opts(k,t,4)}})}
function mkT60(keys){var out=[];for(var i=0;i<60;i++){var k=keys[i%keys.length];out.push({k:k,t:'p',o:opts(k,'p',4)})}return out}
function mkM6(keys){return{keys:keys,ord:shuf(keys)}}
/* ---------- Erişim kuralı ---------- */
function access(){return new Promise(function(res){
if(isAdmin())return res({ok:true,admin:true,studied:[]});
db().then(function(d){return d.collection('students').doc(myId()).get()}).then(function(s){var o=s.exists?s.data():{};var sec=o.totalSeconds||0,pct=o.bestPct||0,ga=o.gameAccess,ok;
if(ga==='deny')ok=false;else if(ga==='allow'||ST.ok)ok=true;else ok=(sec>=NEED_SEC&&pct>=NEED_PCT);
if(ok&&!ST.ok){ST.ok=1;saveST()}if(ga==='deny'&&ST.ok){delete ST.ok;saveST()}
res({ok:ok,sec:sec,pct:pct,deny:ga==='deny',studied:studiedKeys(o.words)})}).catch(function(){res({ok:!!ST.ok,sec:0,pct:0,err:1,studied:[]})})})}
/* ---------- Ekran yardımcıları ---------- */
var ACC=null,PL=null,MYD=[],timers=[],ticking={n:0};
function clearT(){timers.forEach(function(t){clearInterval(t);clearTimeout(t)});timers=[]}
function setT(fn,ms){var t=setTimeout(fn,ms);timers.push(t);return t}
function setI(fn,ms){var t=setInterval(fn,ms);timers.push(t);return t}
function html(h){clearT();root.innerHTML='<div class="gm">'+h+'</div>';try{window.scrollTo(0,root.getBoundingClientRect().top+window.scrollY-70)}catch(e){}}
function htmlKeep(h){root.innerHTML='<div class="gm">'+h+'</div>'}
function panel(title,right,body){return '<div class="gm-ph"><div class="gm-hd"><b>'+title+'</b>'+(right||'')+'</div><div class="gm-bd">'+body+'</div></div>'}
function on(sel,fn){var els=root.querySelectorAll(sel);Array.prototype.forEach.call(els,function(e){e.addEventListener('click',function(ev){fn(e,ev)})})}
function mp(){return {id:myId(),name:myName(),av:ST.av,col:ST.col||''}}
function picHTML(w,cls){if(w.img)return '<img src="'+esc(w.img)+'" alt="" decoding="async">';return ''}
function say(w){try{X.say(w.en,1)}catch(e){}}
/* ---------- Süre takibi: yalnızca oyun ekranı açık ve uygulama ön plandayken ---------- */
setInterval(function(){if(!root||root.hidden||document.visibilityState!=='visible'||isAdmin()||!ACC||!ACC.ok)return;ticking.n++;ticking.sec=(ticking.sec||0)+1;if(ticking.n>=60)flushSec()},1000);
function flushSec(){var n=ticking.n;if(n<=0)return;ticking.n=0;var o={gsec:inc(n),gdays:{}};o.gdays[dayKey()]=inc(n);o.name=myName();play(o).catch(function(){ticking.n+=n})}
document.addEventListener('visibilitychange',function(){if(document.visibilityState!=='visible')flushSec()});
/* ---------- Kayıt (yönetici görsün) ---------- */
function glog(type,kind,oppName,oppId,res,c,oc,ms,sec,wrong){if(isAdmin())return;db().then(function(d){return d.collection('glogs').add({did:myId(),name:myName().slice(0,60),at:stamp(),ty:type,kind:kind,on:String(oppName||'').slice(0,60),oid:oppId||'',r:res,c:c,oc:oc,ms:Math.round(ms||0),sec:Math.round(sec||0),w:(wrong||[]).slice(0,15)})}).catch(function(){})}
/* ---------- Profil ve lig verisi ---------- */
function syncProfile(){if(isAdmin()||!ACC||!ACC.ok||ST.av==null)return Promise.resolve();
var sn=Object.keys(ST.seen).sort(function(a,b){return ST.seen[a]-ST.seen[b]}).slice(-150);
return play({name:myName().slice(0,60),av:ST.av,col:ST.col||'',st:(ACC.studied||[]).slice(0,460),sn:sn,streak:ST.streak||0,lastDay:ST.lastDay||'',wk:{w:weekKey(),p:(ST.pts&&ST.pts.w===weekKey())?Math.round(ST.pts.p*10)/10:0},at:Date.now()}).catch(function(){})}
function players(force){if(PL&&!force&&Date.now()-PL.t<20000)return Promise.resolve(PL.list);
return db().then(function(d){return d.collection('players').get()}).then(function(s){var l=[];s.forEach(function(x){var o=x.data();o.id=x.id;l.push(o)});PL={t:Date.now(),list:l};return l}).catch(function(){return PL?PL.list:[]})}
function wkPts(p){return(p.wk&&p.wk.w===weekKey())?(p.wk.p||0):0}
function myDuels(){return db().then(function(d){return d.collection('duels').where('ids','array-contains',myId()).get()}).then(function(s){var l=[];s.forEach(function(x){var o=x.data();o.id=x.id;l.push(o)});l.sort(function(a,b){return(b.at||0)-(a.at||0)});MYD=l.slice(0,40);return MYD}).catch(function(){return MYD})}
function cmp(a,b){if(a.c!==b.c)return a.c>b.c?1:-1;if(a.ms!==b.ms)return a.ms<b.ms?1:-1;return 0}
function oppOf(d){return d.a.id===myId()?d.b:d.a}
function settle(d){/* Süre dolduysa ya da iki sonuç da varsa düelloyu kapat */
var me=myId(),o=oppOf(d),r=d.res||{},now=Date.now();if(d.st==='done'||d.st==='exp')return Promise.resolve(d);
var upd=null;if(r[me]&&r[o.id]){var x=cmp(r[me],r[o.id]);upd={st:'done',win:x>0?me:(x<0?o.id:'draw')}}
else if(now>d.exp){if(r[me]&&!r[o.id])upd={st:'exp',win:me};else if(r[o.id]&&!r[me])upd={st:'exp',win:o.id};else upd={st:'exp',win:'none'}}
if(!upd)return Promise.resolve(d);for(var k in upd)d[k]=upd[k];return db().then(function(dd){return dd.collection('duels').doc(d.id).update(upd)}).then(function(){return d}).catch(function(){return d})}
function dayState(){var t=dayKey();if(!ST.day||ST.day.d!==t)ST.day={d:t,n:0,per:{}};return ST.day}
function claim(d){/* biten düello için lig puanını bir kez ekle */
if(ST.claimed[d.id]||isAdmin())return 0;var me=myId(),o=oppOf(d),r=(d.res||{})[me];if(!r||d.win==='none'||!(d.st==='done'||d.st==='exp'))return 0;
ST.claimed[d.id]=1;var ks=Object.keys(ST.claimed);if(ks.length>200)delete ST.claimed[ks[0]];
var ds=dayState(),pts=0;if(ds.n<MAX_DAY&&(ds.per[o.id]||0)<MAX_PAIR_DAY){pts=(d.win===me?WIN:(d.win==='draw'?DRAW:0))+PART+(r.c||0)*PER_C;ds.n++;ds.per[o.id]=(ds.per[o.id]||0)+1}
var w=weekKey();if(!ST.pts||ST.pts.w!==w)ST.pts={w:w,p:0};ST.pts.p+=pts;saveST();var ot=(d.res||{})[o.id]||{c:0};glog(d.mode,'duel',o.name,o.id,d.win===me?'W':(d.win==='draw'?'D':'L'),r.c,ot.c,r.ms,r.sec,r.w);return pts}
function recVs(oid){var w=0,l=0,dr=0,me=myId();MYD.forEach(function(d){if(oppOf(d).id!==oid||!(d.st==='done'||d.st==='exp')||d.win==='none')return;if(d.win===me)w++;else if(d.win==='draw')dr++;else l++});return{w:w,l:l,d:dr}}
function modeName(m){return m==='q10'?'Düello (10 soru)':(m==='t60'?'Zamana karşı (60 sn)':'Eşleştirme')}
function left(ms){var h=Math.max(0,Math.floor(ms/3600000)),m=Math.max(0,Math.floor((ms%3600000)/60000));return h>0?h+' saat':m+' dk'}
/* ---------- Giriş ---------- */
function open(){loadST();html(panel('Lokanta Dövüşçüleri','','<div class="gm-note">Yükleniyor…</div>'));ADMIN=isAdmin();
access().then(function(a){ACC=a;setTabIcon(a.ok);if(!a.ok)return lockView();
if(ST.av==null)return picker(true);syncProfile();return home()})}
function setTabIcon(ok){try{var s=document.querySelector('#tabs [data-k="oyun"] span');if(s)s.textContent=ok?'🎮':'🔒'}catch(e){}}
function lockView(){var a=ACC,mins=Math.floor((a.sec||0)/60),pt=Math.min(100,Math.round(mins/(NEED_SEC/60)*100)),pc=Math.min(100,Math.round((a.pct||0)/NEED_PCT*100));
var body='<div class="gm-lock"><div class="ic">🔒</div><div class="gm-nm" style="font-size:18px;margin:6px 0">Oyun şimdilik kilitli</div><div class="gm-nk" style="margin-bottom:12px">'+(a.deny?'Yönetici şu an oyunu bu hesap için kapattı.':'Önce eğitimi çalış, sonra rakiplerinle yarış. İki şart tamamlanınca oyun açılır.')+'</div>'
+(a.deny?'':'<div style="text-align:left"><div class="gm-nm">Eğitim süresi: '+mins+' / '+(NEED_SEC/60)+' dk</div><div class="gm-pg"><i style="width:'+pt+'%"></i></div><div class="gm-nm">Mini Test en iyi sonuç: %'+(a.pct||0)+' / %'+NEED_PCT+'</div><div class="gm-pg"><i style="width:'+pc+'%"></i></div></div>')
+(a.err?'<div class="gm-note">Bağlantı kurulamadı, internete bağlanıp tekrar dene.</div>':'')+'<button class="gm-btn g" id="gmBack">Eğitime dön</button></div>';
html(panel('Lokanta Dövüşçüleri','',body));on('#gmBack',function(){X.show('sebze',true)})}
/* ---------- Avatar seçimi ---------- */
function picker(first,exclude,cb){var cur=(ST.av!=null)?ST.av:0,col=ST.col||'';if(cb&&ST.av==null)cur=0;var sel=cb?(exclude===0?1:0):cur,scol=col;
function draw(){var c=D[sel];var h='<div class="gm-big" style="background:'+c.bg+'">'+avSvg(sel,scol,false)+'</div><div style="text-align:center;margin-top:6px"><div class="gm-nm">'+c.n+'</div><div class="gm-nk">"'+c.k+'" · Gerçek adın ('+esc(myName())+') düellolarda ayrı görünür</div></div>';
h+='<div style="display:flex;gap:7px;justify-content:center;margin:10px 0;align-items:center;flex-wrap:wrap"><span class="gm-nk">Renk:</span>'+COLS.map(function(x){return '<button type="button" class="gm-sw" data-c="'+x+'" style="background:'+x+'" aria-label="Renk"></button>'}).join('')+'</div>';
h+='<div class="gm-grid">'+D.map(function(d,i){var tk=(exclude===i);return '<div class="gm-sm'+(i===sel?' sel':'')+(tk?' tk':'')+'" data-i="'+i+'" style="background:'+d.bg+'">'+avSvg(i,i===sel?scol:'',false,i)+d.n+(tk?'<span class="lk">rakibin</span>':'')+'</div>'}).join('')+'</div>';
h+='<button class="gm-btn g" id="gmOk">'+(cb?'Bu düello için bu karakter':'Bu karakter benim')+'</button>'+((first||cb)?'':'<button class="gm-btn o" id="gmCancel">Vazgeç</button>');
html(panel(cb?'Karakter değiştir':'Avatarını seç','',h));
on('.gm-sw',function(b){scol=b.dataset.c;draw()});on('.gm-sm',function(e){var i=+e.dataset.i;if(i===exclude)return;sel=i;draw()});
on('#gmOk',function(){if(cb)return cb(sel,scol);ST.av=sel;ST.col=scol;saveST();syncProfile();home()});on('#gmCancel',function(){home()})}
draw()}
/* ---------- Ana ekran ---------- */
function streakNow(){var y=new Date();y.setDate(y.getDate()-1);return(ST.lastDay===dayKey()||ST.lastDay===dayKey(y))?(ST.streak||0):0}
function home(){var me=mp();html(panel('Lokanta Dövüşçüleri','<button type="button" id="gmX">Eğitime dön</button>','<div class="gm-note">Yükleniyor…</div>'));on('#gmX',function(){X.show('sebze',true)});
var tasks=ADMIN?[Promise.resolve([]),Promise.resolve([])]:[myDuels().then(function(l){return Promise.all(l.map(settle))}),players(true)];
Promise.all(tasks).then(function(r){var ds=r[0],pl=r[1],got=0;ds.forEach(function(d){got+=claim(d)});if(got>0){syncProfile()}
var rank='-',wk=weekKey();if(!ADMIN){var ranked=pl.filter(function(p){return p.av!=null}).sort(function(a,b){return wkPts(b)-wkPts(a)});var ix=ranked.findIndex(function(p){return p.id===me.id});rank=ix>-1?(ix+1)+'.':'-'}
var h='';if(ADMIN)h+='<div class="gm-card" style="border-color:#ff7a1a;background:#fff4e8"><div class="gm-nk">Yönetici test modu: oyun kilidi aranmaz, sadece bilgisayara karşı oynanır. Kayıt, puan ve süre tutulmaz.</div></div>';
h+='<div class="gm-card">'+avBox(me.av,me.col)+'<div class="gm-mid"><div class="gm-nm">'+esc(me.name)+'</div><div class="gm-nk">'+esc(avName(me.av))+'</div></div><button class="gm-mini p" id="gmAv">Karakterim</button></div>';
h+='<div class="gm-st"><div><b>'+streakNow()+' gün</b>Günlük seri</div><div><b>'+rank+' sıra</b>Haftalık lig · '+Math.round(((ST.pts&&ST.pts.w===wk)?ST.pts.p:0)*10)/10+' puan</div></div>';
var act=ds.filter(function(d){return d.st==='open'||(d.st==='done'||d.st==='exp')&&d.win!=='none'&&!ST['v'+d.id]}).slice(0,8);
h+='<div class="gm-sec">Oyunlar</div>';if(!act.length)h+='<div class="gm-note">Henüz devam eden oyun yok. Aşağıdan yeni bir oyun başlat.</div>';
act.forEach(function(d){var o=oppOf(d),r=d.res||{},now=Date.now(),txt,btn;
if(d.st==='open'&&!r[me.id]){txt='Sıra sende · '+left(d.exp-now)+' kaldı';btn='<button class="gm-mini" data-do="'+d.id+'">Oyna</button>'}
else if(d.st==='open'){txt='Rakip bekleniyor · '+left(d.exp-now)+' kaldı';btn='<button class="gm-mini g" data-wa="'+d.id+'">Hatırlat</button>'}
else{var wn=d.win===me.id?'kazandın':(d.win==='draw'?'berabere':'kaybettin');txt='Sonuç hazır · '+wn;btn='<button class="gm-mini g" data-rs="'+d.id+'">Gör</button>'}
h+='<div class="gm-card">'+avBox(o.av,o.col,'s')+'<div class="gm-mid"><div class="gm-nm">'+esc(o.name)+'</div><div class="gm-nk">'+modeName(d.mode)+' · '+txt+'</div></div>'+btn+'</div>'});
h+='<div class="gm-sec">Yeni oyun başlat</div><div class="gm-ng"><div style="background:#ff7a1a" data-g="q10">Düello<small>10 soru, 24 saat</small></div><div style="background:#e5252a" data-g="t60">Zamana karşı<small>60 saniye</small></div><div class="w" style="background:#12a58f" data-g="m6">Kelime-fotoğraf eşleştirme<small>6 fotoğraf, 6 okunuş</small></div></div>';
h+='<div style="display:flex;gap:8px;margin-top:10px"><button class="gm-btn o" style="margin:0" id="gmLg">Haftalık lig</button><button class="gm-btn o" style="margin:0" id="gmSn">Ses: '+(muted()?'kapalı':'açık')+'</button></div>';
html(panel('Lokanta Dövüşçüleri','<button type="button" id="gmX">Eğitime dön</button>',h));
on('#gmX',function(){X.show('sebze',true)});on('#gmAv',function(){picker(false)});on('#gmLg',function(){league()});
on('#gmSn',function(){try{localStorage.setItem('lokGameMute',muted()?'0':'1')}catch(e){}home()});
on('[data-g]',function(e){chooseOpp(e.dataset.g)});
on('[data-do]',function(e){var d=MYD.filter(function(x){return x.id===e.dataset.do})[0];if(d)playDuel(d)});
on('[data-rs]',function(e){var d=MYD.filter(function(x){return x.id===e.dataset.rs})[0];if(d){ST['v'+d.id]=1;saveST();showDuelResult(d)}});
on('[data-wa]',function(e){var d=MYD.filter(function(x){return x.id===e.dataset.wa})[0];if(!d)return;var o=oppOf(d);window.open('https://wa.me/?text='+encodeURIComponent('Lokanta Dövüşçüleri: '+o.name+', düellon seni bekliyor! Süre dolmadan oyna: '+location.href.split('#')[0]),'_blank')})})}
/* ---------- Rakip seçimi ---------- */
function chooseOpp(mode){var h='<div class="gm-sec" style="margin-top:0">'+modeName(mode)+': kiminle oynayacaksın?</div>';
var rows='<div class="gm-note">Yükleniyor…</div>';html(panel('Rakip seç','<button type="button" id="gmB">Geri</button>',h+rows));on('#gmB',function(){home()});
(ADMIN?Promise.resolve([]):players(true)).then(function(pl){var me=myId();var list=pl.filter(function(p){return p.id!==me&&p.av!=null&&(p.name||'').length>0}).sort(function(a,b){return(b.at||0)-(a.at||0)});
var open={};MYD.forEach(function(d){if(d.st==='open'&&d.mode===mode)open[oppOf(d).id]=1});
var b=h;list.forEach(function(p){var rc=recVs(p.id);var same=(p.av===ST.av);var busy=open[p.id];
b+='<div class="gm-card">'+avBox(p.av,p.col)+'<div class="gm-mid"><div class="gm-nm">'+esc(p.name)+'</div><div class="gm-nk">'+esc(avName(p.av))+'</div><span class="gm-pill">Senle: '+rc.w+' - '+rc.l+'</span>'+(p.streak?'<span class="gm-pill b">'+p.streak+' gün seri</span>':'')+(same?'<span class="gm-pill r">aynı karakter</span>':'')+'</div>'+(busy?'<span class="gm-nk">Açık oyun var</span>':'<button class="gm-mini" data-p="'+esc(p.id)+'">Meydan oku</button>')+'</div>'});
if(!list.length&&!ADMIN)b+='<div class="gm-note">Henüz oyunu açan başka kişi yok. Bilgisayara karşı antrenman yapabilirsin.</div>';
b+='<div class="gm-sec">Bilgisayara karşı (puan yok, seri ve antrenman)</div><div class="gm-ng"><div style="background:#12a58f" data-b="0">Kolay</div><div style="background:#8a3fd1" data-b="1">Orta</div><div class="w" style="background:#e5252a" data-b="2">Zor</div></div>';
html(panel('Rakip seç','<button type="button" id="gmB">Geri</button>',b));on('#gmB',function(){home()});
on('[data-b]',function(e){startBot(mode,+e.dataset.b)});
on('[data-p]',function(e){var p=list.filter(function(x){return x.id===e.dataset.p})[0];if(p)startDuel(mode,p)})})}
/* ---------- Oyun başlatma ---------- */
function keysOf(mode,spec){var o={};(mode==='m6'?spec.keys:spec.map(function(q){return q.k})).forEach(function(k){o[k]=1});return Object.keys(o)}
function nWords(mode){return mode==='q10'?10:(mode==='t60'?30:6)}
function mkSpec(mode,keys){return mode==='q10'?mkQ10(keys):(mode==='t60'?mkT60(keys):mkM6(keys))}
function msg(title,text,btn){html(panel(title,'<button type="button" id="gmB">Geri</button>','<div class="gm-lock"><div class="ic">🍽️</div><div class="gm-nk" style="font-size:14px;margin:8px 0">'+text+'</div></div>'));on('#gmB',function(){home()})}
function startDuel(mode,opp){var me=myId(),need=(mode==='m6'?6:10);
function go(av,col){var set={};(opp.st||[]).forEach(function(k){set[k]=1});var cand=(ACC.studied||[]).filter(function(k){return set[k]});
if(cand.length<need)return msg('Ortak kelime az','Bu rakiple henüz yeterli ortak kelime yok. İkiniz de eğitimde biraz daha kelime dinleyince düello açılır. Bu arada bilgisayara karşı antrenman yapabilirsin.');
var keys=pickWords(cand,nWords(mode),opp.sn||[]),spec=mkSpec(mode,keys),id='d'+Date.now().toString(36)+rnd(46656).toString(36),now=Date.now();
var doc={ids:[me,opp.id],a:{id:me,name:myName().slice(0,60),av:av,col:col||''},b:{id:opp.id,name:String(opp.name||'').slice(0,60),av:opp.av,col:opp.col||''},mode:mode,q:spec,at:now,exp:now+DUEL_MS,st:'open',res:{},win:''};
html(panel('Düello','','<div class="gm-note">Düello hazırlanıyor…</div>'));
db().then(function(d){return d.collection('duels').doc(id).set(doc)}).then(function(){doc.id=id;MYD.unshift(doc);playDuel(doc)}).catch(function(){msg('Kurulamadı','Düello kurulamadı. İnternet bağlantını kontrol edip tekrar dene.')})}
if(opp.av===ST.av)picker(false,opp.av,function(av,col){go(av,col)});else go(ST.av,ST.col)}
function playDuel(d){var me=myId();if((d.res||{})[me])return showDuelResult(d);
if(Date.now()>d.exp)return settle(d).then(function(){home()});
run(d.mode,d.q,function(res){markSeen(keysOf(d.mode,d.q));submit(d,res)})}
function run(mode,spec,cb){if(mode==='q10')runQ10(spec,cb);else if(mode==='t60')runT60(spec,cb);else runM6(spec,cb)}
function submit(d,res){var me=myId(),val={c:res.c,ms:Math.round(res.ms),sec:Math.round(res.sec||0),w:res.w.slice(0,10)};
html(panel('Sonuç','','<div class="gm-note">Sonuç kaydediliyor…</div>'));
db().then(function(dd){var upd={};upd['res.'+me]=val;return dd.collection('duels').doc(d.id).update(upd).then(function(){return dd.collection('duels').doc(d.id).get()})}).then(function(snap){var o=snap.data();for(var k in o)d[k]=o[k];return settle(d)}).then(function(){bumpStreak();markDay();claim(d);syncProfile();showDuelResult(d)}).catch(function(){msg('Kaydedilemedi','Sonucun kaydedilemedi. İnternet bağlantını kontrol edip ana ekrandan tekrar dene.')})}
function markDay(){if(!ST.days)ST.days={};ST.days[dayKey()]=1;var k=Object.keys(ST.days).sort();while(k.length>21)delete ST.days[k.shift()];saveST()}
function startBot(mode,lvl){var P=pool(),cand=ACC.admin?Object.keys(P):(ACC.studied||[]);
if(cand.length<(mode==='m6'?6:10))return msg('Kelime az','Bilgisayara karşı oynamak için eğitimde biraz daha kelime dinlemen gerekiyor.');
var keys=pickWords(cand,nWords(mode),[]),spec=mkSpec(mode,keys),bav=rnd(D.length);if(bav===ST.av)bav=(bav+1)%D.length;
run(mode,spec,function(res){markSeen(keysOf(mode,spec));var b=simBot(mode,lvl);var x=cmp(res,b),v=x>0?'W':(x<0?'L':'D');
if(!isAdmin()){bumpStreak();markDay();syncProfile()}
glog(mode,'bot','Bilgisayar: '+['kolay','orta','zor'][lvl],'',v,res.c,b.c,res.ms,res.sec,res.w);
showResult({mode:mode,me:mp(),opp:{name:'Bilgisayar ('+['kolay','orta','zor'][lvl]+')',av:bav,col:''},my:res,ot:b,v:v,bot:{mode:mode,lvl:lvl}})})}
function simBot(mode,lvl){var acc=[.6,.8,.95][lvl],c=0;
if(mode==='q10'){for(var i=0;i<10;i++)if(Math.random()<acc)c++;var base=[4500,3200,2200][lvl];return{c:c,ms:Math.round(base*10*(.8+Math.random()*.4))}}
if(mode==='t60'){var spq=[4.2,3,2][lvl],att=Math.floor(60/spq),w=0;for(var j=0;j<att;j++){if(Math.random()<acc)c++;else w++}return{c:c,ms:w*1000}}
var mist=Math.max(0,[3,1,0][lvl]+rnd(2)-(lvl===2?0:0));return{c:Math.max(0,6-mist),ms:Math.round([70,45,28][lvl]*1000*(.9+Math.random()*.2))}}
/* ---------- 10 soruluk düello ---------- */
function runQ10(qs,cb){var i=0,res={c:0,ms:0,w:[]},t0=Date.now(),marks=[];
function next(){if(i>=qs.length){res.sec=(Date.now()-t0)/1000;return cb(res)}var q=qs[i],P=pool(),w=P[q.k];if(!w){qs.splice(i,1);return next()}
var qt=Date.now(),dots='';for(var k=0;k<qs.length;k++)dots+='<i class="'+(marks[k]||(k===i?'cur':''))+'"></i>';
var b='<div class="gm-top"><span>Soru '+(i+1)+' / '+qs.length+'</span><span>'+res.c+' doğru</span></div><div class="gm-bar">'+dots+'</div>';
if(q.t==='p'){b+='<div class="gm-pic">'+picHTML(w)+'</div><div class="gm-nm" style="text-align:center;margin-bottom:8px">'+esc(w.tr)+': okunuşu hangisi?</div>'+q.o.map(function(k){return '<button type="button" class="gm-opt" data-k="'+esc(k)+'">'+esc(P[k].ok)+'</button>'}).join('')}
else{b+='<div class="gm-nm" style="text-align:center;margin:10px 0">Dinle ve doğru fotoğrafı seç</div><button type="button" class="gm-btn g" id="gmRp" style="margin:0 0 10px">Tekrar dinle</button><div class="gm-og">'+q.o.map(function(k){var p=P[k];return '<button type="button" class="gm-oi" data-k="'+esc(k)+'">'+picHTML(p)+'</button>'}).join('')+'</div>'}
html(panel('Düello','',b));if(q.t==='s'){setT(function(){say(w)},250);on('#gmRp',function(){say(w)})}
var locked=false;on(q.t==='p'?'.gm-opt':'.gm-oi',function(e){if(locked)return;locked=true;var ok=e.dataset.k===q.k;res.ms+=Date.now()-qt;
Array.prototype.forEach.call(root.querySelectorAll(q.t==='p'?'.gm-opt':'.gm-oi'),function(x){if(x.dataset.k===q.k)x.classList.add('ok')});
if(ok){res.c++;marks[i]='ok';sfxOk()}else{e.classList.add('no');marks[i]='no';res.w.push(q.k);ST.wrong[q.k]=Date.now();saveST();sfxBad()}
if(q.t==='p')setT(function(){say(w)},200);setT(function(){i++;next()},1500)})}
next()}
/* ---------- 60 saniye zamana karşı ---------- */
function runT60(qs,cb){var i=0,c=0,wr=0,wk=[],t0=Date.now(),lock=false,done=false,P=pool();
function fin(){if(done)return;done=true;clearT();cb({c:c,ms:wr*1000,w:wk,sec:60})}
function show(){var q=qs[i%qs.length],w=P[q.k];if(!w){i++;return show()}
htmlKeep(panel('Zamana karşı','','<div class="gm-top"><span id="gmC">'+c+' doğru</span><span id="gmL">60 sn</span></div><div class="gm-tm"><i id="gmT"></i></div><div class="gm-pic">'+picHTML(w)+'</div><div class="gm-nm" style="text-align:center;margin-bottom:8px">'+esc(w.tr)+': okunuşu hangisi?</div>'+q.o.map(function(k){return '<button type="button" class="gm-opt" data-k="'+esc(k)+'">'+esc(P[k].ok)+'</button>'}).join('')));
lock=false;tickBar();on('.gm-opt',function(e){if(lock||done)return;lock=true;var ok=e.dataset.k===q.k;
if(ok){c++;sfxOk();e.classList.add('ok');setT(function(){i++;show()},220);say(w)}else{wr++;wk.push(q.k);sfxBad();e.classList.add('no');Array.prototype.forEach.call(root.querySelectorAll('.gm-opt'),function(x){if(x.dataset.k===q.k)x.classList.add('ok')});setT(function(){i++;show()},900)}})}
function tickBar(){var l=60-(Date.now()-t0)/1000;var b=$('#gmT'),t=$('#gmL'),cc=$('#gmC');if(b)b.style.width=Math.max(0,l/60*100)+'%';if(t)t.textContent=Math.max(0,Math.ceil(l))+' sn';if(cc)cc.textContent=c+' doğru'}
html('');show();setI(function(){tickBar();if(Date.now()-t0>=60000)fin()},120)}
/* ---------- Kelime-fotoğraf eşleştirme ---------- */
function runM6(spec,cb){var P=pool(),t0=Date.now(),mist=0,wk=[],matched=0,sl=null,sr=null,busy=false,keys=spec.keys.filter(function(k){return P[k]}),ord=spec.ord.filter(function(k){return P[k]});
var L=keys.map(function(k){return '<button type="button" data-s="l" data-k="'+esc(k)+'">'+picHTML(P[k])+'</button>'}).join('');
var R=ord.map(function(k){return '<button type="button" data-s="r" data-k="'+esc(k)+'">'+esc(P[k].ok)+'</button>'}).join('');
html(panel('Eşleştirme','','<div class="gm-top"><span id="gmM">0 / '+keys.length+'</span><span>Fotoğrafı okunuşla eşleştir</span></div><div class="gm-mt" style="margin-top:10px"><div style="display:flex;flex-direction:column;gap:8px">'+L+'</div><div style="display:flex;flex-direction:column;gap:8px">'+R+'</div></div>'));
on('.gm-mt button',function(e){if(busy||e.classList.contains('done'))return;var side=e.dataset.s;if(side==='r')say(P[e.dataset.k]);
var cur=side==='l'?sl:sr;if(cur)cur.classList.remove('sel');if(cur===e){if(side==='l')sl=null;else sr=null;return}
e.classList.add('sel');if(side==='l')sl=e;else sr=e;if(!(sl&&sr))return;
if(sl.dataset.k===sr.dataset.k){sl.classList.remove('sel');sr.classList.remove('sel');sl.classList.add('done');sr.classList.add('done');matched++;sfxOk();sl=sr=null;$('#gmM').textContent=matched+' / '+keys.length;
if(matched>=keys.length)setT(function(){cb({c:Math.max(0,keys.length-mist),ms:Date.now()-t0,w:wk,sec:(Date.now()-t0)/1000})},500)}
else{mist++;wk.push(sl.dataset.k);ST.wrong[sl.dataset.k]=Date.now();saveST();sfxBad();busy=true;var a=sl,b=sr;a.classList.add('bad');b.classList.add('bad');sl=sr=null;setT(function(){a.classList.remove('bad','sel');b.classList.remove('bad','sel');busy=false},450)}})}
/* ---------- Sonuç ekranı ---------- */
function unit(mode){return mode==='m6'?'eşleşme':'doğru'}
function showDuelResult(d){var me=myId(),o=oppOf(d),r=d.res||{},my=r[me],ot=r[o.id],v;var meP=(d.a.id===me)?d.a:d.b;
if(d.st==='done'||d.st==='exp')v=d.win===me?'W':(d.win==='draw'?'D':(d.win==='none'?'P':'L'));else v='P';
if(!my)return playDuel(d);showResult({mode:d.mode,me:{name:meP.name,av:meP.av,col:meP.col},opp:o,my:my,ot:ot||null,v:v,duel:d})}
function showResult(o){var me=o.me,opp=o.opp,v=o.v,u=unit(o.mode);var wl=v==='W'?'win':(v==='L'?'lose':'');var hl=v==='L'?30:100,hr=v==='W'?30:100;if(v==='D'){hl=hr=60}if(v==='P'){hl=hr=100}
var title=v==='W'?'Kazandın!':(v==='L'?'Kaybettin':(v==='D'?'Berabere':'Rakip bekleniyor'));
var b='<div class="gm-top"><span>'+modeName(o.mode)+'</span><span>'+title+'</span></div><div class="gm-vs" style="margin-top:8px"><div>'+(v==='W'?'<div class="gm-say w">HA HA HA!</div>':(v==='L'?'<div class="gm-say l">ARGH!</div>':''))+'<div class="gm-hp"><i id="gmHl" style="width:100%"></i></div><div class="'+(v==='W'||v==='L'?wl:'')+'" id="gmAl">'+avSvg(me.av,me.col,false,1)+'</div></div><div class="x">VS</div><div>'+(v==='L'?'<div class="gm-say w">HA HA HA!</div>':(v==='W'?'<div class="gm-say l">ARGH!</div>':''))+'<div class="gm-hp"><i id="gmHr" style="width:100%"></i></div><div class="'+(v==='W'?'lose':(v==='L'?'win':''))+'" id="gmAr" style="transform:scaleX(-1)">'+avSvg(opp.av,opp.col,false,2)+'</div></div></div>';
b+='<div class="gm-sc"><div><span class="gm-nm">'+esc(me.name)+'</span><b>'+o.my.c+' '+u+'</b>'+(o.mode==='t60'?'':Math.round(o.my.ms/100)/10+' sn')+'</div><div><span class="gm-nm">'+esc(opp.name)+'</span><b>'+(o.ot?o.ot.c+' '+u:'bekleniyor')+'</b>'+(o.ot&&o.mode!=='t60'?Math.round(o.ot.ms/100)/10+' sn':'')+'</div></div>';
if(o.duel){var rc=recVs(opp.id);b+='<div class="gm-row" style="margin-top:8px;justify-content:space-between"><span>Senle '+esc(opp.name)+': <b>'+rc.w+' - '+rc.l+'</b>'+(rc.d?' ('+rc.d+' beraberlik)':'')+'</span></div>';
if(v==='P')b+='<div class="gm-note">Rakibin oynamasını bekle. Sonuç ana ekranda "Oyunlar" listesinde görünür.</div>'+'<button class="gm-btn g" id="gmWa">Rakibe WhatsApp hatırlatması</button>';
else b+='<button class="gm-btn" id="gmRe">Rövanş</button>'}
else{b+='<button class="gm-btn" id="gmAg">Tekrar oyna</button>'+(isAdmin()?'':'<div class="gm-note">Bilgisayara karşı oyunlar lig puanı getirmez, günlük seriyi uzatır.</div>')}
b+='<button class="gm-btn o" id="gmHome">Ana ekran</button>';
html(panel('Sonuç','',b));
setT(function(){var l=$('#gmHl'),r=$('#gmHr');if(l)l.style.width=hl+'%';if(r)r.style.width=hr+'%'},350);
if(v==='W')setT(sfxWin,400);else if(v==='L')setT(sfxLose,400);
on('#gmHome',function(){home()});
on('#gmAg',function(){startBot(o.mode,o.bot.lvl)});
on('#gmWa',function(){window.open('https://wa.me/?text='+encodeURIComponent('Lokanta Dövüşçüleri: '+opp.name+', düellon seni bekliyor! Süre dolmadan oyna: '+location.href.split('#')[0]),'_blank')});
on('#gmRe',function(){players(true).then(function(pl){var p=pl.filter(function(x){return x.id===opp.id})[0];if(!p)return msg('Rakip bulunamadı','Rakibin bilgisi alınamadı.');startDuel(o.mode,p)})})}
/* ---------- Haftalık lig ---------- */
function league(){html(panel('Haftalık lig','<button type="button" id="gmB">Geri</button>','<div class="gm-note">Yükleniyor…</div>'));on('#gmB',function(){home()});
players(true).then(function(pl){var me=myId(),l=pl.filter(function(p){return p.av!=null}).sort(function(a,b){return wkPts(b)-wkPts(a)||(b.at||0)-(a.at||0)});
var b='';l.slice(0,15).forEach(function(p,k){b+='<div class="gm-row'+(p.id===me?' me':'')+'"><div class="rk">'+(k+1)+'</div><div style="width:44px;flex:none;background:'+D[p.av%D.length].bg+';border-radius:10px;padding-top:2px">'+avSvg(p.av,p.col,k===0&&wkPts(p)>0,k)+'</div><div class="gm-mid"><div class="gm-nm">'+esc(p.name)+'</div><div class="gm-nk">'+esc(avName(p.av))+'</div></div><div class="pt">'+Math.round(wkPts(p)*10)/10+'</div></div>'});
if(!l.length)b+='<div class="gm-note">Henüz lig boş.</div>';
var names=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'],ws=new Date(weekKey()+'T12:00:00'),days='';for(var i=0;i<7;i++){var x=new Date(ws);x.setDate(ws.getDate()+i);days+='<span class="'+((ST.days&&ST.days[dayKey(x)])?'on':'')+'">'+names[i]+'</span>'}
b+='<div class="gm-card" style="flex-direction:column;align-items:stretch;margin-top:6px"><div class="gm-nm">Günlük seri: '+streakNow()+' gün</div><div class="gm-days">'+days+'</div><div class="gm-nk">Her gün en az bir oyun oynayınca seri uzar.</div></div>';
b+='<div class="gm-note">Puan: kazanma '+WIN+', beraberlik '+DRAW+', her bitirilen düello +'+PART+', her doğru +'+PER_C+'. Aynı rakiple günde en fazla '+MAX_PAIR_DAY+', toplam '+MAX_DAY+' düello puan getirir. Hafta pazartesi sıfırlanır; birincinin avatarı taç takar.</div>';
html(panel('Haftalık lig','<button type="button" id="gmB">Geri</button>',b));on('#gmB',function(){home()})})}
/* ---------- Başlatma ---------- */
window.lokOyunInit=function(ctx){if(root)return;X=ctx;loadST();var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
root=document.createElement('section');root.dataset.cat='oyun';root.hidden=true;root.id='lokOyun';X.app.appendChild(root);
new MutationObserver(function(){if(!root.hidden)open();else{clearT();flushSec()}}).observe(root,{attributes:true,attributeFilter:['hidden']})};
window.__lokOyun={D:D,weekKey:weekKey,cmp:cmp,simBot:simBot};
})();
