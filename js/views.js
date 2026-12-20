/* ===== views.js: các màn hình chính ===== */
(function(){
'use strict';
const A=window.APP, h=A.h, CFG=window.DLQT_CONFIG||{};
const gradeName = g => 'Địa lí '+g;
const GDESC={'6':'Bản đồ, Trái Đất, các thành phần tự nhiên, con người và thiên nhiên','7':'Thiên nhiên, dân cư, kinh tế các châu lục','8':'Địa lí tự nhiên Việt Nam, biển đảo Việt Nam','9':'Dân cư, các ngành kinh tế và các vùng kinh tế – xã hội Việt Nam'};
function gradeProgress(g){ const G=A.grade(g); if(!G) return 0; const S=A.store.get(); const ids=G.chapters.flatMap(c=>c.lessons); const d=ids.filter(id=>S.done[g+'/'+id]).length; return ids.length? d/ids.length : 0; }

/* ---------- Trang chủ ---------- */
A.route(/^\/$/, (v)=>{
  const w=h('div',{class:'wrap'}); v.appendChild(w); const S=A.store.get();
  const hero=h('section',{class:'hero'});
  const left=h('div',null, h('div',{class:'small',style:{fontWeight:700,letterSpacing:'1px',color:'var(--leaf-d)'}}, CFG.brand||'ĐỊA LÝ QUANH TA'), h('h1',null,CFG.appName||'Trợ lý học tập Địa lí AI'), h('div',{class:'slogan'},CFG.slogan),
    h('p',{class:'muted'},'Học Địa lí lớp 6 – 9 theo bộ sách Kết nối tri thức với cuộc sống: hỏi đáp với trợ lý, tự học từng bước, sơ đồ tư duy, bản đồ và mô hình trực quan, luyện tập có giải thích.'),
    h('div',{class:'row'}, h('a',{class:'btn pri',href:'#/tro-ly'},A.iconEl('chat'),' Hỏi trợ lý ngay'), S.last? h('a',{class:'btn',href:S.last},'▶ Học tiếp bài đang dừng'):null, h('a',{class:'btn',href:'#/kiem-tra'},A.iconEl('quiz'),' Kiểm tra nhanh')));
  hero.appendChild(left); hero.appendChild(h('div',{class:'mascotbox',html:A.mascot()})); w.appendChild(hero);
  w.appendChild(h('h2',null,'Chọn lớp học'));
  const gc=h('div',{class:'gradecards'});
  ['6','7','8','9'].forEach(g=>{ const p=gradeProgress(g); const G=A.grade(g); const n=G?G.chapters.reduce((a,c)=>a+c.lessons.length,0):0;
    gc.appendChild(h('a',{class:'gradecard gc'+g,href:'#/lop/'+g},h('span',{html:A.icon(g==='6'?'globe':g==='7'?'map':g==='8'?'star':'chart','class="deco"')}),
      h('div',null,h('div',{class:'num'},g),h('div',{class:'t'},gradeName(g))),h('div',{class:'d'},GDESC[g]),h('div',{class:'d'},n+' bài học · đã hoàn thành '+Math.round(p*100)+'%'),h('div',{class:'bar'},h('i',{style:{width:Math.round(p*100)+'%'}})))); });
  w.appendChild(gc);
  w.appendChild(h('h2',null,'Chức năng'));
  const F=[['chat','Trợ lý AI','Hỏi đáp theo bài học','#/tro-ly'],['book','Thư viện bài học','Kiến thức lớp 6 – 9','#/lop/6'],['steps','Hướng dẫn tự học','5 bước khám phá','#/lop/6?tab=tuhoc'],['mind','Sơ đồ tư duy','Theo bài và chương','#/so-do'],['map','Khám phá trực quan','Mô hình, bản đồ tương tác','#/kham-pha'],['tool','Thực hành Địa lí','Bản đồ, biểu đồ, số liệu','#/thuc-hanh'],['quiz','Luyện tập','Câu hỏi phân hoá','#/luyen-tap'],['check','Kiểm tra kiến thức','Chấm điểm, giải thích','#/kiem-tra'],['note','Sổ tay Địa lí','Ghi chú, câu hỏi yêu thích','#/so-tay'],['chart','Theo dõi tiến độ','Kết quả học tập','#/tien-do'],['teacher','Góc giáo viên','Quản lí học liệu','#/giao-vien'],['search','Tìm kiếm thông minh','Trên cả 4 khối lớp','#/tim-kiem']];
  const fg=h('div',{class:'featgrid'}); F.forEach(f=>fg.appendChild(h('a',{class:'feat',href:f[3]},h('span',{html:A.icon(f[0])}),h('b',null,f[1]),h('span',null,f[2])))); w.appendChild(fg);
  w.appendChild(h('p',{class:'srcnote'}, (CFG.author||'')+' · '+(CFG.unit||'')+' · Học liệu biên soạn từ SGK, SGV Lịch sử và Địa lí 6 – 9 (Kết nối tri thức với cuộc sống), Chương trình GDPT 2018, Kế hoạch giáo dục và ngân hàng câu hỏi của tổ chuyên môn. Chế độ hiện tại: '+A.aiLabel()+'.'));
});

/* ---------- Danh mục lớp ---------- */
A.route(/^\/lop\/([6-9])$/, (v,[g],P)=>{
  const G=A.grade(g); const w=h('div',{class:'wrap'}); v.appendChild(w); const S=A.store.get(); const tab=P.get('tab');
  w.appendChild(A.breadcrumbs([['Trang chủ','#/'],[gradeName(g)]]));
  w.appendChild(h('div',{class:'row'},h('h1',{style:{margin:0,color:A.gradeColor(g)}},gradeName(g)),h('span',{class:'spacer'}),['6','7','8','9'].filter(x=>x!==g).map(x=>h('a',{class:'btn sm',href:'#/lop/'+x+(tab?'?tab='+tab:'')},'Lớp '+x))));
  w.appendChild(h('p',{class:'muted'},GDESC[g]+'. Chọn bài để học'+(tab==='tuhoc'?' theo chế độ tự học 5 bước.':'.')));
  G.chapters.forEach(c=>{
    const sec=h('section',{class:'chapter card'});
    sec.appendChild(h('h3',null,c.title,h('span',{class:'spacer'}),h('a',{class:'btn sm',href:'#/so-do/'+g+'/'+c.id},A.iconEl('mind'),' Sơ đồ chương')));
    const ul=h('ul',{class:'lessonlist'});
    c.lessons.forEach(id=>{ const L=A.lesson(g,id); const m=L.title.match(/^(Bài \d+|Bài mở đầu|Chủ đề chung \d)\.?\s*(.*)$/); ul.appendChild(h('li',null,h('a',{href:'#/bai/'+g+'/'+id+(tab?'?tab='+tab:'')},h('span',{class:'no'},m?m[1]:''),h('span',null,m?m[2]:L.title),h('span',{class:'tick'},S.done[g+'/'+id]?'✔':(L.page?'tr. '+L.page:''))))); });
    sec.appendChild(ul); w.appendChild(sec);
  });
});

/* ---------- Trang bài học ---------- */
A.route(/^\/bai\/([6-9])\/([a-z0-9]+)$/, (v,[g,id],P)=>{
  const L=A.lesson(g,id); if(!L){ v.appendChild(h('div',{class:'card'},'Không tìm thấy bài học.')); return; }
  const ch=A.chapterOf(g,id); L.chapter=ch&&ch.title; A.markSeen(L.key);
  const w=h('div',{class:'wrap'}); v.appendChild(w);
  w.appendChild(A.breadcrumbs([['Trang chủ','#/'],[gradeName(g),'#/lop/'+g],[ch?ch.title:'']]));
  const S=A.store.get(); const done=!!S.done[L.key]; const fav=S.favL.includes(L.key);
  const doneBtn=h('button',{class:'btn '+(done?'green':''),onclick:()=>{ const S=A.store.get(); if(S.done[L.key]) delete S.done[L.key]; else S.done[L.key]=Date.now(); A.store.save(); A.render(); }},done?'✔ Đã hoàn thành':'Đánh dấu hoàn thành');
  const favBtn=h('button',{class:'btn',onclick:()=>{ const S=A.store.get(); const i=S.favL.indexOf(L.key); if(i>=0) S.favL.splice(i,1); else S.favL.push(L.key); A.store.save(); A.render(); }},fav?'★ Đã lưu':'☆ Lưu bài');
  w.appendChild(h('div',{class:'lessonhead'},h('h1',null,L.title),h('div',{class:'row noprint'},doneBtn,favBtn,h('a',{class:'btn',href:'#/trinh-chieu/'+g+'/'+id},A.iconEl('play'),' Trình chiếu'))));
  w.appendChild(h('div',{class:'small muted'},gradeName(g)+' · '+(L.page?'SGK trang '+L.page+' · ':'')+(L.tiet?L.tiet+' tiết (KHGD 2026–2027)':'')));
  const tabs=[['kienthuc','book','Kiến thức'],['tuhoc','steps','Tự học 5 bước'],['sodo','mind','Sơ đồ tư duy'],['khampha','map','Trực quan'],['luyentap','quiz','Luyện tập'],['hoi','chat','Hỏi trợ lý'],['ghichu','note','Ghi chú']];
  const cur=P.get('tab')||'kienthuc';
  const tb=h('div',{class:'tabs noprint',role:'tablist'}); tabs.forEach(t=>tb.appendChild(h('button',{class:cur===t[0]?'on':'',role:'tab','aria-selected':cur===t[0]?'true':'false',onclick:()=>A.go('#/bai/'+g+'/'+id+'?tab='+t[0])},h('span',{html:A.icon(t[1])}),t[2]))); w.appendChild(tb);
  const body=h('div'); w.appendChild(body);
  ({kienthuc:knowledge,tuhoc:selfStudy,sodo:mm,khampha:visual,luyentap:practice,hoi:ask,ghichu:notes}[cur]||knowledge)(body,L);
  // điều hướng bài trước/sau
  const all=A.grade(g).chapters.flatMap(c=>c.lessons); const i=all.indexOf(id);
  w.appendChild(h('div',{class:'row noprint',style:{marginTop:'1rem'}}, i>0?h('a',{class:'btn',href:'#/bai/'+g+'/'+all[i-1]+(cur!=='kienthuc'?'?tab='+cur:'')},'← '+A.lesson(g,all[i-1]).title.split('.')[0]):null, h('span',{class:'spacer'}), i<all.length-1?h('a',{class:'btn',href:'#/bai/'+g+'/'+all[i+1]+(cur!=='kienthuc'?'?tab='+cur:'')},A.lesson(g,all[i+1]).title.split('.')[0]+' →'):null));
});

function knowledge(b,L){
  const c=h('div',{class:'card'});
  if(L.yccd&&L.yccd.length){ c.appendChild(h('h2',null,'🎯 Yêu cầu cần đạt')); c.appendChild(h('ul',null,L.yccd.map(y=>h('li',null,y)))); }
  c.appendChild(h('div',{class:'kbox'},h('span',null,'❓'),h('div',null,h('b',null,'Khởi động: '),L.intro)));
  b.appendChild(c);
  const k=h('div',{class:'card'}); k.appendChild(h('h2',null,'📘 Kiến thức trọng tâm'));
  (L.sections||[]).forEach((s,i)=>k.appendChild(h('div',{class:'sec'},h('h3',null,(i+1)+'. '+s.t),h('ul',null,s.pts.map(p=>h('li',null,p))),s.q?h('div',{class:'small muted'},'🤔 Câu hỏi gợi mở: '+s.q):null)));
  if(L.images&&L.images.length){ k.appendChild(h('h3',null,'Hình ảnh, bản đồ, biểu đồ')); const gal=h('div',{class:'grid g3'}); L.images.forEach(im=>gal.appendChild(h('figure',{style:{margin:0}},h('img',{src:im.src,alt:im.cap||'',style:{width:'100%',borderRadius:'10px'}}),h('figcaption',{class:'small'},im.cap||'')))); k.appendChild(gal); }
  b.appendChild(k);
  const vis=(L.visuals||[]).filter(x=>A.MODELS[x]);
  if(vis.length){ const c2=h('div',{class:'card'}); c2.appendChild(h('h3',null,'🗺️ Hình ảnh, bản đồ, mô hình tương tác cho bài này')); c2.appendChild(h('div',{class:'row'},vis.map(x=>h('a',{class:'btn',href:'#/kham-pha/'+x},A.MODELS[x].title)))); b.appendChild(c2); }
  const g2=h('div',{class:'grid g2'});
  const t=h('div',{class:'card'}); t.appendChild(h('h2',null,'🔤 Thuật ngữ địa lí')); const dl=h('dl',{class:'terms'}); (L.terms||[]).forEach(x=>{ dl.appendChild(h('dt',null,x.t)); dl.appendChild(h('dd',null,x.d)); }); t.appendChild(dl); g2.appendChild(t);
  const r=h('div',{class:'card'}); r.appendChild(h('h2',null,'📌 Nội dung cần ghi nhớ')); r.appendChild(h('div',{class:'remember'},h('ul',null,(L.remember||[]).map(x=>h('li',null,x))))); r.appendChild(h('h3',null,'🌏 Ví dụ minh hoạ')); r.appendChild(h('ul',null,(L.examples||[]).map(x=>h('li',null,x)))); g2.appendChild(r);
  b.appendChild(g2);
  const f=h('div',{class:'card faq'}); f.appendChild(h('h2',null,'💬 Câu hỏi thường gặp')); (L.faq||[]).forEach(x=>f.appendChild(h('details',null,h('summary',null,x.q),h('p',null,x.a)))); b.appendChild(f);
  const a=h('div',{class:'card'}); a.appendChild(h('h2',null,'🛠️ Câu hỏi vận dụng thực tiễn')); a.appendChild(h('ol',null,(L.apply||[]).map(x=>h('li',null,x))));
  if((L.skills||[]).length){ a.appendChild(h('div',{class:'row'},h('span',{class:'small'},'Rèn kĩ năng liên quan:'),L.skills.filter(s=>A.SKILLS[s]).map(s=>h('a',{class:'chip green',href:'#/thuc-hanh/'+s},A.SKILLS[s].title)))); }
  b.appendChild(a);
  b.appendChild(h('p',{class:'srcnote'},'Nguồn: '+A.srcText(L)+'. Kiến thức được biên soạn lại bằng lời văn phù hợp học sinh, không chép nguyên văn SGK; YCCĐ theo Kế hoạch giáo dục môn Lịch sử và Địa lí năm học 2026–2027 của tổ chuyên môn. Số liệu ghi năm theo SGK bản cập nhật; các nội dung mở rộng được ghi rõ.'));
}

function selfStudy(b,L){
  const key='tuhoc:'+L.key; const S=A.store.get(); S.steps=S.steps||{}; let st=S.steps[key]||0;
  const steps=['Khởi động','Khám phá kiến thức','Giải thích và hình thành kiến thức','Luyện tập','Vận dụng thực tế'];
  const bar=h('div',{class:'steps'}); const body=h('div',{class:'card'});
  const go=i=>{ st=i; const S=A.store.get(); S.steps=S.steps||{}; S.steps[key]=Math.max(S.steps[key]||0,i); A.store.save(); draw(); };
  const draw=()=>{ bar.innerHTML=''; steps.forEach((s,i)=>bar.appendChild(h('button',{class:(i===st?'on ':'')+(i<(A.store.get().steps[key]||0)?'done':''),onclick:()=>go(i)},h('b',null,'Bước '+(i+1)),s)));
    body.innerHTML=''; body.appendChild(h('h2',null,'Bước '+(st+1)+': '+steps[st]));
    if(st===0){ body.appendChild(h('div',{class:'kbox'},h('span',{html:A.mascot('think'),style:{width:'70px',flex:'none'}}),h('div',null,h('p',null,h('b',null,L.intro)),h('p',null,'Em hãy suy nghĩ và ghi nhanh dự đoán của mình. Sau bài học, em sẽ quay lại kiểm tra dự đoán nhé!'))));
      const ta=h('textarea',{class:'inp',placeholder:'Dự đoán của em…'}); ta.value=(A.store.get().notes[L.key+':dudoan']||''); ta.oninput=()=>{ const S=A.store.get(); S.notes[L.key+':dudoan']=ta.value; A.store.save(); }; body.appendChild(ta);
      if(L.yccd) body.appendChild(h('details',null,h('summary',null,'Sau bài này em cần đạt được gì?'),h('ul',null,L.yccd.map(y=>h('li',null,y))))); }
    if(st===1){ body.appendChild(h('p',null,'Đọc SGK '+(L.page?'từ trang '+L.page:'')+' và lần lượt trả lời các câu hỏi khám phá. Bấm “Gợi ý” khi cần – hãy tự nghĩ trước!'));
      (L.sections||[]).forEach((s,i)=>{ const ans=h('div',{class:'hidden'},h('ul',null,s.pts.map(p=>h('li',null,p))));
        body.appendChild(h('div',{class:'sec'},h('h3',null,'Nhiệm vụ '+(i+1)+': '+s.t),h('p',null,s.q||'Tóm tắt nội dung chính của mục này.'),h('textarea',{class:'inp',rows:2,placeholder:'Câu trả lời của em…'}),h('button',{class:'btn sm',onclick:e=>{ ans.classList.toggle('hidden'); e.target.textContent=ans.classList.contains('hidden')?'Gợi ý / đối chiếu':'Ẩn gợi ý'; }},'Gợi ý / đối chiếu'),ans)); });
      (L.visuals||[]).filter(x=>A.MODELS[x]).slice(0,2).forEach(x=>body.appendChild(h('a',{class:'btn sm',href:'#/kham-pha/'+x},'🔍 Khám phá: '+A.MODELS[x].title))); }
    if(st===2){ body.appendChild(h('p',null,'Hình thành kiến thức: đọc các thuật ngữ, ý ghi nhớ và giải thích bằng lời của em.'));
      const dl=h('dl',{class:'terms'}); (L.terms||[]).forEach(x=>{ dl.appendChild(h('dt',null,x.t)); dl.appendChild(h('dd',null,x.d)); }); body.appendChild(dl);
      body.appendChild(h('div',{class:'remember'},h('b',null,'Ghi nhớ'),h('ul',null,(L.remember||[]).map(x=>h('li',null,x)))));
      body.appendChild(h('div',{class:'faq'},(L.faq||[]).map(x=>h('details',null,h('summary',null,'Vì sao? '+x.q),h('p',null,x.a)))));
      body.appendChild(h('a',{class:'btn green',href:'#/bai/'+L.g+'/'+L.id+'?tab=hoi'},'Còn thắc mắc? Hỏi trợ lý')); }
    if(st===3){ const box=h('div'); body.appendChild(box); const qs=A.questionsFor(L.g,L.id).filter(q=>q.type!=='essay'); const pick=['NB','NB','TH','VD'].map(lv=>A.shuffle(qs.filter(q=>q.lv===lv))[0]).filter(Boolean); const extra=A.shuffle(qs.filter(q=>!pick.includes(q))).slice(0,2); A.renderQuizSet(box,[...new Set(pick.concat(extra))]); }
    if(st===4){ body.appendChild(h('p',null,'Vận dụng kiến thức vào thực tế (chọn ít nhất 1 nhiệm vụ):')); body.appendChild(h('ol',null,(L.apply||[]).map(x=>h('li',null,x))));
      const ess=A.questionsFor(L.g,L.id).filter(q=>q.type==='essay'&&q.lv==='VD'); if(ess[0]) body.appendChild(A.renderQuestion(ess[0],{n:1}));
      body.appendChild(h('div',{class:'row'},h('button',{class:'btn green',onclick:()=>{ A.markDone(L.key); A.toast('Tuyệt vời! Em đã hoàn thành bài “'+L.title+'”.'); A.render(); }},'✔ Hoàn thành bài học'))); }
    body.appendChild(h('div',{class:'row',style:{marginTop:'1rem'}},st>0?h('button',{class:'btn',onclick:()=>go(st-1)},'← Bước trước'):null,h('span',{class:'spacer'}),st<4?h('button',{class:'btn pri',onclick:()=>go(st+1)},'Bước tiếp →'):null));
  };
  b.appendChild(bar); b.appendChild(body); draw();
}
function mm(b,L){ b.appendChild(h('p',{class:'muted small'},'Bấm vào một nhánh để mở rộng/thu gọn; kéo để di chuyển; lăn chuột hoặc dùng nút ＋/－ để phóng to, thu nhỏ.')); A.renderMindmap(b, A.lessonTree(L), L.title); }
function visual(b,L){ const vis=(L.visuals||[]).filter(x=>A.MODELS[x]); if(!vis.length){ b.appendChild(h('div',{class:'card'},'Bài này chưa có mô hình riêng. ',h('a',{href:'#/kham-pha'},'Xem tất cả mô hình trực quan'))); return; }
  const sel=h('div',{class:'row'}); const box=h('div'); vis.forEach((x,i)=>sel.appendChild(h('button',{class:'btn'+(i===0?' pri':''),onclick:e=>{ sel.querySelectorAll('.btn').forEach(bb=>bb.classList.remove('pri')); e.target.classList.add('pri'); box.innerHTML=''; A.renderModel(box,x); }},A.MODELS[x].title))); b.appendChild(sel); b.appendChild(box); A.renderModel(box,vis[0]); }
function practice(b,L){
  const all=A.questionsFor(L.g,L.id).concat(A.mapQuestions(L.g).filter(q=>q.l===L.id));
  const lv=h('select',{class:'inp',style:{maxWidth:'200px'}},h('option',{value:''},'Tất cả mức độ'),h('option',{value:'NB'},'Nhận biết'),h('option',{value:'TH'},'Thông hiểu'),h('option',{value:'VD'},'Vận dụng'));
  const ty=h('select',{class:'inp',style:{maxWidth:'220px'}},h('option',{value:''},'Tất cả dạng câu hỏi'),Object.keys(A.QTYPE).filter(k=>all.some(q=>q.type===k)).map(k=>h('option',{value:k},A.QTYPE[k])));
  const box=h('div');
  const run=()=>A.renderQuizSet(box, A.shuffle(all.filter(q=>(!lv.value||q.lv===lv.value)&&(!ty.value||q.type===ty.value))), {onRetry:run});
  b.appendChild(h('div',{class:'card row noprint'},h('b',null,all.length+' câu hỏi'),lv,ty,h('button',{class:'btn pri',onclick:run},'Bắt đầu / Trộn lại')));
  b.appendChild(box); run();
}
function ask(b,L){ A.chatUI(b,{lesson:L}); }
function notes(b,L){ const S=A.store.get(); const ta=h('textarea',{class:'inp',rows:10,placeholder:'Ghi chú của em cho bài này (tự động lưu trên thiết bị)…'}); ta.value=S.notes[L.key]||''; ta.oninput=()=>{ const S=A.store.get(); S.notes[L.key]=ta.value; A.store.save(); };
  b.appendChild(h('div',{class:'card'},h('h2',null,'📝 Ghi chú cá nhân'),ta,h('div',{class:'small muted'},'Ghi chú được lưu tự động trên thiết bị này; xem lại trong Sổ tay Địa lí.'))); }

/* ---------- Trợ lý hỏi đáp ---------- */
A.chatUI = function(container, opt){
  opt=opt||{}; let L=opt.lesson||null; const hist=[]; let mode='de-hieu', ctrl=null;
  const wrap=h('div');
  const ctx=h('div',{class:'ctxbar'});
  if(!opt.lesson){ const sel=h('select',{'aria-label':'Chọn bài học'}); sel.appendChild(h('option',{value:''},'Tất cả các lớp (tự tìm bài phù hợp)')); ['6','7','8','9'].forEach(g=>{ const og=h('optgroup',{label:gradeName(g)}); A.grade(g).chapters.forEach(c=>c.lessons.forEach(id=>og.appendChild(h('option',{value:g+'/'+id},A.lesson(g,id).title)))); sel.appendChild(og); });
    const S=A.store.get(); if(S.chatLesson){ sel.value=S.chatLesson; const [g,id]=S.chatLesson.split('/'); L=A.lesson(g,id); }
    sel.onchange=()=>{ const v=sel.value; L=v?A.lesson(...v.split('/')):null; if(L) L.chapter=(A.chapterOf(L.g,L.id)||{}).title; const S=A.store.get(); S.chatLesson=v; A.store.save(); };
    ctx.appendChild(h('b',null,'Đang học: ')); ctx.appendChild(sel); }
  else ctx.appendChild(h('span',null,h('b',null,'Đang học: '),gradeName(L.g)+' · '+L.title));
  const badge=h('span',{class:'chip '+(A.aiBackend()==='offline'?'sand':'green')},A.aiLabel()); ctx.appendChild(badge);
  wrap.appendChild(ctx);
  if(A.aiBackend()==='offline') wrap.appendChild(h('div',{class:'notice'},'Chế độ ngoại tuyến: trợ lý tra cứu trong cơ sở học liệu biên soạn sẵn, không phải AI tạo sinh. Thầy cô có thể bật AI trực tuyến trong ',h('a',{href:'#/cai-dat'},'Cài đặt'),'.'));
  const chat=h('div',{class:'chat'}); const log=h('div',{class:'chatlog','aria-live':'polite'}); chat.appendChild(log);
  const modes=h('div',{class:'chatmodes'}); A.AI_MODES.forEach(m=>{ const bt=h('button',{class:m.id===mode?'on':'',onclick:()=>{ mode=m.id; modes.querySelectorAll('button').forEach(x=>x.classList.remove('on')); bt.classList.add('on'); if(m.id==='kiem-tra'||m.id==='tom-tat'){ if(!inp.value.trim()) send((L?L.title:'bài học')+(m.id==='kiem-tra'?' – kiểm tra em':' – tóm tắt')); } }},m.label); modes.appendChild(bt); });
  chat.appendChild(modes);
  const inp=h('textarea',{rows:2,placeholder:'Nhập câu hỏi, ví dụ: Tại sao có ngày và đêm?','aria-label':'Câu hỏi'});
  const sendBtn=h('button',{class:'btn pri'},'Gửi');
  chat.appendChild(h('div',{class:'chatin'},inp,sendBtn)); wrap.appendChild(chat);
  const add=(role,text,extra)=>{ const m=h('div',{class:'msg '+(role==='user'?'user':'bot')}); if(role!=='user') m.appendChild(h('div',{class:'who'},h('span',{html:A.logo(),style:{width:'18px',display:'inline-block'}}),'Trợ lý Địa lí'+(extra&&extra.backend?' · '+(extra.backend==='offline'?'ngoại tuyến':'AI'):''))); const t=h('div'); t.textContent=text; m.appendChild(t); log.appendChild(m); log.scrollTop=log.scrollHeight; return {m,t}; };
  add('bot', L? 'Chào em! Mình là Trợ lý Địa lí. Em đang học “'+L.title+'”. Em muốn hỏi điều gì?' : 'Chào em! Mình là Trợ lý Địa lí. Em hãy chọn bài đang học ở phía trên (hoặc cứ hỏi, mình sẽ tìm bài phù hợp).');
  const send=async(q)=>{ q=(q||inp.value).trim(); if(!q) return; inp.value=''; add('user',q); hist.push({role:'user',content:q});
    const {m,t}=add('bot',''); t.appendChild(h('span',{class:'typing'},h('i'),h('i'),h('i'))); sendBtn.disabled=true;
    try{ ctrl=new AbortController(); const r=await A.askAI(hist.slice(0,-1), q, mode, L, txt=>{ t.textContent=txt; log.scrollTop=log.scrollHeight; }, ctrl.signal);
      t.textContent=r.text; m.querySelector('.who').lastChild.textContent='Trợ lý Địa lí · '+(r.backend==='offline'?'ngoại tuyến (tra cứu học liệu)':'AI trực tuyến');
      if(r.source) m.appendChild(h('div',{class:'src'},r.source));
      hist.push({role:'assistant',content:r.text});
      const acts=h('div',{class:'acts'}); const refL = r.refs&&r.refs[0] ? A.lesson(r.refs[0].g,r.refs[0].id) : L;
      acts.appendChild(h('button',{class:'btn sm',onclick:()=>{ mode='chi-tiet'; send('Giải thích thêm: '+q); }},'Giải thích thêm'));
      if(refL) acts.appendChild(h('a',{class:'btn sm',href:'#/bai/'+refL.g+'/'+refL.id+'?tab=luyentap'},'Luyện tập'));
      acts.appendChild(h('button',{class:'btn sm',onclick:()=>{ const S=A.store.get(); S.saved=S.saved||[]; S.saved.unshift({q,a:r.text,t:Date.now(),l:refL?refL.key:''}); A.store.save(); A.toast('Đã lưu vào Sổ tay.'); }},'Ghi nhớ'));
      (r.refs||[]).slice(0,2).forEach(x=>acts.appendChild(h('a',{class:'btn sm',href:'#/bai/'+x.g+'/'+x.id},'📖 Địa lí '+x.g+': '+x.title.split('.')[0])));
      m.appendChild(acts);
    }catch(e){ t.textContent=(e&&e.name==='AbortError')?'(Đã dừng)':(e.message||'Có lỗi xảy ra.'); }
    sendBtn.disabled=false; log.scrollTop=log.scrollHeight; };
  sendBtn.onclick=()=>send(); inp.addEventListener('keydown',e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); send(); } });
  if(opt.q) setTimeout(()=>send(opt.q),50);
  container.appendChild(wrap);
};
A.route(/^\/tro-ly$/, (v,_,P)=>{ const w=h('div',{class:'wrap'}); v.appendChild(w); w.appendChild(h('h1',null,'🤖 Trợ lý AI hỏi đáp theo bài học')); w.appendChild(h('p',{class:'muted'},'Trợ lý ưu tiên giải thích bản chất, gợi mở để em tự tìm câu trả lời; nêu bài học và trang SGK khi xác định được.')); A.chatUI(w,{q:P.get('q')}); });

