/* ===== maps.js: bản đồ thế giới và lược đồ Việt Nam tương tác ===== */
(function(){
'use strict';
const A=window.APP, h=A.h, M=window.DLQT_MAPS;
const NS='http://www.w3.org/2000/svg';
function el(t,a,txt){ const e=document.createElementNS(NS,t); for(const k in a) e.setAttribute(k,a[k]); if(txt!=null) e.textContent=txt; return e; }
A.svgEl=el;

A.CONT = {
 'chau-a':{n:'Châu Á',c:'#e0a43a',area:'khoảng 44,4 triệu km² (lớn nhất)',info:'Châu lục rộng lớn nhất, đông dân nhất thế giới; thiên nhiên phân hoá đa dạng, phổ biến khí hậu gió mùa và lục địa.',ref:'7/b5'},
 'chau-au':{n:'Châu Âu',c:'#5b8fd6',area:'trên 10 triệu km²',info:'Nằm chủ yếu trong đới ôn hoà; đồng bằng chiếm phần lớn diện tích; dân số già, đô thị hoá cao.',ref:'7/b1'},
 'chau-phi':{n:'Châu Phi',c:'#d26a4b',area:'khoảng 30,3 triệu km²',info:'Phần lớn lãnh thổ nằm giữa hai chí tuyến, khí hậu nóng và khô; có hoang mạc Xa-ha-ra, sông Nin.',ref:'7/b9'},
 'chau-my':{n:'Châu Mỹ',c:'#4caf6e',area:'khoảng 42 triệu km²',info:'Nằm hoàn toàn ở nửa cầu Tây; gồm Bắc Mỹ, Trung Mỹ, Nam Mỹ; có dãy An-đét, rừng A-ma-dôn.',ref:'7/b13'},
 'chau-dai-duong':{n:'Châu Đại Dương',c:'#a26bd1',area:'lục địa Ô-xtrây-li-a gần 7,7 triệu km²',info:'Gồm lục địa Ô-xtrây-li-a và các đảo, quần đảo ở Thái Bình Dương; sinh vật độc đáo.',ref:'7/b18'},
 'chau-nam-cuc':{n:'Châu Nam Cực',c:'#9fc7d9',area:'khoảng 14 triệu km²',info:'Gần như bị băng bao phủ, lạnh và khô nhất thế giới; chỉ dùng cho mục đích hoà bình, khoa học.',ref:'7/b19'},
 'nga':{n:'Liên bang Nga (thuộc cả châu Âu và châu Á)',c:'#7fa3c9',area:'',info:'Lãnh thổ trải trên cả châu Âu (phía tây dãy U-ran) và châu Á (phía đông dãy U-ran).',ref:'7/b7'}
};

/* ---------- Bản đồ thế giới ---------- */
A.worldMap = function(opt){
  opt=opt||{}; const W=M.world;
  const svg=el('svg',{viewBox:`0 0 ${W.w} ${W.h}`,role:'img','aria-label':opt.label||'Bản đồ thế giới'});
  svg.appendChild(el('path',{d:W.sphere,fill:opt.sea||'#cfe8f6',stroke:'#8fbfdc'}));
  if(opt.grat!==false) svg.appendChild(el('path',{d:W.grat,fill:'none',stroke:'#ffffff','stroke-width':.5,opacity:.7}));
  const gC=el('g',{}); svg.appendChild(gC);
  W.countries.forEach(c=>{
    const col = opt.colorBy ? opt.colorBy(c) : (A.CONT[c.k]||{}).c || '#ccc';
    const p=el('path',{d:c.d,fill:col,class:'country','data-k':c.k||'','data-n':c.n});
    const t=el('title',{},c.n); p.appendChild(t);
    if(opt.onClick) p.addEventListener('click',()=>opt.onClick(c,p));
    gC.appendChild(p);
  });
  if(opt.lines){ const L=W.lines; const add=(d,col,dash,name)=>{ const p=el('path',{d,fill:'none',stroke:col,'stroke-width':1.3,'stroke-dasharray':dash||'',opacity:.95}); p.appendChild(el('title',{},name)); svg.appendChild(p); };
    add(L.equator,'#d93b3b','','Xích đạo (0°)'); add(L.tropN,'#e08a1e','6 4','Chí tuyến Bắc (23°27\'B)'); add(L.tropS,'#e08a1e','6 4','Chí tuyến Nam (23°27\'N)');
    add(L.arcN,'#3a7bd5','3 4','Vòng cực Bắc (66°33\'B)'); add(L.arcS,'#3a7bd5','3 4','Vòng cực Nam (66°33\'N)'); add(L.prime,'#555','2 3','Kinh tuyến gốc (0°)'); }
  // Quần đảo Hoàng Sa, Trường Sa của Việt Nam
  const I=W.vnIslands; const vg=el('g',{}); [['hs','QĐ. Hoàng Sa (Việt Nam)'],['ts','QĐ. Trường Sa (Việt Nam)']].forEach(([k,n])=>{ const p=I[k]; const c=el('circle',{cx:p[0],cy:p[1],r:2.2,fill:(A.CONT['chau-a']||{}).c,stroke:'#a33','stroke-width':.6}); c.appendChild(el('title',{},n)); vg.appendChild(c); }); svg.appendChild(vg);
  if(opt.labels){ [['Thái Bình Dương',[0.06,0.47]],['Thái Bình Dương',[0.9,0.55]],['Đại Tây Dương',[0.38,0.5]],['Ấn Độ Dương',[0.66,0.68]],['Bắc Băng Dương',[0.5,0.07]]].forEach(([n,[x,y]])=>svg.appendChild(el('text',{x:x*W.w,y:y*W.h,class:'maplabel','text-anchor':'middle','font-style':'italic',fill:'#2a6f97'},n))); }
  return svg;
};

/* ---------- Lược đồ Việt Nam ---------- */
const VP=M.vn.proj;
A.vnXY = (lat,lon)=>{ const l=lon*Math.PI/180, p=lat*Math.PI/180; return [VP.translate[0]+VP.scale*l, VP.translate[1]-VP.scale*Math.log(Math.tan(Math.PI/4+p/2))]; };
A.VN = {
 cities:[['Hà Nội',21.03,105.85,'cap'],['Hải Phòng',20.86,106.68],['Huế',16.46,107.59],['Đà Nẵng',16.05,108.2],['TP. Hồ Chí Minh',10.78,106.7],['Cần Thơ',10.03,105.78],['Đồng Hới',17.47,106.6],['Đông Hà',16.82,107.1],['Vinh',18.68,105.69],['Nha Trang',12.24,109.19],['Đà Lạt',11.94,108.44],['Buôn Ma Thuột',12.67,108.04],['Lào Cai',22.48,103.97],['Thái Nguyên',21.59,105.84],['Thanh Hoá',19.81,105.78],['Quy Nhơn',13.78,109.22],['Cà Mau',9.18,105.15]],
 local:['Đồng Lê (Quảng Trị)',17.88,106.03],
 mountains:[['Dãy Hoàng Liên Sơn',[[22.9,103.4],[22.3,103.85],[21.8,104.4]]],['Dãy Trường Sơn Bắc',[[19.6,104.4],[18.4,105.5],[17.2,106.5],[16.3,107.4]]],['Dãy Trường Sơn Nam',[[15.8,107.6],[14.6,108.1],[13.0,108.5],[11.8,108.2],[11.3,107.5]]],['Dãy Hoành Sơn',[[18.0,106.2],[17.95,106.5]]],['Dãy Bạch Mã',[[16.2,107.5],[16.2,108.15]]],['Cánh cung Đông Bắc',[[22.6,105.6],[22.0,106.3],[21.4,106.9]]]],
 peaks:[['Phan-xi-păng 3 143 m',22.30,103.78]],
 plateaus:[['CN. Kon Tum',14.4,108.0],['CN. Pleiku',13.95,108.0],['CN. Đắk Lắk',12.75,108.2],['CN. Lâm Viên',12.0,108.55],['CN. Mộc Châu',20.85,104.65]],
 rivers:[['Sông Hồng',[[22.55,103.9],[21.7,104.9],[21.25,105.4],[21.03,105.85],[20.6,106.2],[20.25,106.6]]],['Sông Đà',[[22.4,102.6],[21.8,103.3],[21.3,104.3],[20.85,105.3],[21.2,105.4]]],['Sông Mã',[[20.9,104.1],[20.3,105.0],[19.8,105.75]]],['Sông Cả',[[19.3,104.4],[18.85,105.1],[18.75,105.75]]],['Sông Gianh',[[17.95,105.75],[17.85,106.1],[17.75,106.3],[17.7,106.47]]],['Sông Thạch Hãn',[[16.55,106.85],[16.75,107.15],[16.9,107.18]]],['Sông Thu Bồn',[[15.2,107.8],[15.7,108.0],[15.88,108.35]]],['Sông Đồng Nai',[[11.95,107.7],[11.3,107.1],[10.95,106.85],[10.6,106.8],[10.35,106.95]]],['Sông Tiền (Mê Công)',[[10.95,105.1],[10.5,105.6],[10.25,106.0],[9.9,106.5],[9.75,106.6]]],['Sông Hậu',[[10.7,105.1],[10.03,105.78],[9.55,106.3]]]],
 islands:[['Đảo Cồn Cỏ',17.16,107.34],['Đảo Bạch Long Vĩ',20.13,107.73],['Côn Đảo',8.68,106.6],['Đảo Phú Quốc',10.25,103.95],['Đảo Lý Sơn',15.38,109.12]],
 archipelagos:[['QĐ. Hoàng Sa (TP. Đà Nẵng)',[[16.98,112.27],[16.83,112.34],[16.53,111.6],[16.45,111.7],[16.67,111.78],[16.2,111.75],[16.57,112.0],[15.78,111.2]]],['QĐ. Trường Sa (tỉnh Khánh Hoà)',[[11.43,114.33],[10.38,114.36],[9.9,114.5],[8.64,111.92],[10.18,114.4],[8.85,112.84],[9.7,113.0],[11.05,114.28],[7.9,113.8],[10.72,115.8],[9.0,114.0]]]],
 extreme:[['Cực Bắc: xã Lũng Cú (Tuyên Quang)',23.39,105.32],['Cực Nam: Đất Mũi (Cà Mau)',8.56,104.79],['Cực Tây: A Pa Chải (Điện Biên)',22.4,102.14],['Cực Đông: Vạn Thạnh (Khánh Hoà)',12.65,109.45]],
 regions:[
  {id:'tdmn',n:'Trung du và miền núi phía Bắc',c:'#7fb77e',lat:21.9,lon:104.6,area:'92,5 nghìn km²',pop:'12,6 triệu người (2024)',prov:'Cao Bằng, Lạng Sơn, Tuyên Quang, Lào Cai, Thái Nguyên, Phú Thọ, Điện Biên, Lai Châu, Sơn La',strong:'Khai khoáng, thuỷ điện, cây công nghiệp – dược liệu, chăn nuôi gia súc lớn, lâm nghiệp, du lịch',ref:'9/b12'},
  {id:'dbsh',n:'Đồng bằng sông Hồng',c:'#f2b84b',lat:20.9,lon:106.3,area:'23,94 nghìn km²',pop:'24,75 triệu người (2024)',prov:'Hà Nội, Hải Phòng, Bắc Ninh, Quảng Ninh, Hưng Yên, Ninh Bình',strong:'Công nghiệp, dịch vụ, lúa và cây vụ đông; mật độ dân số cao nhất (1 034 người/km²)',ref:'9/b13'},
  {id:'btb',n:'Bắc Trung Bộ',c:'#e5735b',lat:18.3,lon:105.6,area:'51,2 nghìn km²',pop:'11,3 triệu người (2024)',prov:'Thanh Hoá, Nghệ An, Hà Tĩnh, Quảng Trị, TP. Huế',strong:'Nông – lâm – thuỷ sản, năng lượng tái tạo, du lịch (Huế, Phong Nha – Kẻ Bàng), giao thông',ref:'9/b14'},
  {id:'dhnt',n:'Duyên hải Nam Trung Bộ và Tây Nguyên',c:'#5aa6d6',lat:13.6,lon:108.4,area:'99,2 nghìn km² (lớn nhất)',pop:'15,9 triệu người (2024)',prov:'TP. Đà Nẵng, Quảng Ngãi, Gia Lai, Đắk Lắk, Khánh Hoà, Lâm Đồng',strong:'Kinh tế biển, cây công nghiệp lâu năm (cà phê), thuỷ điện, du lịch',ref:'9/b16'},
  {id:'dnb',n:'Đông Nam Bộ',c:'#a07fd0',lat:11.2,lon:106.9,area:'hơn 28,0 nghìn km²',pop:'gần 21,0 triệu người (2024)',prov:'TP. Hồ Chí Minh, Đồng Nai, Tây Ninh',strong:'Công nghiệp, dịch vụ, cây công nghiệp lâu năm; GRDP lớn nhất (31,5% GDP)',ref:'9/b17'},
  {id:'dbscl',n:'Đồng bằng sông Cửu Long',c:'#45b38f',lat:9.9,lon:105.5,area:'36,4 nghìn km²',pop:'15,8 triệu người (2024)',prov:'TP. Cần Thơ, Vĩnh Long, Đồng Tháp, An Giang, Cà Mau',strong:'Lúa (gần 50% sản lượng cả nước), thuỷ sản (trên 50%), cây ăn quả, du lịch sông nước',ref:'9/b19'}]
};
A.vnMap = function(layers, opt){
  opt=opt||{}; const V=M.vn; layers=layers||{};
  const svg=el('svg',{viewBox:`0 0 ${V.w} ${V.h}`,role:'img','aria-label':'Lược đồ Việt Nam'});
  svg.appendChild(el('rect',{x:0,y:0,width:V.w,height:V.h,fill:'#cfe8f6'}));
  V.neigh.forEach(n=>svg.appendChild(el('path',{d:n.d,fill:'#eee6d8',stroke:'#b9ad97','stroke-width':.6})));
  const land=el('path',{d:V.vn,fill:opt.landFill||'#f6e7b4',stroke:'#9b7b2f','stroke-width':1}); svg.appendChild(land);
  const P=(lat,lon)=>A.vnXY(lat,lon);
  const label=(x,y,t,o)=>{ o=o||{}; const e=el('text',Object.assign({x,y,class:'maplabel'},o.attr||{}),t); svg.appendChild(e); return e; };
  if(layers.regions){ A.VN.regions.forEach(r=>{ const [x,y]=P(r.lat,r.lon); const c=el('circle',{cx:x,cy:y,r:opt.big?26:20,fill:r.c,opacity:.85,stroke:'#fff','stroke-width':2,style:'cursor:pointer','data-id':r.id}); c.appendChild(el('title',{},r.n)); if(opt.onRegion) c.addEventListener('click',()=>opt.onRegion(r,c)); svg.appendChild(c); label(x,y+(opt.big?40:34),r.n,{attr:{'text-anchor':'middle','font-weight':'700'}}); }); }
  if(layers.climate){ const [x1,y1]=P(16.2,104.5),[x2,y2]=P(16.2,108.6); svg.appendChild(el('line',{x1,y1,x2,y2,stroke:'#d93b3b','stroke-width':2,'stroke-dasharray':'8 5'})); label(x2-120,y1-30,'Miền khí hậu phía Bắc',{attr:{fill:'#1d4f91','font-weight':'700'}}); label(x2-120,y1+40,'Miền khí hậu phía Nam',{attr:{fill:'#a33','font-weight':'700'}}); label(x1+10,y1-8,'Dãy Bạch Mã (ranh giới)',{attr:{fill:'#d93b3b'}}); }
  if(layers.mountains){ A.VN.mountains.forEach(([n,pts])=>{ const d='M'+pts.map(p=>P(p[0],p[1]).join(',')).join(' L'); svg.appendChild(el('path',{d,fill:'none',stroke:'#8b5a2b','stroke-width':5,'stroke-linecap':'round',opacity:.55})); const m=P(pts[0][0],pts[0][1]); label(m[0]+6,m[1]-4,n,{attr:{fill:'#6b3f16'}}); });
    A.VN.peaks.forEach(([n,la,lo])=>{ const [x,y]=P(la,lo); svg.appendChild(el('path',{d:`M${x},${y-8} L${x-7},${y+5} L${x+7},${y+5}Z`,fill:'#6b3f16'})); label(x+9,y+4,n); });
    A.VN.plateaus.forEach(([n,la,lo])=>{ const [x,y]=P(la,lo); svg.appendChild(el('ellipse',{cx:x,cy:y,rx:16,ry:10,fill:'#c98a4b',opacity:.45})); label(x+18,y+4,n); }); }
  if(layers.rivers){ A.VN.rivers.forEach(([n,pts])=>{ const d='M'+pts.map(p=>P(p[0],p[1]).join(',')).join(' L'); const p=el('path',{d,fill:'none',stroke:'#1e7fd0','stroke-width':2.6,'stroke-linejoin':'round'}); p.appendChild(el('title',{},n)); svg.appendChild(p); const m=P(pts[Math.floor(pts.length/2)][0],pts[Math.floor(pts.length/2)][1]); label(m[0]+5,m[1]+12,n,{attr:{fill:'#155a96','font-style':'italic'}}); }); }
  if(layers.extreme){ A.VN.extreme.forEach(([n,la,lo])=>{ const [x,y]=P(la,lo); svg.appendChild(el('circle',{cx:x,cy:y,r:5,fill:'#d93b3b'})); label(x+(lo>108?-200:8),y+(la<9?-8:4),n,{attr:{fill:'#a32020','font-weight':'700'}}); }); }
  if(layers.cities!==false){ A.VN.cities.forEach(([n,la,lo,t])=>{ const [x,y]=P(la,lo); const c=el('circle',{cx:x,cy:y,r:t==='cap'?5:3.2,fill:t==='cap'?'#d93b3b':'#15324a','data-n':n}); c.appendChild(el('title',{},n)); if(opt.onPlace) { c.setAttribute('style','cursor:pointer'); c.addEventListener('click',()=>opt.onPlace(n,c)); } svg.appendChild(c); if(!opt.hideNames) label(x+6,y+4,n); });
    const [lx,ly]=P(A.VN.local[1],A.VN.local[2]); svg.appendChild(el('path',{d:`M${lx},${ly-7} l2,5 h5 l-4,3 l2,5 l-5,-3 l-5,3 l2,-5 l-4,-3 h5z`,fill:'#f4b942',stroke:'#7a5400'})); if(!opt.hideNames) label(lx-96,ly-8,A.VN.local[0],{attr:{fill:'#7a5400','font-weight':'700'}}); }
  // Biển đảo: luôn thể hiện Hoàng Sa, Trường Sa
  A.VN.islands.forEach(([n,la,lo])=>{ const [x,y]=P(la,lo); const c=el('circle',{cx:x,cy:y,r:3,fill:'#f6e7b4',stroke:'#9b7b2f'}); c.appendChild(el('title',{},n)); if(opt.onPlace){ c.setAttribute('style','cursor:pointer'); c.addEventListener('click',()=>opt.onPlace(n,c)); } svg.appendChild(c); if(layers.sea && !opt.hideNames) label(x+5,y-4,n); });
  A.VN.archipelagos.forEach(([n,pts])=>{ const g=el('g',{'data-n':n}); pts.forEach(p=>{ const [x,y]=P(p[0],p[1]); g.appendChild(el('circle',{cx:x,cy:y,r:2.4,fill:'#f6e7b4',stroke:'#9b7b2f'})); }); const c=P(pts[0][0],pts[0][1]); g.appendChild(el('title',{},n)); if(opt.onPlace){ g.setAttribute('style','cursor:pointer'); g.addEventListener('click',()=>opt.onPlace(n,g)); const b=pts.map(p=>P(p[0],p[1])); const xs=b.map(v=>v[0]), ys=b.map(v=>v[1]); g.insertBefore(el('rect',{x:Math.min(...xs)-8,y:Math.min(...ys)-8,width:Math.max(...xs)-Math.min(...xs)+16,height:Math.max(...ys)-Math.min(...ys)+16,fill:'transparent'}),g.firstChild); } svg.appendChild(g); if(!opt.hideNames) label(c[0]-60,c[1]-12,n,{attr:{'font-weight':'700',fill:'#a32020'}}); });
  label(V.w*0.78,V.h*0.45,'BIỂN ĐÔNG',{attr:{'font-size':'16','font-weight':'700',fill:'#2a6f97','letter-spacing':'2','text-anchor':'middle'}});
  if(layers.sea){ label(P(19.6,107.3)[0],P(19.6,107.3)[1],'Vịnh Bắc Bộ',{attr:{'font-style':'italic',fill:'#2a6f97'}}); label(P(9.8,103.0)[0],P(9.8,103.0)[1],'Vịnh Thái Lan',{attr:{'font-style':'italic',fill:'#2a6f97'}}); }
  label(10,V.h-12,'Lược đồ minh hoạ (không dùng để đo đạc chính xác). Nền: Natural Earth.',{attr:{'font-size':'10',fill:'#5b7186'}});
  return svg;
};

/* ---------- Câu hỏi xác định vị trí trên bản đồ ---------- */
A.mapQuestions = function(g){
  const qs=[]; g=String(g);
  if(g==='6'||g==='7'){
    Object.keys(A.CONT).filter(k=>k!=='nga').forEach(k=>qs.push({id:'map-w-'+k,type:'map',map:'world',target:{k},lv:'NB',q:'Hãy nhấp chuột vào '+A.CONT[k].n+' trên bản đồ.',g,l:(A.CONT[k].ref||'').split('/')[0]===g?A.CONT[k].ref.split('/')[1]:null}));
    if(g==='7') [['Việt Nam','b7'],['Trung Quốc','b7'],['Ấn Độ','b7'],['Hoa Kỳ','b15'],['Bra-xin','b17'],['Ô-xtrây-li-a','b18'],['Ai Cập','b10'],['Cộng hoà Nam Phi','b12'],['Pháp','b4'],['Đức','b4'],['Nhật Bản','b7'],['A-rập Xê-út','b7']].forEach(([n,l])=>qs.push({id:'map-c-'+A.fold(n).replace(/ /g,'-'),type:'map',map:'world',target:{n},lv:'TH',q:'Hãy nhấp chuột vào lãnh thổ '+n+' trên bản đồ.',g,l}));
  } else {
    const places=[['Hà Nội','b1'],['TP. Hồ Chí Minh','b1'],['Đà Nẵng','b1'],['Huế','b1'],['Cần Thơ','b1'],['Đồng Hới','b1'],['Đảo Cồn Cỏ','b11'],['Đảo Phú Quốc','b11'],['QĐ. Hoàng Sa (TP. Đà Nẵng)','b11'],['QĐ. Trường Sa (tỉnh Khánh Hoà)','b11'],['Côn Đảo','b11']];
    if(g==='8') places.forEach(([n,l])=>qs.push({id:'map-vn-'+A.fold(n).replace(/ /g,'-'),type:'map',map:'vn',target:{n},lv:'NB',q:'Hãy nhấp chuột vào vị trí: '+n+'.',g,l}));
    if(g==='9') A.VN.regions.forEach(r=>qs.push({id:'map-vung-'+r.id,type:'map',map:'vnreg',target:{id:r.id},lv:'NB',q:'Hãy nhấp vào vùng '+r.n+' trên lược đồ.',g,l:r.ref.split('/')[1]}));
  }
  return qs;
};
A.renderMapQuestion = function(box, q, finish){
  const st=h('div',{class:'stage',style:{maxWidth:q.map==='world'?'900px':'460px'}}); let done=false;
  const judge=(ok, name, node)=>{ if(done) return; done=true; if(node){ node.setAttribute('stroke','#000'); node.setAttribute('stroke-width','2'); } finish(ok,{msg: ok?'':'Em đã chọn: '+name+'.', correctText:q.q}); };
  let svg;
  if(q.map==='world') svg=A.worldMap({colorBy:()=> '#d9cfb8', onClick:(c,p)=>{ const ok = q.target.k ? (c.k===q.target.k) : (c.n===q.target.n); p.setAttribute('fill', ok?'#2e9b57':'#e0644f'); judge(ok, c.n+(c.k&&A.CONT[c.k]?' ('+A.CONT[c.k].n+')':''), p); }});
  else if(q.map==='vn') svg=A.vnMap({},{hideNames:true,onPlace:(n,node)=>{ const ok=n===q.target.n; node.setAttribute('fill',ok?'#2e9b57':'#e0644f'); judge(ok,n,node); }});
  else svg=A.vnMap({regions:true,cities:false},{hideNames:false,big:true,onRegion:(r,c)=>{ const ok=r.id===q.target.id; c.setAttribute('fill',ok?'#2e9b57':'#e0644f'); judge(ok,r.n,c); }});
  if(q.map==='vnreg'){ svg.querySelectorAll('text.maplabel').forEach(t=>{ if(A.VN.regions.find(r=>r.n===t.textContent)) t.remove(); }); }
  st.appendChild(svg); box.appendChild(st);
};
})();
