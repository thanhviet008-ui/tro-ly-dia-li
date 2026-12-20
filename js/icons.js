/* Biểu tượng SVG nội tuyến (vẽ riêng cho phần mềm) và linh vật "Cầu Cầu" */
(function(){
const A=window.APP;
const P={
 home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
 book:'<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-5a3 3 0 0 0-3 3"/><path d="M20 4v14h-6"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
 bulb:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
 steps:'<path d="M4 20h4v-4h4v-4h4V8h4"/>',
 mind:'<circle cx="12" cy="12" r="3"/><circle cx="4" cy="5" r="2"/><circle cx="20" cy="5" r="2"/><circle cx="4" cy="19" r="2"/><circle cx="20" cy="19" r="2"/><path d="M6 6l4 4M18 6l-4 4M6 18l4-4M18 18l-4-4"/>',
 map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
 tool:'<path d="M14 6a4 4 0 0 0 5 5l-9 9-3-3 9-9"/><path d="M4 20l3-3"/>',
 check:'<path d="M4 12l5 5L20 6"/>',
 quiz:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
 star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
 chart:'<path d="M4 20V4M4 20h16"/><rect x="7" y="12" width="3" height="6"/><rect x="12" y="8" width="3" height="10"/><rect x="17" y="5" width="3" height="13"/>',
 teacher:'<circle cx="9" cy="7" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M15 4h6v8h-4"/>',
 search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
 moon:'<path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
 full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
 print:'<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
 dl:'<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 20h16"/>',
 play:'<path d="M7 4l13 8-13 8z"/>',
 note:'<path d="M5 3h10l4 4v14H5z"/><path d="M15 3v4h4M8 12h8M8 16h6"/>',
 text:'<path d="M4 7V5h16v2M12 5v14M9 19h6"/>'
};
A.icon = (n, extra) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" '+(extra||'')+'>'+(P[n]||P.globe)+'</svg>';
A.iconEl = n => { const s=document.createElement('span'); s.innerHTML=A.icon(n); return s.firstChild; };

/* Linh vật: quả Địa Cầu đội mũ thám hiểm */
A.mascot = function(mood){
  const mouth = mood==='think' ? '<path d="M88 132 q12 -4 24 0" stroke="#15324a" stroke-width="4" fill="none" stroke-linecap="round"/>'
             : '<path d="M84 126 q16 16 32 0" stroke="#15324a" stroke-width="4" fill="#fff" stroke-linecap="round"/>';
  return '<svg viewBox="0 0 200 220" role="img" aria-label="Linh vật Cầu Cầu">'+
  '<ellipse cx="100" cy="208" rx="54" ry="8" fill="#000" opacity=".12"/>'+
  '<circle cx="100" cy="118" r="70" fill="#2f9fd6"/>'+
  '<path d="M52 92 q14 -22 40 -18 q10 10 -2 22 q-14 4 -12 18 q-10 16 -26 6 q-6 -16 0 -28z" fill="#4cc274"/>'+
  '<path d="M118 70 q26 -2 36 22 q-12 4 -20 -2 q-6 12 -18 6 q-4 -14 2 -26z" fill="#4cc274"/>'+
  '<path d="M112 150 q20 -6 30 8 q-6 22 -26 24 q-14 -14 -4 -32z" fill="#4cc274"/>'+
  '<circle cx="100" cy="118" r="70" fill="none" stroke="#0b6fa4" stroke-width="4"/>'+
  '<ellipse cx="78" cy="108" rx="11" ry="13" fill="#fff"/><ellipse cx="122" cy="108" rx="11" ry="13" fill="#fff"/>'+
  '<circle cx="80" cy="111" r="6" fill="#15324a"/><circle cx="120" cy="111" r="6" fill="#15324a"/>'+
  '<circle cx="82" cy="108" r="2" fill="#fff"/><circle cx="122" cy="108" r="2" fill="#fff"/>'+
  '<circle cx="64" cy="128" r="7" fill="#ff9e9e" opacity=".55"/><circle cx="136" cy="128" r="7" fill="#ff9e9e" opacity=".55"/>'+ mouth +
  '<path d="M44 62 q56 -34 112 0 l-6 8 q-50 -22 -100 0z" fill="#d9a441"/>'+
  '<path d="M60 58 q40 -46 80 0 q-40 -10 -80 0z" fill="#e8b954"/>'+
  '<rect x="60" y="52" width="80" height="7" rx="3" fill="#a06a1c"/>'+
  '<path d="M170 96 l14 -8 M172 110 l16 0" stroke="#f4b942" stroke-width="4" stroke-linecap="round"/>'+
  '</svg>';
};
A.logo = function(){
  return '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#fff"/><circle cx="24" cy="24" r="18" fill="#2f9fd6"/>'+
   '<path d="M12 20q5-8 13-6q3 4-1 7q-5 1-4 6q-4 5-8 2q-2-5 0-9z" fill="#4cc274"/><path d="M28 13q9 0 12 8q-5 1-7-1q-2 4-6 2q-1-5 1-9z" fill="#4cc274"/>'+
   '<path d="M27 31q7-2 10 3q-2 7-9 8q-5-5-1-11z" fill="#4cc274"/><path d="M6 24h36M24 6v36" stroke="#fff" stroke-opacity=".35"/></svg>';
};
})();