/* ---------- Sơ đồ tư duy ---------- */
A.route(/^\/so-do$/, v=>{ const w=h('div',{class:'wrap'}); v.appendChild(w); w.appendChild(h('h1',null,'🧠 Sơ đồ tư duy'));
  ['6','7','8','9'].forEach(g=>{ const c=h('div',{class:'card'}); c.appendChild(h('h2',null,gradeName(g))); A.grade(g).chapters.forEach(ch=>c.appendChild(h('div',{class:'row',style:{margin:'.3rem 0'}},h('a',{class:'btn sm pri',href:'#/so-do/'+g+'/'+ch.id},'Sơ đồ: '+ch.title),h('span',{class:'small muted'},ch.lessons.map(id=>A.lesson(g,id).title.split('.')[0]).join(', '))))); w.appendChild(c); }); });
A.route(/^\/so-do\/([6-9])\/(c\d+)$/, (v,[g,cid])=>{ const ch=A.grade(g).chapters.find(c=>c.id===cid); const w=h('div',{class:'wrap'}); v.appendChild(w); w.appendChild(A.breadcrumbs([['Trang chủ','#/'],['Sơ đồ tư duy','#/so-do'],[gradeName(g)]])); w.appendChild(h('h1',null,ch.title)); A.renderMindmap(w,A.chapterTree(g,ch),ch.title); });

