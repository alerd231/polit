function init(B,SUMM){
var $=function(i){return document.getElementById(i)};
var KEY='heywood-reader-v1',S={fs:20,lh:1.6,mg:22,ff:"Georgia,'Times New Roman',serif",ta:'justify',th:null,c:0,f:0};
try{var sv=JSON.parse(localStorage.getItem(KEY)||'null');if(sv)for(var k in sv)S[k]=sv[k]}catch(e){}
if(!S.th)S.th=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
var flow=$('flow'),view=$('view'),pendH=null,page=0,pages=1,W=0,G=40,tot=0,cum=[];
B.forEach(function(c){var n=0;c.b.forEach(function(b){n+=b[1].length});cum.push(tot);tot+=n;c.n=n});
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function typo(s){return s.replace(/(^|[\s(\[«—])"/g,'$1«').replace(/"/g,'»').replace(/'/g,'’')}
function build(){
 var c=B[S.c],h='<h2>'+esc(c.t.split(' · ').pop())+'</h2>',first=true;
 c.b.forEach(function(b,i){var t=esc(b[1]);
  if(b[0]=='part'){h=h.replace('<h2>','<div class="part">'+t+'</div><h2>');return}
  if(b[0]=='h')h+='<h3 data-k="'+i+'">'+t+'</h3>';else if(b[0]=='b')h+='<div class="box">'+t+'</div>';
  else if(b[0]=='li')h+='<div class="li">'+t+'</div>';
  else{h+='<p'+(first?' class="n"':'')+'>'+t+'</p>'}first=false});
 var sm=SUMM[S.c];if(sm)h+='<div class="sum"><div class="sh">Краткий пересказ главы</div><ul>'+sm.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>';
 flow.innerHTML=h}
function layout(keepFrac){
 var r=document.documentElement.style;r.setProperty('--fs',S.fs+'px');r.setProperty('--lh',S.lh);r.setProperty('--ff',S.ff);r.setProperty('--ta',S.ta);
 document.documentElement.dataset.theme=S.th;
 var vw=innerWidth,m=Math.min(S.mg,vw/5),maxw=720;W=Math.min(vw-2*m,maxw);var side=(vw-W)/2;
 view.style.left=side+'px';view.style.right=side+'px';
 flow.style.width=W+'px';flow.style.columnWidth=W+'px';flow.style.columnGap=G+'px';
 flow.style.transition='none';
 requestAnimationFrame(function(){
  pages=Math.max(1,Math.round((flow.scrollWidth+G)/(W+G)));
  page=keepFrac==='end'?pages-1:Math.min(pages-1,Math.round((keepFrac||0)*pages));
  if(pendH!=null){var el=flow.querySelector('[data-k="'+pendH+'"]');pendH=null;if(el)page=Math.max(0,Math.min(pages-1,Math.floor((el.getBoundingClientRect().left-flow.getBoundingClientRect().left+4)/(W+G))))}
  go(page,true)})}
function go(p,instant){page=p;flow.style.transition=instant?'none':'';flow.style.transform='translateX('+(-p*(W+G))+'px)';info();S.f=pages>1?page/pages:0;save()}
function info(){
 var c=B[S.c],done=cum[S.c]+c.n*((page+1)/pages),pct=Math.min(100,Math.round(done/tot*100));
 $('ct').textContent='Эндрю Хейвуд · Политология';var cpp=c.n/pages,gp=Math.round(cum[S.c]/cpp)+page+1,gt=Math.round(tot/cpp);$('cp').textContent=S.pm?('стр. '+gp+' из ≈'+gt):(pct+'%');
 $('cb').textContent=c.t.split(' · ').pop();$('cn').textContent=(page+1)+' / '+pages;
 var sr=$('sr');sr.max=pages-1;sr.value=page;$('sa').textContent=page+1;$('sz').textContent=pages;$('bn').textContent=c.t.split(' · ').pop()}
function next(){if(page<pages-1)go(page+1);else if(S.c<B.length-1){S.c++;S.f=0;build();layout(0)}}
function prev(){if(page>0)go(page-1);else if(S.c>0){S.c--;build();layout('end')}}
function ui(on){document.body.classList.toggle('ui',on===undefined?!document.body.classList.contains('ui'):on)}
function sheet(id){['set','tocs'].forEach(function(s){$(s).classList.toggle('on',s==id&&!$(s).classList.contains('on'))});$('shade').classList.toggle('on',$('set').classList.contains('on')||$('tocs').classList.contains('on'))}
function closeAll(){$('set').classList.remove('on');$('tocs').classList.remove('on');$('shade').classList.remove('on')}
function sel(){var s=getSelection();return s&&String(s).length>0}
$('tl').onclick=function(){if(sel())return;if(document.body.classList.contains('ui'))return ui(false);prev()};
$('tr').onclick=function(){if(sel())return;if(document.body.classList.contains('ui'))return ui(false);next()};
$('tc').onclick=function(){if(!sel())ui()};
$('shade').onclick=closeAll;$('bs').onclick=function(){sheet('set')};
$('bt').onclick=function(){drawToc();sheet('tocs')};
var tx=0,ty=0;document.addEventListener('touchstart',function(e){tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
document.addEventListener('touchend',function(e){if(e.target.closest('.sheet,#bar,#sl'))return;var dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){dx<0?next():prev()}},{passive:true});
addEventListener('keydown',function(e){var k=e.key;if(k=='ArrowRight'||k=='PageDown'||k==' ')next();else if(k=='ArrowLeft'||k=='PageUp')prev();else if(k=='Escape')closeAll()});
$('sr').oninput=function(){go(+this.value,true)};
function drawToc(){var h='';B.forEach(function(c,i){var p=c.b[0]&&c.b[0][0]=='part'?'<small>'+esc(c.b[0][1])+'</small>':'';
 h+='<a data-i="'+i+'" class="'+(i==S.c?'cur':'')+'">'+esc(c.t.split(' · ').pop())+p+'</a>'});
 $('toc').innerHTML=h;$('toc').querySelectorAll('a').forEach(function(a){a.onclick=function(){S.c=+a.dataset.i;S.f=0;build();layout(0);closeAll();ui(false)}})}
function jump(i,k){closeAll();ui(false);if(i==S.c){if(k==null){go(0);return}var el=flow.querySelector('[data-k="'+k+'"]');if(el){go(Math.max(0,Math.min(pages-1,Math.floor((el.getBoundingClientRect().left-flow.getBoundingClientRect().left+4)/(W+G)))));return}}
 pendH=k;S.c=i;S.f=0;build();layout(0)}
function drawToc(){var t=$('toc');t.innerHTML='';
 B.forEach(function(c,i){
  if(c.b[0]&&c.b[0][0]=='part'){var p=document.createElement('div');p.className='pt';p.textContent=c.b[0][1];t.appendChild(p)}
  var row=document.createElement('div');row.className='ch'+(i==S.c?' open':'');
  var a=document.createElement('a');a.textContent=c.t.split(' · ').pop();if(i==S.c)a.className='cur';a.onclick=function(){jump(i,null)};
  var bt=document.createElement('button');bt.className='ib';bt.textContent='›';bt.setAttribute('aria-label','Развернуть');
  var sub=document.createElement('div');sub.className='sub'+(i==S.c?' open':'');
  c.b.forEach(function(b,k){if(b[0]=='h'&&b[1].length<110){var s=document.createElement('a');s.textContent=b[1];s.onclick=function(){jump(i,k)};sub.appendChild(s)}});
  if(!sub.children.length)bt.style.visibility='hidden';
  bt.onclick=function(){row.classList.toggle('open');sub.classList.toggle('open')};
  row.appendChild(a);row.appendChild(bt);t.appendChild(row);t.appendChild(sub)});
 var cur=t.querySelector('.ch.open');if(cur)setTimeout(function(){cur.scrollIntoView({block:'center'})},60)}
$('nb').onclick=function(){drawToc();sheet('tocs')};
$('cp').onclick=function(){S.pm=!S.pm;info();save()};
function bind(id,key,num){var el=$(id);el.value=S[key];el.oninput=function(){S[key]=num?+el.value:el.value;var f=page/pages;layout(f)}}
bind('fs','fs',1);bind('lh','lh',1);bind('mg','mg',1);
function seg(id,key){var el=$(id);function mark(){el.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.v==S[key])})}mark();
 el.querySelectorAll('button').forEach(function(b){b.onclick=function(){S[key]=b.dataset.v;mark();layout(page/pages)}})}
seg('ff','ff');seg('ta','ta');seg('th','th');
document.querySelectorAll('[data-d]').forEach(function(b){b.onclick=function(){S.fs=Math.max(14,Math.min(34,S.fs+(b.dataset.d=='fs+1'?1:-1)));$('fs').value=S.fs;layout(page/pages)}});
var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){layout(page/pages)},150)});
S.c=Math.min(Math.max(0,S.c|0),B.length-1);
build();var f0=S.f;layout(f0);
(document.fonts&&document.fonts.ready||Promise.resolve()).then(function(){layout(f0)});
setTimeout(function(){$('ld').remove()},200);
}
Promise.all([fetch('data/book.json').then(function(r){return r.json()}),fetch('data/summaries.json').then(function(r){return r.json()})]).then(function(r){init(r[0],r[1])}).catch(function(){var l=document.getElementById('ld');if(l)l.textContent='Не удалось загрузить книгу. Откройте сайт через сервер (Vercel), а не как локальный файл.'});
