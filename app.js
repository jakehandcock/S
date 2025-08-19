const $=q=>document.querySelector(q);const $$=q=>Array.from(document.querySelectorAll(q));
// Nav
$$('.nav-btn').forEach(b=>b.onclick=()=>{$$('.view').forEach(v=>v.classList.remove('active'));$('#view-'+b.dataset.view).classList.add('active');});
// Tabs
$$('.tab').forEach(t=>t.onclick=()=>{$$('.tab').forEach(x=>x.classList.remove('active'));$$('.pane').forEach(x=>x.classList.remove('active'));t.classList.add('active');$('#pane-'+t.dataset.tab).classList.add('active');});

const mm=v=>Math.max(0,Math.round(Number(v)||0));
const profFirst=p=>parseInt(String(p).split('x')[0])||0;

// pattern
let sequence=['65x16','38x16'];
function renderSeq(){const host=$('#seq');host.innerHTML=''; if(sequence.length===0){host.innerHTML='<span style="color:#777">(empty)</span>';return;} sequence.forEach((s,i)=>{const span=document.createElement('span');span.className='chip';span.textContent=s+' ';const x=document.createElement('a');x.textContent='×';x.href='javascript:void(0)';x.onclick=()=>{sequence.splice(i,1);renderSeq();build();};span.appendChild(x);host.appendChild(span);});}
renderSeq();
$('#add65').onclick=()=>{sequence.push('65x16');renderSeq();build();};
$('#add38').onclick=()=>{sequence.push('38x16');renderSeq();build();};
$('#add50').onclick=()=>{sequence.push('50x10');renderSeq();build();};
$('#clearSeq').onclick=()=>{sequence=[];renderSeq();build();};
$('#presetAlt').onclick=()=>{sequence=['65x16','38x16'];renderSeq();build();};

// finish
const finishSel=$('#finish');
finishSel.addEventListener('change',()=>{ if(finishSel.value.startsWith('custom')) $('#customHexWrap').classList.remove('hidden'); else $('#customHexWrap').classList.add('hidden'); build();});

