// ---------- Full-page rising particles (behind all content) ----------
(function(){
  const rc = document.getElementById('bg-rise-canvas');
  if (!rc) return;
  const rctx = rc.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let RW, RH, RDPR;
  let riseParticles = [];

  function resizeRise(){
    RDPR = Math.min(window.devicePixelRatio||1, 1.6);
    RW = window.innerWidth; RH = window.innerHeight;
    rc.width = RW*RDPR; rc.height = RH*RDPR;
    rctx.setTransform(RDPR,0,0,RDPR,0,0);
    const count = Math.max(30, Math.min(80, Math.floor((RW*RH)/26000)));
    riseParticles = [];
    for (let i=0;i<count;i++){
      riseParticles.push({
        x: Math.random()*RW,
        y: Math.random()*RH,
        r: 0.8 + Math.random()*1.8,
        speed: 0.18 + Math.random()*0.5,
        drift: (Math.random()-0.5)*0.25,
        hue: Math.random() < 0.6 ? 'cyan' : 'violet',
        baseAlpha: 0.12 + Math.random()*0.22
      });
    }
  }

  function drawRise(){
    rctx.clearRect(0,0,RW,RH);
    for (const p of riseParticles){
      p.y -= p.speed;         // always moving upward
      p.x += p.drift;
      if (p.y < -6){ p.y = RH + 6; p.x = Math.random()*RW; }
      if (p.x < -6) p.x = RW+6; else if (p.x > RW+6) p.x = -6;

      const color = p.hue === 'cyan' ? '94,234,212' : '167,139,250';
      rctx.beginPath();
      rctx.fillStyle = `rgba(${color},${p.baseAlpha})`;
      rctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      rctx.fill();
    }
    if (!reduce) requestAnimationFrame(drawRise);
  }

  window.addEventListener('resize', () => { clearTimeout(window.__rcT); window.__rcT = setTimeout(resizeRise, 200); });
  resizeRise();
  requestAnimationFrame(drawRise);
  if (reduce) drawRise();
})();


(function(){
  const boot = document.getElementById('boot-screen');
  const bootText = document.getElementById('boot-text');
  const bootBar = document.getElementById('boot-bar-fill');
  if (!boot || !bootText || !bootBar) return;
  const msg = 'INITIALIZING PORTFOLIO...';
  let i = 0;
  const typeSpeed = 28;
  function typeNext(){
    if (i <= msg.length){
      bootText.textContent = msg.slice(0, i);
      bootBar.style.width = Math.round((i/msg.length)*100) + '%';
      i++;
      setTimeout(typeNext, typeSpeed);
    } else {
      setTimeout(() => boot.classList.add('done'), 260);
      setTimeout(() => boot.remove(), 900);
    }
  }
  typeNext();
})();

// ---------- Back to top ----------
const backToTop = document.getElementById('back-to-top');
if (backToTop){
  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('show', window.scrollY > window.innerHeight * 0.8);
  }, { passive:true });
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top:0, behavior:'smooth' });
  });
}

// ---------- Header scroll state ----------
const header = document.getElementById('site-header');
const scrollProgress = document.getElementById('scroll-progress');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 20);
  if (scrollProgress){
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    scrollProgress.style.width = pct + '%';
  }
}, { passive:true });

// ---------- Mobile menu ----------
const navtoggle = document.getElementById('navtoggle');
const mobileMenu = document.getElementById('mobile-menu');
if (navtoggle && mobileMenu){
  const closeMenu = () => {
    navtoggle.classList.remove('open');
    mobileMenu.classList.remove('open');
    navtoggle.setAttribute('aria-expanded','false');
  };
  navtoggle.addEventListener('click', () => {
    const nowOpen = !mobileMenu.classList.contains('open');
    navtoggle.classList.toggle('open', nowOpen);
    mobileMenu.classList.toggle('open', nowOpen);
    navtoggle.setAttribute('aria-expanded', String(nowOpen));
  });
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('click', (e) => {
    if (mobileMenu.classList.contains('open') && !mobileMenu.contains(e.target) && e.target !== navtoggle && !navtoggle.contains(e.target)){
      closeMenu();
    }
  });
}

// ---------- Active nav link on scroll ----------
const navAnchors = document.querySelectorAll('.navlinks a');
const navSections = Array.from(navAnchors).map(a => document.querySelector(a.getAttribute('href')));
const navIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    const idx = navSections.indexOf(entry.target);
    if (idx === -1) return;
    if (entry.isIntersecting){
      navAnchors.forEach(a => a.classList.remove('active'));
      navAnchors[idx].classList.add('active');
    }
  });
}, { rootMargin: '-40% 0px -50% 0px', threshold: 0 });
navSections.forEach(s => { if (s) navIO.observe(s); });

