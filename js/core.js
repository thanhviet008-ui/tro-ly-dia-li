/* ===== core.js: tiện ích, lưu trữ, dữ liệu, định tuyến ===== */
(function(){
'use strict';
const A = window.APP = window.APP || {};
A.version = '1.0.0';

/* ---------- Tiện ích DOM ---------- */
A.$ = (s, r) => (r||document).querySelector(s);
A.$$ = (s, r) => Array.from((r||document).querySelectorAll(s));
A.esc = s => String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
A.h = function(tag, attrs, ...kids){
  const el = document.createElement(tag);
  if (attrs) for (const k in attrs){
    const v = attrs[k]; if (v==null || v===false) continue;
    if (k==='class') el.className = v;
    else if (k==='html') el.innerHTML = v;
    else if (k==='text') el.textContent = v;
    else if (k.startsWith('on') && typeof v==='function') el.addEventListener(k.slice(2), v);
    else if (k==='style' && typeof v==='object') Object.assign(el.style, v);
    else el.setAttribute(k, v===true?'':v);
  }
  for (const k of kids.flat()){ if (k==null || k===false) continue; el.appendChild(typeof k==='string'||typeof k==='number' ? document.createTextNode(String(k)) : k); }
  return el;
};
A.toast = function(msg, ms){
  const t = A.h('div',{class:'toast',role:'status'}, msg); document.body.appendChild(t);
  setTimeout(()=>t.remove(), ms||2600);
};
A.modal = function(title, content, actions){
  const box = A.h('div',{class:'box',role:'dialog','aria-modal':'true'});
  const m = A.h('div',{class:'modal'}, box);
  const close = ()=>m.remove();
  box.appendChild(A.h('div',{class:'row'}, A.h('h2',{style:{margin:0}},title), A.h('span',{class:'spacer'}), A.h('button',{class:'btn sm',onclick:close,'aria-label':'Đóng'},'✕ Đóng')));
  if (typeof content==='string') box.appendChild(A.h('div',{html:content})); else if (content) box.appendChild(content);
  if (actions){ const r=A.h('div',{class:'row',style:{marginTop:'1rem',justifyContent:'flex-end'}}); actions.forEach(a=>r.appendChild(A.h('button',{class:'btn '+(a.cls||''),onclick:()=>{ if(a.fn(close)!==false) close(); }},a.label))); box.appendChild(r); }
  m.addEventListener('click', e=>{ if(e.target===m) close(); });
  document.body.appendChild(m); return close;
};
A.shuffle = function(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; };
A.rand = (a,b)=>a+Math.floor(Math.random()*(b-a+1));
A.pick = a=>a[Math.floor(Math.random()*a.length)];
A.fmt = (n,d)=>Number(n).toLocaleString('vi-VN',{maximumFractionDigits:d==null?2:d});
A.download = async function(filename, data, mime){
  const blob = data instanceof Blob ? data : new Blob([data],{type:(mime||'text/plain')+';charset=utf-8'});
  // Khi chạy trong Claude (artifact) dùng khả năng downloads nếu có
  try{
    if (window.claude && typeof window.claude.use==='function'){
      const dl = await Promise.race([window.claude.use('downloads'), new Promise(r=>setTimeout(()=>r(null),4000))]);
      if (dl){ await dl.save({filename, data:blob}); return; }
    }
  }catch(e){ /* dùng cách thông thường */ }
  const url = URL.createObjectURL(blob);
  const a = A.h('a',{href:url,download:filename}); document.body.appendChild(a); a.click();
  setTimeout(()=>{URL.revokeObjectURL(url); a.remove();}, 1500);
};

/* ---------- Chuẩn hoá tiếng Việt cho tìm kiếm ---------- */
A.fold = s => String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
const STOP = new Set('la va cua cac nhung mot co cho voi trong tren duoi o tai vi sao the nao gi nao khong duoc nhu de thi ma hay em toi ban oi a nhi chu nhe ra vao den tu con da se dang rat cung nay do kia bang hon nhat'.split(' '));
A.tokens = s => A.fold(s).split(' ').filter(w => w && !STOP.has(w));
A.bigrams = toks => { const o=[]; for(let i=0;i<toks.length-1;i++) o.push(toks[i]+'_'+toks[i+1]); return o; };

/* ---------- Lưu trữ trên thiết bị ---------- */
const KEY='dlqt.v1';
const def = ()=>({done:{}, seen:{}, ans:{}, favQ:[], favL:[], notes:{}, last:null, settings:{theme:'light', big:false, ai:{mode:'auto', proxy:'', model:''}}, teacher:{pin:'', overrides:{}, extraQ:[], tasks:[], images:{}}});
A.store = (function(){
  let mem=null;
  function load(){ if(mem) return mem; try{ mem = Object.assign(def(), JSON.parse(localStorage.getItem(KEY)||'{}')); }catch(e){ mem = def(); }
    mem.settings = Object.assign(def().settings, mem.settings||{}); mem.settings.ai = Object.assign(def().settings.ai, mem.settings.ai||{});
    mem.teacher = Object.assign(def().teacher, mem.teacher||{}); return mem; }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(mem)); }catch(e){ A.toast('Không lưu được trên thiết bị (bộ nhớ trình duyệt đầy hoặc bị chặn).'); } }
  return { get:load, save, reset(){ mem=def(); save(); } };
})();

