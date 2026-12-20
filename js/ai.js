/* ===== ai.js: Trợ lý hỏi đáp – trực tuyến (AI thật) và ngoại tuyến (tra cứu học liệu) ===== */
(function(){
'use strict';
const A=window.APP; const CFG=window.DLQT_CONFIG||{};

A.AI_MODES = [
  {id:'de-hieu', label:'Giải thích dễ hiểu'},
  {id:'chi-tiet', label:'Giải thích chi tiết'},
  {id:'vi-du', label:'Cho ví dụ thực tế'},
  {id:'so-sanh', label:'So sánh hai đối tượng'},
  {id:'vi-sao', label:'Vì sao lại như vậy?'},
  {id:'tom-tat', label:'Tóm tắt kiến thức'},
  {id:'huong-dan', label:'Hướng dẫn em làm bài'},
  {id:'kiem-tra', label:'Kiểm tra xem em đã hiểu chưa'}
];
const MODE_TXT = {
  'de-hieu':'Giải thích thật dễ hiểu, câu ngắn, dùng hình ảnh so sánh gần gũi với học sinh THCS.',
  'chi-tiet':'Giải thích chi tiết, có cấu trúc: khái niệm – nguyên nhân – biểu hiện – hệ quả.',
  'vi-du':'Đưa 2–3 ví dụ thực tế ở Việt Nam, ưu tiên ví dụ ở tỉnh Quảng Trị nếu phù hợp.',
  'so-sanh':'So sánh hai đối tượng địa lí bằng bảng ngắn (giống nhau / khác nhau) rồi kết luận.',
  'vi-sao':'Tập trung giải thích nguyên nhân (vì sao), chỉ ra chuỗi nguyên nhân – kết quả.',
  'tom-tat':'Tóm tắt kiến thức trọng tâm thành 4–6 ý gạch đầu dòng.',
  'huong-dan':'KHÔNG làm thay bài. Hướng dẫn từng bước, đặt câu hỏi gợi mở để học sinh tự tìm ra đáp án; chỉ đưa gợi ý, không đưa lời giải hoàn chỉnh.',
  'kiem-tra':'Đặt 3 câu hỏi ngắn (1 nhận biết, 1 thông hiểu, 1 vận dụng) để kiểm tra mức độ hiểu bài; chưa đưa đáp án, chờ học sinh trả lời.'
};

/* ---------- Xác định chế độ hoạt động ---------- */
let claudeSample = null, claudeChecked = false;
A.aiInit = async function(){
  if (claudeChecked) return;
  claudeChecked = true;
  try{
    if (window.claude && typeof window.claude.use==='function'){
      const s = await Promise.race([window.claude.use('sample'), new Promise(r=>setTimeout(()=>r(null),8000))]);
      if (s) { claudeSample = s; A.updateAIBadge(); }
    }
  }catch(e){ claudeSample=null; }
};
A.aiBackend = function(){
  const S=A.store.get().settings.ai;
  if (S.mode==='offline') return 'offline';
  const proxy = (S.proxy||CFG.aiEndpoint||'').trim();
  if (S.mode==='proxy' && proxy) return 'proxy';
  if (S.mode==='auto'){ if (claudeSample) return 'claude'; if (proxy) return 'proxy'; }
  if (S.mode==='claude' && claudeSample) return 'claude';
  return 'offline';
};
A.aiLabel = b => ({claude:'AI trực tuyến (Claude)', proxy:'AI trực tuyến (máy chủ trường)', offline:'Ngoại tuyến – tra cứu học liệu'})[b||A.aiBackend()];
A.updateAIBadge = function(){
  const b=A.$('#aiBadge'); if(!b) return; const k=A.aiBackend();
  b.textContent = k==='offline' ? 'Ngoại tuyến' : 'AI trực tuyến';
  b.classList.toggle('on', k!=='offline');
  b.title = A.aiLabel(k)+' – bấm để cấu hình';
};

/* ---------- Ngữ cảnh học liệu gửi cho AI ---------- */
function lessonContext(L){
  if(!L) return '';
  const lines=[];
  lines.push('BÀI ĐANG HỌC: Địa lí '+L.g+' – '+L.title+(L.page?' (SGK tr. '+L.page+')':''));
  if(L.chapter) lines.push('Chương: '+L.chapter);
  if(L.yccd&&L.yccd.length) lines.push('Yêu cầu cần đạt: '+L.yccd.join('; '));
  (L.sections||[]).forEach(s=>lines.push('• '+s.t+': '+s.pts.join(' ')));
  if(L.terms) lines.push('Thuật ngữ: '+L.terms.map(t=>t.t+' – '+t.d).join('; '));
  if(L.remember) lines.push('Ghi nhớ: '+L.remember.join(' '));
  return lines.join('\n');
}
function retrieved(q, L){
  const res=A.search(q).slice(0,6).filter(r=>!L||r.d.L.key!==L.key);
  return res.map(r=>'['+'Địa lí '+r.d.L.g+' – '+r.d.L.title+(r.d.L.page?', tr.'+r.d.L.page:'')+'] '+r.d.text+(r.d.extra?' → '+r.d.extra:'')).join('\n');
}
A.systemPrompt = function(){
  return 'Bạn là "Trợ lý học tập Địa lí AI" của thương hiệu Địa Lý Quanh Ta (ý tưởng và chuyên môn: GV Phan Thanh Việt, Trường THCS Số 1 Đồng Lê – Quảng Trị), hỗ trợ học sinh THCS lớp 6–9 học phân môn Địa lí, bộ sách Kết nối tri thức với cuộc sống.\n'+
  'Nguyên tắc: trả lời bằng tiếng Việt, chính xác, dễ hiểu, phù hợp lứa tuổi; ưu tiên kiến thức trong HỌC LIỆU được cung cấp và nêu rõ bài học, số trang SGK khi có; phân biệt rõ kiến thức trong SGK với kiến thức mở rộng hoặc số liệu cập nhật (ghi "Mở rộng:"); không bịa thông tin, số liệu hay nguồn – nếu không đủ căn cứ thì nói rõ "Em chưa có đủ căn cứ trong học liệu để trả lời chắc chắn"; không làm thay toàn bộ bài tập khi học sinh cần rèn tư duy – hãy gợi mở từng bước; giải thích bản chất (vì sao) chứ không chỉ đưa đáp án; liên hệ thực tiễn Việt Nam và tỉnh Quảng Trị khi phù hợp ('+(CFG.localExamples||'')+'); luôn thể hiện đúng chủ quyền của Việt Nam đối với quần đảo Hoàng Sa (thành phố Đà Nẵng) và Trường Sa (tỉnh Khánh Hoà). Từ chối lịch sự các yêu cầu ngoài phạm vi học tập hoặc không phù hợp với học sinh.\n'+
  'Kết thúc câu trả lời bằng một câu hỏi gợi mở ngắn để học sinh tự suy nghĩ thêm. Trả lời ngắn gọn (khoảng 80–200 từ) trừ khi được yêu cầu chi tiết. Không dùng định dạng Markdown phức tạp; có thể dùng gạch đầu dòng "-".';
};
A.buildMessages = function(history, q, mode, L){
  const ctx = lessonContext(L);
  const extra = retrieved(q, L);
  const user = (ctx?('HỌC LIỆU BÀI HỌC:\n'+ctx+'\n\n'):'') + (extra?('HỌC LIỆU LIÊN QUAN KHÁC:\n'+extra+'\n\n'):'') +
    'YÊU CẦU CÁCH TRẢ LỜI: '+(MODE_TXT[mode]||MODE_TXT['de-hieu'])+'\n\nCÂU HỎI CỦA HỌC SINH: '+q;
  const msgs=[];
  history.slice(-8).forEach(m=>msgs.push({role:m.role, content:m.content}));
  msgs.push({role:'user', content:user});
  return msgs;
};

/* ---------- Gọi AI ---------- */
A.askAI = async function(history, q, mode, L, onText, signal){
  const backend = A.aiBackend();
  if (backend==='claude'){
    const msgs = A.buildMessages(history, q, mode, L);
    msgs[0] = {role:msgs[0].role, content:(msgs[0].role==='user'?A.systemPrompt()+'\n\n':'')+msgs[0].content};
    if (msgs[0].role!=='user'){ msgs.unshift({role:'user',content:A.systemPrompt()}); msgs.splice(1,0,{role:'assistant',content:'Em đã hiểu nguyên tắc.'}); }
    try{
      const r = await claudeSample(msgs, {onText: o=>onText&&onText(o.text), signal, cache:false, modelTier:'default'});
      return {text:r.text, backend};
    }catch(e){
      if (e && e.code==='not_granted'){ claudeSample=null; A.updateAIBadge(); }
      throw new Error(e && e.code==='rate_limited' ? 'Trợ lý đang quá tải, em thử lại sau ít phút nhé.' : 'Không gọi được AI trực tuyến ('+(e&&(e.message||e.code)||'lỗi')+'). Em có thể chuyển sang chế độ ngoại tuyến.');
    }
  }
  if (backend==='proxy'){
    const S=A.store.get().settings.ai; const url=(S.proxy||CFG.aiEndpoint).trim();
    const body = {system:A.systemPrompt(), messages:A.buildMessages(history,q,mode,L), model:S.model||undefined, grade:L&&L.g, lesson:L&&L.title};
    let res, why='';
    try{ res = await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal}); }
    catch(e){ if(e && e.name==='AbortError') throw e; why='không kết nối được máy chủ AI'; }
    if(res && !res.ok){ try{ why=(await res.json()).error||''; }catch(e){} why = why || ('máy chủ AI trả lỗi '+res.status); }
    if(why){ const off=A.offlineAnswer(q,mode,L); off.text='(Tạm dùng chế độ ngoại tuyến vì '+why.replace(/\.$/,'')+'.)\n\n'+off.text; onText&&onText(off.text); return off; }
    const ct = res.headers.get('content-type')||'';
    if (ct.includes('text/event-stream') && res.body){
      const rd=res.body.getReader(); const dec=new TextDecoder(); let buf='', text='';
      for(;;){ const {done,value}=await rd.read(); if(done) break; buf+=dec.decode(value,{stream:true});
        let i; while((i=buf.indexOf('\n\n'))>=0){ const ev=buf.slice(0,i); buf=buf.slice(i+2);
          ev.split('\n').forEach(line=>{ if(line.startsWith('data:')){ try{ const d=JSON.parse(line.slice(5)); if(d.delta){ text+=d.delta; onText&&onText(text);} }catch(e){} } }); } }
      return {text, backend};
    }
    const j = await res.json(); const t=j.text||j.answer||''; onText&&onText(t); return {text:t, backend};
  }
  return A.offlineAnswer(q, mode, L);
};

