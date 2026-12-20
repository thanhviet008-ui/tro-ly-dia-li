/* ===== models.js: Khám phá Địa lí trực quan – mô hình, bản đồ tương tác ===== */
(function(){
'use strict';
const A=window.APP, h=A.h, el=A.svgEl;
const svgBox=(w,hh,label)=>el('svg',{viewBox:`0 0 ${w} ${hh}`,role:'img','aria-label':label});
const rad=d=>d*Math.PI/180;

A.MODELS = {};
const reg=(id,title,grades,lessons,desc,fn)=>A.MODELS[id]={id,title,grades,lessons,desc,fn};

/* 1. Kinh tuyến, vĩ tuyến, toạ độ */
reg('kinh-vi-tuyen','Lưới kinh, vĩ tuyến và toạ độ địa lí',['6'],['6/b1','6/b2'],'Kéo thanh trượt để di chuyển một điểm và đọc toạ độ địa lí của nó.',function(st,info,ctrl){
  const s=svgBox(720,380,'Lưới kinh vĩ tuyến'); st.appendChild(s);
  const X=lon=>360+lon*2, Y=lat=>190-lat*2;
  s.appendChild(el('rect',{x:0,y:10,width:720,height:360,fill:'#e3f2fb',rx:8}));
  for(let lo=-180;lo<=180;lo+=30){ s.appendChild(el('line',{x1:X(lo),y1:Y(90),x2:X(lo),y2:Y(-90),stroke:lo===0?'#333':'#9cc3dc','stroke-width':lo===0?2:1})); s.appendChild(el('text',{x:X(lo),y:378,'font-size':10,'text-anchor':'middle',fill:'#15324a'},Math.abs(lo)+'°'+(lo>0?'Đ':lo<0?'T':''))); }
  for(let la=-90;la<=90;la+=30){ s.appendChild(el('line',{x1:X(-180),y1:Y(la),x2:X(180),y2:Y(la),stroke:la===0?'#d93b3b':'#9cc3dc','stroke-width':la===0?2:1})); s.appendChild(el('text',{x:4,y:Y(la)+4,'font-size':10,fill:'#15324a'},Math.abs(la)+'°'+(la>0?'B':la<0?'N':''))); }
  s.appendChild(el('text',{x:X(0)+4,y:24,'font-size':11,fill:'#333'},'Kinh tuyến gốc 0°')); s.appendChild(el('text',{x:X(-178),y:Y(0)-4,'font-size':11,fill:'#d93b3b'},'Xích đạo 0°'));
  const dot=el('circle',{r:7,fill:'#f4b942',stroke:'#7a5400','stroke-width':2}); s.appendChild(dot);
  const lat=h('input',{type:'range',min:-80,max:80,value:21,'aria-label':'Vĩ độ'}), lon=h('input',{type:'range',min:-175,max:175,value:105,'aria-label':'Kinh độ'});
  const up=()=>{ const la=+lat.value, lo=+lon.value; dot.setAttribute('cx',X(lo)); dot.setAttribute('cy',Y(la));
    info.innerHTML=''; info.appendChild(h('div',null,h('b',null,'Toạ độ: ('+Math.abs(la)+'°'+(la>=0?'B':'N')+', '+Math.abs(lo)+'°'+(lo>=0?'Đ':'T')+')')));
    info.appendChild(h('div',null,'Điểm nằm ở nửa cầu '+(la>=0?'Bắc':'Nam')+' và nửa cầu '+(lo>=0?'Đông':'Tây')+'. '+(Math.abs(la-21)<3&&Math.abs(lo-105)<4?'Gần vị trí Hà Nội (21°B, 105°Đ).':'')));
    info.appendChild(h('div',{class:'small muted'},'Nhớ: viết vĩ độ trước, kinh độ sau.')); };
  lat.oninput=lon.oninput=up; ctrl.append(h('label',null,'Vĩ độ ',lat), h('label',null,'Kinh độ ',lon)); up();
});

/* 2. Hệ Mặt Trời */
reg('he-mat-troi','Trái Đất trong hệ Mặt Trời',['6'],['6/b6'],'Quan sát 8 hành tinh chuyển động quanh Mặt Trời; bấm vào hành tinh để xem thông tin.',function(st,info,ctrl){
  const P=[['Thuỷ tinh',40,3,'#b1a79c',4.1],['Kim tinh',58,5,'#e6c27a',1.6],['Trái Đất',78,5.5,'#2f9fd6',1],['Hoả tinh',98,4,'#d26a4b',.53],['Mộc tinh',135,11,'#d9b38c',.084],['Thổ tinh',170,9,'#e8d29a',.034],['Thiên Vương tinh',200,7,'#9fd6e0',.012],['Hải Vương tinh',225,7,'#5b7fd6',.006]];
  const s=svgBox(500,500,'Hệ Mặt Trời'); st.appendChild(s); s.appendChild(el('rect',{width:500,height:500,fill:'#0b1b2b',rx:10}));
  s.appendChild(el('circle',{cx:250,cy:250,r:18,fill:'#f4b942'}));
  const dots=P.map((p,i)=>{ s.appendChild(el('circle',{cx:250,cy:250,r:p[1],fill:'none',stroke:'#2a4560'})); const c=el('circle',{r:p[2],fill:p[3],style:'cursor:pointer'}); c.appendChild(el('title',{},p[0])); c.addEventListener('click',()=>show(i)); s.appendChild(c); return c; });
  const show=i=>{ const p=P[i]; info.innerHTML=''; info.appendChild(h('b',null,p[0]+' – hành tinh thứ '+(i+1)+' tính từ Mặt Trời')); if(i===2) info.appendChild(h('div',null,'Khoảng cách trung bình đến Mặt Trời khoảng 150 triệu km – vừa đủ để nước tồn tại ở thể lỏng và có sự sống.')); };
  let t=0, run=true; const btn=h('button',{class:'btn sm',onclick:()=>{run=!run; btn.textContent=run?'Tạm dừng':'Chạy tiếp';}},'Tạm dừng'); ctrl.appendChild(btn);
  const loop=()=>{ if(!s.isConnected) return; if(run) t+=0.02; P.forEach((p,i)=>{ dots[i].setAttribute('cx',250+p[1]*Math.cos(t*p[4])); dots[i].setAttribute('cy',250+p[1]*Math.sin(t*p[4])); }); requestAnimationFrame(loop); };
  loop(); show(2);
});

/* 3. Ngày và đêm */
reg('ngay-dem','Chuyển động tự quay và hiện tượng ngày – đêm',['6'],['6/b7'],'Kéo thanh “giờ” để Trái Đất tự quay; quan sát nửa sáng (ngày), nửa tối (đêm) và giờ ở các nơi.',function(st,info,ctrl){
  const s=svgBox(640,360,'Ngày và đêm'); st.appendChild(s); s.appendChild(el('rect',{width:640,height:360,fill:'#0b1b2b',rx:10}));
  s.appendChild(el('circle',{cx:40,cy:180,r:30,fill:'#f4b942'})); s.appendChild(el('text',{x:40,y:232,fill:'#fff','font-size':12,'text-anchor':'middle'},'Mặt Trời'));
  for(let i=0;i<5;i++) s.appendChild(el('line',{x1:80,y1:120+i*30,x2:200,y2:120+i*30,stroke:'#f4b942','stroke-dasharray':'6 6',opacity:.7}));
  const cx=400, cy=180, R=140; s.appendChild(el('circle',{cx,cy,r:R,fill:'#2f9fd6'}));
  const earth=el('g',{}); s.appendChild(earth);
  // Nhìn từ cực Bắc xuống: các điểm trên vĩ tuyến
  const cities=[['Luân Đôn',0],['Hà Nội',105],['Tô-ki-ô',140],['Niu Oóc',-74],['Xít-ni',151]];
  const night=el('path',{d:`M${cx},${cy-R} A${R},${R} 0 0 1 ${cx},${cy+R} Z`,fill:'#000',opacity:.55}); s.appendChild(night);
  s.appendChild(el('circle',{cx,cy,r:5,fill:'#fff'})); s.appendChild(el('text',{x:cx+8,y:cy-6,fill:'#fff','font-size':11},'Cực Bắc'));
  s.appendChild(el('text',{x:cx-R+10,y:30,fill:'#ffe58a','font-size':13},'NGÀY')); s.appendChild(el('text',{x:cx+R-50,y:30,fill:'#9fb6c8','font-size':13},'ĐÊM'));
  const arrow=el('path',{d:`M${cx+R+12},${cy+30} a${R+12},${R+12} 0 0 0 0,-60`,fill:'none',stroke:'#fff','stroke-width':2,'marker-end':''}); s.appendChild(arrow);
  s.appendChild(el('text',{x:cx+R-10,y:cy+60,fill:'#fff','font-size':11},'Quay tây → đông'));
  const marks=cities.map(c=>{ const g=el('g',{}); g.appendChild(el('circle',{r:5,fill:'#f4b942'})); const t=el('text',{x:8,y:4,fill:'#fff','font-size':12},c[0]); g.appendChild(t); earth.appendChild(g); return g; });
  const hr=h('input',{type:'range',min:0,max:24,step:.25,value:12,'aria-label':'Giờ GMT'}); const lab=h('b'); ctrl.append(h('label',null,'Giờ GMT: ',lab,' ',hr));
  const play=h('button',{class:'btn sm'},'▶ Tự quay'); ctrl.appendChild(play); let tm=null; play.onclick=()=>{ if(tm){clearInterval(tm);tm=null;play.textContent='▶ Tự quay';} else { tm=setInterval(()=>{ hr.value=(+hr.value+.25)%24; up(); },120); play.textContent='⏸ Dừng'; } }; A.cleanup=()=>tm&&clearInterval(tm);
  const up=()=>{ const H=+hr.value; lab.textContent=Math.floor(H)+':'+String(Math.round((H%1)*60)).padStart(2,'0');
    // Góc: Mặt Trời ở bên trái (180°). Kinh độ có giờ địa phương 12h hướng về Mặt Trời.
    info.innerHTML=''; const ul=h('ul');
    cities.forEach((c,i)=>{ const local=((H+c[1]/15)%24+24)%24; const ang=rad(180+(local-12)*15); // hướng nhìn từ cực Bắc, quay ngược chiều kim đồng hồ
      const x=cx+R*0.78*Math.cos(ang), y=cy-R*0.78*Math.sin(ang); marks[i].setAttribute('transform',`translate(${x},${y})`);
      const day= local>=6 && local<18; ul.appendChild(h('li',null, c[0]+': '+Math.floor(local)+' giờ '+(day?'☀ ban ngày':'☾ ban đêm'))); });
    info.appendChild(h('div',null,'Mặt Trời chỉ chiếu sáng một nửa Trái Đất (hình cầu). Do Trái Đất tự quay từ tây sang đông, mọi nơi lần lượt có ngày và đêm.')); info.appendChild(ul);
    info.appendChild(h('div',{class:'small muted'},'Mô hình nhìn từ trên cực Bắc xuống; giờ địa phương tính gần đúng theo kinh độ (15° = 1 giờ).')); };
  hr.oninput=up; up();
});

/* 4. Các mùa */
reg('mua','Trái Đất quay quanh Mặt Trời và các mùa',['6'],['6/b8'],'Chọn tháng để thấy vị trí Trái Đất trên quỹ đạo, bán cầu ngả về Mặt Trời và độ dài ngày ở các vĩ độ.',function(st,info,ctrl){
  const s=svgBox(680,380,'Các mùa'); st.appendChild(s); s.appendChild(el('rect',{width:680,height:380,fill:'#0b1b2b',rx:10}));
  s.appendChild(el('ellipse',{cx:340,cy:190,rx:270,ry:120,fill:'none',stroke:'#3d5f80','stroke-dasharray':'4 4'}));
  s.appendChild(el('circle',{cx:340,cy:190,r:26,fill:'#f4b942'}));
  const E=el('g',{}); s.appendChild(E); const ec=el('circle',{r:26,fill:'#2f9fd6'}); E.appendChild(ec);
  const shade=el('path',{fill:'#000',opacity:.5}); E.appendChild(shade);
  const axis=el('line',{stroke:'#fff','stroke-width':2}); E.appendChild(axis);
  const eq=el('line',{stroke:'#d93b3b','stroke-width':1.5}); E.appendChild(eq);
  const M=['Tháng 1','Tháng 2','Tháng 3','Tháng 4','Tháng 5','Tháng 6','Tháng 7','Tháng 8','Tháng 9','Tháng 10','Tháng 11','Tháng 12'];
  const m=h('input',{type:'range',min:0,max:11,value:5,'aria-label':'Tháng'}); const lab=h('b'); ctrl.append(h('label',null,'Thời điểm: ',lab,' ',m));
  const dayLen=(lat,decl)=>{ const x=-Math.tan(rad(lat))*Math.tan(rad(decl)); if(x<=-1) return 24; if(x>=1) return 0; return 2*Math.acos(x)*180/Math.PI/15; };
  const up=()=>{ const i=+m.value; lab.textContent=M[i];
    const doy=[15,46,75,105,135,172,198,228,258,288,318,355][i]; const decl=23.44*Math.sin(rad(360/365*(doy-81)));
    const a=rad((doy-172)/365*360); const x=340-270*Math.cos(a), y=190+120*Math.sin(a); // tháng 6 bên trái
    E.setAttribute('transform',`translate(${x},${y})`);
    const toSun=Math.atan2(190-y,340-x); // hướng tới Mặt Trời
    const a1=toSun+Math.PI/2, a2=toSun-Math.PI/2; shade.setAttribute('d',`M${26*Math.cos(a1)},${26*Math.sin(a1)} A26,26 0 0 1 ${26*Math.cos(a2)},${26*Math.sin(a2)} Z`);
    const tilt=rad(23.5); axis.setAttribute('x1',36*Math.sin(tilt)); axis.setAttribute('y1',-36*Math.cos(tilt)); axis.setAttribute('x2',-36*Math.sin(tilt)); axis.setAttribute('y2',36*Math.cos(tilt));
    eq.setAttribute('x1',-26*Math.cos(tilt)); eq.setAttribute('y1',-26*Math.sin(tilt)); eq.setAttribute('x2',26*Math.cos(tilt)); eq.setAttribute('y2',26*Math.sin(tilt));
    const nh = decl>1 ? 'Nửa cầu Bắc ngả về phía Mặt Trời → mùa nóng (hạ) ở nửa cầu Bắc, mùa lạnh (đông) ở nửa cầu Nam.' : decl<-1 ? 'Nửa cầu Nam ngả về phía Mặt Trời → mùa nóng ở nửa cầu Nam, mùa lạnh ở nửa cầu Bắc.' : 'Hai nửa cầu nhận lượng ánh sáng gần bằng nhau (gần ngày xuân phân/thu phân), ngày ≈ đêm ở mọi nơi.';
    info.innerHTML=''; info.appendChild(h('div',null,h('b',null,'Mặt Trời chiếu thẳng góc ở vĩ độ khoảng '+Math.abs(decl).toFixed(1)+'°'+(decl>=0?'B':'N')+'. '),nh));
    const t=h('table',{class:'tb'}); t.appendChild(h('tr',null,h('th',null,'Vĩ độ'),h('th',null,'Độ dài ngày (giờ)')));
    [['Xích đạo 0°',0],['Hà Nội 21°B',21],['Luân Đôn 51°B',51.5],['Vòng cực Bắc 66°33\'B',66.55],['Cực Bắc 90°B',89.9],['Xít-ni 34°N',-34]].forEach(([n,la])=>{ const d=dayLen(la,decl); t.appendChild(h('tr',null,h('td',null,n),h('td',null, d>=23.99?'24 (ngày suốt)':d<=0.01?'0 (đêm suốt)':A.fmt(d,1)))); });
    info.appendChild(t); info.appendChild(h('div',{class:'small muted'},'Độ dài ngày tính gần đúng theo công thức thiên văn đơn giản (không tính khúc xạ ánh sáng).')); };
  m.oninput=up; up();
});

/* 5. Cấu tạo Trái Đất */
reg('cau-tao','Cấu tạo bên trong của Trái Đất',['6'],['6/b10'],'Bấm vào từng lớp để xem độ dày, trạng thái và nhiệt độ.',function(st,info){
  const s=svgBox(520,420,'Cấu tạo Trái Đất'); st.appendChild(s);
  const L=[['Vỏ Trái Đất','#8b5a2b',200,'Dày 5 km (đại dương) đến 70 km (lục địa); rắn chắc; càng xuống sâu nhiệt độ càng tăng (tối đa khoảng 1 000°C). Là nơi tồn tại sự sống.'],['Man-ti','#e0773a',185,'Dày gần 2 900 km; phần trên quánh dẻo, phần dưới rắn; nhiệt độ khoảng 1 500 – 3 700°C.'],['Nhân ngoài','#f2b84b',105,'Dày khoảng 2 200 km (thuộc nhân Trái Đất); ở trạng thái lỏng; nhiệt độ rất cao.'],['Nhân trong','#fff1a8',60,'Ở trạng thái rắn; nhiệt độ khoảng 5 000°C; nhân Trái Đất dày khoảng 3 400 km.']];
  s.appendChild(el('rect',{width:520,height:420,fill:'#e3f2fb',rx:10}));
  L.forEach((l,i)=>{ const p=el('path',{d:`M210,210 L${210+l[2]},210 A${l[2]},${l[2]} 0 1 1 ${210},${210-l[2]} Z`,fill:l[1],stroke:'#fff','stroke-width':i===0?6:1.5,style:'cursor:pointer'}); p.addEventListener('click',()=>show(i)); p.appendChild(el('title',{},l[0])); s.appendChild(p); });
  L.forEach((l,i)=>{ const y=60+i*90; s.appendChild(el('line',{x1:210+l[2]*0.7,y1:210-l[2]*0.7+ (i===0?0:0),x2:430,y2:y,stroke:'#15324a'})); const t=el('text',{x:435,y:y+4,'font-size':14,'font-weight':700,fill:'#15324a',style:'cursor:pointer'},l[0]); t.addEventListener('click',()=>show(i)); s.appendChild(t); });
  const show=i=>{ info.innerHTML=''; info.appendChild(h('b',null,L[i][0])); info.appendChild(h('div',null,L[i][3])); };
  show(0);
});

/* 6. Mảng kiến tạo */
reg('mang-kien-tao','Các mảng kiến tạo xô vào và tách xa nhau',['6'],['6/b10','6/b11','6/b12'],'Chọn kiểu chuyển động của hai mảng và quan sát hệ quả: núi, động đất, núi lửa, sống núi đại dương.',function(st,info,ctrl){
  const s=svgBox(700,320,'Mảng kiến tạo'); st.appendChild(s);
  const sel=h('select',{class:'inp',style:{maxWidth:'260px'}}, h('option',{value:'xo'},'Hai mảng xô vào nhau'), h('option',{value:'tach'},'Hai mảng tách xa nhau')); ctrl.appendChild(sel);
  const sl=h('input',{type:'range',min:0,max:100,value:0,'aria-label':'Thời gian'}); ctrl.append(h('label',null,'Thời gian (triệu năm) ',sl));
  const up=()=>{ s.innerHTML=''; const t=+sl.value/100; const xo=sel.value==='xo';
    s.appendChild(el('rect',{width:700,height:320,fill:'#e3f2fb'})); s.appendChild(el('rect',{x:0,y:200,width:700,height:120,fill:'#e0773a'})); s.appendChild(el('text',{x:10,y:300,'font-size':13,fill:'#fff'},'Lớp vật chất quánh dẻo (man-ti trên)'));
    const off = xo? 40*t : -40*t; const lift = xo? 110*t : 0;
    s.appendChild(el('path',{d:`M0,200 L0,150 L${300+off},150 ${xo?`L${330+off},${150-lift} L${350+off},200`:`L${330+off},200`} Z`,fill:'#8b5a2b'}));
    s.appendChild(el('path',{d:`M700,200 L700,150 L${400-off},150 ${xo?`L${370-off},${150-lift*0.85} L${350-off},200`:`L${370-off},200`} Z`,fill:'#a06a3a'}));
    s.appendChild(el('text',{x:60,y:140,'font-size':14,'font-weight':700},'Mảng A')); s.appendChild(el('text',{x:580,y:140,'font-size':14,'font-weight':700},'Mảng B'));
    const ar=(x,d)=>s.appendChild(el('path',{d:`M${x},175 l${d*40},0 l${-d*8},-6 M${x+d*40},175 l${-d*8},6`,stroke:'#fff','stroke-width':3,fill:'none'})); if(xo){ar(150,1);ar(550,-1);} else {ar(250,-1);ar(450,1);}
    if(!xo && t>0.2){ s.appendChild(el('path',{d:`M${330+off},200 Q350,${170-60*t} ${370-off},200`,fill:'#d93b3b',opacity:.85})); }
    if(t>0.5){ for(let i=0;i<3;i++) s.appendChild(el('circle',{cx:350,cy:200,r:20+i*25+t*10,fill:'none',stroke:'#d93b3b','stroke-dasharray':'4 4',opacity:.6})); }
    info.innerHTML='';
    info.appendChild(h('div',null, xo? 'Khi hai mảng xô vào nhau, đất đá bị nén ép, uốn nếp và nâng lên thành núi (ví dụ dãy Hi-ma-lay-a); vùng tiếp xúc thường có động đất, núi lửa.' : 'Khi hai mảng tách xa nhau, mác-ma trào lên lấp chỗ trống, hình thành sống núi đại dương hoặc thung lũng tách giãn; thường kèm động đất, núi lửa.'));
    info.appendChild(h('div',{class:'small muted'},'Mô hình minh hoạ đơn giản – thực tế các mảng chỉ di chuyển vài cm mỗi năm.')); };
  sel.onchange=sl.oninput=up; up();
});

/* 7. Núi lửa và động đất */
reg('nui-lua','Núi lửa và động đất',['6'],['6/b12'],'Bấm vào bộ phận của núi lửa; kéo thanh độ lớn để xem mức tác động của động đất.',function(st,info,ctrl){
  const s=svgBox(700,360,'Núi lửa'); st.appendChild(s); s.appendChild(el('rect',{width:700,height:360,fill:'#e3f2fb',rx:10}));
  const parts=[['Miệng núi lửa','Nơi mác-ma, khí, tro bụi phun ra ngoài.',[350,80]],['Ống phun (ống dẫn)','Đường dẫn mác-ma từ lò lên miệng núi lửa.',[350,190]],['Lò mác-ma','Nơi chứa mác-ma nóng chảy ở dưới sâu.',[350,320]],['Dung nham','Mác-ma phun lên bề mặt, chảy tràn ra sườn núi.',[440,170]]];
  s.appendChild(el('path',{d:'M120,300 L320,85 L380,85 L580,300 Z',fill:'#8b6b4a'}));
  s.appendChild(el('rect',{x:0,y:300,width:700,height:60,fill:'#6b4f36'}));
  s.appendChild(el('ellipse',{cx:350,cy:330,rx:110,ry:22,fill:'#d93b3b'}));
  s.appendChild(el('path',{d:'M340,310 L345,85 L355,85 L360,310 Z',fill:'#e0643b'}));
  s.appendChild(el('path',{d:'M380,90 Q430,140 470,230 L455,235 Q420,150 375,100 Z',fill:'#f28b3b'}));
  s.appendChild(el('path',{d:'M330,80 q-20,-40 0,-60 q20,25 40,0 q15,30 -10,60',fill:'#9b9b9b',opacity:.7}));
  parts.forEach((p,i)=>{ const c=el('circle',{cx:p[2][0],cy:p[2][1],r:11,fill:'#fff',stroke:'#15324a','stroke-width':2,style:'cursor:pointer'}); const t=el('text',{x:p[2][0],y:p[2][1]+4,'text-anchor':'middle','font-size':12,'font-weight':700,style:'pointer-events:none'},String(i+1)); c.addEventListener('click',()=>{ info.innerHTML=''; info.appendChild(h('b',null,(i+1)+'. '+p[0])); info.appendChild(h('div',null,p[1])); }); s.appendChild(c); s.appendChild(t); });
  const mag=h('input',{type:'range',min:2,max:9,step:.5,value:5,'aria-label':'Độ lớn động đất'}); const ml=h('b'); ctrl.append(h('label',null,'Độ lớn động đất (độ Rích-te): ',ml,' ',mag));
  const ef=m=> m<3?'Hầu như không cảm nhận được.':m<4?'Một số người cảm nhận, đồ treo rung nhẹ.':m<5?'Đồ đạc rung lắc, có thể rơi vỡ đồ nhỏ.':m<6?'Nhà yếu có thể nứt, hư hại nhẹ.':m<7?'Gây thiệt hại đáng kể ở khu dân cư gần tâm chấn.':m<8?'Động đất mạnh, phá huỷ nghiêm trọng trên diện rộng.':'Động đất rất mạnh, có thể gây sóng thần nếu ở dưới đáy biển.';
  const up=()=>{ ml.textContent=mag.value; info.innerHTML=''; info.appendChild(h('b',null,'Động đất '+mag.value+' độ: ')); info.appendChild(document.createTextNode(ef(+mag.value))); info.appendChild(h('div',{class:'small'},'Khi có động đất: bình tĩnh, chui xuống gầm bàn chắc chắn, che đầu; tránh xa cửa kính, vật treo; ra chỗ trống khi hết rung.')); info.appendChild(h('div',{class:'small muted'},'Mô tả mức tác động mang tính khái quát để học sinh dễ hình dung.')); };
  mag.oninput=up; up();
});

/* 8. Dạng địa hình và độ cao */
reg('dia-hinh','Các dạng địa hình và lát cắt',['6','7','8'],['6/b13','6/b14','8/b2'],'Kéo thanh để thay đổi độ cao một điểm; phần mềm cho biết đó là đồng bằng, đồi, núi thấp, núi trung bình hay núi cao.',function(st,info,ctrl){
  const s=svgBox(700,330,'Lát cắt địa hình'); st.appendChild(s);
  const prof=[[0,20],[60,30],[120,60],[170,180],[210,420],[250,900],[290,1600],[320,2300],[350,1200],[400,600],[450,520],[520,540],[560,250],[610,90],[660,30],[700,10]];
  const X=x=>x, Y=z=>300-z*0.11;
  s.appendChild(el('rect',{width:700,height:330,fill:'#e3f2fb'}));
  [0,500,1000,1500,2000].forEach(z=>{ s.appendChild(el('line',{x1:0,x2:700,y1:Y(z),y2:Y(z),stroke:'#9cc3dc','stroke-dasharray':'3 3'})); s.appendChild(el('text',{x:4,y:Y(z)-3,'font-size':10},z+' m')); });
  s.appendChild(el('path',{d:'M0,300 '+prof.map(p=>'L'+X(p[0])+','+Y(p[1])).join(' ')+' L700,300 Z',fill:'#c9a86a',stroke:'#6b4f2a'}));
  [['Đồng bằng',40],['Đồi',150],['Núi',300],['Cao nguyên',480],['Đồng bằng ven biển',640]].forEach(([n,x])=>s.appendChild(el('text',{x,y:318,'font-size':11,'text-anchor':'middle','font-weight':700},n)));
  const mk=el('circle',{r:6,fill:'#d93b3b'}); s.appendChild(mk);
  const x=h('input',{type:'range',min:0,max:700,value:300,'aria-label':'Vị trí trên lát cắt'}); ctrl.append(h('label',null,'Di chuyển dọc lát cắt ',x));
  const zAt=v=>{ for(let i=0;i<prof.length-1;i++){ const a=prof[i],b=prof[i+1]; if(v>=a[0]&&v<=b[0]) return a[1]+(b[1]-a[1])*(v-a[0])/(b[0]-a[0]); } return 0; };
  const up=()=>{ const v=+x.value, z=Math.round(zAt(v)); mk.setAttribute('cx',v); mk.setAttribute('cy',Y(z));
    const type = v>=430&&v<=540 ? 'Cao nguyên (trên 500 m, bề mặt tương đối bằng phẳng, sườn dốc)' : z<200 ? 'Đồng bằng (thấp, thường dưới 200 m)' : z<500 ? 'Đồi (độ cao tương đối không quá 200 m, đỉnh tròn, sườn thoải)' : z<1000 ? 'Núi thấp (dưới 1 000 m)' : z<2000 ? 'Núi trung bình (1 000 – 2 000 m)' : 'Núi cao (trên 2 000 m)';
    info.innerHTML=''; info.appendChild(h('b',null,'Độ cao tuyệt đối ≈ '+z+' m. ')); info.appendChild(document.createTextNode(type)); info.appendChild(h('div',{class:'small muted'},'Lát cắt minh hoạ, không phải số liệu đo thực tế.')); };
  x.oninput=up; up();
});

/* 9. Khí quyển */
reg('khi-quyen','Các tầng khí quyển và thành phần không khí',['6'],['6/b15'],'Bấm vào từng tầng; kéo độ cao để xem nhiệt độ thay đổi trong tầng đối lưu.',function(st,info,ctrl){
  const s=svgBox(700,380,'Khí quyển'); st.appendChild(s);
  const T=[['Các tầng cao của khí quyển',0,120,'#1c2a4a','Không khí rất loãng; có các hiện tượng cực quang.'],['Tầng bình lưu (đến khoảng 50 km)',120,250,'#3d6fb0','Có lớp ô-dôn hấp thụ tia tử ngoại có hại, bảo vệ sự sống.'],['Tầng đối lưu (0 – khoảng 16 km)',250,360,'#7fc1e8','Chứa phần lớn không khí và hơi nước; không khí chuyển động thẳng đứng; nhiệt độ giảm khoảng 0,6°C/100 m; nơi sinh ra mây, mưa, sấm chớp.']];
  T.forEach((t,i)=>{ const r=el('rect',{x:0,y:t[1],width:460,height:t[2]-t[1],fill:t[3],style:'cursor:pointer'}); r.addEventListener('click',()=>{ info.innerHTML=''; info.appendChild(h('b',null,t[0])); info.appendChild(h('div',null,t[4])); }); s.appendChild(r); s.appendChild(el('text',{x:12,y:t[1]+24,fill:'#fff','font-size':14,'font-weight':700,style:'pointer-events:none'},t[0])); });
  s.appendChild(el('rect',{x:0,y:200,width:460,height:10,fill:'#9be08f',opacity:.7})); s.appendChild(el('text',{x:300,y:198,fill:'#fff','font-size':11},'Lớp ô-dôn'));
  s.appendChild(el('rect',{x:0,y:360,width:460,height:20,fill:'#4caf6e'}));
  // biểu đồ tròn thành phần
  const pie=[[78,'#5b8fd6','Ni-tơ 78%'],[21,'#4caf6e','Ô-xy 21%'],[1,'#f4b942','Hơi nước và khí khác 1%']]; let a0=-90;
  pie.forEach(p=>{ const a1=a0+p[0]*3.6; const x0=590+70*Math.cos(rad(a0)), y0=150+70*Math.sin(rad(a0)), x1=590+70*Math.cos(rad(a1)), y1=150+70*Math.sin(rad(a1)); s.appendChild(el('path',{d:`M590,150 L${x0},${y0} A70,70 0 ${p[0]>50?1:0} 1 ${x1},${y1} Z`,fill:p[1]})); a0=a1; });
  pie.forEach((p,i)=>{ s.appendChild(el('rect',{x:500,y:245+i*22,width:14,height:14,fill:p[1]})); s.appendChild(el('text',{x:520,y:257+i*22,'font-size':12},p[2])); });
  s.appendChild(el('text',{x:590,y:65,'text-anchor':'middle','font-size':13,'font-weight':700},'Thành phần không khí'));
  const z=h('input',{type:'range',min:0,max:16000,step:100,value:0,'aria-label':'Độ cao'}); const t0=h('input',{type:'number',value:30,style:{width:'70px'},class:'inp','aria-label':'Nhiệt độ mặt đất'});
  ctrl.append(h('label',null,'Nhiệt độ ở mặt đất (°C) ',t0), h('label',null,'Độ cao ',z));
  const up=()=>{ const tt=(+t0.value)-0.6*(+z.value)/100; info.innerHTML=''; info.appendChild(h('b',null,'Ở độ cao '+A.fmt(+z.value,0)+' m, nhiệt độ khoảng '+A.fmt(tt,1)+'°C')); info.appendChild(h('div',{class:'small'},'Cách tính: cứ lên cao 100 m, nhiệt độ giảm khoảng 0,6°C (trong tầng đối lưu).')); };
  z.oninput=t0.oninput=up; up();
});

/* 10. Các đới khí hậu */
reg('doi-khi-hau','Các đới khí hậu trên Trái Đất',['6','7'],['6/b17','6/b25','7/b5'],'Bấm vào bản đồ để biết nơi đó thuộc đới khí hậu nào.',function(st,info){
  const W=window.DLQT_MAPS.world;
  const svg=A.worldMap({lines:true,labels:true,colorBy:()=> '#e9e0c9',onClick:()=>{}}); st.appendChild(svg);
  // Vẽ các dải đới (bán trong suốt) dựa vào đường vĩ tuyến đã chiếu
  const band=(d1,d2,col)=>{ /* xấp xỉ bằng đường kéo dài */ };
  svg.addEventListener('click',e=>{
    const pt=svg.createSVGPoint(); pt.x=e.clientX; pt.y=e.clientY; const p=pt.matrixTransform(svg.getScreenCTM().inverse());
    // Ước lượng vĩ độ từ toạ độ y (phép chiếu Natural Earth: dùng bảng nội suy từ các đường vĩ tuyến)
    const ys={}; ['equator','tropN','tropS','arcN','arcS'].forEach(k=>{ const m=W.lines[k].match(/M[-\d.]+,([-\d.]+)/); ys[k]=+m[1]; });
    const y=p.y; let z,lat;
    if(y<ys.arcN){ z='Đới lạnh (hàn đới) – nửa cầu Bắc'; } else if(y<ys.tropN){ z='Đới ôn hoà (ôn đới) – nửa cầu Bắc'; } else if(y<=ys.tropS){ z='Đới nóng (nhiệt đới)'; } else if(y<=ys.arcS){ z='Đới ôn hoà (ôn đới) – nửa cầu Nam'; } else z='Đới lạnh (hàn đới) – nửa cầu Nam';
    const D={'Đới nóng (nhiệt đới)':'Nằm giữa hai chí tuyến; nóng quanh năm; gió Mậu dịch (Tín phong); lượng mưa 1 000 – 2 000 mm/năm.'};
    const txt= z.startsWith('Đới nóng')? D[z] : z.startsWith('Đới ôn')? 'Từ chí tuyến đến vòng cực; nhiệt độ trung bình, có 4 mùa rõ rệt; gió Tây ôn đới; mưa 500 – 1 000 mm/năm.' : 'Từ vòng cực đến cực; lạnh giá quanh năm, có băng tuyết; gió Đông cực; mưa dưới 500 mm/năm.';
    info.innerHTML=''; info.appendChild(h('b',null,z)); info.appendChild(h('div',null,txt));
  });
  info.appendChild(h('div',null,'Đường đỏ: Xích đạo; cam: hai chí tuyến; xanh: hai vòng cực. Bấm vào một nơi bất kì trên bản đồ.'));
});

/* 11. Vòng tuần hoàn nước */
reg('tuan-hoan-nuoc','Vòng tuần hoàn lớn của nước',['6'],['6/b19','6/b16','6/b20'],'Bấm “Bước tiếp” để xem từng giai đoạn của vòng tuần hoàn.',function(st,info,ctrl){
  const s=svgBox(700,360,'Vòng tuần hoàn nước'); st.appendChild(s);
  s.appendChild(el('rect',{width:700,height:360,fill:'#e3f2fb'})); s.appendChild(el('rect',{x:0,y:260,width:330,height:100,fill:'#3a8fd0'})); s.appendChild(el('text',{x:20,y:330,fill:'#fff','font-size':14,'font-weight':700},'Biển, đại dương'));
  s.appendChild(el('path',{d:'M330,360 L330,260 L420,240 L520,150 L600,200 L700,180 L700,360 Z',fill:'#8bbf6a'}));
  s.appendChild(el('path',{d:'M600,200 Q500,260 420,250 Q370,262 330,262',stroke:'#1e7fd0','stroke-width':5,fill:'none'}));
  s.appendChild(el('circle',{cx:80,cy:60,r:32,fill:'#f4b942'}));
  const steps=[['Bốc hơi','Nhiệt Mặt Trời làm nước biển, đại dương bốc hơi.',[150,200]],['Ngưng tụ','Hơi nước bốc lên cao, lạnh đi, ngưng tụ thành mây.',[250,80]],['Gió đưa mây vào lục địa','Gió vận chuyển mây từ biển vào đất liền.',[400,70]],['Mưa','Mây gặp lạnh, hạt nước lớn dần rơi xuống thành mưa (hoặc tuyết).',[540,110]],['Dòng chảy và nước ngầm','Nước mưa chảy thành sông suối, một phần thấm xuống đất thành nước ngầm.',[480,240]],['Trở về biển','Sông và nước ngầm đổ nước ra biển, vòng tuần hoàn lặp lại.',[360,280]]];
  const cloud=(x,y)=>{ s.appendChild(el('ellipse',{cx:x,cy:y,rx:50,ry:22,fill:'#fff'})); s.appendChild(el('ellipse',{cx:x+30,cy:y-12,rx:30,ry:18,fill:'#fff'})); };
  cloud(250,80); cloud(450,70);
  for(let i=0;i<6;i++) s.appendChild(el('line',{x1:520+i*12,y1:110,x2:510+i*12,y2:150,stroke:'#1e7fd0','stroke-width':2}));
  const marks=steps.map((p,i)=>{ const c=el('circle',{cx:p[2][0],cy:p[2][1],r:14,fill:'#fff',stroke:'#0b6fa4','stroke-width':3}); const t=el('text',{x:p[2][0],y:p[2][1]+5,'text-anchor':'middle','font-weight':700},String(i+1)); s.appendChild(c); s.appendChild(t); return c; });
  let k=0; const show=()=>{ marks.forEach((m,i)=>m.setAttribute('fill',i===k?'#f4b942':'#fff')); info.innerHTML=''; info.appendChild(h('b',null,'Bước '+(k+1)+': '+steps[k][0])); info.appendChild(h('div',null,steps[k][1])); };
  ctrl.append(h('button',{class:'btn sm',onclick:()=>{k=(k+5)%6;show();}},'◀ Bước trước'), h('button',{class:'btn sm pri',onclick:()=>{k=(k+1)%6;show();}},'Bước tiếp ▶'));
  marks.forEach((m,i)=>{ m.style.cursor='pointer'; m.addEventListener('click',()=>{k=i;show();}); }); show();
});

/* 12. Sông và chế độ nước */
reg('song','Hệ thống sông: phụ lưu, chi lưu, lưu vực',['6','8'],['6/b20','8/b6'],'Bấm vào từng bộ phận của hệ thống sông.',function(st,info){
  const s=svgBox(700,360,'Hệ thống sông'); st.appendChild(s); s.appendChild(el('rect',{width:700,height:360,fill:'#f3ecd5',rx:10}));
  s.appendChild(el('path',{d:'M40,40 Q200,10 350,60 Q520,20 660,80 Q690,220 600,320 Q350,350 120,320 Q20,220 40,40 Z',fill:'#dff0d0',stroke:'#7fae5f','stroke-dasharray':'6 4'}));
  const part=(d,w,n,t,col)=>{ const p=el('path',{d,stroke:col||'#1e7fd0','stroke-width':w,fill:'none','stroke-linecap':'round',style:'cursor:pointer'}); p.appendChild(el('title',{},n)); p.addEventListener('click',()=>{ info.innerHTML=''; info.appendChild(h('b',null,n)); info.appendChild(h('div',null,t)); }); s.appendChild(p); };
  part('M120,60 Q250,150 380,190 Q500,230 560,300',8,'Sông chính','Dòng sông lớn nhất, nhận nước từ các phụ lưu và đổ ra biển.');
  part('M300,40 Q320,120 330,175',5,'Phụ lưu','Sông nhánh đổ nước vào sông chính.');
  part('M600,90 Q520,150 440,205',5,'Phụ lưu','Sông nhánh đổ nước vào sông chính.');
  part('M520,265 Q470,300 450,340',4,'Chi lưu','Sông nhánh thoát nước từ sông chính ra biển.','#3aa0e0');
  part('M560,300 Q600,330 640,345',4,'Chi lưu','Sông nhánh thoát nước từ sông chính ra biển.','#3aa0e0');
  s.appendChild(el('rect',{x:420,y:340,width:280,height:20,fill:'#3a8fd0'})); s.appendChild(el('text',{x:560,y:355,'text-anchor':'middle',fill:'#fff','font-size':12},'Biển'));
  const lv=el('text',{x:70,y:300,'font-size':13,fill:'#4f7a33','font-weight':700,style:'cursor:pointer'},'Lưu vực sông (đường nét đứt)'); lv.addEventListener('click',()=>{ info.innerHTML=''; info.appendChild(h('b',null,'Lưu vực sông')); info.appendChild(h('div',null,'Vùng đất cung cấp nước thường xuyên cho sông; ranh giới là đường chia nước.')); }); s.appendChild(lv);
  s.appendChild(el('text',{x:110,y:52,'font-size':12},'Nguồn sông')); s.appendChild(el('text',{x:575,y:292,'font-size':12},'Cửa sông'));
  info.appendChild(h('div',null,'Bấm vào sông chính, phụ lưu, chi lưu hoặc dòng chữ “Lưu vực sông”.'));
});

/* 13. Các châu lục */
reg('chau-luc','Bản đồ các châu lục và đại dương',['6','7'],['7/b1','7/b5','7/b9','7/b13','7/b18','7/b19','6/b21'],'Bấm vào lãnh thổ để biết quốc gia và châu lục; xem thông tin tóm tắt của châu lục.',function(st,info){
  const svg=A.worldMap({lines:false,labels:true,onClick:(c)=>{ const C=A.CONT[c.k]||{}; info.innerHTML=''; info.appendChild(h('div',null,h('b',null,c.n),' – thuộc ',h('b',null,C.n||'(không xác định)')));
    if(C.area) info.appendChild(h('div',null,'Diện tích: '+C.area+'.')); if(C.info) info.appendChild(h('div',null,C.info));
    if(C.ref){ const [g,id]=C.ref.split('/'); info.appendChild(h('a',{href:'#/bai/'+g+'/'+id},'→ Học bài liên quan (Địa lí '+g+')')); } }}); st.appendChild(svg);
  const lg=h('div',{class:'row small',style:{marginTop:'.4rem'}}); Object.keys(A.CONT).forEach(k=>lg.appendChild(h('span',null,h('span',{style:{display:'inline-block',width:'12px',height:'12px',background:A.CONT[k].c,borderRadius:'3px',marginRight:'4px'}}),A.CONT[k].n))); st.appendChild(lg);
  info.appendChild(h('div',null,'Diện tích châu lục theo SGK Lịch sử và Địa lí 7. Bấm vào một nước bất kì.'));
});

/* 14. Dân số và mật độ */
reg('dan-so','Dân số, mật độ dân số Việt Nam',['6','7','9'],['6/b27','9/b1','9/b2'],'Xem số liệu dân số theo vùng (SGK Địa lí 9) và tự tính mật độ dân số.',function(st,info,ctrl){
  const T=window.DLQT_SKILLDATA.tables[0]; const s=svgBox(700,330,'Mật độ dân số các vùng'); st.appendChild(s);
  const data=T.rows.map(r=>({n:r[0],a:r[1],p:r[2],d:Math.round(r[2]*1e6/(r[1]*1e3))}));
  const mx=Math.max(...data.map(d=>d.d));
  data.forEach((d,i)=>{ const y=20+i*50, w=d.d/mx*380; s.appendChild(el('text',{x:0,y:y+20,'font-size':12},d.n.length>30?d.n.slice(0,29)+'…':d.n)); s.appendChild(el('rect',{x:240,y:y+4,width:w,height:26,fill:'#2e9b57',rx:4})); s.appendChild(el('text',{x:246+w,y:y+22,'font-size':12,'font-weight':700},d.d+' người/km²')); });
  info.appendChild(h('div',null,'Mật độ dân số = số dân : diện tích. Mật độ trong hình được tính từ số dân và diện tích năm 2024 (SGK Địa lí 9) nên có thể chênh lệch nhỏ so với số SGK công bố (ví dụ Đồng bằng sông Hồng: SGK ghi 1 034 người/km²).'));
  const p=h('input',{type:'number',class:'inp',style:{width:'130px'},value:'120000','aria-label':'Số dân'}), a=h('input',{type:'number',class:'inp',style:{width:'110px'},value:'600','aria-label':'Diện tích'}); const out=h('b');
  const up=()=>{ const v=(+p.value)/(+a.value); out.textContent= isFinite(v)? A.fmt(v,0)+' người/km²':'—'; };
  ctrl.append(h('span',null,'Tự tính: số dân '),p,h('span',null,' người, diện tích '),a,h('span',null,' km² → '),out); p.oninput=a.oninput=up; up();
});

/* 15–19. Lược đồ Việt Nam theo lớp thông tin */
const vnModel=(id,title,lessons,layers,desc,extra)=>reg(id,title,['8','9'],lessons,desc,function(st,info,ctrl){
  const st2=h('div',{style:{maxWidth:'520px',margin:'0 auto'}}); st.appendChild(st2);
  const state=Object.assign({},layers);
  const draw=()=>{ st2.innerHTML=''; st2.appendChild(A.vnMap(state,{sea:true,onRegion:(r)=>{ info.innerHTML=''; info.appendChild(h('b',null,r.n)); [['Diện tích',r.area],['Số dân',r.pop],['Gồm',r.prov],['Thế mạnh',r.strong]].forEach(([k,v])=>info.appendChild(h('div',null,h('b',null,k+': '),v))); const [g,lid]=r.ref.split('/'); info.appendChild(h('a',{href:'#/bai/'+g+'/'+lid},'→ Học bài: '+A.lesson(g,lid).title)); info.appendChild(h('div',{class:'small muted'},'Nguồn: SGK Lịch sử và Địa lí 9 (KNTT, bản cập nhật 34 tỉnh, thành phố).')); }})); };
  const opts=[['mountains','Địa hình'],['rivers','Sông ngòi'],['climate','Ranh giới khí hậu'],['extreme','Điểm cực'],['regions','Vùng kinh tế – xã hội']];
  opts.forEach(([k,n])=>{ const c=h('input',{type:'checkbox'}); c.checked=!!state[k]; c.onchange=()=>{ state[k]=c.checked; draw(); }; ctrl.appendChild(h('label',null,c,' '+n)); });
  draw(); if(extra) extra(info);
});
vnModel('vn-tu-nhien','Lược đồ tự nhiên Việt Nam',['8/b1','8/b2','8/b3','6/b26'],{mountains:true,extreme:true},'Bật/tắt các lớp: địa hình, sông, ranh giới khí hậu, điểm cực. Quần đảo Hoàng Sa, Trường Sa luôn được thể hiện.',info=>info.appendChild(h('div',null,'Địa hình đồi núi chiếm 3/4 diện tích phần đất liền; hai hướng chính: tây bắc – đông nam và vòng cung. Ngôi sao vàng: xã Đồng Lê (Quảng Trị).')));
vnModel('vn-khi-hau','Lược đồ khí hậu Việt Nam',['8/b4','8/b5','8/b7','8/b8'],{climate:true},'Ranh giới hai miền khí hậu là dãy Bạch Mã. Bật thêm lớp địa hình để giải thích sự phân hoá.',info=>info.appendChild(h('div',null,'Miền khí hậu phía Bắc: mùa đông lạnh do gió mùa Đông Bắc. Miền khí hậu phía Nam: nóng quanh năm, có mùa mưa và mùa khô rõ rệt. Bắc Trung Bộ (Quảng Trị) chịu gió Tây khô nóng đầu mùa hạ, mưa nhiều vào thu – đông.')));
vnModel('vn-song','Lược đồ sông ngòi Việt Nam',['8/b6','8/cd1','9/cd2'],{rivers:true},'Quan sát các hệ thống sông lớn và hướng chảy chính.',info=>info.appendChild(h('div',null,'Sông ngòi nước ta dày đặc (2 360 con sông dài trên 10 km), chủ yếu là sông nhỏ, chảy theo hướng tây bắc – đông nam và vòng cung; chế độ nước theo mùa. Đường sông là lược đồ minh hoạ.')));
vnModel('vn-bien-dao','Biển đảo Việt Nam',['8/b11','8/b12','8/cd2','9/b21','9/cd3'],{},'Xác định vị trí các đảo, quần đảo; Hoàng Sa thuộc thành phố Đà Nẵng, Trường Sa thuộc tỉnh Khánh Hoà.',info=>info.appendChild(h('div',null,'Vùng biển Việt Nam rộng khoảng 1 triệu km², gần 30% diện tích Biển Đông; đường bờ biển dài 3 260 km; 21 tỉnh, thành phố giáp biển (SGK).')));
vnModel('vn-vung','Các vùng kinh tế – xã hội Việt Nam',['9/b12','9/b13','9/b14','9/b16','9/b17','9/b19','9/b1','9/b2'],{regions:true},'Bấm vào vòng tròn của mỗi vùng để xem diện tích, số dân, các tỉnh, thành phố và thế mạnh (năm 2024).',info=>info.appendChild(h('div',null,'Nước ta có 6 vùng kinh tế – xã hội (theo SGK Địa lí 9 bản cập nhật). Bấm vào một vùng.')));

/* Hiển thị một mô hình */
A.renderModel = function(container, id){
  const m=A.MODELS[id]; if(!m){ container.appendChild(h('p',null,'Không tìm thấy mô hình.')); return; }
  const card=h('div',{class:'card'});
  card.appendChild(h('div',{class:'row'}, h('h2',{style:{margin:0}},m.title), h('span',{class:'spacer'}), h('button',{class:'btn sm',onclick:()=>A.fullscreen(card)},A.iconEl('full'),' Toàn màn hình')));
  card.appendChild(h('p',{class:'muted'},m.desc));
  const split=h('div',{class:'split'}); const stage=h('div',{class:'stage'}); const side=h('div'); const ctrl=h('div',{class:'ctrls'}); const info=h('div',{class:'infobox','aria-live':'polite'});
  const left=h('div',null,stage,ctrl); split.appendChild(left); side.appendChild(info);
  const rel=h('div',{class:'small',style:{marginTop:'.6rem'}},'Bài học liên quan: '); m.lessons.forEach(k=>{ const [g,lid]=k.split('/'); const L=A.lesson(g,lid); if(L) rel.appendChild(h('a',{href:'#/bai/'+g+'/'+lid,class:'chip'},'Địa lí '+g+' – '+L.title.split('.')[0])); }); side.appendChild(rel);
  split.appendChild(side); card.appendChild(split); container.appendChild(card);
  try{ m.fn(stage, info, ctrl); }catch(e){ console.error(e); info.textContent='Mô hình gặp lỗi khi hiển thị: '+e.message; }
};
})();
