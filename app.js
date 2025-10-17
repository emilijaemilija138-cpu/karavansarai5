
async function loadMenu(){
  const res = await fetch('data/menu.json');
  const items = await res.json();
  const grid = document.getElementById('menuGrid');
  const q = document.getElementById('q');
  const catSel = document.getElementById('cat');
  const sortSel = document.getElementById('sort');

  const cats = [...new Set(items.map(i=>i.cat))].sort();
  cats.forEach(c=>{ const o=document.createElement('option'); o.value=c; o.textContent=c; catSel.appendChild(o); });

  function priceToNum(p){ if(!p) return NaN; const m=String(p).match(/[0-9]+(?:\.[0-9]+)?/); return m?parseFloat(m[0]):NaN; }

  function render(){
    const term = q.value.toLowerCase().trim();
    const cat = catSel.value;
    const s = sortSel.value;
    let list = items.filter(i=>(!cat || i.cat===cat) && (!term || (i.title.toLowerCase().includes(term) || (i.desc||'').toLowerCase().includes(term))));
    if(s==='asc') list.sort((a,b)=>priceToNum(a.price)-priceToNum(b.price));
    if(s==='desc') list.sort((a,b)=>priceToNum(b.price)-priceToNum(a.price));
    grid.innerHTML='';
    list.forEach(i=>{
      const el=document.createElement('article'); el.className='card item';
      el.innerHTML=`<h4>${i.title}</h4>
        <p class="muted">${i.cat}</p>
        <p>${i.desc?i.desc:''}</p>
        ${i.note?`<p class="note">${i.note}</p>`:''}
        <div class="price">${i.price||''}</div>`;
      grid.appendChild(el);
    });
  }
  q.addEventListener('input',render); catSel.addEventListener('change',render); sortSel.addEventListener('change',render);
  render();
}

/* Reviews */
const STORAGE_KEY = 'ks_reviews_v2';
function loadReviews(){ try{ return JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]'); }catch(e){ return []; } }
function saveReviews(list){ localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }
function seedDemoIfEmpty(){
  const list = loadReviews();
  if(list.length) return;
  const demo = [
    {name:'Pavyzdys: Darius', stars:5, text:'Plovas tobulas, šašlykai sultingi – tikra Uzbekija Kaune.', ts: Date.now()-86400000*6, demo:true},
    {name:'Pavyzdys: Eglė', stars:5, text:'Atmosfera jauki, manty minkšti ir kvapnūs.', ts: Date.now()-86400000*5, demo:true},
    {name:'Pavyzdys: Aidas', stars:4, text:'Labai skanu, ypač samsa. Grįšim.', ts: Date.now()-86400000*3, demo:true},
    {name:'Pavyzdys: Rūta', stars:5, text:'Desertai nustebino! „Pachlava“ verta nuodėmės.', ts: Date.now()-86400000*2, demo:true},
    {name:'Pavyzdys: Lina', stars:5, text:'Aptarnavimas nuoširdus, porcijos dosnios.', ts: Date.now()-86400000*1, demo:true},
  ];
  saveReviews(demo);
}
function starRow(n){ let s=''; for(let i=1;i<=5;i++){ s += `<span class="star">${i<=n?'★':'☆'}</span>`; } return `<div class="stars">${s}</div>`; }
function calcStats(list){ const counts = {1:0,2:0,3:0,4:0,5:0}; list.forEach(r=>{ counts[r.stars] = (counts[r.stars]||0)+1; }); const total = list.length || 1; const avg = list.reduce((a,b)=>a+b.stars,0)/total; return {avg, counts, total}; }
function renderReviews(){
  const box = document.getElementById('revList');
  const list = loadReviews().sort((a,b)=>b.ts-a.ts);
  const {avg,counts,total} = calcStats(list);
  document.getElementById('avgScore').textContent = (Math.round(avg*10)/10).toFixed(1);
  document.getElementById('count').textContent = total;
  document.getElementById('avgStars').innerHTML = starRow(Math.round(avg));
  for(let i=1;i<=5;i++){ const pct = total ? Math.round((counts[i]/total)*100) : 0; document.getElementById('bar'+i).style.width = pct+'%'; }
  box.innerHTML = list.map(r=>`
    <div class="review">
      <div class="name">${r.name} ${r.demo?'<span class="tag">pavyzdys</span>':''}</div>
      ${starRow(r.stars)}
      <div>${r.text}</div>
      <div class="muted">${new Date(r.ts).toLocaleDateString()}</div>
    </div>`).join('') || '<p class="muted">Dar nėra atsiliepimų.</p>';
}
function setupReviewForm(){
  document.getElementById('saveRev').addEventListener('click', ()=>{
    const name = document.getElementById('revName').value.trim() || 'Svečas';
    const stars = parseInt(document.getElementById('revStars').value,10);
    const text = document.getElementById('revText').value.trim();
    if(!text) return alert('Įrašykite komentarą.');
    const list = loadReviews(); list.push({name, stars, text, ts: Date.now(), demo:false}); saveReviews(list);
    document.getElementById('revText').value=''; renderReviews();
  });
  document.getElementById('exportRev').addEventListener('click', ()=>{
    const data = JSON.stringify(loadReviews()); const blob = new Blob([data], {type:'application/json'});
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href=url; a.download='karavansarai_reviews.json'; a.click(); URL.revokeObjectURL(url);
  });
  document.getElementById('importRev').addEventListener('change', (e)=>{
    const file = e.target.files[0]; if(!file) return; const fr = new FileReader();
    fr.onload = ()=>{ try{ const arr = JSON.parse(fr.result); if(Array.isArray(arr)){ localStorage.setItem('ks_reviews_v2', JSON.stringify(arr)); renderReviews(); } }catch(err){ alert('Neteisingas JSON.'); } };
    fr.readAsText(file);
  });
}

document.addEventListener('DOMContentLoaded',()=>{
  loadMenu(); seedDemoIfEmpty(); setupReviewForm(); renderReviews();
});
