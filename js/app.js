/* ===== app.js: khởi động ứng dụng ===== */
(function(){
'use strict';
const A=window.APP, h=A.h, CFG=window.DLQT_CONFIG||{};
function nav(){
  const N=A.$('#sidenav'); N.innerHTML='';
  const items=[['head','Học tập'],['home','Trang chủ','#/'],['book','Địa lí 6','#/lop/6'],['book','Địa lí 7','#/lop/7'],['book','Địa lí 8','#/lop/8'],['book','Địa lí 9','#/lop/9'],['sep'],['head','Công cụ'],['chat','Trợ lý AI','#/tro-ly'],['mind','Sơ đồ tư duy','#/so-do'],['map','Khám phá trực quan','#/kham-pha'],['tool','Thực hành Địa lí','#/thuc-hanh'],['quiz','Luyện tập','#/luyen-tap'],['check','Kiểm tra kiến thức','#/kiem-tra'],['search','Tìm kiếm','#/tim-kiem'],['sep'],['head','Cá nhân'],['note','Sổ tay Địa lí','#/so-tay'],['chart','Tiến độ học tập','#/tien-do'],['teacher','Góc giáo viên','#/giao-vien'],['gear','Cài đặt','#/cai-dat']];
  items.forEach(it=>{ if(it[0]==='sep') N.appendChild(h('div',{class:'sep'})); else if(it[0]==='head') N.appendChild(h('div',{class:'navhead'},it[1])); else N.appendChild(h('a',{href:it[2],html:A.icon(it[0])+'<span>'+A.esc(it[1])+'</span>'})); });
  N.appendChild(h('div',{class:'small muted',style:{padding:'1rem .7rem'}},CFG.brand||'',h('br'),CFG.author||'',h('br'),CFG.unit||''));
}
function init(){
  if(!A.grade('6')){ A.$('#view').innerHTML='<div class="card"><h2>Chưa tải được học liệu</h2><p>Hãy kiểm tra thư mục <code>data/</code> nằm cạnh tệp index.html.</p></div>'; return; }
  A.applySettings();
  A.$('#brand').innerHTML=A.logo()+'<span><b>'+A.esc(CFG.appName||'Trợ lý học tập Địa lí AI')+'</b><small>'+A.esc(CFG.brand||'')+' · '+A.esc(CFG.slogan||'')+'</small></span>';
  A.$('#btnMenu').innerHTML=A.icon('menu'); A.$('#btnMenu').onclick=()=>document.body.classList.toggle('navopen');
  const th=A.$('#btnTheme'); const setThIcon=()=>{ th.innerHTML=A.icon(A.store.get().settings.theme==='dark'?'sun':'moon'); }; setThIcon();
  th.onclick=()=>{ const S=A.store.get(); S.settings.theme=S.settings.theme==='dark'?'light':'dark'; A.store.save(); A.applySettings(); setThIcon(); };
  A.$('#btnFull').innerHTML=A.icon('full'); A.$('#btnFull').onclick=()=>A.fullscreen();
  A.$('#aiBadge').onclick=()=>A.go('#/cai-dat');
  A.$('#topSearch').onsubmit=e=>{ e.preventDefault(); const q=A.$('#topQ').value.trim(); if(q) A.go('#/tim-kiem?q='+encodeURIComponent(q)); };
  nav(); A.updateAIBadge(); A.render();
  A.aiInit().then(()=>A.updateAIBadge());
  document.addEventListener('click',e=>{ if(document.body.classList.contains('navopen') && !e.target.closest('.sidenav') && !e.target.closest('#btnMenu')) document.body.classList.remove('navopen'); });
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
