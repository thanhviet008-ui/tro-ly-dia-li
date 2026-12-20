/* ===== teacher.js: Góc giáo viên ===== */
(function(){
'use strict';
const A=window.APP, h=A.h;
const T=()=>A.store.get().teacher;
const lines=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);
function lessonSelect(val){ const sel=h('select',{class:'inp'}); ['6','7','8','9'].forEach(g=>{ const og=h('optgroup',{label:'Địa lí '+g}); A.grade(g).chapters.forEach(c=>c.lessons.forEach(id=>og.appendChild(h('option',{value:g+'/'+id},A.lesson(g,id).title)))); sel.appendChild(og); }); if(val) sel.value=val; return sel; }

A.route(/^\/giao-vien$/, (v,_,P)=>{
  const w=h('div',{class:'wrap'}); v.appendChild(w);
  w.appendChild(h('h1',null,'👩‍🏫 Góc giáo viên'));
  const t=T();
  if(t.pin && !sessionStorage.getItem('dlqt.gv')){
    const inp=h('input',{class:'inp',type:'password',style:{maxWidth:'220px'},placeholder:'Mã PIN giáo viên'});
    const ok=()=>{ if(inp.value===t.pin){ sessionStorage.setItem('dlqt.gv','1'); A.render(); } else A.toast('Mã PIN không đúng.'); };
    inp.addEventListener('keydown',e=>{ if(e.key==='Enter') ok(); });
    w.appendChild(h('div',{class:'card'},h('p',null,'Khu vực này dành cho giáo viên. Nhập mã PIN đã đặt trên thiết bị này.'),h('div',{class:'row'},inp,h('button',{class:'btn pri',onclick:ok},'Vào')))); return;
  }
  const tabs=[['bai','Chỉnh sửa bài học'],['cauhoi','Câu hỏi và bài tập'],['hinh','Hình ảnh, bản đồ'],['nhiemvu','Nhiệm vụ học tập'],['xuat','Xuất nội dung ôn tập'],['dulieu','Nhập/xuất dữ liệu'],['trinhchieu','Trình chiếu'],['baomat','Bảo mật']];
  const cur=P.get('tab')||'bai';
  const tb=h('div',{class:'tabs'}); tabs.forEach(x=>tb.appendChild(h('button',{class:cur===x[0]?'on':'',onclick:()=>A.go('#/giao-vien?tab='+x[0])},x[1]))); w.appendChild(tb);
  const body=h('div'); w.appendChild(body);
  ({bai:editLesson,cauhoi:editQuestions,hinh:images,nhiemvu:tasks,xuat:exportReview,dulieu:dataIO,trinhchieu:present,baomat:security}[cur])(body,P);
});

function editLesson(b,P){
  const sel=lessonSelect(P.get('l')||'6/b1'); const form=h('div');
  b.appendChild(h('div',{class:'card'},h('p',{class:'muted'},'Chỉnh sửa được lưu trên thiết bị này và ghi đè lên học liệu gốc (tệp data/lopX.js không bị thay đổi). Muốn áp dụng cho mọi máy, dùng “Nhập/xuất dữ liệu” để xuất gói chỉnh sửa và nhập trên máy khác, hoặc sửa trực tiếp tệp data (xem Hướng dẫn cập nhật nội dung).'),h('label',{class:'f'},'Chọn bài'),sel));
  b.appendChild(form);
  const draw=()=>{ form.innerHTML=''; const [g,id]=sel.value.split('/'); const L=A.lesson(g,id); const key=g+'/'+id;
    const f={
      title:h('input',{class:'inp',value:L.title}), page:h('input',{class:'inp',value:L.page||'',style:{maxWidth:'120px'}}),
      intro:h('textarea',{class:'inp',rows:2},L.intro||''), yccd:h('textarea',{class:'inp',rows:4},(L.yccd||[]).join('\n')),
      sections:h('textarea',{class:'inp',rows:12},(L.sections||[]).map(s=>'## '+s.t+'\n'+s.pts.map(p=>'- '+p).join('\n')+(s.q?'\n? '+s.q:'')).join('\n\n')),
      terms:h('textarea',{class:'inp',rows:5},(L.terms||[]).map(x=>x.t+' :: '+x.d).join('\n')),
      remember:h('textarea',{class:'inp',rows:4},(L.remember||[]).join('\n')), examples:h('textarea',{class:'inp',rows:3},(L.examples||[]).join('\n')),
      faq:h('textarea',{class:'inp',rows:6},(L.faq||[]).map(x=>'H: '+x.q+'\nĐ: '+x.a).join('\n\n')), apply:h('textarea',{class:'inp',rows:3},(L.apply||[]).join('\n'))
    };
    const c=h('div',{class:'card'});
    c.appendChild(h('div',{class:'grid g2'},h('div',null,h('label',{class:'f'},'Tên bài (giữ đúng tên SGK)'),f.title),h('div',null,h('label',{class:'f'},'Trang SGK'),f.page)));
    [['intro','Câu hỏi khởi động'],['yccd','Yêu cầu cần đạt (mỗi dòng một ý)'],['sections','Kiến thức trọng tâm (## Tên mục, - ý, ? câu hỏi gợi mở)'],['terms','Thuật ngữ (Thuật ngữ :: Giải thích)'],['remember','Ghi nhớ (mỗi dòng một ý)'],['examples','Ví dụ minh hoạ'],['faq','Câu hỏi thường gặp (H: … / Đ: …)'],['apply','Câu hỏi vận dụng thực tiễn']].forEach(([k,n])=>{ c.appendChild(h('label',{class:'f'},n)); c.appendChild(f[k]); });
    const save=()=>{ const ov={};
      ov.title=f.title.value.trim(); ov.page=+f.page.value||null; ov.intro=f.intro.value.trim(); ov.yccd=lines(f.yccd.value);
      const secs=[]; let cur=null; lines(f.sections.value).forEach(l=>{ if(l.startsWith('##')){ cur={t:l.replace(/^#+\s*/,''),pts:[],q:''}; secs.push(cur); } else if(l.startsWith('?')&&cur) cur.q=l.slice(1).trim(); else if(cur) cur.pts.push(l.replace(/^[-•]\s*/,'')); }); ov.sections=secs;
      ov.terms=lines(f.terms.value).map(l=>{ const [t,...d]=l.split('::'); return {t:t.trim(),d:d.join('::').trim()}; }).filter(x=>x.t&&x.d);
      ov.remember=lines(f.remember.value); ov.examples=lines(f.examples.value); ov.apply=lines(f.apply.value);
      const fq=[]; let q=null; lines(f.faq.value).forEach(l=>{ if(/^H:/i.test(l)){ q={q:l.slice(2).trim(),a:''}; fq.push(q); } else if(/^Đ:/i.test(l)&&q) q.a=l.slice(2).trim(); else if(q) q.a+=' '+l; }); ov.faq=fq.filter(x=>x.q&&x.a);
      const t=T(); t.overrides[key]=Object.assign(t.overrides[key]||{},ov); A.store.save(); A.index=null; A.toast('Đã lưu chỉnh sửa cho “'+ov.title+'”.'); };
    c.appendChild(h('div',{class:'row',style:{marginTop:'.8rem'}},h('button',{class:'btn pri',onclick:save},'Lưu chỉnh sửa'),h('a',{class:'btn',href:'#/bai/'+g+'/'+id,target:'_self'},'Xem bài'),T().overrides[key]?h('button',{class:'btn warn',onclick:()=>{ delete T().overrides[key]; A.store.save(); A.index=null; draw(); A.toast('Đã khôi phục nội dung gốc.'); }},'Khôi phục nội dung gốc'):null));
    form.appendChild(c); };
  sel.onchange=draw; draw();
}

function editQuestions(b){
  const sel=lessonSelect('6/b1'); const type=h('select',{class:'inp'},h('option',{value:'mcq'},'Trắc nghiệm nhiều lựa chọn'),h('option',{value:'tf'},'Đúng/Sai'),h('option',{value:'fill'},'Điền khuyết'),h('option',{value:'essay'},'Tự luận ngắn'),h('option',{value:'order'},'Sắp xếp'));
  const lv=h('select',{class:'inp'},h('option',{value:'NB'},'Nhận biết'),h('option',{value:'TH'},'Thông hiểu'),h('option',{value:'VD'},'Vận dụng'));
  const area=h('div'); const list=h('div');
  const fields={}; const drawForm=()=>{ area.innerHTML=''; const t=type.value;
    const add=(k,label,el)=>{ fields[k]=el; area.appendChild(h('label',{class:'f'},label)); area.appendChild(el); };
    if(t==='mcq'){ add('q','Câu hỏi',h('textarea',{class:'inp',rows:2})); ['A','B','C','D'].forEach(x=>add('o'+x,'Phương án '+x,h('input',{class:'inp'}))); add('ans','Đáp án đúng',h('select',{class:'inp',style:{maxWidth:'120px'}},['A','B','C','D'].map(x=>h('option',null,x)))); add('why','Giải thích (hiện sau khi trả lời)',h('textarea',{class:'inp',rows:2})); }
    if(t==='tf'){ add('q','Nhận định',h('textarea',{class:'inp',rows:2})); add('ans','Đáp án',h('select',{class:'inp',style:{maxWidth:'120px'}},h('option',{value:'1'},'Đúng'),h('option',{value:'0'},'Sai'))); add('why','Giải thích',h('textarea',{class:'inp',rows:2})); }
    if(t==='fill'){ add('q','Câu có chỗ trống – đặt từ cần điền trong [ngoặc vuông], ví dụ: Kinh tuyến gốc đi qua đài thiên văn [Grin-uých].',h('textarea',{class:'inp',rows:2})); }
    if(t==='essay'){ add('q','Câu hỏi',h('textarea',{class:'inp',rows:2})); add('pts','Điểm',h('input',{class:'inp',style:{maxWidth:'120px'},value:'1,0'})); add('guide','Hướng dẫn chấm (mỗi dòng một ý)',h('textarea',{class:'inp',rows:4})); }
    if(t==='order'){ add('q','Yêu cầu',h('input',{class:'inp',value:'Sắp xếp theo đúng thứ tự.'})); add('items','Các bước theo ĐÚNG thứ tự (mỗi dòng một bước; phần mềm sẽ tự xáo trộn)',h('textarea',{class:'inp',rows:5})); add('why','Giải thích',h('textarea',{class:'inp',rows:2})); }
  };
  type.onchange=drawForm; drawForm();
  const save=()=>{ const [g,l]=sel.value.split('/'); const t=type.value; const q={id:'gv-'+Date.now().toString(36),type:t,lv:lv.value,g,l};
    const v=k=>fields[k]?fields[k].value.trim():'';
    if(t==='mcq'){ q.q=v('q'); q.opts=['A','B','C','D'].map(x=>v('o'+x)); q.ans='ABCD'.indexOf(v('ans')); q.why=v('why'); if(!q.q||q.opts.some(o=>!o)) return A.toast('Hãy nhập đủ câu hỏi và 4 phương án.'); }
    if(t==='tf'){ q.q=v('q'); q.ans=v('ans')==='1'; q.why=v('why'); if(!q.q) return A.toast('Hãy nhập nhận định.'); }
    if(t==='fill'){ const s=v('q'); const m=s.match(/\[(.+?)\]/); if(!m) return A.toast('Hãy đặt từ cần điền trong [ngoặc vuông].'); q.before=s.slice(0,m.index); q.after=s.slice(m.index+m[0].length); q.ans=m[1]; q.q='Điền từ/cụm từ còn thiếu vào chỗ trống.'; }
    if(t==='essay'){ q.q=v('q'); q.pts=v('pts'); q.guide=lines(v('guide')); if(!q.q) return A.toast('Hãy nhập câu hỏi.'); }
    if(t==='order'){ q.q=v('q'); q.items=lines(v('items')); q.why=v('why'); if(q.items.length<3) return A.toast('Cần ít nhất 3 bước.'); }
    T().extraQ.push(q); A.store.save(); A.toast('Đã thêm câu hỏi.'); drawForm(); drawList(); };
  const drawList=()=>{ list.innerHTML=''; const qs=T().extraQ; list.appendChild(h('h3',null,'Câu hỏi giáo viên đã thêm ('+qs.length+')'));
    qs.forEach((q,i)=>{ const L=A.lesson(q.g,q.l); list.appendChild(h('div',{class:'q'},h('div',{class:'small muted'},'Địa lí '+q.g+' – '+(L?L.title:'')+' · '+A.QTYPE[q.type]+' · '+A.LV[q.lv]),h('div',null,q.q||(q.before+'___'+q.after)),h('button',{class:'btn sm warn',onclick:()=>{ qs.splice(i,1); A.store.save(); drawList(); }},'Xoá'))); }); };
  b.appendChild(h('div',{class:'card'},h('h2',null,'Thêm câu hỏi, bài tập'),h('div',{class:'grid g3'},h('div',null,h('label',{class:'f'},'Bài học'),sel),h('div',null,h('label',{class:'f'},'Dạng câu hỏi'),type),h('div',null,h('label',{class:'f'},'Mức độ'),lv)),area,h('div',{class:'row',style:{marginTop:'.7rem'}},h('button',{class:'btn pri',onclick:save},'Thêm câu hỏi'))));
  // nhập nhanh từ văn bản
  const bulk=h('textarea',{class:'inp',rows:8,placeholder:'Câu 1. (Nhận biết) Nội dung câu hỏi\nA. ...\nB. ...\nC. ...\nD. ...\nĐáp án B'}); const bsel=lessonSelect('6/b1');
  b.appendChild(h('div',{class:'card'},h('h2',null,'Nhập nhanh nhiều câu trắc nghiệm từ văn bản'),h('p',{class:'small muted'},'Dán theo đúng mẫu của ngân hàng câu hỏi: “Câu n. (Mức độ) …”, 4 dòng A–D, dòng “Đáp án X”.'),h('label',{class:'f'},'Gắn vào bài'),bsel,bulk,h('button',{class:'btn pri',style:{marginTop:'.5rem'},onclick:()=>{
    const [g,l]=bsel.value.split('/'); const L=lines(bulk.value); let cur=null, n=0; const LV={'nhận biết':'NB','thông hiểu':'TH','vận dụng':'VD'};
    L.forEach(s=>{ let m=s.match(/^Câu\s*\d+[.:]\s*(?:\(([^)]+)\))?\s*(.*)$/i); if(m){ cur={id:'gv-'+Date.now().toString(36)+(n++),type:'mcq',lv:LV[(m[1]||'').toLowerCase()]||'TH',q:m[2],opts:[],g,l}; return; }
      m=s.match(/^([A-D])[.)]\s*(.*)$/); if(m&&cur&&cur.opts.length<4){ cur.opts.push(m[2]); return; }
      m=s.match(/^Đáp án:?\s*([A-D])/i); if(m&&cur&&cur.opts.length===4){ cur.ans='ABCD'.indexOf(m[1].toUpperCase()); T().extraQ.push(cur); cur=null; } });
    A.store.save(); A.toast('Đã nhập '+T().extraQ.filter(q=>q.l===l&&q.g===g).length+' câu cho bài này.'); drawList(); }},'Nhập câu hỏi')));
  b.appendChild(h('div',{class:'card'},list)); drawList();
}

function images(b){
  const sel=lessonSelect('6/b1'); const file=h('input',{type:'file',accept:'image/*'}); const url=h('input',{class:'inp',placeholder:'hoặc dán đường dẫn ảnh https://… (cần có quyền sử dụng)'}); const cap=h('input',{class:'inp',placeholder:'Chú thích / nguồn ảnh (bắt buộc ghi nguồn)'}); const list=h('div',{class:'grid g3'});
  const draw=()=>{ list.innerHTML=''; const [g,id]=sel.value.split('/'); const ov=T().overrides[g+'/'+id]||{}; (ov.images||[]).forEach((im,i)=>list.appendChild(h('div',{class:'card'},h('img',{src:im.src,alt:im.cap,style:{width:'100%',borderRadius:'8px'}}),h('div',{class:'small'},im.cap),h('button',{class:'btn sm warn',onclick:()=>{ ov.images.splice(i,1); A.store.save(); draw(); }},'Xoá')))); };
  const addImg=src=>{ const [g,id]=sel.value.split('/'); const t=T(); const ov=t.overrides[g+'/'+id]=t.overrides[g+'/'+id]||{}; ov.images=ov.images||[]; ov.images.push({src,cap:cap.value.trim()||'(chưa ghi nguồn)'}); A.store.save(); draw(); A.toast('Đã thêm ảnh vào bài.'); };
  const go=()=>{ if(url.value.trim()){ if(!/^https:\/\//.test(url.value.trim())) return A.toast('Đường dẫn phải bắt đầu bằng https://'); addImg(url.value.trim()); url.value=''; return; }
    const f=file.files[0]; if(!f) return A.toast('Hãy chọn ảnh.'); const img=new Image(); const r=new FileReader(); r.onload=()=>{ img.onload=()=>{ const max=1000; const k=Math.min(1,max/Math.max(img.width,img.height)); const c=document.createElement('canvas'); c.width=img.width*k; c.height=img.height*k; c.getContext('2d').drawImage(img,0,0,c.width,c.height); addImg(c.toDataURL('image/jpeg',0.82)); }; img.src=r.result; }; r.readAsDataURL(f); };
  sel.onchange=draw;
  b.appendChild(h('div',{class:'card'},h('h2',null,'Cập nhật hình ảnh, bản đồ, biểu đồ cho bài học'),h('p',{class:'small muted'},'Ảnh tải lên được thu nhỏ (tối đa 1000 px) và lưu trên thiết bị; xuất trong gói dữ liệu để dùng ở máy khác. Chỉ dùng ảnh có quyền sử dụng và ghi rõ nguồn.'),h('label',{class:'f'},'Bài học'),sel,h('label',{class:'f'},'Ảnh từ máy'),file,h('label',{class:'f'},'Hoặc đường dẫn'),url,h('label',{class:'f'},'Chú thích, nguồn'),cap,h('button',{class:'btn pri',style:{marginTop:'.5rem'},onclick:go},'Thêm ảnh')));
  b.appendChild(list); draw();
}

/* Nhiệm vụ học tập: tạo liên kết chứa danh sách bài + yêu cầu */
function encodeTask(o){ return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
function decodeTask(s){ try{ s=s.replace(/-/g,'+').replace(/_/g,'/'); while(s.length%4) s+='='; return JSON.parse(decodeURIComponent(escape(atob(s)))); }catch(e){ return null; } }
function tasks(b){
  const title=h('input',{class:'inp',value:'Ôn tập chương'}); const desc=h('textarea',{class:'inp',rows:3},'Đọc lại kiến thức, làm phần luyện tập và hoàn thành tự học 5 bước.'); const due=h('input',{class:'inp',type:'date',style:{maxWidth:'200px'}});
  const pick=h('div',{style:{maxHeight:'260px',overflow:'auto',border:'1px solid var(--line)',borderRadius:'10px',padding:'.5rem'}}); const cbs=[];
  ['6','7','8','9'].forEach(g=>{ pick.appendChild(h('div',{style:{fontWeight:700}},'Địa lí '+g)); A.grade(g).chapters.forEach(c=>c.lessons.forEach(id=>{ const cb=h('input',{type:'checkbox',value:g+'/'+id}); cbs.push(cb); pick.appendChild(h('label',{style:{display:'block'}},cb,' '+A.lesson(g,id).title)); })); });
  const n=h('select',{class:'inp',style:{maxWidth:'140px'}},[5,10,15,20].map(x=>h('option',{value:x},x+' câu')));
  const out=h('div');
  b.appendChild(h('div',{class:'card'},h('h2',null,'Tạo nhiệm vụ học tập'),h('label',{class:'f'},'Tên nhiệm vụ'),title,h('label',{class:'f'},'Yêu cầu'),desc,h('div',{class:'grid g2'},h('div',null,h('label',{class:'f'},'Hạn hoàn thành'),due),h('div',null,h('label',{class:'f'},'Số câu luyện tập'),n)),h('label',{class:'f'},'Chọn bài'),pick,
    h('button',{class:'btn pri',style:{marginTop:'.6rem'},onclick:()=>{ const ls=cbs.filter(c=>c.checked).map(c=>c.value); if(!ls.length) return A.toast('Hãy chọn ít nhất một bài.');
      const o={t:title.value,d:desc.value,due:due.value,ls,n:+n.value}; const code=encodeTask(o); T().tasks.unshift(Object.assign({code,at:Date.now()},o)); A.store.save();
      const link=location.href.split('#')[0]+'#/nhiem-vu/'+code; out.innerHTML=''; out.appendChild(h('div',{class:'notice ok-notice'},h('b',null,'Đã tạo nhiệm vụ. '),'Gửi đường dẫn này cho học sinh (học sinh cần mở cùng bản phần mềm):',h('input',{class:'inp',value:link,readonly:true,onclick:e=>e.target.select()}),h('div',{class:'small'},'Mã nhiệm vụ: '+code.slice(0,12)+'…'))); }},'Tạo nhiệm vụ'),out));
  const list=h('div',{class:'card'}); list.appendChild(h('h3',null,'Nhiệm vụ đã tạo')); (T().tasks||[]).forEach((t,i)=>list.appendChild(h('div',{class:'row',style:{borderBottom:'1px solid var(--line)',padding:'.3rem 0'}},h('a',{href:'#/nhiem-vu/'+t.code},t.t),h('span',{class:'small muted'},t.ls.length+' bài'+(t.due?' · hạn '+t.due:'')),h('span',{class:'spacer'}),h('button',{class:'btn sm warn',onclick:()=>{ T().tasks.splice(i,1); A.store.save(); A.render(); }},'Xoá')))); b.appendChild(list);
}
A.route(/^\/nhiem-vu\/([A-Za-z0-9_-]+)$/, (v,[code])=>{ const o=decodeTask(code); const w=h('div',{class:'wrap'}); v.appendChild(w); if(!o){ w.appendChild(h('div',{class:'card'},'Đường dẫn nhiệm vụ không hợp lệ.')); return; }
  const S=A.store.get();
  w.appendChild(h('h1',null,'📋 Nhiệm vụ: '+o.t)); w.appendChild(h('div',{class:'card'},h('p',null,o.d),o.due?h('p',null,h('b',null,'Hạn hoàn thành: '),new Date(o.due).toLocaleDateString('vi-VN')):null,h('h3',null,'Các bài cần học'),h('ul',null,o.ls.map(k=>{ const [g,id]=k.split('/'); const L=A.lesson(g,id); return L?h('li',null,h('a',{href:'#/bai/'+g+'/'+id+'?tab=tuhoc'},'Địa lí '+g+' – '+L.title),S.done[k]?' ✔':''):null; }))));
  const box=h('div'); w.appendChild(h('h2',null,'Bài luyện tập của nhiệm vụ')); w.appendChild(box);
  let pool=[]; o.ls.forEach(k=>{ const [g,id]=k.split('/'); pool=pool.concat(A.questionsFor(g,id).filter(q=>q.type!=='essay')); });
  const run=()=>A.renderQuizSet(box,A.shuffle(pool).slice(0,o.n||10),{onRetry:run}); run(); });

function exportReview(b){
  const pick=h('div',{style:{maxHeight:'300px',overflow:'auto',border:'1px solid var(--line)',borderRadius:'10px',padding:'.5rem'}}); const cbs=[];
  ['6','7','8','9'].forEach(g=>{ pick.appendChild(h('div',{style:{fontWeight:700}},'Địa lí '+g)); A.grade(g).chapters.forEach(c=>c.lessons.forEach(id=>{ const cb=h('input',{type:'checkbox',value:g+'/'+id}); cbs.push(cb); pick.appendChild(h('label',{style:{display:'block'}},cb,' '+A.lesson(g,id).title)); })); });
  const opt={kt:h('input',{type:'checkbox',checked:true}),tn:h('input',{type:'checkbox',checked:true}),da:h('input',{type:'checkbox',checked:true}),tl:h('input',{type:'checkbox',checked:true})};
  const build=()=>{ const ls=cbs.filter(c=>c.checked).map(c=>c.value); if(!ls.length){ A.toast('Hãy chọn bài.'); return null; }
    const e=A.esc; let html='<h1>ĐỀ CƯƠNG ÔN TẬP ĐỊA LÍ</h1><p><i>'+e((window.DLQT_CONFIG||{}).unit||'')+'</i></p>'; let ans=[];
    ls.forEach(k=>{ const [g,id]=k.split('/'); const L=A.lesson(g,id); html+='<h2>Địa lí '+g+' – '+e(L.title)+(L.page?' (SGK tr. '+L.page+')':'')+'</h2>';
      if(opt.kt.checked){ html+='<h3>Kiến thức trọng tâm</h3>'; L.sections.forEach(s=>{ html+='<p><b>'+e(s.t)+'</b></p><ul>'+s.pts.map(p=>'<li>'+e(p)+'</li>').join('')+'</ul>'; }); html+='<h3>Ghi nhớ</h3><ul>'+L.remember.map(r=>'<li>'+e(r)+'</li>').join('')+'</ul>'; }
      const qs=A.questionsFor(g,id);
      if(opt.tn.checked){ const m=qs.filter(q=>q.type==='mcq'); if(m.length){ html+='<h3>Câu hỏi trắc nghiệm</h3>'; m.forEach((q,i)=>{ html+='<p>'+(i+1)+'. '+e(q.q)+'<br>'+q.opts.map((o,j)=>'ABCD'[j]+'. '+e(o)).join('&nbsp;&nbsp;&nbsp; ')+'</p>'; ans.push(L.title.split('.')[0]+' – câu '+(i+1)+': '+'ABCD'[q.ans]); }); } }
      if(opt.tl.checked){ const es=qs.filter(q=>q.type==='essay'); if(es.length){ html+='<h3>Câu hỏi tự luận</h3>'; es.forEach((q,i)=>{ html+='<p>'+(i+1)+'. '+e(q.q)+(q.pts?' ('+e(q.pts)+' điểm)':'')+'</p>'; if(opt.da.checked) html+='<ul class="hd">'+q.guide.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul>'; }); } }
    });
    if(opt.da.checked&&ans.length) html+='<h2>Đáp án trắc nghiệm</h2><p>'+ans.map(e).join('; ')+'</p>';
    return '<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Đề cương ôn tập Địa lí</title><style>body{font-family:"Times New Roman",serif;font-size:13pt;line-height:1.45;max-width:800px;margin:2cm auto;padding:0 1cm}h1{text-align:center;font-size:16pt}h2{font-size:14pt;border-bottom:1px solid #999}h3{font-size:13pt}.hd{color:#333;font-style:italic}</style></head><body>'+html+'</body></html>'; };
  b.appendChild(h('div',{class:'card'},h('h2',null,'Xuất nội dung ôn tập'),h('p',{class:'small muted'},'Tạo đề cương ôn tập gồm kiến thức, câu hỏi và đáp án. Tệp .html mở được bằng trình duyệt hoặc Microsoft Word (Mở → chọn tệp) để chỉnh sửa, in.'),pick,
    h('div',{class:'row',style:{margin:'.6rem 0'}},h('label',null,opt.kt,' Kiến thức'),h('label',null,opt.tn,' Trắc nghiệm'),h('label',null,opt.tl,' Tự luận'),h('label',null,opt.da,' Kèm đáp án, hướng dẫn chấm')),
    h('div',{class:'row'},h('button',{class:'btn pri',onclick:()=>{ const s=build(); if(s) A.download('de-cuong-on-tap-dia-li.html',s,'text/html'); }},'Tải đề cương (.html)'),h('button',{class:'btn',onclick:()=>{ const s=build(); if(!s) return; if(A.inClaude()){ A.toast('Trong Claude không in trực tiếp được – hãy tải đề cương về rồi in.',4500); return; } const w=window.open('','_blank'); if(!w) return A.toast('Trình duyệt chặn cửa sổ mới – hãy dùng nút tải xuống.'); w.document.write(s); w.document.close(); setTimeout(()=>w.print(),400); }},'In ngay'))));
}

function dataIO(b){
  const t=T();
  const file=h('input',{type:'file',accept:'.json',class:'hidden'});
  file.onchange=()=>{ const f=file.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{ try{ const j=JSON.parse(r.result); if(j.kind!=='dlqt-hoc-lieu') throw new Error('Không phải gói học liệu của phần mềm.');
      Object.assign(t.overrides, j.overrides||{}); (j.extraQ||[]).forEach(q=>{ if(!t.extraQ.find(x=>x.id===q.id)) t.extraQ.push(q); }); A.store.save(); A.index=null; A.toast('Đã nhập gói học liệu: '+Object.keys(j.overrides||{}).length+' bài, '+(j.extraQ||[]).length+' câu hỏi.'); A.render(); }catch(e){ A.toast('Lỗi: '+e.message); } }; r.readAsText(f); };
  b.appendChild(h('div',{class:'card'},h('h2',null,'Nhập và xuất ngân hàng dữ liệu'),
    h('p',null,'Gói học liệu gồm các chỉnh sửa bài học, hình ảnh và câu hỏi giáo viên đã thêm trên thiết bị này ('+Object.keys(t.overrides).length+' bài được chỉnh sửa, '+t.extraQ.length+' câu hỏi).'),
    h('div',{class:'row'},h('button',{class:'btn pri',onclick:()=>A.download('goi-hoc-lieu-dia-li.json',JSON.stringify({kind:'dlqt-hoc-lieu',version:1,at:new Date().toISOString(),overrides:t.overrides,extraQ:t.extraQ},null,1),'application/json')},'Xuất gói học liệu (.json)'),h('button',{class:'btn',onclick:()=>file.click()},'Nhập gói học liệu'),file),
    h('h3',null,'Xuất toàn bộ ngân hàng câu hỏi'),
    h('div',{class:'row'},h('button',{class:'btn',onclick:()=>{ const rows=[['Lop','Bai','Dang','MucDo','CauHoi','A','B','C','D','DapAn']]; ['6','7','8','9'].forEach(g=>A.grade(g).chapters.forEach(c=>c.lessons.forEach(id=>A.questionsFor(g,id).filter(q=>q.type==='mcq').forEach(q=>rows.push([g,A.lesson(g,id).title,'mcq',q.lv,q.q,...q.opts,'ABCD'[q.ans]]))))); const csv='\ufeff'+rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\r\n'); A.download('ngan-hang-trac-nghiem-dia-li.csv',csv,'text/csv'); }},'Tải ngân hàng trắc nghiệm (.csv – mở bằng Excel)')),
    h('p',{class:'small muted'},'Để cập nhật học liệu cho mọi người dùng mà không cần xây dựng lại phần mềm: sửa trực tiếp các tệp data/lop6.js … data/lop9.js, data/bank.js (xem tài liệu Hướng dẫn cập nhật nội dung).')));
}
function present(b){ const sel=lessonSelect('6/b7'); b.appendChild(h('div',{class:'card'},h('h2',null,'Chế độ trình chiếu trên lớp'),h('p',{class:'small muted'},'Hiển thị bài học thành các trang chiếu chữ lớn; dùng phím ← → để chuyển trang, Esc để thoát. Kết hợp nút Toàn màn hình và chế độ chữ lớn trong Cài đặt.'),sel,h('div',{class:'row',style:{marginTop:'.5rem'}},h('button',{class:'btn pri',onclick:()=>{ const [g,id]=sel.value.split('/'); A.go('#/trinh-chieu/'+g+'/'+id); }},'Bắt đầu trình chiếu'),h('button',{class:'btn',onclick:()=>{ const [g,id]=sel.value.split('/'); A.go('#/bai/'+g+'/'+id+'?tab=khampha'); }},'Mở mô hình trực quan của bài')))); }
function security(b){ const t=T(); const p=h('input',{class:'inp',type:'password',style:{maxWidth:'220px'},placeholder:'PIN mới (để trống = tắt)'});
  b.appendChild(h('div',{class:'card'},h('h2',null,'Mã PIN Góc giáo viên'),h('p',{class:'small muted'},'PIN chỉ lưu trên thiết bị này, giúp tránh học sinh vô tình sửa học liệu trên máy dùng chung. Đây không phải cơ chế bảo mật mạnh.'),p,h('button',{class:'btn pri',style:{marginLeft:'.5rem'},onclick:()=>{ t.pin=p.value; A.store.save(); A.toast(p.value?'Đã đặt PIN.':'Đã tắt PIN.'); }},'Lưu PIN'))); }
})();