/* ---------- Khám phá trực quan ---------- */
A.route(/^\/kham-pha$/, v=>{ const w=h('div',{class:'wrap'}); v.appendChild(w); w.appendChild(h('h1',null,'🌍 Khám phá Địa lí trực quan')); w.appendChild(h('p',{class:'muted'},'Mô hình, bản đồ tương tác giúp em quan sát không gian địa lí. Bản đồ Việt Nam luôn thể hiện quần đảo Hoàng Sa, Trường Sa.'));
  const gr=h('div',{class:'grid g3'}); Object.values(A.MODELS).forEach(m=>gr.appendChild(h('a',{class:'feat',href:'#/kham-pha/'+m.id},h('span',{html:A.icon('globe')}),h('b',null,m.title),h('span',null,'Lớp '+m.grades.join(', ')+' · '+m.desc)))); w.appendChild(gr); });
A.route(/^\/kham-pha\/([a-z-]+)$/, (v,[id])=>{ const w=h('div',{class:'wrap'}); v.appendChild(w); w.appendChild(A.breadcrumbs([['Trang chủ','#/'],['Khám phá trực quan','#/kham-pha']])); A.renderModel(w,id); });

/* ---------- Thực hành kĩ năng ---------- */
A.route(/^\/thuc-hanh$/, v=>{ const w=h('div',{class:'wrap'}); v.appendChild(w); w.appendChild(h('h1',null,'🧭 Trợ lý thực hành kĩ năng Địa lí')); w.appendChild(h('p',{class:'muted'},'Mỗi kĩ năng có hướng dẫn từng bước, ví dụ và bài tập tạo ngẫu nhiên có chấm, giải thích.'));
  const gr=h('div',{class:'grid g3'}); Object.values(A.SKILLS).forEach(s=>gr.appendChild(h('a',{class:'feat',href:'#/thuc-hanh/'+s.id},h('span',{html:A.icon('tool')}),h('b',null,s.title),h('span',null,'Lớp '+s.grades.join(', '))))); w.appendChild(gr); });
