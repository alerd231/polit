function init(B,SUMM){
var $=function(i){return document.getElementById(i)};
var NK='heywood-notes-v1',NT=[],draft=null,lr=null,hadSel=false;try{NT=JSON.parse(localStorage.getItem(NK)||'[]')}catch(e){}
function saveN(){try{localStorage.setItem(NK,JSON.stringify(NT))}catch(e){}}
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
 c.b.forEach(function(b,i){var t=mk(b[1],i);
  if(b[0]=='part'){h=h.replace('<h2>','<div class="part">'+t+'</div><h2>');return}
  if(b[0]=='h')h+='<h3 data-k="'+i+'">'+t+'</h3>';else if(b[0]=='b')h+='<div class="box" data-k="'+i+'">'+t+'</div>';
  else if(b[0]=='li')h+='<div class="li" data-k="'+i+'">'+t+'</div>';
  else{h+='<p data-k="'+i+'"'+(first?' class="n"':'')+'>'+t+'</p>'}first=false});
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
var SH=['set','tocs','nts','ned'];
function sheet(id){SH.forEach(function(s){$(s).classList.toggle('on',s==id&&!$(s).classList.contains('on'))});$('shade').classList.toggle('on',SH.some(function(s){return $(s).classList.contains('on')}))}
function closeAll(){SH.forEach(function(s){$(s).classList.remove('on')});$('shade').classList.remove('on')}
function sel(){var s=getSelection();return s&&String(s).length>0}
$('shade').onclick=closeAll;$('bs').onclick=function(){sheet('set')};
$('bt').onclick=function(){drawToc();sheet('tocs')};
var tx=0,ty=0;document.addEventListener('touchstart',function(e){tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
document.addEventListener('touchend',function(e){if(e.target.closest('.sheet,#bar,#sl,#fab')||sel())return;var dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;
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

/* ---- заметки ---- */
function mk(t,k){var rs=[];NT.forEach(function(n){if(n.c==S.c)n.r.forEach(function(r){if(r[0]==k)rs.push([r[1],r[2],n.id,!!n.n])})});
 if(!rs.length)return esc(t);rs.sort(function(a,b){return a[0]-b[0]});var o='',p=0;
 rs.forEach(function(r){if(r[0]<p)return;o+=esc(t.slice(p,r[0]))+'<mark class="hl'+(r[3]?' has':'')+'" data-id="'+r[2]+'">'+esc(t.slice(r[0],r[1]))+'</mark>';p=r[1]});
 return o+esc(t.slice(p))}
function refresh(){var f=page/pages;build();layout(f)}
function clearSel(){var s=getSelection();if(s)s.removeAllRanges();lr=null;$('fab').classList.remove('on')}
function segs(r){var out=[];flow.querySelectorAll('[data-k]').forEach(function(el){if(!r.intersectsNode(el))return;
 var s=0,e=el.textContent.length;
 if(el.contains(r.startContainer)){var p=document.createRange();p.selectNodeContents(el);p.setEnd(r.startContainer,r.startOffset);s=p.toString().length}
 if(el.contains(r.endContainer)){var q=document.createRange();q.selectNodeContents(el);q.setEnd(r.endContainer,r.endOffset);e=q.toString().length}
 if(e>s)out.push([+el.dataset.k,s,e])});return out}
var ft;document.addEventListener('selectionchange',function(){var s=getSelection();clearTimeout(ft);
 if(s&&!s.isCollapsed&&s.rangeCount&&flow.contains(s.anchorNode)&&flow.contains(s.focusNode)){lr=s.getRangeAt(0).cloneRange();$('fab').classList.add('on')}
 else ft=setTimeout(function(){$('fab').classList.remove('on')},350)});
document.addEventListener('pointerdown',function(){hadSel=sel()},true);
document.addEventListener('click',function(e){
 if(e.target.closest('.sheet,#shade,#bar,#sl,#nb,#cp,#fab,#ld'))return;
 var m=e.target.closest('mark.hl');if(m&&!sel()){openNote(m.dataset.id);return}
 if(hadSel){hadSel=false;return}if(sel())return;
 if(document.body.classList.contains('ui'))return ui(false);
 var x=e.clientX/innerWidth;if(x<.3)prev();else if(x>.7)next();else ui()});
function pickRange(){if(!lr)return null;var r=segs(lr);return r.length?{r:r,q:String(lr).replace(/\s+/g,' ').trim()}:null}
$('fn').onclick=function(){var d=pickRange();if(!d)return;draft=d;$('nq').textContent='«'+d.q+'»';$('nta').value='';$('ndl').style.display='none';closeAll();clearSel();sheet('ned');setTimeout(function(){$('nta').focus()},320)};
$('fh').onclick=function(){var d=pickRange();if(!d)return;NT.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),c:S.c,r:d.r,q:d.q,n:'',t:Date.now()});saveN();clearSel();refresh()};
function openNote(id){var n=NT.filter(function(x){return x.id==id})[0];if(!n)return;draft=n;$('nq').textContent='«'+n.q+'»';$('nta').value=n.n||'';$('ndl').style.display='';closeAll();sheet('ned')}
$('nsv').onclick=function(){var v=$('nta').value.trim();
 if(draft.id)draft.n=v;else NT.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),c:S.c,r:draft.r,q:draft.q,n:v,t:Date.now()});
 saveN();closeAll();refresh()};
$('ndl').onclick=function(){NT=NT.filter(function(n){return n!==draft});saveN();closeAll();refresh()};
function drawNotes(){var l=$('nl');l.innerHTML='';
 if(!NT.length){l.innerHTML='<p class="em">Заметок пока нет. Выделите текст (долгое нажатие) и нажмите «Заметка».</p>';return}
 var last=-1;NT.slice().sort(function(a,b){return a.c-b.c||a.r[0][0]-b.r[0][0]||a.r[0][1]-b.r[0][1]}).forEach(function(n){
  if(n.c!=last){var hd=document.createElement('div');hd.className='pt';hd.textContent=B[n.c].t.split(' · ').pop();l.appendChild(hd);last=n.c}
  var d=document.createElement('div');d.className='nt';
  var q=document.createElement('div');q.className='q';q.textContent='«'+(n.q.length>180?n.q.slice(0,180)+'…':n.q)+'»';d.appendChild(q);
  if(n.n){var x=document.createElement('div');x.className='x';x.textContent=n.n;d.appendChild(x)}
  var m=document.createElement('div');m.className='m';var dt=document.createElement('span');dt.textContent=new Date(n.t).toLocaleDateString('ru-RU');m.appendChild(dt);
  var ed=document.createElement('button');ed.className='ib';ed.textContent='Изменить';ed.onclick=function(ev){ev.stopPropagation();openNote(n.id)};m.appendChild(ed);d.appendChild(m);
  d.onclick=function(){closeAll();ui(false);jump(n.c,n.r[0][0])};l.appendChild(d)})}
$('bnt').onclick=function(){drawNotes();closeAll();sheet('nts')};
S.c=Math.min(Math.max(0,S.c|0),B.length-1);
build();var f0=S.f;layout(f0);
(document.fonts&&document.fonts.ready||Promise.resolve()).then(function(){layout(f0)});
setTimeout(function(){$('ld').remove()},200);
}
Promise.all([fetch('data/book.json').then(function(r){return r.json()}),fetch('data/summaries.json').then(function(r){return r.json()})]).then(function(r){init(r[0],r[1])}).catch(function(){var l=document.getElementById('ld');if(l)l.textContent='Не удалось загрузить книгу. Откройте сайт через сервер (Vercel), а не как локальный файл.'});