/* ---------- Dữ liệu học liệu ---------- */
A.DB = window.DLQT_DATA = window.DLQT_DATA || {grades:{}, meta:{}};
A.grade = g => A.DB.grades[String(g)];
A.lessonRaw = (g,id) => { const G=A.grade(g); return G && G.lessons[id]; };
/* Bài học sau khi áp dụng chỉnh sửa của giáo viên */
A.lesson = function(g,id){
  const base = A.lessonRaw(g,id); if(!base) return null;
  const ov = A.store.get().teacher.overrides[g+'/'+id];
  const L = ov ? Object.assign({}, base, ov) : Object.assign({}, base);
  L.g = String(g); L.id = id; L.key = g+'/'+id;
  const ch = A.chapterOf(g,id); if(ch) L.chapter = ch.title;
  return L;
};
A.chapterOf = function(g,id){ const G=A.grade(g); return G && G.chapters.find(c=>c.lessons.includes(id)); };
A.allLessons = function(){ const out=[]; for(const g of ['6','7','8','9']){ const G=A.grade(g); if(!G) continue; for(const c of G.chapters) for(const id of c.lessons){ const L=A.lesson(g,id); if(L){ L.chapter=c.title; out.push(L);} } } return out; };
A.lessonLabel = L => L.title;
A.srcText = L => 'SGK Lịch sử và Địa lí '+L.g+' (KNTT), '+L.title+(L.page?', tr. '+L.page:'');

/* Câu hỏi của một bài: ngân hàng + câu GV bổ sung + câu sinh tự động */
A.questionsFor = function(g,id){
  const qs=[]; const B=(A.DB.bank||{})[g]; const L=A.lesson(g,id); if(!L) return qs;
  const b=B&&B[id];
  if(b){ b.mcq.forEach((q,i)=>qs.push({id:'bk-'+g+'-'+id+'-m'+i, type:'mcq', lv:q.lv, q:q.q, opts:q.opts, ans:q.ans, src:'Ngân hàng câu hỏi Địa lí THCS (tổ chuyên môn)', g, l:id}));
         b.essay.forEach((q,i)=>qs.push({id:'bk-'+g+'-'+id+'-e'+i, type:'essay', lv:i===0?'NB':(i===1?'TH':'VD'), q:q.q, pts:q.pts, guide:q.guide, src:'Ngân hàng câu hỏi Địa lí THCS (tổ chuyên môn)', g, l:id})); }
  (L.tf||[]).forEach((t,i)=>qs.push({id:'tf-'+g+'-'+id+'-'+i, type:'tf', lv:t.lv||'TH', q:t.s, ans:!!t.ok, why:t.why, g, l:id}));
  (L.order||[]).forEach((o,i)=>qs.push({id:'or-'+g+'-'+id+'-'+i, type:'order', lv:'TH', q:o.q, items:o.items, why:o.why, g, l:id}));
  // Ghép nối từ thuật ngữ của bài (thuật ngữ ↔ giải thích)
  if ((L.terms||[]).length>=3){ const t=L.terms.slice(0,5); qs.push({id:'mt-'+g+'-'+id, type:'match', lv:'NB', q:'Ghép mỗi thuật ngữ với nội dung giải thích phù hợp.', pairs:t.map(x=>[x.t, x.d]), g, l:id}); }
  // Điền khuyết từ "Ghi nhớ": che một thuật ngữ có trong câu
  (L.remember||[]).forEach((s,i)=>{
    const terms=(L.terms||[]).map(x=>x.t).concat(L.keys||[]).filter(t=>t.length>2).sort((a,b)=>b.length-a.length);
    const hit=terms.find(t=>s.toLowerCase().includes(t.toLowerCase()));
    if(hit){ const idx=s.toLowerCase().indexOf(hit.toLowerCase()); qs.push({id:'fl-'+g+'-'+id+'-'+i, type:'fill', lv:'NB', before:s.slice(0,idx), after:s.slice(idx+hit.length), ans:s.substr(idx,hit.length), q:'Điền từ/cụm từ còn thiếu vào chỗ trống.', g, l:id}); }
  });
  const T=A.store.get().teacher.extraQ.filter(q=>q.g===String(g)&&q.l===id); T.forEach(q=>qs.push(Object.assign({src:'Giáo viên bổ sung'},q)));
  return qs;
};