// ---------- Scroll reveal ----------
const reveals = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      e.target.querySelectorAll('.stagger').forEach(s => s.classList.add('in'));
      const counters = e.target.matches('.stat-num') ? [e.target] : Array.from(e.target.querySelectorAll('.stat-num'));
      counters.forEach(animateCount);
      io.unobserve(e.target);
    }
  });
}, { threshold:0.12 });
reveals.forEach(el => io.observe(el));

// ---------- Stat counter animation ----------
function animateCount(el){
  const target = parseInt(el.getAttribute('data-count'), 10) || 0;
  const duration = 1100;
  const start = performance.now();
  function tick(now){
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(eased * target);
    if (p < 1) requestAnimationFrame(tick);
    else el.textContent = target;
  }
  requestAnimationFrame(tick);
}

// ---------- Copy email button ----------
const copyBtn = document.getElementById('copy-email-btn');
if (copyBtn){
  const email = 'sakshikachare444@gmail.com';
  copyBtn.addEventListener('click', async () => {
    try{
      await navigator.clipboard.writeText(email);
    }catch(err){
      const ta = document.createElement('textarea');
      ta.value = email; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); document.body.removeChild(ta);
    }
    const original = copyBtn.textContent;
    copyBtn.textContent = '✓ Copied';
    copyBtn.classList.add('copied');
    setTimeout(() => { copyBtn.textContent = original; copyBtn.classList.remove('copied'); }, 2000);
  });
}

// ---------- Project card cursor glow + 3D tilt ----------
const reduceMotionGlobal = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.proj-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const r = card.getBoundingClientRect();
    const mx = e.clientX - r.left, my = e.clientY - r.top;
    card.style.setProperty('--mx', mx + 'px');
    card.style.setProperty('--my', my + 'px');
    if (!reduceMotionGlobal){
      const px = (mx / r.width) - 0.5;
      const py = (my / r.height) - 0.5;
      card.style.transform = `translateY(-4px) rotateX(${(-py*7).toFixed(2)}deg) rotateY(${(px*9).toFixed(2)}deg)`;
    }
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

// ---------- Digital particles around the robot ----------
(function(){
  const field = document.getElementById('particle-field');
  const stage = document.querySelector('.robot-stage');
  if (!field || !stage) return;

  function build(){
    field.innerHTML = '';
    const rect = stage.getBoundingClientRect();
    const parentRect = field.getBoundingClientRect();
    const cx = rect.left - parentRect.left + rect.width/2;
    const cy = rect.top - parentRect.top + rect.height/2;
    const spread = Math.max(rect.width, rect.height) * 0.62;
    const count = window.innerWidth < 700 ? 14 : 26;

    for (let i=0;i<count;i++){
      const p = document.createElement('div');
      p.className = 'particle';
      const angle = Math.random()*Math.PI*2;
      const dist = spread * (0.35 + Math.random()*0.75);
      const x = cx + Math.cos(angle)*dist;
      const y = cy + Math.sin(angle)*dist*1.1;
      const size = 1.5 + Math.random()*2.5;
      p.style.left = x + 'px';
      p.style.top = y + 'px';
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.setProperty('--px', (Math.random()*24-12) + 'px');
      p.style.setProperty('--py', (Math.random()*30-20) + 'px');
      p.style.setProperty('--pmin', (0.08 + Math.random()*0.1).toFixed(2));
      p.style.setProperty('--pmax', (0.35 + Math.random()*0.35).toFixed(2));
      p.style.animationDuration = (3 + Math.random()*3).toFixed(2)+'s, '+(1.6 + Math.random()*2).toFixed(2)+'s';
      p.style.animationDelay = (Math.random()*3).toFixed(2)+'s, '+(Math.random()*2).toFixed(2)+'s';
      field.appendChild(p);
    }
  }
  build();
  window.addEventListener('resize', () => { clearTimeout(window.__pfT); window.__pfT = setTimeout(build, 200); });
})();

// ---------- Neural network hero canvas ----------
const canvas = document.getElementById('net-canvas');
const ctx = canvas.getContext('2d');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let W, H, DPR;
let nodes = [];
let mouse = { x: null, y: null, active:false };

function resize(){
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = canvas.clientWidth = canvas.parentElement.offsetWidth;
  H = canvas.clientHeight = canvas.parentElement.offsetHeight;
  canvas.width = W * DPR;
  canvas.height = H * DPR;
  ctx.setTransform(DPR,0,0,DPR,0,0);
  initNodes();
}

function initNodes(){
  const count = Math.max(28, Math.min(70, Math.floor((W*H)/22000)));
  nodes = [];
  for (let i=0;i<count;i++){
    nodes.push({
      x: Math.random()*W,
      y: Math.random()*H,
      vx: (Math.random()-0.5)*0.28,
      vy: (Math.random()-0.5)*0.28,
      r: Math.random()*1.6 + 1
    });
  }
}

