'use strict';
const $ = s => document.querySelector(s);
const book = $('#book');
const narrow = matchMedia('(max-width:760px)');
const palette = ['#1f304e','#b33927','#eeb322','#396655','#80457e','#347998','#191919','#fffaf0'];
const stickers = {
  sonne:'<circle cx="50" cy="50" r="26" fill="currentColor"/><path d="M50 3v11M50 86v11M3 50h11M86 50h11M17 17l8 8M75 75l8 8M17 83l8-8M75 25l8-8"/><path stroke="#302a25" d="M41 43v4M59 43v4M39 55q11 13 22 0"/>',
  katze:'<path d="M13 46L9 9L35 28Q49 24 65 28L91 9L87 46C106 107 -6 107 13 46ZM31 48v6M68 48v6M46 59h8l-4 4zM50 63q-4 10-11 5M50 63q4 10 11 5M2 57l20 5M2 73l20-4M98 57l-20 5M98 73l-20-4"/>',
  blume:'<path fill="currentColor" stroke="white" d="M38 31C22 -6 78 -6 62 31C99 8 111 62 73 55C111 80 59 111 50 71C41 111 -11 80 27 55C-11 62 1 8 38 31Z"/><circle cx="50" cy="49" r="13" fill="#ffdf62" stroke="#573930"/>',
  mond:'<path fill="currentColor" stroke="white" d="M65 6A44 44 0 1 0 94 67Q29 84 65 6Z"/><path d="M81 17v25M69 30h25"/>',
  pilz:'<path fill="#fff3cd" stroke="#522" d="M40 43L30 83Q50 98 70 83L60 43Z"/><path fill="currentColor" stroke="#522" d="M6 54C12 -5 88 -5 94 54Q48 62 6 54Z"/><path stroke="white" stroke-width="12" d="M26 40h1M49 22h1M73 40h1"/>',
  kassette:'<rect x="4" y="17" width="92" height="66" rx="6" fill="currentColor"/><path stroke="white" d="M14 28h72M20 78l6-12h48l6 12"/><rect x="19" y="37" width="62" height="20" rx="10" fill="white"/><circle cx="31" cy="47" r="4"/><circle cx="69" cy="47" r="4"/>',
  ufo:'<path d="M22 49C23 5 77 5 78 49M10 44Q50 63 90 44Q109 59 83 63Q50 72 17 63Q-9 59 10 44ZM37 76L26 92M50 76v18M63 76l11 16M38 34l2 4M62 34l-2 4"/>',
  stern:'<path fill="currentColor" stroke="white" stroke-width="4" d="M50 4L62 36L97 37L69 59L79 94L50 74L19 93L30 59L3 37L38 36Z"/>',
  herz:'<path d="M49 85C-39 17 34 -12 47 41C64 -12 145 13 49 85L37 74M15 16L7 7M83 11L87 3M91 18L99 13"/>',
  pfeil:'<path d="M8 85Q84 71 53 34C22 0 11 47 49 50Q82 53 84 9M65 24L84 7L97 28"/>',
  smiley:'<circle cx="50" cy="50" r="46" fill="currentColor" stroke="white"/><path stroke="#302a25" d="M35 30v12M65 30v12M23 58Q50 98 77 58"/>',
  band:'<path fill="currentColor" opacity=".8" stroke="none" d="M0 0H100L98 6L100 12L98 17L100 24H0L2 18L0 13L2 6Z"/>',
  blitz:'<path fill="currentColor" stroke="white" d="M55 3L13 57H44L35 97L90 34H58L74 3Z"/>',
  funken:'<path d="M36 17Q35 53 5 54Q36 55 36 94Q38 56 68 54Q39 53 36 17M75 5V35M60 20H90M78 68V88M68 78H88"/>'
};
function icon(key){
  return '<svg viewBox="0 0 100 '+(key==='band'?24:100)+'" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+stickers[key]+'</svg>';
}
const placeholder = [
 {tab:'',items:[
 {kind:'text',text:'scrapbook.',font:'title',size:15,w:91,x:5,y:11,r:-5},
 {kind:'photo',photos:['images/preview.jpg'],style:'polaroid',w:78,x:11,y:34,r:-4},
 {kind:'sticker',sticker:'stern',color:palette[2],w:20,x:6,y:65,r:-10}]},
 {tab:'',items:[{kind:'text',text:'Hier kommt bald was.',style:'paper',font:'hand',size:5,w:72,x:15,y:38,r:4}]}
];
let pages = buch.pages.length ? buch.pages : placeholder;
let editing=false, page=0, selected=null, active=0, gallery=[], shot=0;
const size = ()=>narrow.matches ? 1 : 2;
const light=$('#light');
function photos(n){
  shot=(n+gallery.length)%gallery.length;
  const img=new Image();
  img.src=gallery[shot];
  img.alt='Bild '+(shot+1);
  $('#content').replaceChildren(img);
  $('#controls').hidden=gallery.length<2;
  $('#controls span').textContent=(shot+1)+' / '+gallery.length;
}
$('#before').onclick=()=>photos(shot-1);
$('#after').onclick=()=>photos(shot+1);
function openPiece(item){
  if(item.kind==='photo'){gallery=item.photos;photos(0)}
  else {gallery=[];$('#controls').hidden=true;$('#content').textContent=item.text}
  light.showModal();
  light.scrollTop=0;
}
function position(el,i){
  Object.assign(el.style,{left:i.x+'%',top:i.y+'%',width:i.w+'%',transform:'rotate('+i.r+'deg)',color:i.color||palette[0],fontSize:(i.size||4)+'cqw'});
}
function validLink(value){
  const href=(value||'').trim();
  if(!href||/[\u0000-\u001f\\]/.test(href))return '';
  if(/^(?:[a-z0-9_-]+\/)*[a-z0-9_.-]+\.html?(?:[?#].*)?$/i.test(href))return href;
  if(!/^https?:\/\//i.test(href))return '';
  try{return new URL(href).href}catch{return ''}
}
function linkTo(el,href){
  el.href=href;
  if(typeof panel==='function'||/^https?:/i.test(href)){
    el.target='_blank';el.rel='noopener noreferrer';
  }
}
function recordCard(el,item,i){
  el.classList.add('albumCard');
  const top=document.createElement('div');
  top.className='albumTop';el.append(top);
  if(item?.img){
    const cover=new Image();cover.src=item.img;cover.alt=item.album;top.append(cover);
  }
  const info=document.createElement('div');top.append(info);
  const title=document.createElement('strong');
  title.textContent=item?.album||i.albumTitle||'Musikarchiv';info.append(title);
  const artist=document.createElement('div');
  artist.textContent=item?.artist||'';info.append(artist);
  const tag=document.createElement('small');
  tag.textContent=item?[formatLabel(item.format),item.type,item.date].filter(Boolean).join(' · '):'Eintrag nicht mehr verfügbar';
  info.append(tag);
  if(i.review&&item?.review){
    const excerpt=document.createElement('div');excerpt.className='reviewClip';
    excerpt.textContent=item.review;el.append(excerpt);
  }
  if(i.text){
    const note=document.createElement('div');note.className='extraNote';note.textContent=i.text;el.append(note);
  }
  const action=document.createElement('div');action.className='more';
  action.textContent='zum musikarchiv ↗';el.append(action);
}
function piece(i){
  const record=i.albumKey?collection.find(a=>albumKey(a)===i.albumKey):null;
  const href=i.albumKey?(record?albumLink(record):'MUSIC.html'):validLink(i.href);
  const clickable=!editing && !href && (i.kind==='photo'||i.read);
  const el=document.createElement(editing?'div':href?'a':clickable?'button':'div');
  if(href&&!editing)linkTo(el,href);
  el.className=['piece',i.kind,i.style||'',i.font||''].join(' ');
  position(el,i);
  if(i.albumKey)recordCard(el,record,i);
  else if(i.kind==='text'){
    const text=document.createElement('span');
    text.textContent=i.text;
    el.append(text);
    if(i.read&&!href){
      text.className='excerpt';
      text.style.setProperty('--lines',i.lines||5);
      const more=document.createElement('div');
      more.className='more';more.textContent='weiterlesen →';el.append(more);
    }
  } else if(i.kind==='photo'){
    const img=new Image();img.src=i.photos[0];img.alt=i.alt||'Foto vergrößern';el.append(img);
    if(i.photos.length>1){
      el.classList.add('stack');
      const badge=document.createElement('span');badge.className='counter';badge.textContent='1 / '+i.photos.length;el.append(badge);
    }
  } else el.innerHTML=icon(i.sticker);
  if(href&&!i.albumKey){
    const arrow=document.createElement('span');arrow.className='refArrow';arrow.textContent='↗';el.append(arrow);
    el.title=href;
    if(i.kind==='sticker')el.setAttribute('aria-label',i.sticker+' – '+href);
  }
  if(clickable)el.onclick=()=>openPiece(i);
  if(editing){
    el.item=i;
    if(i===selected){el.classList.add('selected');el.append(document.createElement('b'))}
  }
  return el;
}
function render(){
  const tabs=$('nav');tabs.replaceChildren();
  pages.forEach((p,n)=>{
    if(!p.tab)return;
    const t=document.createElement('button');t.textContent=p.tab;
    t.setAttribute('aria-current',editing?n===active:n>=page&&n<page+size());
    t.onclick=()=>turn(n);tabs.append(t);
  });
  book.replaceChildren();
  for(let n=page;n<page+size();n++){
    const sheet=document.createElement('section');
    sheet.dataset.index=n;
    sheet.dataset.page=n<pages.length?'— '+String(n+1).padStart(2,'0')+' —':'';
    if(n%2)sheet.classList.add('right');
    if(editing&&n===active)sheet.classList.add('active');
    if(pages[n])pages[n].items.forEach(i=>sheet.append(piece(i)));
    book.append(sheet);
  }
  $('#prev').disabled=page===0;
  $('#next').disabled=page+size()>=pages.length;
  $('output').textContent=(page+1)+(size()>1&&page+1<pages.length?' – '+(page+2):'')+' / '+pages.length;
  if(editing)panel();
}
function turn(n){
  const old=page;
  const previous=[...book.querySelectorAll(':scope > section:not(.still)')];
  active=Math.max(0,Math.min(pages.length-1,n));
  page=active-active%size();
  selected=null;
  render();
  if(page===old||previous.length!==size()||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const forward=page>old;
  const single=size()===1;
  const leaf=document.createElement('div');
  leaf.className='leaf'+(forward?'':' reverse');
  leaf.inert=true;
  const front=previous[forward?size()-1:0];
  const back=book.children[forward?0:size()-1].cloneNode(true);
  let fixed;
  if(!single){
    fixed=previous[forward?0:1];
    fixed.classList.add('still');
    fixed.inert=true;
    book.append(fixed);
  }
  for(const copy of [front,back,fixed]){
    if(!copy)continue;
    copy.classList.remove('active');
    copy.querySelector('.selected b')?.remove();
    copy.querySelector('.selected')?.classList.remove('selected');
  }
  leaf.append(front,back);
  book.append(leaf);
  const angle=forward?-180:180;
  const flip=leaf.animate([
    {transform:'rotateY(0deg)'},
    {transform:'rotateY('+angle/2+'deg) rotateX(-3deg)',offset:.5},
    {transform:'rotateY('+angle+'deg)'}
  ],{duration:760,easing:'cubic-bezier(.38,.09,.28,1)',fill:'forwards'});
  flip.onfinish=()=>{leaf.remove();fixed?.remove()};
}
function step(n){
  if(light.open){if(gallery.length)photos(shot+n)}
  else turn(page+n*size());
}
$('#prev').onclick=()=>step(-1);
$('#next').onclick=()=>step(1);
narrow.onchange=()=>turn(active);
document.addEventListener('keydown',e=>{
  if(editing||e.target.matches('input,textarea,select'))return;
  if(e.key==='ArrowRight')step(1);
  if(e.key==='ArrowLeft')step(-1);
});
let start;
document.addEventListener('touchstart',e=>{start=e.touches[0]});
document.addEventListener('touchend',e=>{
  if(!start||editing)return;
  const dx=start.clientX-e.changedTouches[0].clientX;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(start.clientY-e.changedTouches[0].clientY)*1.5)step(Math.sign(dx));
  start=null;
});
render();
