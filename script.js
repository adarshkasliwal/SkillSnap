// SkillSnap — simple vanilla JS dashboard
const STORAGE_KEY = 'skillsnap_skills_v1';
let skills = [];

function saveSkills(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(skills));
}

function loadSkills(){
  const raw = localStorage.getItem(STORAGE_KEY);
  skills = raw ? JSON.parse(raw) : [
    {name: 'HTML', pct: 85},
    {name: 'CSS', pct: 80},
    {name: 'JavaScript', pct: 70}
  ];
}

function renderProgress(){
  const list = document.getElementById('progressList');
  list.innerHTML = '';
  skills.slice().sort((a,b)=>a.pct-b.pct).reverse().forEach(s=>{
    const div = document.createElement('div');
    div.className = 'progress';
    div.innerHTML = `
      <div class="meta"><strong>${escapeHtml(s.name)}</strong></div>
      <div class="bar" aria-hidden><div class="fill" style="width:0%"></div></div>
      <div class="pct">${s.pct}%</div>
    `;
    list.appendChild(div);
    // animate fill
    requestAnimationFrame(()=> {
      const fill = div.querySelector('.fill');
      fill.style.width = s.pct + '%';
    });
  });
}

function escapeHtml(str){ return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

// Simple polar bar chart on canvas
function drawChart(){
  const canvas = document.getElementById('skillChart');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width, canvas.height);
  const cx = canvas.width/2;
  const cy = canvas.height/2;
  const radius = Math.min(cx, cy) - 40;
  const total = skills.reduce((a,b)=>a+b.pct,0) || 1;
  const anglePer = (Math.PI*2) / Math.max(skills.length,1);
  // background
  ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--card').trim() || '#fff';
  // draw bars
  skills.forEach((s,i)=>{
    const angle = i * anglePer - Math.PI/2;
    const len = (s.pct/100) * radius;
    const x = cx + Math.cos(angle) * len;
    const y = cy + Math.sin(angle) * len;
    // line width depends on number of skills
    ctx.strokeStyle = '#'+((Math.abs(hashCode(s.name))>>0).toString(16)).slice(0,6) || '#4f46e5';
    ctx.lineWidth = Math.max(6, 18 - skills.length);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x,y);
    ctx.stroke();
    // label
    ctx.font = '12px Arial';
    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--text').trim() || '#111';
    const lx = cx + Math.cos(angle) * (len + 18);
    const ly = cy + Math.sin(angle) * (len + 18);
    ctx.fillText(s.name + ' ('+s.pct+'%)', lx - 20, ly);
  });
}

// helper hash for color
function hashCode(str){ let h=0; for(let i=0;i<str.length;i++){ h = (h<<5)-h+str.charCodeAt(i); h |= 0 } return h; }

function init(){
  loadSkills();
  renderProgress();
  drawChart();
  // form
  document.getElementById('addSkillForm').addEventListener('submit', e=>{
    e.preventDefault();
    const name = document.getElementById('skillName').value.trim();
    const pct = Number(document.getElementById('skillPct').value);
    if(!name || isNaN(pct) || pct<0 || pct>100){ alert('Please enter valid skill and percentage (0-100).'); return; }
    skills.push({name, pct});
    saveSkills();
    renderProgress();
    drawChart();
    e.target.reset();
  });
  // theme toggle
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('skillsnap_theme');
  if(savedTheme === 'dark') document.body.classList.add('dark');
  themeToggle.addEventListener('click', ()=>{
    document.body.classList.toggle('dark');
    localStorage.setItem('skillsnap_theme', document.body.classList.contains('dark') ? 'dark' : 'light');
    drawChart();
  });
  // redraw on resize
  window.addEventListener('resize', ()=> {
    const c = document.getElementById('skillChart');
    c.width = c.clientWidth * devicePixelRatio;
    c.height = 320 * devicePixelRatio;
    drawChart();
  });
  // initial canvas sizing
  const c = document.getElementById('skillChart');
  c.width = c.clientWidth * devicePixelRatio;
  c.height = 320 * devicePixelRatio;
  drawChart();
}

document.addEventListener('DOMContentLoaded', init);