A.route(/^\/thuc-hanh\/([a-z-]+)$/, (v,[id])=>{ const w=h('div',{class:'wrap'}); v.appendChild(w); w.appendChild(A.breadcrumbs([['Trang chủ','#/'],['Thực hành kĩ năng','#/thuc-hanh']])); A.renderSkill(w,id); });

/* ---------- Luyện tập & Kiểm tra ---------- */
function picker(onGo, isTest){
  const c=h('div',{class:'card'});
  const g=h('select',{class:'inp'},['6','7','8','9'].map(x=>h('option',{value:x},gradeName(x))));
  const ch=h('select',{class:'inp'}); const lv=h('select',{class:'inp'},h('option',{value:''},'Phân hoá: tất cả mức độ'),h('option',{value:'NB'},'Nhận biết'),h('option',{value:'TH'},'Thông hiểu'),h('option',{value:'VD'},'Vận dụng'));
  const n=h('select',{class:'inp'},[10,15,20,30].map(x=>h('option',{value:x},x+' câu')));
  const src=h('select',{class:'inp'},h('option',{value:'all'},'Nguồn: ngân hàng + đa dạng dạng câu'),h('option',{value:'bank'},'Chỉ ngân hàng câu hỏi (trắc nghiệm)'),h('option',{value:'exam'},'Đề kiểm tra của trường'),h('option',{value:'wrong'},'Câu em từng làm sai'));
  const fillCh=()=>{ ch.innerHTML=''; ch.appendChild(h('option',{value:''},'Tất cả các chương')); A.grade(g.value).chapters.forEach(c=>ch.appendChild(h('option',{value:c.id},c.title))); }; g.onchange=fillCh;
  const S=A.store.get(); if(S.lastGrade) g.value=S.lastGrade; fillCh();
  c.appendChild(h('div',{class:'grid g4'},h('div',null,h('label',{class:'f'},'Lớp'),g),h('div',null,h('label',{class:'f'},'Chương'),ch),h('div',null,h('label',{class:'f'},'Mức độ'),lv),h('div',null,h('label',{class:'f'},'Số câu'),n),h('div',null,h('label',{class:'f'},'Nguồn câu hỏi'),src)));
  c.appendChild(h('div',{class:'row',style:{marginTop:'.7rem'}},h('button',{class:'btn pri',onclick:()=>{ const S=A.store.get(); S.lastGrade=g.value; A.store.save(); onGo({g:g.value,ch:ch.value,lv:lv.value,n:+n.value,src:src.value}); }},isTest?'Bắt đầu làm bài':'Tạo bộ câu hỏi')));
  return c;
}
function buildSet(o, isTest){
  const G=A.grade(o.g); const ids=o.ch? G.chapters.find(c=>c.id===o.ch).lessons : G.chapters.flatMap(c=>c.lessons);
  let pool=[];
  if(o.src==='exam') pool=A.examQuestions(o.g);
  else { ids.forEach(id=>pool=pool.concat(A.questionsFor(o.g,id))); if(o.src!=='bank') pool=pool.concat(A.mapQuestions(o.g).filter(q=>!q.l||ids.includes(q.l)), A.chartQuestions(o.g).filter(q=>!q.l||ids.includes(q.l))); }
  if(o.src==='bank') pool=pool.filter(q=>q.id.startsWith('bk-')&&q.type==='mcq');
  if(o.src==='wrong'){ const S=A.store.get(); pool=pool.concat(A.examQuestions(o.g)).filter(q=>S.ans[q.id]&&S.ans[q.id].last===0); }
  if(isTest) pool=pool.filter(q=>q.type!=='essay');
  if(o.lv) pool=pool.filter(q=>q.lv===o.lv||!q.lv);
  // phân hoá: đảm bảo có đủ mức độ
  const by=lv=>A.shuffle(pool.filter(q=>q.lv===lv));
  let out=[]; if(!o.lv && o.src!=='exam' && o.src!=='wrong'){ const nb=Math.round(o.n*.4), th=Math.round(o.n*.3); out=by('NB').slice(0,nb).concat(by('TH').slice(0,th)); out=out.concat(A.shuffle(pool.filter(q=>!out.includes(q))).slice(0,o.n-out.length)); out=A.shuffle(out); }
  else out=A.shuffle(pool).slice(0,o.n);
  return out;
}
A.route(/^\/luyen-tap$/, v=>{ const w=h('div',{class:'wrap'}); v.appendChild(w); w.appendChild(h('h1',null,'✍️ Luyện tập')); w.appendChild(h('p',{class:'muted'},'Câu hỏi phân hoá Nhận biết – Thông hiểu – Vận dụng, nhiều dạng: trắc nghiệm, đúng/sai, điền khuyết, ghép nối, sắp xếp, xác định trên bản đồ, phân tích biểu đồ, tự luận ngắn. Sau mỗi câu có giải thích và gợi ý bài cần ôn.'));
  const box=h('div'); w.appendChild(picker(o=>{ const run=()=>A.renderQuizSet(box,buildSet(o,false),{onRetry:run}); run(); box.scrollIntoView({behavior:'smooth'}); })); w.appendChild(box); });