/* ---------- Tìm kiếm thông minh ---------- */
A.index = null;
/* Từ có dấu (giữ dấu để phân biệt mùa/mưa) và từ không dấu */
A.exactTokens = s => String(s||'').toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).filter(w=>w && !STOP.has(A.fold(w)));
A.buildIndex = function(){
  const docs=[];
  for (const L of A.allLessons()){
    const add=(kind, text, extra, w)=>{ if(!text) return; const t=A.tokens(text); const ex=A.exactTokens(text); docs.push({L, kind, text, extra:extra||'', toks:t, set:new Set(t.concat(A.bigrams(t))), ex:new Set(ex.concat(A.bigrams(ex))), w:w||1}); };
    add('title', L.title, '', 2.2);
    (L.faq||[]).forEach(f=>{ add('faq', f.q, f.a, 2.4); add('faq', f.a, f.a, .8); });
    (L.terms||[]).forEach(t=>add('term', t.t+': '+t.d, '', 1.1));
    (L.sections||[]).forEach(s=>{ add('sec', s.t, s.t, 1.9); add('sec', s.t+'. '+(s.pts||[]).join(' '), s.t, 1.2); });
    (L.remember||[]).forEach(r=>add('rem', r, '', 1.1));
    (L.examples||[]).forEach(r=>add('ex', r, '', .8));
    (L.yccd||[]).forEach(r=>add('yccd', r, '', .5));
  }
  const df={}; docs.forEach(d=>{ d.set.forEach(w=>df[w]=(df[w]||0)+1); d.ex.forEach(w=>df['~'+w]=(df['~'+w]||0)+1); });
  A.index={docs, df, N:docs.length};
};
A.search = function(q, opt){
  if(!A.index) A.buildIndex(); opt=opt||{};
  const qt=A.tokens(q); if(!qt.length) return [];
  const hasAccent = /[\u00C0-\u1EF9]/.test(q.normalize('NFC')) && A.fold(q)!==String(q).toLowerCase();
  const qe=A.exactTokens(q); const qb=A.bigrams(qt), qeb=A.bigrams(qe);
  const fq=A.fold(q); const wantDef=/\b(la gi|khai niem|nghia la|the nao la|dinh nghia)\b/.test(fq); const wantWhy=/\b(vi sao|tai sao|nguyen nhan|do dau|giai thich)\b/.test(fq);
  const {docs,df,N}=A.index; const idf=k=>Math.log(1+N/(df[k]||1));
  const res=[];
  for(const d of docs){
    if(opt.g && d.L.g!==String(opt.g)) continue;
    if(opt.lesson && d.L.key!==opt.lesson) continue;
    let s=0, hit=0;
    if(hasAccent){ qe.forEach(w=>{ if(d.ex.has(w)){ s+=idf('~'+w); hit++; } else if(d.set.has(A.fold(w))) s+=0.25*idf(A.fold(w)); }); qeb.forEach(w=>{ if(d.ex.has(w)) s+=1.8*idf('~'+w); }); }
    else { qt.forEach(w=>{ if(d.set.has(w)){ s+=idf(w); hit++; } }); qb.forEach(w=>{ if(d.set.has(w)) s+=1.6*idf(w); }); }
    if(s<=0) continue;
    const cov = hit/Math.max(1,(hasAccent?qe:qt).length);
    let k=d.w; if(wantDef && d.kind==='term') k*=2.4; if(wantDef && d.kind==='faq' && /^(vi sao|tai sao)/.test(A.fold(d.text))) k*=0.5; if(wantWhy && d.kind==='faq') k*=1.3;
    s = s*k*Math.pow(0.35+cov,1.6)/Math.sqrt(4+d.toks.length/6);
    res.push({d,s});
  }
  res.sort((a,b)=>b.s-a.s);
  return res;
};