function step(){
  ctx.clearRect(0,0,W,H);
  const linkDist = Math.min(150, W*0.14);

  // update
  for (const n of nodes){
    n.x += n.vx; n.y += n.vy;
    if (n.x < 0 || n.x > W) n.vx *= -1;
    if (n.y < 0 || n.y > H) n.vy *= -1;
    if (mouse.active){
      const dx = n.x - mouse.x, dy = n.y - mouse.y;
      const d = Math.sqrt(dx*dx+dy*dy);
      if (d < 130){
        const f = (130 - d)/130 * 0.55;
        n.x += (dx/d) * f; n.y += (dy/d) * f;
      }
    }
  }

  // links
  for (let i=0;i<nodes.length;i++){
    for (let j=i+1;j<nodes.length;j++){
      const a = nodes[i], b = nodes[j];
      const dx = a.x-b.x, dy = a.y-b.y;
      const dist = Math.sqrt(dx*dx+dy*dy);
      if (dist < linkDist){
        const op = (1 - dist/linkDist) * 0.5;
        const grad = ctx.createLinearGradient(a.x,a.y,b.x,b.y);
        grad.addColorStop(0, `rgba(94,234,212,${op})`);
        grad.addColorStop(1, `rgba(167,139,250,${op})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
        ctx.stroke();
      }
    }
  }
  // nodes
  for (const n of nodes){
    ctx.beginPath();
    ctx.fillStyle = 'rgba(233,236,245,0.85)';
    ctx.arc(n.x, n.y, n.r, 0, Math.PI*2);
    ctx.fill();
  }

  if (!reduceMotion) requestAnimationFrame(step);
}

window.addEventListener('resize', resize, { passive:true });
canvas.parentElement.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.active = true;
}, { passive:true });
canvas.parentElement.addEventListener('mouseleave', () => { mouse.active = false; });

resize();
step();
if (reduceMotion){ step(); } // draw one static frame

// ---------- Rotating AI globe with glowing connection arcs ----------
(function(){
  const gc = document.getElementById('globe-canvas');
  if (!gc) return;
  const gctx = gc.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let GW, GH, GDPR, R, CX, CY;
  const TILT = 0.36; // radians, classic globe tilt
  let rot = 0;

  // A handful of lat/lon "hub" points (degrees), roughly world-spread
  const hubs = [
    { lat: 40, lon: -74 },   // NYC
    { lat: 51, lon: 0 },     // London
    { lat: 19, lon: 73 },    // Pune / Mumbai region
    { lat: 35, lon: 139 },   // Tokyo
    { lat: -34, lon: 151 },  // Sydney
    { lat: 1,  lon: 104 },   // Singapore
    { lat: 52, lon: 13 },    // Berlin
    { lat: 37, lon: -122 },  // SF
  ];
  const arcs = [[0,2],[2,3],[1,2],[2,6],[4,5],[7,2],[1,6],[3,4]];

  function resizeGlobe(){
    GDPR = Math.min(window.devicePixelRatio||1, 2);
    GW = gc.clientWidth; GH = gc.clientHeight;
    gc.width = GW*GDPR; gc.height = GH*GDPR;
    gctx.setTransform(GDPR,0,0,GDPR,0,0);
    R = Math.min(GW,GH) * 0.40;
    CX = GW/2; CY = GH/2;
  }

  // project a point on the unit sphere (lat,lon in radians) to screen space
  function project(lat, lon, radiusScale){
    radiusScale = radiusScale || 1;
    const x0 = Math.cos(lat)*Math.cos(lon);
    const y0 = Math.sin(lat);
    const z0 = Math.cos(lat)*Math.sin(lon);
    // rotate around Y (spin)
    const x1 = x0*Math.cos(rot) + z0*Math.sin(rot);
    const z1 = -x0*Math.sin(rot) + z0*Math.cos(rot);
    const y1 = y0;
    // tilt around X
    const y2 = y1*Math.cos(TILT) - z1*Math.sin(TILT);
    const z2 = y1*Math.sin(TILT) + z1*Math.cos(TILT);
    const x2 = x1;
    return {
      x: CX + x2*R*radiusScale,
      y: CY - y2*R*radiusScale,
      z: z2
    };
  }

  function slerp(a, b, t){
    const av = [Math.cos(a.lat)*Math.cos(a.lon), Math.sin(a.lat), Math.cos(a.lat)*Math.sin(a.lon)];
    const bv = [Math.cos(b.lat)*Math.cos(b.lon), Math.sin(b.lat), Math.cos(b.lat)*Math.sin(b.lon)];
    const dot = Math.max(-1, Math.min(1, av[0]*bv[0]+av[1]*bv[1]+av[2]*bv[2]));
    const theta = Math.acos(dot) * t;
    const relX = bv[0]-av[0]*dot, relY = bv[1]-av[1]*dot, relZ = bv[2]-av[2]*dot;
    const relLen = Math.hypot(relX,relY,relZ) || 1;
    const rx = relX/relLen, ry = relY/relLen, rz = relZ/relLen;
    const px = av[0]*Math.cos(theta) + rx*Math.sin(theta);
    const py = av[1]*Math.cos(theta) + ry*Math.sin(theta);
    const pz = av[2]*Math.cos(theta) + rz*Math.sin(theta);
    return { lat: Math.asin(py), lon: Math.atan2(pz, px) };
  }

  function drawGlobe(tMs){
    const t = tMs/1000;
    if (!reduce) rot = t * 0.11; // slow continuous spin

    gctx.clearRect(0,0,GW,GH);

    // sphere body — faint radial fill so it reads as a solid globe
    const bodyGrad = gctx.createRadialGradient(CX-R*0.3, CY-R*0.3, R*0.1, CX, CY, R);
    bodyGrad.addColorStop(0, 'rgba(94,234,212,0.07)');
    bodyGrad.addColorStop(1, 'rgba(10,14,23,0)');
    gctx.beginPath(); gctx.arc(CX,CY,R,0,Math.PI*2); gctx.fillStyle = bodyGrad; gctx.fill();
    gctx.strokeStyle = 'rgba(94,234,212,0.22)';
    gctx.lineWidth = 1;
    gctx.stroke();

    // latitude rings
    for (let lat=-60; lat<=60; lat+=30){
      gctx.beginPath();
      let started = false;
      for (let lon=0; lon<=360; lon+=4){
        const p = project(lat*Math.PI/180, lon*Math.PI/180);
        if (p.z < -0.05){ started = false; continue; }
        if (!started){ gctx.moveTo(p.x,p.y); started = true; } else { gctx.lineTo(p.x,p.y); }
      }
      gctx.strokeStyle = 'rgba(94,234,212,0.16)';
      gctx.lineWidth = 0.7;
      gctx.stroke();
    }
    // meridians
    for (let lon=0; lon<360; lon+=30){
      gctx.beginPath();
      let started = false;
      for (let lat=-90; lat<=90; lat+=4){
        const p = project(lat*Math.PI/180, lon*Math.PI/180);
        if (p.z < -0.05){ started = false; continue; }
        if (!started){ gctx.moveTo(p.x,p.y); started = true; } else { gctx.lineTo(p.x,p.y); }
      }
      gctx.strokeStyle = 'rgba(167,139,250,0.13)';
      gctx.lineWidth = 0.6;
      gctx.stroke();
    }

    // glowing connection arcs
    arcs.forEach(([ai,bi], idx) => {
      const a = { lat: hubs[ai].lat*Math.PI/180, lon: hubs[ai].lon*Math.PI/180 };
      const b = { lat: hubs[bi].lat*Math.PI/180, lon: hubs[bi].lon*Math.PI/180 };
      const steps = 40;
      const pulse = (Math.sin(t*0.6 + idx*1.3)+1)/2; // 0..1 shimmer
      gctx.beginPath();
      let started = false;
      let lastZ = 1;
      for (let s=0;s<=steps;s++){
        const tt = s/steps;
        const mid = slerp(a,b,tt);
        const lift = 1 + Math.sin(tt*Math.PI)*0.22; // arc bulge outward
        const p = project(mid.lat, mid.lon, lift);
        lastZ = p.z;
        if (p.z < -0.1){ started=false; continue; }
        if (!started){ gctx.moveTo(p.x,p.y); started=true; } else { gctx.lineTo(p.x,p.y); }
      }
      gctx.strokeStyle = `rgba(94,234,212,${0.16 + pulse*0.22})`;
      gctx.lineWidth = 1.1;
      gctx.shadowColor = 'rgba(94,234,212,0.5)';
      gctx.shadowBlur = 4;
      gctx.stroke();
      gctx.shadowBlur = 0;
    });

    // hub nodes
    hubs.forEach((h) => {
      const p = project(h.lat*Math.PI/180, h.lon*Math.PI/180);
      if (p.z < -0.1) return;
      const op = 0.35 + (p.z+1)/2*0.5;
      gctx.beginPath();
      gctx.fillStyle = `rgba(167,139,250,${op})`;
      gctx.arc(p.x, p.y, 2.2, 0, Math.PI*2);
      gctx.fill();
    });

    if (!reduce) requestAnimationFrame(drawGlobe);
  }

  window.addEventListener('resize', () => { clearTimeout(window.__gcT); window.__gcT = setTimeout(resizeGlobe, 200); });
  resizeGlobe();
  requestAnimationFrame(drawGlobe);
  if (reduce) drawGlobe(0);
})();