A.route(/^\/kiem-tra$/, v=>{ const w=h('div',{class:'wrap'}); v.appendChild(w); w.appendChild(h('h1',null,'🧪 Kiểm tra kiến thức')); w.appendChild(h('p',{class:'muted'},'Làm bài có tính giờ (1 phút/câu). Đáp án và giải thích hiện sau khi nộp bài; điểm quy về thang 10.'));
  const box=h('div'); w.appendChild(picker(o=>{ const run=()=>A.renderQuizSet(box,buildSet(o,true),{exam:true,minutes:o.n,onRetry:run}); run(); box.scrollIntoView({behavior:'smooth'}); },true)); w.appendChild(box); });

/* ---------- Tìm kiếm ---------- */
A.route(/^\/tim-kiem$/, (v,_,P)=>{ const q=P.get('q')||''; const w=h('div',{class:'wrap'}); v.appendChild(w); w.appendChild(h('h1',null,'🔎 Tìm kiếm thông minh'));
  const inp=h('input',{class:'inp',value:q,placeholder:'Ví dụ: Vì sao Việt Nam có khí hậu nhiệt đới ẩm gió mùa?'}); const gsel=h('select',{class:'inp',style:{maxWidth:'180px'}},h('option',{value:''},'Cả 4 khối lớp'),['6','7','8','9'].map(g=>h('option',{value:g},'Lớp '+g))); if(P.get('g')) gsel.value=P.get('g');
  const go=()=>A.go('#/tim-kiem?q='+encodeURIComponent(inp.value)+(gsel.value?'&g='+gsel.value:''));
  inp.addEventListener('keydown',e=>{ if(e.key==='Enter') go(); });
  w.appendChild(h('div',{class:'row'},inp,gsel,h('button',{class:'btn pri',onclick:go},'Tìm')));
  w.appendChild(h('div',{class:'small muted',style:{margin:'.4rem 0'}},'Gợi ý: ',['Tại sao có ngày và đêm?','Khí hậu châu Phi có đặc điểm gì?','Vì sao Việt Nam có khí hậu nhiệt đới ẩm gió mùa?','Sự khác nhau giữa thời tiết và khí hậu là gì?'].map(s=>h('a',{href:'#/tim-kiem?q='+encodeURIComponent(s),class:'chip'},s))));
  if(!q) return;
  const res=A.search(q,{g:P.get('g')||undefined}); const seen=new Set(); const out=[];
  res.forEach(r=>{ const k=r.d.L.key+'|'+r.d.kind+'|'+r.d.text.slice(0,40); if(!seen.has(k)&&out.length<15){ seen.add(k); out.push(r); } });
  if(!out.length){ w.appendChild(h('div',{class:'card'},'Không tìm thấy kết quả phù hợp. Hãy thử từ khoá khác hoặc hỏi Trợ lý.')); return; }
  const toks=A.tokens(q);
  const hl=t=>{ const span=h('span'); const words=t.split(/(\s+)/); words.forEach(wd=>{ if(toks.includes(A.fold(wd))) span.appendChild(h('mark',null,wd)); else span.appendChild(document.createTextNode(wd)); }); return span; };
  const best=out[0]; w.appendChild(h('div',{class:'card',style:{borderLeft:'5px solid var(--leaf)'}},h('div',{class:'small muted'},'Câu trả lời phù hợp nhất'),h('div',{style:{whiteSpace:'pre-wrap'}},best.d.kind==='faq'?best.d.extra:best.d.kind==='sec'?(best.d.L.sections.find(s=>s.t===best.d.extra)||{pts:[]}).pts.join('\n'):best.d.text),h('div',{class:'small'},'Thuộc: '+gradeName(best.d.L.g)+' › '+(A.chapterOf(best.d.L.g,best.d.L.id)||{}).title+' › ',h('a',{href:'#/bai/'+best.d.L.g+'/'+best.d.L.id},best.d.L.title),best.d.L.page?' (SGK tr. '+best.d.L.page+')':''),h('div',{class:'row',style:{marginTop:'.4rem'}},h('a',{class:'btn sm green',href:'#/tro-ly?q='+encodeURIComponent(q)},'Hỏi trợ lý về câu này'))));
  const KN={title:'Tên bài',faq:'Câu hỏi thường gặp',term:'Thuật ngữ',sec:'Kiến thức trọng tâm',rem:'Ghi nhớ',yccd:'Yêu cầu cần đạt'};
  out.forEach(r=>{ const d=r.d; const ch=A.chapterOf(d.L.g,d.L.id)||{}; w.appendChild(h('div',{class:'card'},h('div',{class:'small muted'},gradeName(d.L.g)+' › '+ch.title+' › '+KN[d.kind]),h('a',{href:'#/bai/'+d.L.g+'/'+d.L.id,style:{fontWeight:700}},d.L.title+(d.L.page?' (tr. '+d.L.page+')':'')),h('div',null,hl(d.text.length>260?d.text.slice(0,260)+'…':d.text)))); });
});