function build(){
  const W=mm($('#width').value), H=mm($('#height').value);
  const frameProfile=$('#frameProfile').value;
  const corner=$('#corner').value;
  const clearance=mm($('#clearance').value);
  const mount=$('#mount').value;
  const orientation=$('#orientation').value;
  const gap=mm($('#gap').value);
  const bracketAllowance=mm($('#bracketAllowance')?.value||6);
  const ffOverhang=mm($('#ffOverhang')?.value||6);
  const [hex,name]=finishSel.value.startsWith('custom')? [($('#customHex').value||'#888'), 'Custom']:finishSel.value.split('|');

  $('#finishChip').textContent='Finish: '+(name||'Custom');
  $('#finishChip2').textContent=$('#finishChip').textContent;
  $('#finishChip3').textContent=$('#finishChip').textContent;

  const frameEdge=profFirst(frameProfile)||40;
  const innerW=Math.max(0, W-2*frameEdge - clearance);
  const innerH=Math.max(0, H-2*frameEdge - clearance);

  const vw=Math.max(W+60,520), vh=Math.max(H+60,320);
  const scale=Math.min(1,760/Math.max(vw,vh));
  const ox=30, oy=30;
  let svg=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${vw} ${vh}' width='${vw*scale}' height='${vh*scale}' style='background:#fff'>`;
  svg+=`<rect x='${ox}' y='${oy}' width='${W}' height='${H}' fill='none' stroke='#222' stroke-width='2'/>`;
  svg+=`<rect x='${ox+frameEdge+clearance/2}' y='${oy+frameEdge+clearance/2}' width='${innerW}' height='${innerH}' fill='white' stroke='#bbb'/>`;

  const extraSpan=(mount==='in-frame')?0:ffOverhang;
  const spanPlus=(mount==='in-frame')?0:(ffOverhang*2);
  const installNote=(mount==='in-frame'?'in-frame':`face-fixed (+${ffOverhang} overhang, ${bracketAllowance} bracket)`);

  const cuts=[];
  cuts.push({part:'Stile (left)', profile:frameProfile, qty:1, length:H, note: corner==='mitre'?'45° mitre':'square cut'});
  cuts.push({part:'Stile (right)', profile:frameProfile, qty:1, length:H, note: corner==='mitre'?'45° mitre':'square cut'});
  cuts.push({part:'Rail (top)', profile:frameProfile, qty:1, length:W, note: corner==='mitre'?'45° mitre':'square cut'});
  cuts.push({part:'Rail (bottom)', profile:frameProfile, qty:1, length:W, note: corner==='mitre'?'45° mitre':'square cut'});

  if(sequence.length && innerW>0 && innerH>0){
    if(orientation==='horizontal'){
      let y=oy+frameEdge+clearance/2 - (mount==='face-fixed-rear'?extraSpan:0);
      let idx=0; const limit=oy+frameEdge+clearance/2+innerH + (mount==='face-fixed-front'?extraSpan:0);
      while(y<limit){
        const prof=sequence[idx%sequence.length]; const size=profFirst(prof)||20;
        const yDraw=Math.max(oy+frameEdge+clearance/2, y);
        const hDraw=Math.min(size, oy+frameEdge+clearance/2+innerH - yDraw);
        if(hDraw>0){
          svg+=`<rect x='${ox+frameEdge+clearance/2 - (mount==='face-fixed-front'?extraSpan:0)}' y='${yDraw}' width='${innerW + spanPlus}' height='${hDraw}' fill='${hex}'/>`;
          const cutLen=Math.round(innerW + (mount==='in-frame'?0:spanPlus) - (mount==='in-frame'?0:bracketAllowance*2));
          cuts.push({part:'Slat', profile:prof, qty:1, length:cutLen, note:installNote});
        }
        y += size + gap; idx++;
      }
    } else {
      let x=ox+frameEdge+clearance/2 - (mount==='face-fixed-rear'?extraSpan:0);
      let idx=0; const limit=ox+frameEdge+clearance/2+innerW + (mount==='face-fixed-front'?extraSpan:0);
      while(x<limit){
        const prof=sequence[idx%sequence.length]; const size=profFirst(prof)||20;
        const xDraw=Math.max(ox+frameEdge+clearance/2, x);
        const wDraw=Math.min(size, ox+frameEdge+clearance/2+innerW - xDraw);
        if(wDraw>0){
          svg+=`<rect x='${xDraw}' y='${oy+frameEdge+clearance/2 - (mount==='face-fixed-front'?extraSpan:0)}' width='${wDraw}' height='${innerH + spanPlus}' fill='${hex}'/>`;
          const cutLen=Math.round(innerH + (mount==='in-frame'?0:spanPlus) - (mount==='in-frame'?0:bracketAllowance*2));
          cuts.push({part:'Slat', profile:prof, qty:1, length:cutLen, note:installNote});
        }
        x += size + gap; idx++;
      }
    }
  }
  svg+='</svg>';
  $('#host2d').innerHTML=svg;

  // 3D
  const ctx=$('#preview3d').getContext('2d'); ctx.clearRect(0,0,720,440);
  const sx=100, sy=90, d=24; ctx.strokeStyle='#222';
  ctx.strokeRect(sx,sy,W/2,H/2); ctx.strokeRect(sx+d,sy+d,W/2,H/2);
  ctx.beginPath();
  ctx.moveTo(sx,sy); ctx.lineTo(sx+d,sy+d);
  ctx.moveTo(sx+W/2,sy); ctx.lineTo(sx+W/2+d,sy+d);
  ctx.moveTo(sx,sy+H/2); ctx.lineTo(sx+d,sy+H/2+d);
  ctx.moveTo(sx+W/2,sy+H/2); ctx.lineTo(sx+W/2+d,sy+H/2+d);
  ctx.stroke();

  // table
  const tbody=$('#cutTable tbody'); tbody.innerHTML='';
  cuts.forEach(c=>{const tr=document.createElement('tr'); tr.innerHTML=`<td>${c.part}</td><td>${c.profile}</td><td>${c.qty}</td><td>${c.length}</td><td>${c.note||''}</td>`; tbody.appendChild(tr);});

  return {cuts,meta:{W,H,frameProfile,corner,finish:name||'Custom'}};
}

// CSV
function downloadCSV(){ const {cuts}=build();
  const rows=[['Part','Profile','Qty','Length (mm)','Note']].concat(cuts.map(c=>[c.part,c.profile,c.qty,c.length,c.note||'']));
  const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob=new Blob([csv],{type:'text/csv'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='cut_list.csv'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),0);
}

// PDF
async function downloadPDF(){
  const { jsPDF } = window.jspdf; const doc=new jsPDF();
  const name=$('#projectName').value||'Project'; const job=$('#jobNumber').value||'';
  const {cuts,meta}=build();
  doc.setFontSize(14); doc.text('Aliweld Fabrications – Custom Gate Builder',10,12);
  doc.setFontSize(11);
  doc.text('Project: '+name+(job?('    Job # '+job):''),10,20);
  doc.text('Frame: '+meta.W+' × '+meta.H+' mm   Profile: '+meta.frameProfile+'   Corner: '+meta.corner,10,28);
  doc.text('Finish: '+meta.finish,10,36);
  let y=48; doc.setFontSize(10); doc.text('Cut List',10,y); y+=6;
  doc.text('Part',10,y); doc.text('Profile',60,y); doc.text('Qty',100,y); doc.text('Length (mm)',118,y); doc.text('Note',160,y);
  y+=4; doc.line(10,y,200,y); y+=6;
  for(const c of cuts){ if(y>280){doc.addPage(); y=20;} doc.text(String(c.part),10,y); doc.text(String(c.profile),60,y); doc.text(String(c.qty),100,y); doc.text(String(c.length),118,y); doc.text(String(c.note||''),160,y); y+=6; }
  doc.save((name.replace(/\s+/g,'_')||'gate')+'_customer_sheet.pdf');
}

