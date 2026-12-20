/* ===== skills.js: Trợ lý thực hành kĩ năng Địa lí ===== */
(function(){
'use strict';
const A=window.APP, h=A.h, el=A.svgEl, SD=window.DLQT_SKILLDATA;
A.SKILLS={};
const reg=(id,title,grades,lessons,steps,example,practice)=>A.SKILLS[id]={id,title,grades,lessons,steps,example,practice};
const DIRS=['bắc','đông bắc','đông','đông nam','nam','tây nam','tây','tây bắc'];

/* Khung bài tập: tạo câu, kiểm tra, câu mới */
function exerciseBox(gen){
  const box=h('div',{class:'card'}); let cur=null, streak=0, total=0, right=0;
  const stat=h('span',{class:'small muted'});
  const body=h('div'); const fb=h('div');
  const next=()=>{ body.innerHTML=''; fb.innerHTML=''; cur=gen(); body.appendChild(cur.node); };
  const check=()=>{ if(!cur||cur.done) return; const r=cur.check(); if(r==null) return; cur.done=true; total++; if(r.ok){right++;streak++;} else streak=0;
    stat.textContent='Đúng '+right+'/'+total+(streak>=3?' · 🔥 '+streak+' câu đúng liên tiếp':'');
    fb.appendChild(h('div',{class:'fb '+(r.ok?'ok':'bad')}, h('b',null,r.ok?'✔ Chính xác! ':'✘ Chưa đúng. '), r.msg||'', r.steps?h('ol',null,r.steps.map(s=>h('li',null,s))):null)); };
  box.appendChild(h('div',{class:'row'},h('h3',{style:{margin:0}},'Bài tập thực hành (tạo ngẫu nhiên)'),h('span',{class:'spacer'}),stat));
  box.appendChild(body); box.appendChild(h('div',{class:'row',style:{marginTop:'.5rem'}},h('button',{class:'btn pri',onclick:check},'Kiểm tra'),h('button',{class:'btn',onclick:next},'Câu khác ↻'))); box.appendChild(fb);
  setTimeout(next,0); return box;
}
const num=v=>parseFloat(String(v).replace(/\s/g,'').replace(',','.'));

/* 1. Phương hướng */
reg('phuong-huong','Đọc và xác định phương hướng trên bản đồ',['6'],['6/b2','6/b9'],
 ['Tìm mũi tên chỉ hướng bắc hoặc dựa vào lưới kinh, vĩ tuyến (đầu trên kinh tuyến là hướng bắc).','Từ hướng bắc, xác định các hướng còn lại theo hoa gió: bắc – đông bắc – đông – đông nam – nam – tây nam – tây – tây bắc.','Đặt điểm gốc (điểm xuất phát) ở tâm hoa gió, xác định điểm cần tìm nằm ở hướng nào.'],
 'Ví dụ: Trên bản đồ có hướng bắc ở phía trên, điểm B nằm ở góc trên bên phải so với điểm A ⇒ B ở hướng đông bắc của A.',
 ()=>{ const rot=A.pick([0,0,90,180,270]); const d=A.rand(0,7); const s=el('svg',{viewBox:'0 0 260 260',style:'max-width:260px'});
  s.appendChild(el('rect',{width:260,height:260,fill:'#e3f2fb',rx:10}));
  const ang=rad=>rad*Math.PI/180; const nAng=-90+rot; // hướng bắc trên màn hình
  s.appendChild(el('path',{d:`M215,45 l0,-25 l-7,12 m7,-12 l7,12`,stroke:'#d93b3b','stroke-width':3,fill:'none',transform:`rotate(${rot} 215 45)`})); s.appendChild(el('text',{x:215,y:62,'text-anchor':'middle','font-weight':700,fill:'#d93b3b',transform:`rotate(${rot} 215 45)`},'B'));
  s.appendChild(el('circle',{cx:130,cy:130,r:7,fill:'#15324a'})); s.appendChild(el('text',{x:118,y:155,'font-weight':700},'A'));
  const a=ang(nAng+d*45); const x=130+85*Math.cos(a), y=130+85*Math.sin(a); s.appendChild(el('circle',{cx:x,cy:y,r:7,fill:'#f4b942',stroke:'#7a5400'})); s.appendChild(el('text',{x:x+10,y:y-8,'font-weight':700},'X'));
  const sel=h('select',{class:'inp',style:{maxWidth:'220px'}}, h('option',{value:''},'– chọn hướng –'), DIRS.map((t,i)=>h('option',{value:i},t)));
  return {node:h('div',null,h('p',null,'Mũi tên đỏ chỉ hướng bắc (chữ B). Điểm X nằm ở hướng nào so với điểm A?'),s,sel), check:()=>{ if(sel.value===''){A.toast('Hãy chọn một hướng.');return null;} const ok=+sel.value===d; return {ok,msg: ok?'':'X ở hướng '+DIRS[d]+' của A.', steps: ok?null:['Xoay bản đồ (trong đầu) sao cho mũi tên B hướng lên trên.','Đặt A ở tâm hoa gió; X lệch '+(d*45)+'° theo chiều kim đồng hồ so với hướng bắc ⇒ hướng '+DIRS[d]+'.']}; }}; });

/* 2. Toạ độ địa lí */
reg('toa-do','Xác định toạ độ địa lí',['6','7','8'],['6/b1','8/b1'],
 ['Xác định vĩ tuyến đi qua điểm: đọc số độ và ghi B (bắc) nếu ở trên Xích đạo, N (nam) nếu ở dưới.','Xác định kinh tuyến đi qua điểm: đọc số độ và ghi Đ (đông) nếu ở bên phải kinh tuyến gốc, T (tây) nếu bên trái.','Viết toạ độ: (vĩ độ, kinh độ), ví dụ (20°B, 100°Đ).'],
 'Ví dụ: Điểm nằm trên vĩ tuyến 20° phía trên Xích đạo và kinh tuyến 40° bên trái kinh tuyến gốc ⇒ (20°B, 40°T).',
 ()=>{ const la=A.rand(-6,6)*10, lo=A.rand(-15,15)*10; const s=el('svg',{viewBox:'0 0 400 240',style:'max-width:420px'}); const X=v=>200+v, Y=v=>120-v*1.5;
  s.appendChild(el('rect',{width:400,height:240,fill:'#e3f2fb',rx:8}));
  for(let v=-180;v<=180;v+=20){ if(X(v)<0||X(v)>400) continue; s.appendChild(el('line',{x1:X(v),x2:X(v),y1:0,y2:240,stroke:v===0?'#333':'#9cc3dc'})); if(v%40===0) s.appendChild(el('text',{x:X(v)+2,y:236,'font-size':9},Math.abs(v)+'°')); }
  for(let v=-80;v<=80;v+=10){ s.appendChild(el('line',{x1:0,x2:400,y1:Y(v),y2:Y(v),stroke:v===0?'#d93b3b':'#9cc3dc'})); if(v%20===0) s.appendChild(el('text',{x:2,y:Y(v)-2,'font-size':9},Math.abs(v)+'°')); }
  s.appendChild(el('text',{x:X(0)+3,y:12,'font-size':10},'KT gốc 0°')); s.appendChild(el('text',{x:310,y:Y(0)-3,'font-size':10,fill:'#d93b3b'},'Xích đạo'));
  s.appendChild(el('circle',{cx:X(lo),cy:Y(la),r:6,fill:'#f4b942',stroke:'#7a5400','stroke-width':2})); s.appendChild(el('text',{x:X(lo)+8,y:Y(la)-6,'font-weight':700},'M'));
  const i1=h('input',{class:'inp',style:{width:'90px'},placeholder:'vĩ độ'}), s1=h('select',{class:'inp',style:{width:'70px'}},h('option',null,'B'),h('option',null,'N'));
  const i2=h('input',{class:'inp',style:{width:'90px'},placeholder:'kinh độ'}), s2=h('select',{class:'inp',style:{width:'70px'}},h('option',null,'Đ'),h('option',null,'T'));
  const LAs=la===0?'0°':Math.abs(la)+'°'+(la>0?'B':'N'), LOs=lo===0?'0°':Math.abs(lo)+'°'+(lo>0?'Đ':'T');
  return {node:h('div',null,h('p',null,'Viết toạ độ địa lí của điểm M (mỗi ô lưới 20° kinh độ, 10° vĩ độ).'),s,h('div',{class:'row'},'M (',i1,s1,',',i2,s2,')')),
   check:()=>{ const a=num(i1.value), b=num(i2.value); if(isNaN(a)||isNaN(b)){A.toast('Hãy nhập đủ vĩ độ và kinh độ.');return null;}
     const okA=a===Math.abs(la) && (la===0 || s1.value===(la>0?'B':'N')), okB=b===Math.abs(lo) && (lo===0 || s2.value===(lo>0?'Đ':'T'));
     return {ok:okA&&okB, msg: 'Đáp án: M ('+LAs+', '+LOs+').', steps: okA&&okB?null:['Vĩ tuyến qua M cách Xích đạo '+Math.abs(la)+'° về phía '+(la>=0?'trên (bắc)':'dưới (nam)')+'.','Kinh tuyến qua M cách kinh tuyến gốc '+Math.abs(lo)+'° về phía '+(lo>=0?'phải (đông)':'trái (tây)')+'.']}; }}; });

/* 3. Tỉ lệ bản đồ */
reg('ti-le','Tính khoảng cách dựa vào tỉ lệ bản đồ',['6'],['6/b3'],
 ['Đo khoảng cách giữa hai điểm trên bản đồ (đơn vị cm).','Nhân khoảng cách đo được với mẫu số tỉ lệ ⇒ khoảng cách thực tế (cm).','Đổi đơn vị: 1 m = 100 cm; 1 km = 100 000 cm.','Bài toán ngược: khoảng cách trên bản đồ = khoảng cách thực tế (đổi ra cm) : mẫu số tỉ lệ.'],
 'Ví dụ: Bản đồ tỉ lệ 1 : 300 000, hai điểm cách nhau 5 cm ⇒ 5 × 300 000 = 1 500 000 cm = 15 km.',
 ()=>{ const scales=[10000,25000,50000,100000,200000,250000,500000,1000000,2000000,6000000]; const sc=A.pick(scales); const inv=Math.random()<0.3; const cm=A.rand(2,12)+(Math.random()<.3?0.5:0); const km=cm*sc/100000;
  const inp=h('input',{class:'inp',style:{width:'140px'},inputmode:'decimal'});
  const q = inv? 'Trên bản đồ tỉ lệ 1 : '+A.fmt(sc,0)+', khoảng cách thực tế giữa hai thị trấn là '+A.fmt(km)+' km. Trên bản đồ, hai thị trấn cách nhau bao nhiêu xăng-ti-mét?' : 'Trên bản đồ tỉ lệ 1 : '+A.fmt(sc,0)+', hai điểm cách nhau '+A.fmt(cm)+' cm. Khoảng cách thực tế là bao nhiêu ki-lô-mét?';
  return {node:h('div',null,h('p',null,q),h('div',{class:'row'},inp,h('span',null,inv?'cm':'km'))), check:()=>{ const v=num(inp.value); if(isNaN(v)){A.toast('Hãy nhập một số.');return null;} const ans=inv?cm:km; const ok=Math.abs(v-ans)<=Math.max(0.011,ans*0.002);
   return {ok,msg:'Đáp án: '+A.fmt(ans)+(inv?' cm.':' km.'), steps: inv? ['Đổi '+A.fmt(km)+' km = '+A.fmt(km*100000,0)+' cm.','Chia cho mẫu số: '+A.fmt(km*100000,0)+' : '+A.fmt(sc,0)+' = '+A.fmt(cm)+' cm.'] : [A.fmt(cm)+' × '+A.fmt(sc,0)+' = '+A.fmt(cm*sc,0)+' cm.','Đổi ra km: '+A.fmt(cm*sc,0)+' : 100 000 = '+A.fmt(km)+' km.']}; }}; });

/* 4. Múi giờ */
reg('mui-gio','Tính giờ và xác định múi giờ',['6'],['6/b7'],
 ['Xác định khu vực giờ của hai địa điểm (Việt Nam: khu vực giờ thứ 7, tức GMT+7).','Tính số khu vực giờ chênh lệch giữa hai nơi.','Đi về phía đông thì cộng thêm giờ, đi về phía tây thì trừ bớt giờ.','Nếu kết quả ≥ 24 thì trừ 24 và sang ngày hôm sau; nếu < 0 thì cộng 24 và lùi về ngày hôm trước.'],
 'Ví dụ: Hà Nội (GMT+7) lúc 9 giờ ngày 1/6 ⇒ Luân Đôn (GMT+0) là 9 – 7 = 2 giờ cùng ngày; Tô-ki-ô (GMT+9) là 9 + 2 = 11 giờ.',
 ()=>{ const C=[['Hà Nội',7],['Luân Đôn',0],['Tô-ki-ô',9],['Niu Oóc',-5],['Mát-xcơ-va',3],['Niu Đê-li',5.5],['Bắc Kinh',8],['Xít-ni',10],['Pa-ri',1],['Lốt An-giơ-lét',-8],['Cai-rô',2]];
  let a=A.pick(C), b=A.pick(C); while(b===a) b=A.pick(C); if(Math.random()<.6) a=C[0];
  const H=A.rand(0,23); const r=H+(b[1]-a[1]); const res=((r%24)+24)%24; const day=r>=24?'ngày hôm sau':r<0?'ngày hôm trước':'cùng ngày';
  const inp=h('input',{class:'inp',style:{width:'90px'},inputmode:'decimal'}); const sel=h('select',{class:'inp',style:{width:'190px'}},h('option',null,'cùng ngày'),h('option',null,'ngày hôm sau'),h('option',null,'ngày hôm trước'));
  return {node:h('div',null,h('p',null,'Khi ở '+a[0]+' (GMT'+(a[1]>=0?'+':'')+a[1]+') là '+H+' giờ ngày 10/3 thì ở '+b[0]+' (GMT'+(b[1]>=0?'+':'')+b[1]+') là mấy giờ?'),h('div',{class:'row'},inp,'giờ',sel),h('div',{class:'small muted'},'Nhập số giờ (có thể dùng 4,5 cho 4 giờ 30). Bỏ qua giờ mùa hè.')),
   check:()=>{ const v=num(inp.value); if(isNaN(v)){A.toast('Hãy nhập số giờ.');return null;} const ok=Math.abs(v-res)<0.01 && sel.value===day; const d=b[1]-a[1];
    return {ok,msg:'Đáp án: '+A.fmt(res)+' giờ, '+day+'.',steps:['Chênh lệch: '+b[1]+' – ('+a[1]+') = '+d+' giờ.',H+' '+(d>=0?'+ '+d:'– '+Math.abs(d))+' = '+A.fmt(r)+(r>=24?' ≥ 24 ⇒ trừ 24, sang ngày hôm sau':r<0?' < 0 ⇒ cộng 24, lùi một ngày':'')+'.']}; }}; });

/* 5. Biểu đồ nhiệt độ – lượng mưa */
A.climateChart = function(st, opt){
  opt=opt||{}; const W=640,H=340,L=50,R=590,T=20,B=290; const s=el('svg',{viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':'Biểu đồ nhiệt độ và lượng mưa '+st.name});
  s.appendChild(el('rect',{width:W,height:H,fill:'#fff'}));
  const rMax=Math.max(400,Math.ceil(Math.max(...st.r)/100)*100), tMin=Math.min(0,Math.floor(Math.min(...st.t)/10)*10), tMax=40;
  const yr=v=>B-(v/rMax)*(B-T), yt=v=>B-((v-tMin)/(tMax-tMin))*(B-T), x=i=>L+(i+0.5)*(R-L)/12;
  for(let k=0;k<=4;k++){ const v=rMax*k/4; s.appendChild(el('line',{x1:L,x2:R,y1:yr(v),y2:yr(v),stroke:'#e3e9ef'})); s.appendChild(el('text',{x:R+6,y:yr(v)+4,'font-size':11,fill:'#1e7fd0'},A.fmt(v,0))); }
  for(let v=tMin;v<=tMax;v+=10) s.appendChild(el('text',{x:L-8,y:yt(v)+4,'font-size':11,'text-anchor':'end',fill:'#d93b3b'},v));
  st.r.forEach((v,i)=>{ const b=el('rect',{x:x(i)-15,y:yr(v),width:30,height:B-yr(v),fill:'#3a8fd0'}); b.appendChild(el('title',{},'Tháng '+(i+1)+': '+A.fmt(v,1)+' mm')); s.appendChild(b); });
  s.appendChild(el('path',{d:'M'+st.t.map((v,i)=>x(i)+','+yt(v)).join(' L'),fill:'none',stroke:'#d93b3b','stroke-width':2.5}));
  st.t.forEach((v,i)=>{ const c=el('circle',{cx:x(i),cy:yt(v),r:3.5,fill:'#d93b3b'}); c.appendChild(el('title',{},'Tháng '+(i+1)+': '+A.fmt(v,1)+'°C')); s.appendChild(c); s.appendChild(el('text',{x:x(i),y:B+16,'font-size':11,'text-anchor':'middle'},i+1)); });
  s.appendChild(el('line',{x1:L,x2:R,y1:B,y2:B,stroke:'#15324a'})); s.appendChild(el('line',{x1:L,x2:L,y1:T,y2:B,stroke:'#d93b3b'})); s.appendChild(el('line',{x1:R,x2:R,y1:T,y2:B,stroke:'#1e7fd0'}));
  s.appendChild(el('text',{x:L-40,y:T-6,'font-size':11,fill:'#d93b3b'},'Nhiệt độ (°C)')); s.appendChild(el('text',{x:R+30,y:T-6,'font-size':11,fill:'#1e7fd0','text-anchor':'end'},'Lượng mưa (mm)')); s.appendChild(el('text',{x:(L+R)/2,y:B+34,'font-size':11,'text-anchor':'middle'},'Tháng'));
  const tb=st.t.reduce((a,b)=>a+b,0)/12, P=st.r.reduce((a,b)=>a+b,0);
  s.appendChild(el('text',{x:L+8,y:T+14,'font-size':12,'font-weight':700},(st.name||'')+' – T = '+A.fmt(tb,1)+'°C; P = '+A.fmt(P,0)+' mm'));
  return s;
};
A.climateStats = st=>{ const tMaxI=st.t.indexOf(Math.max(...st.t)), tMinI=st.t.indexOf(Math.min(...st.t)), rMaxI=st.r.indexOf(Math.max(...st.r)); const P=st.r.reduce((a,b)=>a+b,0); const rainy=st.r.map((v,i)=>v>=100?i+1:null).filter(Boolean);
  return {tMaxI,tMinI,amp:Math.max(...st.t)-Math.min(...st.t),T:st.t.reduce((a,b)=>a+b,0)/12,P,rMaxI,rainy}; };
reg('bieu-do-khi-hau','Đọc và phân tích biểu đồ nhiệt độ, lượng mưa',['6','7','8'],['6/b18','8/b5','8/b4'],
 ['Đọc tên biểu đồ, địa điểm; xác định trục nhiệt độ (đường, °C) và trục lượng mưa (cột, mm).','Nhiệt độ: tháng cao nhất, thấp nhất, nhiệt độ trung bình năm, biên độ nhiệt năm = cao nhất – thấp nhất.','Lượng mưa: tổng lượng mưa năm; mùa mưa (các tháng liên tục ≥ 100 mm), mùa khô; tháng mưa nhiều nhất.','Kết luận kiểu khí hậu/đới khí hậu và giải thích.'],
 'Ví dụ: Hà Nội có tháng lạnh nhất dưới 18°C, biên độ nhiệt năm lớn (khoảng 13°C), mưa tập trung từ tháng 5 đến tháng 10 ⇒ khí hậu nhiệt đới ẩm gió mùa có mùa đông lạnh.',
 ()=>{ const st=A.pick(SD.stations); const S=A.climateStats(st); const kinds=['tmax','amp','total','rmax','rainy']; const k=A.pick(kinds);
  const qs={tmax:'Tháng nào có nhiệt độ cao nhất?',amp:'Biên độ nhiệt năm là bao nhiêu °C? (làm tròn 1 chữ số thập phân)',total:'Tổng lượng mưa năm khoảng bao nhiêu mm? (làm tròn đến hàng đơn vị)',rmax:'Tháng nào có lượng mưa lớn nhất?',rainy:'Có bao nhiêu tháng có lượng mưa từ 100 mm trở lên?'};
  const inp=h('input',{class:'inp',style:{width:'130px'},inputmode:'decimal'});
  const ans={tmax:S.tMaxI+1,amp:Math.round(S.amp*10)/10,total:Math.round(S.P),rmax:S.rMaxI+1,rainy:S.rainy.length}[k];
  const tbl=h('details',null,h('summary',{class:'small'},'Xem bảng số liệu'),(()=>{ const t=h('table',{class:'tb'}); t.appendChild(h('tr',null,h('th',null,'Tháng'),st.t.map((_,i)=>h('th',null,i+1)))); t.appendChild(h('tr',null,h('td',null,'Nhiệt độ (°C)'),st.t.map(v=>h('td',null,A.fmt(v,1))))); t.appendChild(h('tr',null,h('td',null,'Lượng mưa (mm)'),st.r.map(v=>h('td',null,A.fmt(v,1))))); return h('div',{class:'tablewrap'},t); })());
  return {node:h('div',null,h('div',{class:'stage'},A.climateChart(st)),tbl,h('div',{class:'small muted'},'Nguồn: '+st.src),h('p',null,h('b',null,qs[k])),inp),
   check:()=>{ const v=num(inp.value); if(isNaN(v)){A.toast('Hãy nhập một số.');return null;} const tol=k==='total'?Math.max(2,ans*0.005):k==='amp'?0.15:0; const ok=Math.abs(v-ans)<=tol;
    return {ok,msg:'Đáp án: '+A.fmt(ans)+'.',steps:{tmax:['Tìm điểm cao nhất của đường nhiệt độ ⇒ tháng '+(S.tMaxI+1)+' ('+A.fmt(st.t[S.tMaxI],1)+'°C).'],amp:['Cao nhất '+A.fmt(Math.max(...st.t),1)+'°C (tháng '+(S.tMaxI+1)+'), thấp nhất '+A.fmt(Math.min(...st.t),1)+'°C (tháng '+(S.tMinI+1)+').','Biên độ = '+A.fmt(Math.max(...st.t),1)+' – '+A.fmt(Math.min(...st.t),1)+' = '+A.fmt(S.amp,1)+'°C.'],total:['Cộng lượng mưa 12 tháng = '+A.fmt(S.P,1)+' mm.'],rmax:['Tìm cột cao nhất ⇒ tháng '+(S.rMaxI+1)+' ('+A.fmt(st.r[S.rMaxI],1)+' mm).'],rainy:['Các tháng ≥ 100 mm: '+(S.rainy.join(', ')||'không có')+'.']}[k]}; }}; });

/* 6. Nhận xét bảng số liệu */
reg('bang-so-lieu','Nhận xét bảng số liệu và tính toán đơn giản',['6','7','8','9'],['9/b2','9/b4','9/b13','9/b17'],
 ['Đọc tên bảng, đơn vị, năm, nguồn số liệu.','Nhận xét khái quát trước (xu hướng chung, sự chênh lệch).','Nhận xét chi tiết: giá trị lớn nhất, nhỏ nhất; so sánh (gấp bao nhiêu lần, hơn bao nhiêu); luôn dẫn số liệu.','Tính toán khi cần: mật độ = số dân : diện tích; tỉ trọng (%) = thành phần : tổng × 100; tăng trưởng (%) = năm sau : năm gốc × 100.','Giải thích nguyên nhân (nếu đề yêu cầu).'],
 'Ví dụ: Tỉ lệ dân thành thị nước ta tăng từ 19,5% (1990) lên 38,5% (2024), tăng 19 điểm phần trăm, gấp gần 2 lần ⇒ đô thị hoá diễn ra nhanh.',
 ()=>{ const T=SD.tables[0]; const r=A.pick(T.rows), r2=A.pick(T.rows.filter(x=>x!==r)); const k=A.pick(['mat-do','gap','ti-trong']);
  const tbl=h('div',{class:'tablewrap'},(()=>{ const t=h('table',{class:'tb'}); t.appendChild(h('tr',null,T.cols.map(c=>h('th',null,c)))); T.rows.forEach(x=>t.appendChild(h('tr',null,x.map((v,i)=>h('td',null,i?A.fmt(v,2):v))))); return t; })());
  const inp=h('input',{class:'inp',style:{width:'140px'},inputmode:'decimal'});
  let q,ans,steps,unit;
  if(k==='mat-do'){ ans=Math.round(r[2]*1e6/(r[1]*1e3)); q='Tính mật độ dân số của vùng '+r[0]+' (người/km², làm tròn đến hàng đơn vị).'; unit='người/km²'; steps=['Đổi: '+A.fmt(r[2])+' triệu người = '+A.fmt(r[2]*1e6,0)+' người; '+A.fmt(r[1])+' nghìn km² = '+A.fmt(r[1]*1e3,0)+' km².','Mật độ = '+A.fmt(r[2]*1e6,0)+' : '+A.fmt(r[1]*1e3,0)+' ≈ '+ans+' người/km².']; }
  else if(k==='gap'){ ans=Math.round(r[3]/r2[3]*100)/100; q='Tỉ trọng GRDP của '+r[0]+' gấp bao nhiêu lần '+r2[0]+'? (làm tròn 2 chữ số thập phân)'; unit='lần'; steps=[A.fmt(r[3])+' : '+A.fmt(r2[3])+' ≈ '+A.fmt(ans)+' lần.']; }
  else { const tot=T.rows.reduce((a,x)=>a+x[2],0); ans=Math.round(r[2]/tot*1000)/10; q='Số dân vùng '+r[0]+' chiếm bao nhiêu % tổng số dân 6 vùng trong bảng? (làm tròn 1 chữ số thập phân)'; unit='%'; steps=['Tổng số dân 6 vùng = '+A.fmt(tot,2)+' triệu người.','Tỉ trọng = '+A.fmt(r[2])+' : '+A.fmt(tot,2)+' × 100 ≈ '+A.fmt(ans,1)+'%.']; }
  return {node:h('div',null,h('div',{class:'small'},h('b',null,T.title)),tbl,h('div',{class:'small muted'},'Nguồn: '+T.src),h('p',null,h('b',null,q)),h('div',{class:'row'},inp,unit)),
   check:()=>{ const v=num(inp.value); if(isNaN(v)){A.toast('Hãy nhập một số.');return null;} const ok=Math.abs(v-ans)<=Math.max(0.011,Math.abs(ans)*0.006); return {ok,msg:'Đáp án: '+A.fmt(ans)+' '+unit+'.',steps}; }}; });

/* 7. Lựa chọn và vẽ biểu đồ */
const CHART_RULES=[['tron','Biểu đồ tròn','Cơ cấu (tỉ lệ %) của một tổng thể ở 1 – 3 thời điểm.'],['mien','Biểu đồ miền','Cơ cấu (thay đổi cơ cấu) qua nhiều năm (từ 4 năm trở lên).'],['duong','Biểu đồ đường','Tốc độ tăng trưởng, sự thay đổi liên tục theo thời gian (nhiều năm).'],['cot','Biểu đồ cột','So sánh quy mô, số lượng giữa các đối tượng hoặc qua một số năm.'],['ket-hop','Biểu đồ kết hợp (cột và đường)','Thể hiện hai đại lượng khác đơn vị trên cùng biểu đồ (ví dụ nhiệt độ và lượng mưa).']];
const CHART_Q=[['Thể hiện cơ cấu dân số theo nhóm tuổi của Đồng bằng sông Hồng năm 2024.','tron'],['Thể hiện số dân nước ta qua các năm 1999, 2009, 2019, 2024.','cot'],['Thể hiện tốc độ tăng trưởng sản lượng điện của nước ta giai đoạn 2010 – 2024.','duong'],['Thể hiện sự chuyển dịch cơ cấu lao động theo ngành của nước ta qua 5 năm 2000 – 2024.','mien'],['Thể hiện nhiệt độ và lượng mưa trung bình tháng của trạm Đồng Hới.','ket-hop'],['So sánh diện tích của 6 vùng kinh tế – xã hội nước ta năm 2024.','cot'],['Thể hiện cơ cấu giá trị sản xuất nông nghiệp năm 2024 (trồng trọt, chăn nuôi, dịch vụ).','tron'],['Thể hiện số dân và tỉ lệ gia tăng dân số tự nhiên của nước ta qua các năm.','ket-hop'],['Thể hiện sự thay đổi tỉ lệ dân thành thị nước ta qua nhiều năm.','duong']];
reg('chon-bieu-do','Lựa chọn và vẽ biểu đồ thích hợp',['6','7','8','9'],['9/b1','9/b5','9/b13'],
 ['Đọc kĩ yêu cầu: tìm từ khoá “cơ cấu”, “tốc độ tăng trưởng”, “quy mô”, “so sánh”, “chuyển dịch”, “thay đổi”.','Đối chiếu số năm và đơn vị: cơ cấu 1–3 năm → tròn; cơ cấu ≥ 4 năm → miền; tăng trưởng → đường; so sánh quy mô → cột; hai đại lượng khác đơn vị → kết hợp.','Khi vẽ: chia tỉ lệ chính xác, ghi số liệu, chú giải, tên biểu đồ (tên đối tượng, địa điểm, thời gian).'],
 CHART_RULES.map(r=>r[1]+': '+r[2]).join(' • '),
 ()=>{ const [q,a]=A.pick(CHART_Q); const sel=h('select',{class:'inp',style:{maxWidth:'320px'}},h('option',{value:''},'– chọn dạng biểu đồ –'),CHART_RULES.map(r=>h('option',{value:r[0]},r[1])));
  return {node:h('div',null,h('p',null,h('b',null,'Yêu cầu: '),q),h('p',null,'Dạng biểu đồ thích hợp nhất là:'),sel), check:()=>{ if(!sel.value){A.toast('Hãy chọn dạng biểu đồ.');return null;} const R=CHART_RULES.find(r=>r[0]===a); const ok=sel.value===a; return {ok,msg:'Thích hợp nhất: '+R[1]+' – vì cần thể hiện '+R[2].charAt(0).toLowerCase()+R[2].slice(1)}; }}; });

/* Công cụ vẽ biểu đồ từ số liệu của học sinh */
A.chartDrawer = function(){
  const wrap=h('div',{class:'card'}); wrap.appendChild(h('h3',null,'Công cụ vẽ biểu đồ từ số liệu của em'));
  const type=h('select',{class:'inp',style:{maxWidth:'220px'}},h('option',{value:'cot'},'Biểu đồ cột'),h('option',{value:'duong'},'Biểu đồ đường'),h('option',{value:'tron'},'Biểu đồ tròn'));
  const title=h('input',{class:'inp',value:'Số dân nước ta qua các năm',placeholder:'Tên biểu đồ'});
  const unit=h('input',{class:'inp',value:'triệu người',placeholder:'Đơn vị',style:{maxWidth:'180px'}});
  const data=h('textarea',{class:'inp',rows:5},'1999; 76,5\n2009; 86,0\n2019; 96,5\n2024; 101,3');
  const out=h('div',{class:'stage',style:{marginTop:'.6rem'}});
  wrap.appendChild(h('div',{class:'small muted'},'Mỗi dòng: nhãn; giá trị (dùng dấu chấm phẩy). Số liệu mẫu: số dân nước ta (Bảng 1.1, SGK LS&ĐL 9). Em có thể thay bằng số liệu của đề bài.'));
  wrap.appendChild(h('div',{class:'grid g2'},h('div',null,h('label',{class:'f'},'Dạng biểu đồ'),type,h('label',{class:'f'},'Tên biểu đồ'),title,h('label',{class:'f'},'Đơn vị'),unit),h('div',null,h('label',{class:'f'},'Số liệu'),data)));
  const draw=()=>{ out.innerHTML=''; const rows=data.value.split('\n').map(l=>l.split(';')).filter(x=>x.length>=2).map(x=>[x[0].trim(),num(x[1])]).filter(x=>!isNaN(x[1]));
    if(!rows.length){ out.textContent='Chưa có số liệu hợp lệ.'; return; }
    const W=640,H=340; const s=el('svg',{viewBox:`0 0 ${W} ${H}`}); s.appendChild(el('rect',{width:W,height:H,fill:'#fff'}));
    s.appendChild(el('text',{x:W/2,y:22,'text-anchor':'middle','font-weight':700,'font-size':14},title.value));
    const cols=['#0b6fa4','#2e9b57','#f4b942','#d26a4b','#7a4fb3','#178a8a','#e0644f','#8a6d1d'];
    if(type.value==='tron'){ const tot=rows.reduce((a,r)=>a+r[1],0); let a0=-90; rows.forEach((r,i)=>{ const a1=a0+r[1]/tot*360; const p=(a)=>[220+110*Math.cos(a*Math.PI/180),180+110*Math.sin(a*Math.PI/180)]; const [x0,y0]=p(a0),[x1,y1]=p(a1); s.appendChild(el('path',{d:`M220,180 L${x0},${y0} A110,110 0 ${a1-a0>180?1:0} 1 ${x1},${y1} Z`,fill:cols[i%8],stroke:'#fff'})); const [lx,ly]=p((a0+a1)/2).map((v,k)=>k?180+(v-180)*0.62:220+(v-220)*0.62); s.appendChild(el('text',{x:lx,y:ly,'text-anchor':'middle','font-size':12,fill:'#fff','font-weight':700},A.fmt(r[1]/tot*100,1)+'%')); s.appendChild(el('rect',{x:380,y:80+i*24,width:14,height:14,fill:cols[i%8]})); s.appendChild(el('text',{x:400,y:92+i*24,'font-size':12},r[0])); a0=a1; }); }
    else { const L=70,R=610,T=50,B=290; const mx=Math.max(...rows.map(r=>r[1]))*1.15; const y=v=>B-v/mx*(B-T); const x=i=>L+(i+0.5)*(R-L)/rows.length;
      for(let k=0;k<=5;k++){ const v=mx*k/5; s.appendChild(el('line',{x1:L,x2:R,y1:y(v),y2:y(v),stroke:'#e3e9ef'})); s.appendChild(el('text',{x:L-6,y:y(v)+4,'text-anchor':'end','font-size':11},A.fmt(v,1))); }
      s.appendChild(el('text',{x:L-60,y:T-12,'font-size':11},unit.value));
      if(type.value==='cot') rows.forEach((r,i)=>{ const bw=Math.min(60,(R-L)/rows.length*0.6); s.appendChild(el('rect',{x:x(i)-bw/2,y:y(r[1]),width:bw,height:B-y(r[1]),fill:'#0b6fa4'})); s.appendChild(el('text',{x:x(i),y:y(r[1])-5,'text-anchor':'middle','font-size':11},A.fmt(r[1]))); });
      else { s.appendChild(el('path',{d:'M'+rows.map((r,i)=>x(i)+','+y(r[1])).join(' L'),fill:'none',stroke:'#d93b3b','stroke-width':2.5})); rows.forEach((r,i)=>{ s.appendChild(el('circle',{cx:x(i),cy:y(r[1]),r:4,fill:'#d93b3b'})); s.appendChild(el('text',{x:x(i),y:y(r[1])-8,'text-anchor':'middle','font-size':11},A.fmt(r[1]))); }); }
      rows.forEach((r,i)=>s.appendChild(el('text',{x:x(i),y:B+18,'text-anchor':'middle','font-size':11},r[0]))); s.appendChild(el('line',{x1:L,x2:R,y1:B,y2:B,stroke:'#15324a'})); s.appendChild(el('line',{x1:L,x2:L,y1:T,y2:B,stroke:'#15324a'})); }
    out.appendChild(s); };
  wrap.appendChild(h('div',{class:'row',style:{marginTop:'.5rem'}},h('button',{class:'btn pri',onclick:draw},'Vẽ biểu đồ'),h('button',{class:'btn',onclick:()=>{ const svg=out.querySelector('svg'); if(!svg){A.toast('Hãy vẽ biểu đồ trước.');return;} A.download('bieu-do.svg',new XMLSerializer().serializeToString(svg),'image/svg+xml'); }},'Tải biểu đồ (SVG)')));
  wrap.appendChild(out); setTimeout(draw,0); return wrap;
};

/* 8. Phân tích, so sánh */
const CMP=[['thời tiết','khí hậu',['Thời gian: ngắn (giờ, ngày) – dài (nhiều năm)','Tính chất: luôn thay đổi – ổn định, có quy luật'],'6/b17'],['núi','đồi',['Độ cao: từ 500 m trở lên – độ cao tương đối dưới 200 m','Hình thái: đỉnh nhọn, sườn dốc – đỉnh tròn, sườn thoải'],'6/b13'],['quá trình nội sinh','quá trình ngoại sinh',['Nơi xảy ra: trong lòng Trái Đất – trên bề mặt','Xu hướng: làm bề mặt gồ ghề – san bằng bề mặt'],'6/b11'],['phụ lưu','chi lưu',['Phụ lưu đổ nước vào sông chính','Chi lưu thoát nước từ sông chính ra biển'],'6/b20'],['miền khí hậu phía Bắc','miền khí hậu phía Nam',['Phía Bắc: có mùa đông lạnh, biên độ nhiệt lớn','Phía Nam: nóng quanh năm, có mùa mưa – mùa khô'],'8/b4'],['quần cư nông thôn','quần cư thành thị',['Kinh tế: nông, lâm, ngư nghiệp – công nghiệp, dịch vụ','Mật độ: thưa – cao'],'9/b2'],['Đồng bằng sông Hồng','Đồng bằng sông Cửu Long',['Diện tích: nhỏ hơn (23,94 nghìn km²) – lớn hơn (36,4 nghìn km²)','Mật độ dân số: cao nhất cả nước – thấp hơn','Ứng xử với lũ: đắp đê – sống chung với lũ'],'9/b13']];
reg('so-sanh','Phân tích, so sánh các đối tượng địa lí',['6','7','8','9'],['6/b17','9/b13','9/b19'],
 ['Xác định tiêu chí so sánh (vị trí, đặc điểm tự nhiên, dân cư, kinh tế…).','Lập bảng 3 cột: Tiêu chí – Đối tượng 1 – Đối tượng 2.','Nêu điểm giống nhau trước, rồi điểm khác nhau theo từng tiêu chí, có số liệu dẫn chứng.','Rút ra kết luận và giải thích nguyên nhân khác biệt.'],
 'Ví dụ: So sánh thời tiết và khí hậu theo tiêu chí thời gian và tính chất.',
 ()=>{ const c=A.pick(CMP); const pool=A.shuffle(CMP.filter(x=>x!==c).flatMap(x=>x[2])).slice(0,2); const items=A.shuffle(c[2].concat(pool)); const boxes=items.map(t=>{ const cb=h('input',{type:'checkbox'}); return {t,cb,ok:c[2].includes(t)}; });
  return {node:h('div',null,h('p',null,h('b',null,'Chọn TẤT CẢ các ý đúng khi so sánh “'+c[0]+'” và “'+c[1]+'”:')),h('div',{style:{display:'grid',gap:'.35rem'}},boxes.map(b=>h('label',null,b.cb,' ',b.t)))),
   check:()=>{ const ok=boxes.every(b=>b.cb.checked===b.ok); const [g,l]=c[3].split('/'); return {ok,msg:'Các ý đúng: '+c[2].join('; ')+'.',steps:['Ôn lại: Địa lí '+g+' – '+A.lesson(g,l).title+'.']}; }}; });

/* 9. Lát cắt địa hình */
reg('lat-cat','Đọc lược đồ địa hình và lát cắt',['6','7','8'],['6/b14','6/b13','8/b2'],
 ['Xác định hướng lát cắt (từ đâu đến đâu).','Đọc thang độ cao; tìm điểm cao nhất, thấp nhất.','Nhận xét các dạng địa hình lát cắt đi qua và độ dốc từng đoạn (đoạn càng dựng đứng càng dốc).'],
 'Ví dụ: Lát cắt từ dãy Bạch Mã đến Phan Thiết (SGK Địa lí 6, bài 14) cho thấy địa hình cao ở phía tây, thấp dần ra biển.',
 ()=>{ const n=7; const pts=[]; let z=A.rand(0,200); for(let i=0;i<n;i++){ z=Math.max(0,Math.min(2600,z+A.rand(-700,900))); pts.push(Math.round(z/50)*50); } pts[n-1]=A.rand(0,80);
  const s=el('svg',{viewBox:'0 0 600 260',style:'max-width:600px'}); s.appendChild(el('rect',{width:600,height:260,fill:'#e3f2fb'})); const X=i=>40+i*(540/(n-1)), Y=v=>230-v*0.075;
  [0,1000,2000,3000].forEach(v=>{ s.appendChild(el('line',{x1:40,x2:580,y1:Y(v),y2:Y(v),stroke:'#9cc3dc','stroke-dasharray':'3 3'})); s.appendChild(el('text',{x:2,y:Y(v)+4,'font-size':10},v+' m')); });
  s.appendChild(el('path',{d:'M40,230 '+pts.map((v,i)=>'L'+X(i)+','+Y(v)).join(' ')+' L580,230 Z',fill:'#c9a86a',stroke:'#6b4f2a'}));
  pts.forEach((v,i)=>s.appendChild(el('text',{x:X(i),y:250,'text-anchor':'middle','font-size':11,'font-weight':700},String.fromCharCode(65+i))));
  s.appendChild(el('text',{x:40,y:16,'font-size':11},'Tây')); s.appendChild(el('text',{x:560,y:16,'font-size':11},'Đông'));
  const k=A.pick(['max','steep']); const inp=h('select',{class:'inp',style:{maxWidth:'160px'}},h('option',{value:''},'– chọn –'),(k==='max'?pts.map((_,i)=>String.fromCharCode(65+i)):pts.slice(1).map((_,i)=>String.fromCharCode(65+i)+String.fromCharCode(66+i))).map(t=>h('option',{value:t},t)));
  let ans; if(k==='max'){ ans=String.fromCharCode(65+pts.indexOf(Math.max(...pts))); } else { let b=0,bi=0; for(let i=0;i<n-1;i++){ const d=Math.abs(pts[i+1]-pts[i]); if(d>b){b=d;bi=i;} } ans=String.fromCharCode(65+bi)+String.fromCharCode(66+bi); }
  return {node:h('div',null,s,h('p',null,h('b',null,k==='max'?'Điểm nào có độ cao lớn nhất?':'Đoạn nào có độ dốc lớn nhất (chênh lệch độ cao lớn nhất giữa hai điểm liền kề)?')),inp),
   check:()=>{ if(!inp.value){A.toast('Hãy chọn đáp án.');return null;} const ok=inp.value===ans; return {ok,msg:'Đáp án: '+ans+'.'}; }}; });

/* Hiển thị một kĩ năng */
A.renderSkill = function(container, id){
  const S=A.SKILLS[id]; if(!S) return;
  container.appendChild(h('h1',null,S.title));
  const c=h('div',{class:'card'}); c.appendChild(h('h3',null,'Hướng dẫn từng bước')); c.appendChild(h('ol',null,S.steps.map(s=>h('li',null,s))));
  c.appendChild(h('div',{class:'kbox green'},h('span',null,'💡'),h('div',null,h('b',null,'Ví dụ: '),S.example.replace(/^Ví dụ:\s*/,''))));
  const rel=h('div',{class:'small'},'Bài học liên quan: '); S.lessons.forEach(k=>{ const [g,l]=k.split('/'); const L=A.lesson(g,l); if(L) rel.appendChild(h('a',{class:'chip',href:'#/bai/'+g+'/'+l},'Địa lí '+g+' – '+L.title.split('.')[0])); }); c.appendChild(rel);
  container.appendChild(c);
  if(id==='bieu-do-khi-hau'){ const v=h('div',{class:'card'}); v.appendChild(h('h3',null,'Xem biểu đồ các trạm')); const sel=h('select',{class:'inp',style:{maxWidth:'320px'}},SD.stations.map(s=>h('option',{value:s.id},s.name))); const box=h('div',{class:'stage'}); const inf=h('div',{class:'infobox',style:{marginTop:'.5rem'}});
    const up=()=>{ const st=SD.stations.find(s=>s.id===sel.value); box.innerHTML=''; box.appendChild(A.climateChart(st)); const S2=A.climateStats(st); inf.innerHTML=''; inf.appendChild(h('div',null,'Tháng nóng nhất: '+(S2.tMaxI+1)+' ('+A.fmt(st.t[S2.tMaxI],1)+'°C); lạnh nhất: '+(S2.tMinI+1)+' ('+A.fmt(st.t[S2.tMinI],1)+'°C); biên độ nhiệt năm: '+A.fmt(S2.amp,1)+'°C.')); inf.appendChild(h('div',null,'Tổng lượng mưa: '+A.fmt(S2.P,0)+' mm; các tháng ≥ 100 mm: '+(S2.rainy.join(', ')||'không có')+'. Kiểu khí hậu: '+st.zone+'.')); inf.appendChild(h('div',{class:'small muted'},'Nguồn: '+st.src)); };
    sel.onchange=up; v.appendChild(sel); v.appendChild(box); v.appendChild(inf); container.appendChild(v); up(); }
  container.appendChild(exerciseBox(S.practice));
  if(id==='chon-bieu-do') container.appendChild(A.chartDrawer());
};

/* Câu hỏi phân tích biểu đồ dùng trong luyện tập */
A.chartQuestions = function(g){
  if(!['6','7','8'].includes(String(g))) return [];
  return SD.stations.slice(0,5).map(st=>({id:'chart-'+st.id, type:'chart', lv:'VD', q:'Dựa vào biểu đồ nhiệt độ, lượng mưa của '+st.name+', hãy cho biết tháng có nhiệt độ cao nhất.', st, g:String(g), l: g==='8'?'b5':(g==='6'?'b18':null), src:'Luyện kĩ năng'}));
};
A.renderChartQuestion = function(box, q, finish){
  const S=A.climateStats(q.st); box.appendChild(h('div',{class:'stage',style:{maxWidth:'640px'}},A.climateChart(q.st)));
  const sel=h('select',{class:'inp',style:{maxWidth:'160px'}},h('option',{value:''},'– tháng –'),Array.from({length:12},(_,i)=>h('option',{value:i+1},'Tháng '+(i+1))));
  box.appendChild(h('div',{class:'row'},sel,h('button',{class:'btn sm pri',onclick:()=>{ if(!sel.value) return; finish(+sel.value===S.tMaxI+1,{msg:'Tháng nóng nhất là tháng '+(S.tMaxI+1)+' ('+A.fmt(q.st.t[S.tMaxI],1)+'°C).'}); }},'Trả lời')));
};
})();