/* ---------- Sổ tay ---------- */
A.route(/^\/so-tay$/, v=>{ const S=A.store.get(); const w=h('div',{class:'wrap'}); v.appendChild(w); w.appendChild(h('h1',null,'📒 Sổ tay Địa lí'));
  const c1=h('div',{class:'card'}); c1.appendChild(h('h2',null,'Bài học đã lưu')); if(!S.favL.length) c1.appendChild(h('p',{class:'muted'},'Chưa có. Bấm “☆ Lưu bài” trong trang bài học.')); else c1.appendChild(h('ul',null,S.favL.map(k=>{ const [g,id]=k.split('/'); const L=A.lesson(g,id); return L?h('li',null,h('a',{href:'#/bai/'+g+'/'+id},gradeName(g)+' – '+L.title)):null; }))); w.appendChild(c1);
  const c2=h('div',{class:'card'}); c2.appendChild(h('h2',null,'Câu hỏi yêu thích')); const qs=(S.favQ||[]).map(id=>(S.favSnap||{})[id]).filter(Boolean); if(!qs.length) c2.appendChild(h('p',{class:'muted'},'Chưa có. Bấm ☆ ở góc mỗi câu hỏi để lưu.')); qs.forEach((q,i)=>c2.appendChild(A.renderQuestion(q,{n:i+1}))); w.appendChild(c2);
  const c3=h('div',{class:'card'}); c3.appendChild(h('h2',null,'Câu trả lời của trợ lý đã ghi nhớ')); (S.saved||[]).forEach((x,i)=>c3.appendChild(h('details',null,h('summary',null,x.q),h('p',{style:{whiteSpace:'pre-wrap'}},x.a),h('button',{class:'btn sm',onclick:()=>{ S.saved.splice(i,1); A.store.save(); A.render(); }},'Xoá')))); if(!(S.saved||[]).length) c3.appendChild(h('p',{class:'muted'},'Chưa có. Bấm “Ghi nhớ” dưới câu trả lời của trợ lý.')); w.appendChild(c3);
  const c4=h('div',{class:'card'}); c4.appendChild(h('h2',null,'Ghi chú cá nhân')); const ks=Object.keys(S.notes).filter(k=>S.notes[k]&&S.notes[k].trim()); if(!ks.length) c4.appendChild(h('p',{class:'muted'},'Chưa có ghi chú.')); ks.forEach(k=>{ const [g,idx]=k.split('/'); const id=(idx||'').split(':')[0]; const L=A.lesson(g,id); c4.appendChild(h('div',{class:'sec'},h('a',{href:'#/bai/'+g+'/'+id+'?tab=ghichu'},L?gradeName(g)+' – '+L.title:k),k.includes(':dudoan')?h('span',{class:'chip sand'},'Dự đoán khởi động'):null,h('p',{style:{whiteSpace:'pre-wrap'}},S.notes[k]))); }); w.appendChild(c4);
  w.appendChild(h('button',{class:'btn',onclick:()=>{ const lines=['SỔ TAY ĐỊA LÍ – '+new Date().toLocaleDateString('vi-VN'),'']; ks.forEach(k=>{ lines.push('['+k+']'); lines.push(S.notes[k]); lines.push(''); }); (S.saved||[]).forEach(x=>{ lines.push('Hỏi: '+x.q); lines.push('Đáp: '+x.a); lines.push(''); }); A.download('so-tay-dia-li.txt',lines.join('\n')); }},A.iconEl('dl'),' Tải sổ tay (.txt)'));
});

