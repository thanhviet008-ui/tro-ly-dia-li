/* ===== mindmap.js: sơ đồ tư duy tương tác (SVG) ===== */
(function(){
'use strict';
const A=window.APP, h=A.h;
const NS='http://www.w3.org/2000/svg';
const COLORS=['#0b6fa4','#2e9b57','#c9772b','#7a4fb3','#d14d72','#178a8a','#8a6d1d'];
function el(t,a){ const e=document.createElementNS(NS,t); for(const k in a) e.setAttribute(k,a[k]); return e; }
function shorten(s,n){ s=String(s); return s.length>n? s.slice(0,n-1)+'…' : s; }
function wrapText(s, max){ const w=String(s).split(' '); const lines=[]; let cur=''; w.forEach(x=>{ if((cur+' '+x).trim().length>max){ if(cur) lines.push(cur); cur=x; } else cur=(cur+' '+x).trim(); }); if(cur) lines.push(cur); return lines.slice(0,4); }

A.lessonTree = function(L){
  return {t:L.title.replace(/^Bài \d+\.\s*/,''), c:(L.sections||[]).map(s=>({t:s.t, c:s.pts.map(p=>({t:p}))})).concat((L.terms||[]).length?[{t:'Thuật ngữ',c:L.terms.map(x=>({t:x.t+': '+x.d}))}]:[])};
};
A.chapterTree = function(g, ch){
  return {t:ch.title, c:ch.lessons.map(id=>{ const L=A.lesson(g,id); return {t:L.title, c:(L.sections||[]).map(s=>({t:s.t}))}; })};
};

A.renderMindmap = function(container, tree, title){
  container.innerHTML='';
  const wrap=h('div',{class:'mmwrap'}); container.appendChild(wrap);
  const svg=el('svg',{role:'img','aria-label':'Sơ đồ tư duy: '+(title||tree.t)}); wrap.appendChild(svg);
  const g=el('g',{}); svg.appendChild(g);
  let view={x:0,y:0,k:1};
  // trạng thái mở/đóng
  let id=0; (function mark(n,d){ n._id=id++; n._d=d; n._open = d<2; (n.c||[]).forEach(c=>mark(c,d+1)); })(tree,0);
  const NODE_W=[230,210,250], LH=16;
  function size(n){ const max=n._d===0?24:(n._d===1?26:36); const lines=wrapText(n.t, max); return {lines, w:NODE_W[Math.min(n._d,2)], h: 12+lines.length*LH}; }
  function layout(){
    // bố trí hai bên: nhánh lẻ bên phải, nhánh chẵn bên trái
    const kids=tree.c||[]; const right=kids.filter((_,i)=>i%2===0), left=kids.filter((_,i)=>i%2===1);
    const pos=[];
    function sub(n, depth, dir, y0){ const s=size(n); n._s=s; let y=y0; const children=n._open?(n.c||[]):[];
      if(!children.length){ n._y=y0+s.h/2; return s.h+10; }
      let tot=0; children.forEach(c=>{ tot+=sub(c,depth+1,dir,y+tot); });
      n._y=(children[0]._y+children[children.length-1]._y)/2; return Math.max(tot, s.h+10); }
    let hR=0; right.forEach(n=>{ hR+=sub(n,1,1,hR)+8; });
    let hL=0; left.forEach(n=>{ hL+=sub(n,1,-1,hL)+8; });
    const offR=-hR/2, offL=-hL/2;
    function setX(n, depth, dir, off){ n._x = dir*(depth===1?300:300+ (depth-1)*280); n._y+=off; n._dir=dir; if(n._open)(n.c||[]).forEach(c=>setX(c,depth+1,dir,off)); }
    right.forEach(n=>setX(n,1,1,offR)); left.forEach(n=>setX(n,1,-1,offL));
    tree._x=0; tree._y=0; tree._s=size(tree);
  }
  function draw(){
    g.innerHTML=''; layout();
    const links=el('g',{}), nodes=el('g',{}); g.appendChild(links); g.appendChild(nodes);
    function rec(n, color){
      const s=n._s; const x=n._x - (n===tree? s.w/2 : (n._dir<0? s.w : 0)), y=n._y-s.h/2;
      (n._open?(n.c||[]):[]).forEach((c,i)=>{ const col = n===tree? COLORS[i%COLORS.length] : color;
        const x1 = n===tree? 0 : (n._dir>0? n._x+s.w : n._x - s.w), y1=n._y, x2=c._dir>0? c._x : c._x, y2=c._y;
        const mx=(x1+x2)/2; links.appendChild(el('path',{d:`M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`,fill:'none',stroke:col,'stroke-width':n===tree?3:2,opacity:.8}));
        rec(c,col); });
      const ng=el('g',{class:'mmnode',transform:`translate(${x},${y})`,tabindex:0});
      const fill = n===tree? '#0b6fa4' : (n._d===1? color : '#ffffff');
      ng.appendChild(el('rect',{width:s.w,height:s.h,rx:10,fill, stroke: color||'#0b6fa4'}));
      s.lines.forEach((ln,i)=>{ const t=el('text',{x:10,y:18+i*LH,'font-weight':n._d<2?'700':'400',fill:n._d<2?'#fff':'#15324a'}); t.textContent=ln; ng.appendChild(t); });
      if((n.c||[]).length){ const t=el('text',{x:s.w-16,y:16,'font-weight':'700',fill:n._d<2?'#fff':color}); t.textContent=n._open?'−':'+'; ng.appendChild(t); }
      const tip=el('title',{}); tip.textContent=n.t; ng.appendChild(tip);
      const toggle=()=>{ if((n.c||[]).length){ n._open=!n._open; draw(); } };
      ng.addEventListener('click',toggle); ng.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); toggle(); } });
      nodes.appendChild(ng);
    }
    rec(tree,'#0b6fa4');
    apply();
  }
  function bbox(){ const b=g.getBBox(); return b; }
  function fit(){ const b=bbox(); const W=wrap.clientWidth||800, H=wrap.clientHeight||600; const k=Math.min(W/(b.width+60), H/(b.height+60), 1.4); view.k=k; view.x=W/2-(b.x+b.width/2)*k; view.y=H/2-(b.y+b.height/2)*k; apply(); }
  function apply(){ g.setAttribute('transform',`translate(${view.x},${view.y}) scale(${view.k})`); }
  // kéo, thu phóng
  let drag=null;
  svg.addEventListener('pointerdown',e=>{ if(e.target.closest('.mmnode')) return; drag={x:e.clientX,y:e.clientY,vx:view.x,vy:view.y}; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener('pointermove',e=>{ if(!drag) return; view.x=drag.vx+e.clientX-drag.x; view.y=drag.vy+e.clientY-drag.y; apply(); });
  svg.addEventListener('pointerup',()=>drag=null);
  svg.addEventListener('wheel',e=>{ e.preventDefault(); const r=svg.getBoundingClientRect(); const mx=e.clientX-r.left, my=e.clientY-r.top; const f=e.deltaY<0?1.12:1/1.12; view.x=mx-(mx-view.x)*f; view.y=my-(my-view.y)*f; view.k*=f; apply(); },{passive:false});
  const zoom=f=>{ const W=wrap.clientWidth/2,H=wrap.clientHeight/2; view.x=W-(W-view.x)*f; view.y=H-(H-view.y)*f; view.k*=f; apply(); };
  const setAll=open=>{ (function r(n){ if(n!==tree) n._open=open; (n.c||[]).forEach(r); })(tree); tree._open=true; draw(); fit(); };
  const tools=h('div',{class:'mmtools noprint'},
    h('button',{class:'btn sm',onclick:()=>zoom(1.2),title:'Phóng to'},'＋'),
    h('button',{class:'btn sm',onclick:()=>zoom(1/1.2),title:'Thu nhỏ'},'－'),
    h('button',{class:'btn sm',onclick:fit},'Vừa khung'),
    h('button',{class:'btn sm',onclick:()=>setAll(true)},'Mở hết'),
    h('button',{class:'btn sm',onclick:()=>setAll(false)},'Thu gọn'),
    h('button',{class:'btn sm',onclick:()=>{ A.fullscreen(wrap); setTimeout(fit,300); }},'Toàn màn hình'),
    h('button',{class:'btn sm',onclick:()=>exportPNG()},'Tải ảnh PNG'),
    h('button',{class:'btn sm',onclick:()=>printMap()},'In'));
  wrap.appendChild(tools);
  function svgString(){ const b=bbox(); const pad=30; const c=svg.cloneNode(true); c.removeAttribute('style'); const gg=c.querySelector('g'); gg.setAttribute('transform',`translate(${-b.x+pad},${-b.y+pad})`);
    c.setAttribute('xmlns',NS); c.setAttribute('width',b.width+2*pad); c.setAttribute('height',b.height+2*pad+30); c.setAttribute('viewBox',`0 0 ${b.width+2*pad} ${b.height+2*pad+30}`);
    const st=document.createElementNS(NS,'style'); st.textContent='text{font-family:Segoe UI,Roboto,Arial,sans-serif;font-size:13px}'; c.insertBefore(st,c.firstChild);
    const bg=el('rect',{x:0,y:0,width:b.width+2*pad,height:b.height+2*pad+30,fill:'#fff'}); c.insertBefore(bg,st.nextSibling);
    const cap=el('text',{x:pad,y:b.height+2*pad+18,fill:'#5b7186','font-size':'12'}); cap.textContent='Địa Lý Quanh Ta – Trợ lý học tập Địa lí AI'; c.appendChild(cap);
    return {s:new XMLSerializer().serializeToString(c), w:b.width+2*pad, h:b.height+2*pad+30}; }
  function exportPNG(){ const {s,w,h:hh}=svgString(); const img=new Image(); const sc=2;
    img.onload=()=>{ const cv=document.createElement('canvas'); cv.width=w*sc; cv.height=hh*sc; const cx=cv.getContext('2d'); cx.scale(sc,sc); cx.drawImage(img,0,0); cv.toBlob(b=>A.download('so-do-tu-duy-'+A.fold(title||tree.t).replace(/ /g,'-').slice(0,40)+'.png', b),'image/png'); };
    img.onerror=()=>A.toast('Không tạo được ảnh trên trình duyệt này.');
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s); }
  function printMap(){ if(A.inClaude()){ A.toast('Trong Claude không in trực tiếp được – hãy bấm “Tải ảnh PNG” rồi in ảnh.',4500); return; } const {s}=svgString(); const w=window.open('','_blank'); if(!w){ A.toast('Trình duyệt chặn cửa sổ in. Hãy dùng “Tải ảnh PNG” rồi in ảnh.'); return; }
    w.document.write('<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Sơ đồ tư duy</title><style>body{margin:0}svg{max-width:100%;height:auto}</style></head><body>'+s+'<script>setTimeout(function(){print()},300)<\/script></body></html>'); w.document.close(); }
  draw(); requestAnimationFrame(fit);
  return {fit};
};
})();