/* ---------- Hỏi đáp ngoại tuyến: tra cứu học liệu biên soạn sẵn (không phải AI tạo sinh) ---------- */
function pickSnippet(d, q){
  if(d.kind==='faq') return d.extra;
  if(d.kind==='term') return d.text;
  if(d.kind==='sec' && q){ const s=(d.L.sections||[]).find(x=>x.t===d.extra); if(s){ const qt=new Set(A.exactTokens(q)); const sc=s.pts.map((p,i)=>({p,i,v:A.exactTokens(p).filter(w=>qt.has(w)).length})); const best=sc.slice().sort((a,b)=>b.v-a.v||a.i-b.i); if(best[0].v>0){ const keep=best.filter(x=>x.v>0).slice(0,2).sort((a,b)=>a.i-b.i).map(x=>x.p); return s.t+':\n- '+keep.join('\n- '); } } }
  if(d.kind==='ex') return 'Ví dụ: '+d.text;
  if(d.kind==='sec'){ const s=(d.L.sections||[]).find(x=>x.t===d.extra); return s? s.pts.join('\n- ') : d.text; }
  return d.text;
}
A.offlineAnswer = function(q, mode, L){
  const qn=A.fold(q);
  const scope = L ? A.search(q,{lesson:L.key}) : [];
  let res = scope.length ? scope : [];
  const global = A.search(q, L?{g:L.g}:{}); const all=A.search(q);
  if(!res.length || res[0].s<1) res = (global.length&&(!res.length||global[0].s>res[0].s*1.3))?global:res;
  if(!res.length) res = all;
  let top = res[0];
  if(top && (top.d.kind==='title'||top.d.kind==='yccd')){ const inL=A.search(q,{lesson:top.d.L.key}).filter(r=>!['title','yccd'].includes(r.d.kind)); if(inL.length) top={d:inL[0].d,s:top.s}; else { const s0=(top.d.L.sections||[])[0]; if(s0) top={d:{kind:'sec',L:top.d.L,extra:s0.t,text:s0.t},s:top.s}; } }
  const src = d => 'Nguồn: '+A.srcText(d.L)+(d.L.chapter?' – '+d.L.chapter:'');
  if(!top || top.s < 0.35){
    return {backend:'offline', text:'Em chưa tìm thấy nội dung đủ căn cứ trong học liệu ngoại tuyến để trả lời câu hỏi này.\n\nGợi ý: thử dùng từ khoá có trong bài (ví dụ: “ngày đêm”, “khí áp”, “đất feralit”), chọn đúng bài học ở thanh phía trên, hoặc bật chế độ AI trực tuyến (nếu thầy cô đã cấu hình).', refs:[]};
  }
  const Ld = top.d.L; const lines=[];
  if(mode==='tom-tat'){
    lines.push('Tóm tắt “'+Ld.title+'”:'); (Ld.remember||[]).forEach(r=>lines.push('- '+r));
  } else if(mode==='vi-du'){
    lines.push(pickSnippet(top.d,q)); lines.push(''); lines.push('Ví dụ thực tế:'); (Ld.examples||[]).forEach(e=>lines.push('- '+e));
  } else if(mode==='so-sanh'){
    const terms=[]; for(const L2 of A.allLessons()) (L2.terms||[]).forEach(t=>{ const f=A.fold(t.t); if(f.length>2 && qn.includes(f)) terms.push({t,L:L2}); });
    const uniq=[]; terms.forEach(x=>{ if(!uniq.find(u=>A.fold(u.t.t)===A.fold(x.t.t))) uniq.push(x); });
    if(uniq.length>=2){ lines.push('So sánh từ học liệu:'); uniq.slice(0,3).forEach(x=>lines.push('- '+x.t.t+': '+x.t.d+' ('+'Địa lí '+x.L.g+', '+x.L.title+')')); lines.push(''); lines.push('Em hãy tự lập bảng 2 cột “Giống nhau – Khác nhau” dựa trên các ý trên nhé.'); }
    else { lines.push(pickSnippet(top.d)); lines.push(''); lines.push('(Chế độ ngoại tuyến chỉ so sánh được khi câu hỏi nêu rõ hai thuật ngữ có trong học liệu, ví dụ “so sánh thời tiết và khí hậu”.)'); }
  } else if(mode==='huong-dan'){
    lines.push('Mình cùng làm từng bước nhé:');
    lines.push('Bước 1: Đọc lại phần “'+((Ld.sections||[])[0]||{}).t+'” trong '+A.srcText(Ld)+'.');
    const s=(Ld.sections||[]).find(x=>top.d.kind==='sec'&&x.t===top.d.extra)||(Ld.sections||[])[0];
    if(s&&s.q) lines.push('Bước 2: Trả lời câu hỏi gợi mở: '+s.q);
    lines.push('Bước 3: Gạch chân từ khoá trong đề, đối chiếu với các ý ghi nhớ:'); (Ld.remember||[]).slice(0,2).forEach(r=>lines.push('   • '+r));
    lines.push('Bước 4: Viết câu trả lời của em, rồi bấm “Kiểm tra xem em đã hiểu chưa”.');
  } else if(mode==='kiem-tra'){
    const qs=A.questionsFor(Ld.g,Ld.id).filter(x=>x.type==='mcq'); const pick=A.shuffle(qs).slice(0,3);
    lines.push('Em thử trả lời 3 câu sau (đáp án ở cuối):');
    pick.forEach((x,i)=>{ lines.push(''); lines.push((i+1)+'. '+x.q); x.opts.forEach((o,j)=>lines.push('   '+'ABCD'[j]+'. '+o)); });
    lines.push(''); lines.push('Đáp án: '+pick.map((x,i)=>(i+1)+''+'ABCD'[x.ans]).join(', ')+'. Muốn luyện thêm, mở thẻ “Luyện tập” của bài.');
  } else {
    lines.push(mode==='chi-tiet'? pickSnippet(top.d) : pickSnippet(top.d,q));
    if(mode==='chi-tiet' || mode==='vi-sao'){
      const more = res.slice(1,4).filter(r=>r.d.L.key===Ld.key && r.d!==top.d).map(r=>pickSnippet(r.d));
      if(more.length){ lines.push(''); lines.push('Thêm thông tin:'); more.forEach(m=>lines.push('- '+m.split('\n')[0])); }
    }
  }
  const s=(Ld.sections||[]).find(x=>top.d.kind==='sec'&&x.t===top.d.extra)||(Ld.sections||[])[Math.floor(Math.random()*(Ld.sections||[1]).length)]||{};
  if(mode!=='kiem-tra' && mode!=='huong-dan' && s.q){ lines.push(''); lines.push('Em thử suy nghĩ: '+s.q); }
  const refs=[]; res.slice(0,5).forEach(r=>{ if(!refs.find(x=>x.key===r.d.L.key)) refs.push({key:r.d.L.key,g:r.d.L.g,id:r.d.L.id,title:r.d.L.title}); });
  return {backend:'offline', text:lines.join('\n'), source:src(top.d), refs:refs.slice(0,3)};
};
})();