/* ---------- Tiến độ ---------- */
A.route(/^\/tien-do$/, v=>{ const S=A.store.get(); const w=h('div',{class:'wrap'}); v.appendChild(w); w.appendChild(h('h1',null,'📈 Theo dõi tiến độ học tập'));
  const ans=Object.entries(S.ans); const tot=ans.reduce((a,[_,r])=>a+r.c+r.w,0), cor=ans.reduce((a,[_,r])=>a+r.c,0);
  w.appendChild(h('div',{class:'grid g4'},[['Bài đã hoàn thành',Object.keys(S.done).length],['Bài đã xem',Object.keys(S.seen).length],['Lượt trả lời câu hỏi',tot],['Tỉ lệ đúng',tot?Math.round(cor/tot*100)+'%':'—']].map(([k,val])=>h('div',{class:'card'},h('div',{class:'muted small'},k),h('div',{class:'stat'},String(val))))));
  ['6','7','8','9'].forEach(g=>{ const G=A.grade(g); const c=h('div',{class:'card'}); c.appendChild(h('h2',null,gradeName(g)));
    const t=h('table',{class:'tb'}); t.appendChild(h('tr',null,h('th',null,'Chương'),h('th',null,'Hoàn thành'),h('th',null,'Câu đã làm'),h('th',null,'Tỉ lệ đúng'),h('th',null,'Cần củng cố')));
    G.chapters.forEach(ch=>{ const d=ch.lessons.filter(id=>S.done[g+'/'+id]).length; let c1=0,w1=0; const weak=[];
      ch.lessons.forEach(id=>{ let lc=0,lw=0; ans.forEach(([k,r])=>{ if(r.g===g&&r.l===id){ lc+=r.c; lw+=r.w; } }); c1+=lc; w1+=lw; if(lw>0 && lw>=lc) weak.push(id); });
      t.appendChild(h('tr',null,h('td',null,ch.title),h('td',null,d+'/'+ch.lessons.length),h('td',null,String(c1+w1)),h('td',null,c1+w1?Math.round(c1/(c1+w1)*100)+'%':'—'),h('td',null,weak.length?weak.map(id=>h('a',{class:'chip coral',href:'#/bai/'+g+'/'+id+'?tab=luyentap'},A.lesson(g,id).title.split('.')[0])):'—'))); });
    c.appendChild(h('div',{class:'tablewrap'},t)); w.appendChild(c); });
  const wrong=ans.filter(([_,r])=>r.last===0).length; w.appendChild(h('div',{class:'card row'},h('span',null,'Có '+wrong+' câu em đang trả lời sai gần nhất.'),h('a',{class:'btn pri',href:'#/luyen-tap'},'Luyện lại câu sai (chọn nguồn “Câu em từng làm sai”)')));
  w.appendChild(h('p',{class:'small muted'},'Tiến độ được lưu tự động trên thiết bị này, không cần tài khoản và không gửi đi đâu. Có thể sao lưu/khôi phục trong Cài đặt.'));
});