// Save/Load + Recents
function getRecents(){ try{return JSON.parse(localStorage.getItem('aliweld.recents')||'[]');}catch{return[];} }
function setRecents(l){ localStorage.setItem('aliweld.recents', JSON.stringify(l.slice(0,30))); }
function addRecent(p){ const list=getRecents(); const entry={ id:p.projectId||crypto.randomUUID(), name:p.projectName||'Untitled', modifiedAt:new Date().toISOString(), tags:p.tags||[], notes:p.notes||'', size:(p.frame?.width||0)+'×'+(p.frame?.height||0)}; const i=list.findIndex(x=>x.name===entry.name && x.size===entry.size); if(i>=0) list.splice(i,1); list.unshift(entry); setRecents(list); renderRecents(); }
function renderRecents(filter=''){ const ul=$('#recentList'); ul.innerHTML=''; const list=getRecents().filter(x=> (x.name+' '+(x.tags||[]).join(' ')+' '+(x.notes||'')).toLowerCase().includes(filter.toLowerCase())); if(list.length===0){ ul.innerHTML='<li class="card">No recents yet.</li>'; return;} for(const x of list){ const li=document.createElement('li'); li.className='card'; li.innerHTML=`<h4>${x.name}</h4><div><strong>Size:</strong> ${x.size}</div><div><strong>Tags:</strong> ${(x.tags||[]).join(', ')||'–'}</div><div><strong>Updated:</strong> ${new Date(x.modifiedAt).toLocaleString()}</div>`; ul.appendChild(li);} }
$('#search').addEventListener('input', e=>renderRecents(e.target.value));
$('#clearRecent').onclick=()=>{localStorage.removeItem('aliweld.recents'); renderRecents();};

function collectProject(){ return { version:4, projectId: crypto.randomUUID(), projectName: $('#projectName').value||'Untitled', jobNumber: $('#jobNumber').value||'', tags: ($('#tags').value||'').split(',').map(s=>s.trim()).filter(Boolean), notes: $('#notes').value||'', frame:{ width:mm($('#width').value), height:mm($('#height').value), profile: $('#frameProfile').value, corner: $('#corner').value, clearance:mm($('#clearance').value)}, infill:{ mount: $('#mount').value, orientation: $('#orientation').value, gap:mm($('#gap').value), sequence: sequence.slice(), bracketAllowance:mm($('#bracketAllowance')?.value||6), overhang:mm($('#ffOverhang')?.value||6)}, finish:(()=>{ const [hex,name]=finishSel.value.startsWith('custom')? [($('#customHex').value||'#888'),'Custom']:finishSel.value.split('|'); return {type: finishSel.value.startsWith('custom')?'custom':'dulux', name, hex};})(), exportFlags:{ showNotes: $('#showNotes').checked, showWatermark: $('#showWatermark').checked }, modifiedAt:new Date().toISOString() }; }
function loadProject(p){ $('#projectName').value=p.projectName||''; $('#jobNumber').value=p.jobNumber||''; $('#tags').value=(p.tags||[]).join(', '); $('#notes').value=p.notes||''; $('#width').value=p.frame?.width||1000; $('#height').value=p.frame?.height||1200; $('#frameProfile').value=p.frame?.profile||'50x50'; $('#corner').value=p.frame?.corner||'mitre'; $('#clearance').value=p.frame?.clearance||0; $('#mount').value=p.infill?.mount||'in-frame'; $('#orientation').value=p.infill?.orientation||'horizontal'; $('#gap').value=p.infill?.gap??10; sequence=(p.infill?.sequence && p.infill.sequence.length)? p.infill.sequence.slice():['65x16','38x16']; renderSeq(); if(p.finish?.type==='custom'){ $('#finish').value='custom|Custom Colour…'; $('#customHex').value=p.finish.hex||'#888'; $('#customHexWrap').classList.remove('hidden'); } else { const opts=Array.from($('#finish').options); const match=opts.find(o=>(o.value||'').split('|')[1]===p.finish?.name); if(match) $('#finish').value=match.value; } $('#showNotes').checked=p.exportFlags?.showNotes ?? true; $('#showWatermark').checked=p.exportFlags?.showWatermark ?? false; }

$('#btnSave').onclick=()=>{ const data=collectProject(); const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=(data.projectName.replace(/\s+/g,'_')||'project')+'.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),0); addRecent(data); };
$('#btnLoad').onclick=()=>$('#fileLoad').click();
$('#fileLoad').addEventListener('change', async (e)=>{ const f=e.target.files[0]; if(!f) return; const text=await f.text(); const data=JSON.parse(text); loadProject(data); addRecent(data); build(); });

$('#btnUpdate').onclick=build;
$('#btnCSV').onclick=()=>downloadCSV();
$('#btnPDF').onclick=()=>downloadPDF();

renderRecents(); build();