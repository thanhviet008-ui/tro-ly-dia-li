/* ===== quiz.js: các dạng câu hỏi, chấm điểm, giải thích ===== */
(function(){
'use strict';
const A=window.APP, h=A.h;
const LV={NB:'Nhận biết',TH:'Thông hiểu',VD:'Vận dụng',VDC:'Vận dụng cao'};
A.LV=LV;
const TYPE={mcq:'Trắc nghiệm',tf:'Đúng/Sai',fill:'Điền khuyết',match:'Ghép nối',order:'Sắp xếp',essay:'Tự luận ngắn',map:'Xác định trên bản đồ',chart:'Phân tích biểu đồ, số liệu'};
A.QTYPE=TYPE;

/* Tìm ý kiến thức liên quan để giải thích đáp án */
A.explainFor = function(q, extraText){
  const L = q.g && q.l ? A.lesson(q.g,q.l) : null; if(!L) return null;
  const text = (q.q||'')+' '+(extraText||'');
  const r = A.search(text,{lesson:L.key})[0];
  let snippet='';
  if(r){ const d=r.d; if(d.kind==='sec'){ const s=L.sections.find(x=>x.t===d.extra); if(s){ const tk=A.tokens(text); let best=s.pts[0],bs=-1; s.pts.forEach(p=>{const st=new Set(A.tokens(p)); const sc=tk.filter(w=>st.has(w)).length; if(sc>bs){bs=sc;best=p;}}); snippet=best; } } else if(d.kind==='faq') snippet=d.extra; else snippet=d.text; }
  const sec = r && r.d.kind==='sec' ? r.d.extra : (L.sections[0]||{}).t;
  return {snippet, L, sec};
};
function reviewLink(q){
  const L=q.g&&q.l?A.lesson(q.g,q.l):null; if(!L) return null;
  return h('a',{href:'#/bai/'+L.g+'/'+L.id,class:'small'},'📖 Ôn lại: Địa lí '+L.g+' – '+L.title+(L.page?' (SGK tr. '+L.page+')':''));
}
function favBtn(q){
  const S=A.store.get(); const on=S.favQ.includes(q.id);
  const b=h('button',{class:'favbtn'+(on?' on':''),title:on?'Bỏ khỏi Sổ tay':'Lưu vào Sổ tay','aria-label':'Lưu câu hỏi yêu thích'},on?'★':'☆');
  b.onclick=()=>{ const S=A.store.get(); const i=S.favQ.indexOf(q.id); if(i>=0) S.favQ.splice(i,1); else { S.favQ.push(q.id); S.favSnap=S.favSnap||{}; S.favSnap[q.id]=q; } A.store.save(); b.classList.toggle('on'); b.textContent=b.classList.contains('on')?'★':'☆'; };
  return b;
}

/* Hiển thị 1 câu hỏi. opts: {n, onAnswer(correct), exam:true (không hiện đáp án ngay)} */
A.renderQuestion = function(q, opts){
  opts=opts||{};
  const box=h('div',{class:'q','data-qid':q.id});
  const head=h('div',{class:'qh'}, h('span',{class:'qn'}, 'Câu '+(opts.n||1)+'.'), h('div',{style:{flex:1}}, h('div',{class:'small muted'}, (TYPE[q.type]||'')+(q.lv?' · '+LV[q.lv]:'')+(q.src?' · '+q.src:'')), q.type==='fill'?null:h('div',{style:{fontWeight:600}}, q.q)), q.type==='essay'?null:favBtn(q));
  box.appendChild(head);
  const fb=h('div'); let answered=false;
  const finish=(ok, detail)=>{
    if(answered) return; answered=true;
    A.recordAnswer(q, ok); if(opts.onAnswer) opts.onAnswer(ok, q);
    if(opts.exam){ box.dataset.result = ok?'1':'0'; return; }
    showFeedback(ok, detail);
  };
  const showFeedback=(ok, detail)=>{
    fb.innerHTML=''; const ex=A.explainFor(q, detail&&detail.correctText);
    const f=h('div',{class:'fb '+(ok?'ok':'bad')}, h('b',null, ok?'✔ Chính xác! ':'✘ Chưa đúng. '), detail&&detail.msg?detail.msg:'' );
    if(q.why) f.appendChild(h('div',null,'Giải thích: '+q.why));
    else if(ex&&ex.snippet) f.appendChild(h('div',null,(ok?'Vì sao đúng: ':'Kiến thức cần nhớ: ')+ex.snippet));
    if(!ok){ const rl=reviewLink(q); if(rl){ f.appendChild(h('div',null,rl, ex&&ex.sec?h('span',{class:'small muted'},' – mục “'+ex.sec+'”'):null)); } }
    fb.appendChild(f);
  };
  box._reveal = ()=>{ const ok=box.dataset.result==='1'; showFeedback(ok, box._detail); box.querySelectorAll('.opt').forEach(o=>{ if(o.dataset.correct==='1') o.classList.add('ok'); else if(o.classList.contains('sel')) o.classList.add('bad'); }); };

  if(q.type==='mcq'){
    const order = opts.noShuffle? [0,1,2,3] : A.shuffle(q.opts.map((_,i)=>i));
    const wrap=h('div',{class:'opts'});
    order.forEach((oi,pos)=>{
      const b=h('button',{class:'opt','data-correct':oi===q.ans?'1':'0'}, h('span',{class:'L'},'ABCD'[pos]+'.'), h('span',null,q.opts[oi]));
      b.onclick=()=>{ if(answered) return; wrap.querySelectorAll('.opt').forEach(x=>x.classList.remove('sel')); b.classList.add('sel');
        const ok=oi===q.ans; box._detail={correctText:q.opts[q.ans], msg: ok?'':'Đáp án đúng: '+'ABCD'[order.indexOf(q.ans)]+'. '+q.opts[q.ans]+'.'};
        if(!opts.exam){ b.classList.add(ok?'ok':'bad'); if(!ok) wrap.querySelector('[data-correct="1"]').classList.add('ok'); }
        finish(ok, box._detail); };
      wrap.appendChild(b);
    });
    box.appendChild(wrap);
  }
  else if(q.type==='tf'){
    const wrap=h('div',{class:'opts',style:{gridTemplateColumns:'1fr 1fr'}});
    [['Đúng',true],['Sai',false]].forEach(([t,v])=>{ const b=h('button',{class:'opt','data-correct':v===q.ans?'1':'0'}, h('span',null,t));
      b.onclick=()=>{ if(answered) return; b.classList.add('sel'); const ok=v===q.ans; box._detail={msg: ok?'':'Nhận định này '+(q.ans?'ĐÚNG':'SAI')+'.'}; if(!opts.exam){ b.classList.add(ok?'ok':'bad'); } finish(ok, box._detail); };
      wrap.appendChild(b); });
    box.appendChild(wrap);
  }
  else if(q.type==='fill'){
    const inp=h('input',{class:'fillin',type:'text','aria-label':'Từ cần điền',autocomplete:'off'});
    box.appendChild(h('div',{class:'small muted'},q.q));
    box.appendChild(h('p',{style:{fontWeight:600}}, q.before, inp, q.after));
    const btn=h('button',{class:'btn sm pri'},'Kiểm tra');
    const check=()=>{ if(answered) return; const ok=A.fold(inp.value)===A.fold(q.ans); inp.disabled=true; btn.disabled=true; box._detail={msg: ok?'':'Đáp án: “'+q.ans+'”.', correctText:q.ans}; finish(ok, box._detail); };
    btn.onclick=check; inp.addEventListener('keydown',e=>{ if(e.key==='Enter') check(); });
    box.appendChild(btn);
  }
  else if(q.type==='match'){
    const left=q.pairs.map((p,i)=>({t:p[0],i})), right=A.shuffle(q.pairs.map((p,i)=>({t:p[1],i})));
    const grid=h('div',{class:'matchcols'}); let selL=null; const made={};
    const Lb=left.map(x=>h('button',{'data-i':x.i},x.t)), Rb=right.map(x=>h('button',{'data-i':x.i},x.t));
    const colL=h('div',{style:{display:'grid',gap:'.4rem'}}), colR=h('div',{style:{display:'grid',gap:'.4rem'}});
    Lb.forEach(b=>{ colL.appendChild(b); b.onclick=()=>{ if(answered||b.classList.contains('paired')) return; Lb.forEach(x=>x.classList.remove('sel')); b.classList.add('sel'); selL=b; }; });
    Rb.forEach(b=>{ colR.appendChild(b); b.onclick=()=>{ if(answered||!selL||b.classList.contains('paired')) return; made[selL.dataset.i]=b.dataset.i; selL.classList.remove('sel'); selL.classList.add('paired'); b.classList.add('paired'); const n=Object.keys(made).length; selL.textContent=n+'. '+selL.textContent; b.textContent=n+'. '+b.textContent; selL=null;
      if(Object.keys(made).length===left.length){ let good=0; Object.keys(made).forEach(k=>{ if(made[k]===k) good++; });
        const ok=good===left.length; Lb.forEach(x=>x.classList.add(made[x.dataset.i]===x.dataset.i?'ok':'bad'));
        box._detail={msg:'Ghép đúng '+good+'/'+left.length+' cặp. '+(ok?'':'Cặp đúng: '+q.pairs.map(p=>p[0]+' ↔ '+p[1]).join('; ')+'.')}; finish(ok, box._detail); } }; });
    grid.appendChild(colL); grid.appendChild(colR);
    box.appendChild(h('div',{class:'small muted'},'Bấm một ô bên trái rồi bấm ô tương ứng bên phải.'));
    box.appendChild(grid);
    box.appendChild(h('button',{class:'btn sm',onclick:()=>{ if(answered) return; box.innerHTML=''; box.replaceWith(A.renderQuestion(q,opts)); }},'Làm lại'));
  }
  else if(q.type==='order'){
    let items=A.shuffle(q.items.map((t,i)=>({t,i}))); if(items.every((x,k)=>x.i===k)) items.reverse();
    const ul=h('ol',{class:'orderlist'});
    const draw=()=>{ ul.innerHTML=''; items.forEach((x,k)=>{ const li=h('li',null,h('span',null,x.t), h('span',{class:'mv'}, h('button',{class:'btn sm','aria-label':'Lên',onclick:()=>{ if(answered||k===0) return; [items[k-1],items[k]]=[items[k],items[k-1]]; draw(); }},'▲'), h('button',{class:'btn sm','aria-label':'Xuống',onclick:()=>{ if(answered||k===items.length-1) return; [items[k+1],items[k]]=[items[k],items[k+1]]; draw(); }},'▼'))); ul.appendChild(li); }); };
    draw(); box.appendChild(ul);
    box.appendChild(h('button',{class:'btn sm pri',onclick:()=>{ if(answered) return; const ok=items.every((x,k)=>x.i===k); box._detail={msg: ok?'':'Thứ tự đúng: '+q.items.join(' → ')+'.'}; finish(ok, box._detail); }},'Kiểm tra thứ tự'));
  }
  else if(q.type==='essay'){
    const ta=h('textarea',{class:'inp',placeholder:'Viết câu trả lời của em…',rows:4});
    box.appendChild(ta);
    const res=h('div');
    const row=h('div',{class:'row',style:{marginTop:'.4rem'}});
    row.appendChild(h('button',{class:'btn sm',onclick:()=>{ res.innerHTML=''; res.appendChild(h('div',{class:'fb ok'}, h('b',null,'Hướng dẫn chấm'+(q.pts?' ('+q.pts+' điểm)':'')+':'), h('ul',null,(q.guide||[]).map(g=>h('li',null,g))), h('div',{class:'small'},'Em tự đối chiếu bài làm với từng ý; chấp nhận cách diễn đạt khác nếu đúng nội dung.'))); A.recordAnswer(q,true); }},'Xem hướng dẫn chấm'));
    const aiBtn=h('button',{class:'btn sm green'},'🤖 Nhờ AI nhận xét');
    aiBtn.onclick=async()=>{
      if(!ta.value.trim()){ A.toast('Em hãy viết câu trả lời trước.'); return; }
      if(A.aiBackend()==='offline'){
        const want=(q.guide||[]).map(g=>g.replace(/\(.*?điểm\)/,'').trim()); const ans=new Set(A.tokens(ta.value));
        const cov=want.map(g=>{ const t=A.tokens(g); const hit=t.filter(w=>ans.has(w)).length; return {g, r: t.length? hit/t.length : 0}; });
        res.innerHTML=''; res.appendChild(h('div',{class:'fb ok'}, h('b',null,'Đối chiếu tự động (ngoại tuyến, chỉ mang tính tham khảo):'), h('ul',null,cov.map(c=>h('li',null,(c.r>=.45?'✔ ':'○ ')+c.g+(c.r>=.45?'':' – em nên bổ sung ý này')))), h('div',{class:'small muted'},'Đây là so khớp từ khoá, không phải AI chấm bài. Thầy cô sẽ là người đánh giá chính thức.')));
        return; }
      aiBtn.disabled=true; res.innerHTML=''; const out=h('div',{class:'fb ok'},'Đang nhận xét…'); res.appendChild(out);
      try{ const prompt='Hãy nhận xét bài tự luận của học sinh (không chấm thay giáo viên, không viết lại bài hoàn chỉnh). Câu hỏi: '+q.q+'\nHướng dẫn chấm: '+(q.guide||[]).join(' | ')+'\nBài làm của học sinh: '+ta.value+'\nHãy chỉ ra ý đã đạt, ý còn thiếu, gợi ý cách bổ sung; ước lượng mức độ hoàn thành (Tốt/Khá/Cần cố gắng).';
        const L=A.lesson(q.g,q.l); await A.askAI([],prompt,'chi-tiet',L,t=>{out.textContent=t;}); }catch(e){ out.textContent=e.message; }
      aiBtn.disabled=false; };
    row.appendChild(aiBtn);
    box.appendChild(row); box.appendChild(res);
  }
  else if(q.type==='map'){ A.renderMapQuestion(box, q, finish); }
  else if(q.type==='chart'){ A.renderChartQuestion(box, q, finish); }
  box.appendChild(fb);
  return box;
};

/* Câu hỏi đề trường (không gắn bài) */
A.examQuestions = function(g){ return (A.DB.exams||[]).filter(q=>q.g===String(g)).map((q,i)=>({id:'ex-'+g+'-'+i+'-'+A.fold(q.q).slice(0,24).replace(/ /g,'_'), type:'mcq', lv:'', q:q.q, opts:q.opts, ans:q.ans, src:'Đề kiểm tra của trường ('+q.src.replace(/_/g,' ')+')', g:String(g), l:null})); };

/* Bộ đề luyện tập / kiểm tra */
A.renderQuizSet = function(container, qs, opt){
  opt=opt||{}; container.innerHTML='';
  if(!qs.length){ container.appendChild(h('p',{class:'muted'},'Chưa có câu hỏi phù hợp với lựa chọn.')); return; }
  let correct=0, done=0; const total=qs.filter(q=>q.type!=='essay').length;
  const bar=h('div',{class:'row noprint',style:{position:'sticky',top:'60px',background:'var(--bg)',padding:'.4rem 0',zIndex:5}});
  const stat=h('b',null,''); const upd=()=>{ stat.textContent='Đã làm '+done+'/'+total+' · Đúng '+correct; };
  bar.appendChild(stat); container.appendChild(bar); upd();
  let timerEl=null, tmr=null;
  if(opt.exam){
    let left=(opt.minutes||15)*60; timerEl=h('span',{class:'timer'}); bar.appendChild(h('span',{class:'spacer'})); bar.appendChild(h('span',null,'⏱ ',timerEl));
    const tick=()=>{ const m=Math.floor(left/60), s=left%60; timerEl.textContent=m+':'+String(s).padStart(2,'0'); if(left--<=0){ clearInterval(tmr); submit(); } };
    tick(); tmr=setInterval(tick,1000); A.cleanup=()=>clearInterval(tmr);
  }
  const list=h('div'); container.appendChild(list);
  const boxes=[];
  qs.forEach((q,i)=>{ const b=A.renderQuestion(q,{n:i+1, exam:opt.exam, onAnswer:(ok)=>{ done++; if(ok) correct++; upd(); if(!opt.exam && done===total) showSummary(); }}); boxes.push(b); list.appendChild(b); });
  const sum=h('div'); container.appendChild(sum);
  const showSummary=()=>{
    sum.innerHTML='';
    const score = total? Math.round(correct/total*100)/10 : 0;
    const wrongL={}; qs.forEach((q,i)=>{ const b=boxes[i]; const r=A.store.get().ans[q.id]; if(q.l && r && r.last===0){ wrongL[q.g+'/'+q.l]=(wrongL[q.g+'/'+q.l]||0)+1; } });
    const c=h('div',{class:'card',style:{textAlign:'center'}}, h('div',{class:'muted'},'Kết quả'), h('div',{class:'scorebig'}, String(score).replace('.',',')+' / 10'), h('div',null,'Đúng '+correct+'/'+total+' câu'+(qs.length>total?' (câu tự luận tự đối chiếu với hướng dẫn chấm)':'')));
    const ks=Object.keys(wrongL);
    if(ks.length){ c.appendChild(h('h3',null,'Kiến thức cần ôn lại')); const ul=h('ul',{style:{textAlign:'left'}}); ks.forEach(k=>{ const [g,id]=k.split('/'); const L=A.lesson(g,id); if(L) ul.appendChild(h('li',null,h('a',{href:'#/bai/'+g+'/'+id},'Địa lí '+g+' – '+L.title),' ('+wrongL[k]+' câu sai)')); }); c.appendChild(ul); }
    c.appendChild(h('div',{class:'row',style:{justifyContent:'center'}}, h('button',{class:'btn pri',onclick:()=>opt.onRetry?opt.onRetry():A.render()},'Làm bộ câu hỏi mới'), h('button',{class:'btn',onclick:()=>A.print()},A.iconEl('print'),' In kết quả')));
    sum.appendChild(c); c.scrollIntoView({behavior:'smooth',block:'center'});
  };
  const submit=()=>{ if(tmr) clearInterval(tmr); boxes.forEach((b,i)=>{ if(qs[i].type!=='essay' && !b.dataset.result){ b.dataset.result='0'; A.recordAnswer(qs[i],false); done++; } if(b._reveal) b._reveal(); }); correct=boxes.filter(b=>b.dataset.result==='1').length; upd(); showSummary(); };
  if(opt.exam){ container.appendChild(h('div',{class:'row',style:{justifyContent:'center',margin:'1rem 0'}}, h('button',{class:'btn pri',onclick:()=>A.modal('Nộp bài?','Em có chắc muốn nộp bài và xem kết quả?',[{label:'Làm tiếp',fn:()=>{}},{label:'Nộp bài',cls:'pri',fn:()=>submit()}])},'Nộp bài'))); }
};
})();