/* ---------- Trình chiếu ---------- */
A.route(/^\/trinh-chieu\/([6-9])\/([a-z0-9]+)$/, (v,[g,id])=>{
  const L=A.lesson(g,id); document.body.classList.add('present'); A.cleanup=()=>document.body.classList.remove('present');
  const slides=[{t:L.title,items:['Địa lí '+g+(L.page?' · SGK tr. '+L.page:''),L.intro]}].concat([{t:'Yêu cầu cần đạt',items:L.yccd||[]}],(L.sections||[]).map(s=>({t:s.t,items:s.pts})),[{t:'Thuật ngữ',items:(L.terms||[]).map(x=>x.t+': '+x.d)},{t:'Ghi nhớ',items:L.remember||[]},{t:'Vận dụng',items:L.apply||[]}]);
  let k=0; const box=h('div'); v.appendChild(box);
  const draw=()=>{ box.innerHTML=''; const s=slides[k]; box.appendChild(h('div',{class:'slide'},h('div',{class:'small',style:{color:'var(--leaf-d)',fontWeight:700}},(CFG.brand||'')+' · '+(k+1)+'/'+slides.length),h('h1',null,s.t),h('ul',null,s.items.map(x=>h('li',null,x))))); };
  const key=e=>{ if(e.key==='ArrowRight'||e.key===' '||e.key==='PageDown'){ k=Math.min(slides.length-1,k+1); draw(); } if(e.key==='ArrowLeft'||e.key==='PageUp'){ k=Math.max(0,k-1); draw(); } if(e.key==='Escape') A.go('#/bai/'+g+'/'+id); };
  document.addEventListener('keydown',key); const prev=A.cleanup; A.cleanup=()=>{ prev(); document.removeEventListener('keydown',key); };
  v.appendChild(h('div',{class:'slidebar noprint'},h('button',{class:'btn',onclick:()=>{k=Math.max(0,k-1);draw();}},'◀'),h('button',{class:'btn',onclick:()=>{k=Math.min(slides.length-1,k+1);draw();}},'▶'),h('button',{class:'btn',onclick:()=>A.fullscreen()},'⛶'),h('a',{class:'btn',href:'#/bai/'+g+'/'+id},'✕ Thoát')));
  draw();
});

/* ---------- Cài đặt ---------- */
A.route(/^\/cai-dat$/, v=>{ const S=A.store.get(); const w=h('div',{class:'wrap'}); v.appendChild(w); w.appendChild(h('h1',null,'⚙️ Cài đặt'));
  const c=h('div',{class:'card'}); c.appendChild(h('h2',null,'Giao diện'));
  const th=h('select',{class:'inp',style:{maxWidth:'200px'}},h('option',{value:'light'},'Sáng'),h('option',{value:'dark'},'Tối')); th.value=S.settings.theme; th.onchange=()=>{ S.settings.theme=th.value; A.store.save(); A.applySettings(); };
  const big=h('input',{type:'checkbox'}); big.checked=!!S.settings.big; big.onchange=()=>{ S.settings.big=big.checked; A.store.save(); A.applySettings(); };
  c.appendChild(h('div',{class:'row'},h('label',null,'Chế độ màu ',th),h('label',null,big,' Chữ lớn (máy chiếu)'),h('button',{class:'btn',onclick:()=>A.fullscreen()},'Toàn màn hình'))); w.appendChild(c);
  const a=h('div',{class:'card'}); a.appendChild(h('h2',null,'Trợ lý AI'));
  const mode=h('select',{class:'inp',style:{maxWidth:'360px'}},h('option',{value:'auto'},'Tự động (AI nếu có, nếu không thì ngoại tuyến)'),h('option',{value:'claude'},'AI trong Claude (khi mở bằng Claude)'),h('option',{value:'proxy'},'AI qua máy chủ của trường'),h('option',{value:'offline'},'Chỉ ngoại tuyến (tra cứu học liệu)')); mode.value=S.settings.ai.mode;
  const proxy=h('input',{class:'inp',placeholder:'https://…/api/chat',value:S.settings.ai.proxy||''}); const model=h('input',{class:'inp',placeholder:'(để trống = mặc định của máy chủ)',value:S.settings.ai.model||''});
  const stt=h('div',{class:'small'}); const upd=()=>{ stt.textContent='Đang dùng: '+A.aiLabel(); A.updateAIBadge(); };
  [mode,proxy,model].forEach(x=>x.onchange=()=>{ S.settings.ai.mode=mode.value; S.settings.ai.proxy=proxy.value.trim(); S.settings.ai.model=model.value.trim(); A.store.save(); upd(); });
  a.appendChild(h('label',{class:'f'},'Chế độ'),mode,h('label',{class:'f'},'Địa chỉ máy chủ AI trung gian (proxy)'),proxy,h('label',{class:'f'},'Mô hình (tuỳ chọn)'),model);
  a.appendChild(h('div',{class:'row',style:{marginTop:'.5rem'}},h('button',{class:'btn',onclick:async()=>{ stt.textContent='Đang thử kết nối…'; try{ const r=await A.askAI([], 'Chào trợ lý, hãy trả lời đúng một câu: Trái Đất là hành tinh thứ mấy tính từ Mặt Trời?','de-hieu',null,null); stt.textContent='Kết quả ('+A.aiLabel(r.backend)+'): '+r.text.slice(0,200); }catch(e){ stt.textContent='Lỗi: '+e.message; } }},'Thử kết nối'),stt));
  a.appendChild(h('div',{class:'notice'},'Khoá API không bao giờ được nhập ở đây. Khoá chỉ nằm trên máy chủ trung gian của trường (xem tài liệu “Hướng dẫn cấu hình AI”). Chế độ ngoại tuyến không phải AI tạo sinh: nó tra cứu cơ sở học liệu biên soạn sẵn.'));
  w.appendChild(a); upd();
  const d=h('div',{class:'card'}); d.appendChild(h('h2',null,'Dữ liệu học tập trên thiết bị'));
  const file=h('input',{type:'file',accept:'.json',class:'hidden'}); file.onchange=()=>{ const f=file.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{ try{ const j=JSON.parse(r.result); if(!j||typeof j!=='object'||!j.settings) throw 0; localStorage.setItem('dlqt.v1',JSON.stringify(j)); location.reload(); }catch(e){ A.toast('Tệp không hợp lệ.'); } }; r.readAsText(f); };
  d.appendChild(h('div',{class:'row'},h('button',{class:'btn',onclick:()=>A.download('tien-do-dia-li.json',JSON.stringify(A.store.get()),'application/json')},'Sao lưu tiến độ'),h('button',{class:'btn',onclick:()=>file.click()},'Khôi phục từ tệp'),file,h('button',{class:'btn warn',onclick:()=>A.modal('Xoá toàn bộ dữ liệu?','Toàn bộ tiến độ, ghi chú, câu hỏi yêu thích và chỉnh sửa của giáo viên trên thiết bị này sẽ bị xoá và không khôi phục được.',[{label:'Huỷ',fn:()=>{}},{label:'Xoá hết',cls:'warn',fn:()=>{ A.store.reset(); location.reload(); }}])},'Xoá dữ liệu')));
  w.appendChild(d);
  w.appendChild(h('div',{class:'card'},h('h2',null,'Giới thiệu'),h('p',null,h('b',null,(CFG.appName||'')+' – '+(CFG.brand||''))),h('p',null,CFG.slogan),h('p',null,(CFG.author||'')+' · '+(CFG.unit||'')),h('p',{class:'small muted'},'Phiên bản '+A.version+'. Học liệu: SGK, SGV Lịch sử và Địa lí 6 – 9 (Kết nối tri thức với cuộc sống, NXB Giáo dục Việt Nam); Chương trình GDPT 2018; Kế hoạch giáo dục môn LS&ĐL năm học 2026–2027 và ngân hàng câu hỏi của tổ chuyên môn. Dữ liệu bản đồ nền: Natural Earth (phạm vi công cộng).')));
});
})();