/* ---------- Tiến độ ---------- */
A.markSeen = key => { const S=A.store.get(); S.seen[key]=Date.now(); A.store.save(); };
A.markDone = key => { const S=A.store.get(); S.done[key]=Date.now(); A.store.save(); };
A.recordAnswer = function(q, correct){
  const S=A.store.get(); const r=S.ans[q.id]||{c:0,w:0,g:q.g,l:q.l};
  if(correct) r.c++; else r.w++; r.t=Date.now(); r.last=correct?1:0; S.ans[q.id]=r; A.store.save();
};

/* ---------- Định tuyến ---------- */
A.routes = [];
A.route = (re, fn) => A.routes.push({re, fn});
A.go = h => { if(location.hash===h) A.render(); else location.hash=h; };
A.render = function(){
  const hash = location.hash.replace(/^#/, '') || '/';
  const [path, qs] = hash.split('?');
  const params = new URLSearchParams(qs||'');
  const main = A.$('#view'); if(!main) return;
  document.body.classList.remove('navopen');
  if (A.cleanup){ try{A.cleanup();}catch(e){} A.cleanup=null; }
  for (const r of A.routes){
    const m = path.match(r.re);
    if (m){
      main.innerHTML=''; window.scrollTo(0,0);
      try { r.fn(main, m.slice(1).map(decodeURIComponent), params); }
      catch(e){ console.error(e); main.appendChild(A.h('div',{class:'card'}, A.h('h2',null,'Đã xảy ra lỗi khi hiển thị'), A.h('p',{class:'muted'}, String(e && e.message || e)), A.h('a',{class:'btn',href:'#/'},'Về trang chủ'))); }
      A.$$('.sidenav a').forEach(a=>{ const hr=a.getAttribute('href').slice(1); a.classList.toggle('active', hr==='/'? path==='/' : path.startsWith(hr)); });
      if(!/^\/trinhchieu/.test(path)){ const S=A.store.get(); if(/^\/bai\//.test(path)){ S.last='#'+hash; A.store.save(); } }
      return;
    }
  }
  main.innerHTML=''; main.appendChild(A.h('div',{class:'card'},A.h('h2',null,'Không tìm thấy trang'),A.h('a',{class:'btn',href:'#/'},'Về trang chủ')));
};
window.addEventListener('hashchange', ()=>A.render());

/* ---------- Giao diện chung ---------- */
A.applySettings = function(){
  const S=A.store.get().settings;
  document.documentElement.setAttribute('data-theme', S.theme==='dark'?'dark':'light');
  document.body.classList.toggle('bigtext', !!S.big);
};
A.inClaude = () => !!(window.claude && typeof window.claude.use==='function');
A.print = function(){ if(A.inClaude()){ A.toast('Trang mở trong Claude không cho phép in trực tiếp. Hãy tải tệp/ảnh về hoặc dùng bản ngoại tuyến để in.',4500); return; } window.print(); };
A.fullscreen = function(el){
  el = el || document.documentElement;
  if (document.fullscreenElement) document.exitFullscreen().catch(()=>{});
  else if (el.requestFullscreen) el.requestFullscreen().catch(()=>A.toast('Trình duyệt không cho phép toàn màn hình ở đây (thử phím F11).'));
  else A.toast('Trình duyệt không hỗ trợ toàn màn hình (thử phím F11).');
};
A.gradeColor = g => ({'6':'#0b6fa4','7':'#2e9b57','8':'#c9772b','9':'#7a4fb3'})[String(g)]||'#0b6fa4';
A.breadcrumbs = function(items){
  const c=A.h('div',{class:'crumbs'});
  items.forEach((it,i)=>{ if(i) c.appendChild(document.createTextNode(' › ')); c.appendChild(it[1]?A.h('a',{href:it[1]},it[0]):A.h('span',null,it[0])); });
  return c;
};
})();
