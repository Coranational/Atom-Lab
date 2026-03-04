// DATA DEFINITIONS
const elementData = {
    'H': { s: 'H', z: 1, n: 0, c: '#ff4d4d', m: 1, shells: [1] },
    'He': { s: 'He', z: 2, n: 2, c: '#ffb366', m: 4, shells: [2] },
    'Li': { s: 'Li', z: 3, n: 4, c: '#f1c40f', m: 7, shells: [2, 1] },
    'Be': { s: 'Be', z: 4, n: 5, c: '#2ecc71', m: 9, shells: [2, 2] },
    'B': { s: 'B', z: 5, n: 6, c: '#1abc9c', m: 11, shells: [2, 3] },
    'C': { s: 'C', z: 6, n: 6, c: '#555', m: 12, shells: [2, 4] },
    'N': { s: 'N', z: 7, n: 7, c: '#3867d6', m: 14, shells: [2, 5] },
    'O': { s: 'O', z: 8, n: 8, c: '#45aaf2', m: 16, shells: [2, 6] },
    'F': { s: 'F', z: 9, n: 10, c: '#26de81', m: 19, shells: [2, 7] },
    'Ne': { s: 'Ne', z: 10, n: 10, c: '#fd79a8', m: 20, shells: [2, 8] },
    'Na': { s: 'Na', z: 11, n: 12, c: '#a4b0be', m: 23, shells: [2, 8, 1] },
    'Mg': { s: 'Mg', z: 12, n: 12, c: '#dfe6e9', m: 24, shells: [2, 8, 2] },
    'Al': { s: 'Al', z: 13, n: 14, c: '#bdc3c7', m: 27, shells: [2, 8, 3] },
    'S': { s: 'S', z: 16, n: 16, c: '#e1b12c', m: 32, shells: [2, 8, 6] },
    'Cl': { s: 'Cl', z: 17, n: 18, c: '#10ac84', m: 35, shells: [2, 8, 7] },
    'K': { s: 'K', z: 19, n: 20, c: '#9b59b6', m: 39, shells: [2, 8, 8, 1] },
    'Ca': { s: 'Ca', z: 20, n: 20, c: '#ced6e0', m: 40, shells: [2, 8, 8, 2] },
    'Fe': { s: 'Fe', z: 26, n: 30, c: '#7f8c8d', m: 56, shells: [2, 8, 14, 2] },
    'Au': { s: 'Au', z: 79, n: 118, c: '#ffd700', m: 197, shells: [2, 8, 18, 32, 18, 1] },
    'U': { s: 'U', z: 92, n: 146, c: '#20bf6b', m: 238, shells: [2, 8, 18, 32, 21, 9, 2] },
    'Pu': { s: 'Pu', z: 94, n: 150, c: '#00ff00', m: 244, shells: [2, 8, 18, 32, 24, 8, 2], glow: true },
    'n': { s: 'n', z: 0, n: 1, c: '#bdc3c7', m: 0.1, shells: [] }
};

const recipeData = {
    'H2O': { s: 'H₂O', parts: ['H', 'H', 'O'], stab: 1600, offsets: [{x:-8,y:8},{x:8,y:8},{x:0,y:0}] },
    'NaCl': { s: 'NaCl', parts: ['Na', 'Cl'], stab: 2200, offsets: [{x:-6,y:0},{x:6,y:0}] },
    'CO2': { s: 'CO₂', parts: ['C', 'O', 'O'], stab: 1300, offsets: [{x:0,y:0},{x:-12,y:0},{x:12,y:0}] },
    'O2': { s: 'O₂', parts: ['O', 'O'], stab: 1300, offsets: [{x:-7,y:0},{x:7,y:0}] },
    'N2': { s: 'N₂', parts: ['N', 'N'], stab: 1400, offsets: [{x:-7,y:0},{x:7,y:0}] },
    'CH4': { s: 'CH₄', parts: ['C', 'H', 'H', 'H', 'H'], stab: 1100, offsets: [{x:0,y:0},{x:0,y:-10},{x:0,y:10},{x:-10,y:0},{x:10,y:0}] }
};

// STATE
let atoms = [], discoveredMolecules = [], savedBottles = [], equipped = null;
let camera = { x: 0, y: 0, zoom: 1.0, targetZoom: 1.0 };
let dragging = null, hoveredAtom = null, isBunsenOn = false, isHumanView = false, isCentrifugeOn = false;
let mouse = { x: 0, y: 0, rDown: false, lastX: 0, lastY: 0, worldX: 0, worldY: 0 };
let globalTime = 0;

// ELEMENTS
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const tempSlider = document.getElementById('temp-slider');
const pressSlider = document.getElementById('press-slider');
const statusLabel = document.getElementById('status-text');

// UI FUNCTIONS
function switchUI(id, btn) {
    document.querySelectorAll('.scroll-area').forEach(a => a.style.display = 'none');
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.getElementById(id).style.display = 'flex';
    btn.classList.add('active');
}

function refreshUI() {
    document.getElementById('temp-disp').innerText = tempSlider.value + "K";
    const p = pressSlider.value;
    document.getElementById('press-disp').innerText = p < 500 ? "High" : (p < 800 ? "Med" : "Std");
}

function toggleHuman() { isHumanView = !isHumanView; document.getElementById('human-btn').classList.toggle('active', isHumanView); document.getElementById('human-btn').innerText = "HUMAN VIEW: " + (isHumanView ? "ON" : "OFF"); }
function toggleCentrifuge() { isCentrifugeOn = !isCentrifugeOn; document.getElementById('cent-btn').classList.toggle('active', isCentrifugeOn); document.getElementById('cent-btn').innerText = "CENTRIFUGE: " + (isCentrifugeOn ? "ON" : "OFF"); }
function toggleBunsen() { isBunsenOn = !isBunsenOn; document.getElementById('bunsen-btn').classList.toggle('active', isBunsenOn); document.getElementById('bunsen-btn').innerText = "BUNSEN BURNER: " + (isBunsenOn ? "ON" : "OFF"); }

// CORE LOGIC
function drawAtom(a) {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.rotation || 0);
    if(a.glow) { ctx.shadowBlur = 15; ctx.shadowColor = a.c; }
    
    if (camera.zoom > 5 && !a.isMolecule && a.s !== 'n') {
        const pSize = 10 / camera.zoom;
        for(let i=0; i < Math.min(a.z + a.n, 30); i++) {
            const offX = Math.cos(i * 1.3) * 3, offY = Math.sin(i * 1.3) * 3;
            ctx.beginPath(); ctx.arc(offX, offY, pSize, 0, Math.PI*2);
            ctx.fillStyle = i < a.z ? '#ff4d4d' : '#95a5a6'; ctx.fill();
        }
        a.shells.forEach((count, sIdx) => {
            const r = 10 + sIdx * 8;
            ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI*2);
            ctx.strokeStyle = 'rgba(0,0,0,0.1)'; ctx.stroke();
            for(let j=0; j<count; j++) {
                const ang = (globalTime * (0.05 / (sIdx + 1))) + (j * Math.PI*2/count);
                ctx.beginPath(); ctx.arc(Math.cos(ang)*r, Math.sin(ang)*r, 6/camera.zoom, 0, Math.PI*2);
                ctx.fillStyle = '#3498db'; ctx.fill();
            }
        });
    } else if (a.isMolecule) {
        a.offsets.forEach((off, idx) => {
            const pSym = a.parts[idx];
            ctx.beginPath(); ctx.arc(off.x, off.y, 8, 0, Math.PI*2);
            ctx.fillStyle = elementData[pSym].c; ctx.fill();
            ctx.strokeStyle = '#000'; ctx.stroke();
        });
    } else {
        ctx.beginPath(); ctx.arc(0, 0, a.s === 'n' ? 3 : 10, 0, Math.PI*2);
        ctx.fillStyle = a.c; ctx.fill();
        ctx.strokeStyle = a === hoveredAtom ? "#3498db" : "#000"; ctx.lineWidth = 2; ctx.stroke();
    }

    if (camera.zoom < 5 && a.s !== 'n') {
        ctx.rotate(-(a.rotation || 0));
        ctx.fillStyle = a.isMolecule ? "#333" : "#fff";
        ctx.font = "bold 9px Arial"; ctx.textAlign = "center";
        ctx.fillText(a.s, 0, 3);
    }
    ctx.restore();
}

function updatePhysics() {
    const heat = parseFloat(tempSlider.value);
    const press = parseFloat(pressSlider.value);
    const bLimit = press / 2;
    globalTime++;

    let waterCount = atoms.filter(a => a.s === 'H₂O').length;
    let isLiquid = (isHumanView && waterCount > atoms.length * 0.3);
    
    let atomsToRemove = new Set();
    let newAtoms = [];

    for (let i = 0; i < atoms.length; i++) {
        let a = atoms[i];
        if (a === dragging) continue;

        let localHeat = heat;
        if (isBunsenOn && Math.hypot(a.x - mouse.worldX, a.y - mouse.worldY) < 50) localHeat += 7000;

        if (isCentrifugeOn) {
            const r = Math.hypot(a.x, a.y) || 1;
            a.vx += (a.x/r) * 0.0001 * a.m * r;
            a.vx += -a.y * 0.025; a.vy += a.x * 0.025;
        }
        if (isLiquid) {
            a.vy += 0.06; a.vx *= 0.92; a.vy *= 0.92;
            if (a.m < 15) a.vy -= 0.08;
        }

        a.vx += (Math.random()-0.5) * (a.s === 'n' ? 0.1 : localHeat/800);
        a.vy += (Math.random()-0.5) * (a.s === 'n' ? 0.1 : localHeat/800);
        a.x += a.vx; a.y += a.vy;
        a.rotation = (a.rotation || 0) + (a.vx + a.vy) * 0.05;
        a.vx *= 0.96; a.vy *= 0.96;
        
        if (a.x > bLimit) { a.x = bLimit; a.vx = -Math.abs(a.vx); }
        if (a.x < -bLimit) { a.x = -bLimit; a.vx = Math.abs(a.vx); }
        if (a.y > bLimit) { a.y = bLimit; a.vy = -Math.abs(a.vy); }
        if (a.y < -bLimit) { a.y = -bLimit; a.vy = Math.abs(a.vy); }

        if(a.isMolecule && localHeat > a.stab) {
            atomsToRemove.add(a);
            a.parts.forEach(p => newAtoms.push({ ...elementData[p], x: a.x+(Math.random()-0.5)*10, y: a.y+(Math.random()-0.5)*10, vx: (Math.random()-0.5)*5, vy: (Math.random()-0.5)*5 }));
        }
        if(a.s === 'Pu' && Math.random() < 0.0008) {
            atomsToRemove.add(a);
            for(let k=0; k<3; k++) newAtoms.push({...elementData['n'], x: a.x, y: a.y, vx: (Math.random()-0.5)*20, vy: (Math.random()-0.5)*20});
        }
    }

    // Synthesis Logic
    for (let i = 0; i < atoms.length; i++) {
        let a = atoms[i];
        if (a.isMolecule || atomsToRemove.has(a)) continue;
        Object.keys(recipeData).forEach(mK => {
            const r = recipeData[mK].parts;
            const nearby = atoms.filter(o => !o.isMolecule && !atomsToRemove.has(o) && r.includes(o.s) && Math.hypot(o.x-a.x, o.y-a.y) < 40);
            let pool = [...nearby], found = [], possible = true;
            r.forEach(n => {
                const idx = pool.findIndex(p => p.s === n);
                if(idx > -1) found.push(pool.splice(idx,1)[0]); else possible = false;
            });
            if (possible && found.length === r.length) {
                found.forEach(at => atomsToRemove.add(at));
                newAtoms.push({ ...recipeData[mK], x: a.x, y: a.y, vx: 0, vy: 0, isMolecule: true, parts: r });
                if(!discoveredMolecules.includes(mK)) { discoveredMolecules.push(mK); updateMolList(); }
            }
        });
    }
    atoms = atoms.filter(a => !atomsToRemove.has(a));
    atoms.push(...newAtoms);
}

// INPUT HELPERS
function toWorld(x,y) { const r = canvas.getBoundingClientRect(); return { x: (x - r.left - canvas.width/2)/camera.zoom - camera.x, y: (y - r.top - canvas.height/2)/camera.zoom - camera.y }; }

canvas.onmousedown = (e) => {
    const p = toWorld(e.clientX, e.clientY); const b = parseFloat(pressSlider.value)/2;
    if(e.button === 0) {
        dragging = atoms.find(a => Math.hypot(a.x-p.x, a.y-p.y) < 20/camera.zoom);
        if(!dragging && equipped) {
            const cx = Math.max(-b, Math.min(b, p.x)), cy = Math.max(-b, Math.min(b, p.y));
            if(equipped.type === 'bottle') savedBottles[equipped.key].data.forEach(at => atoms.push({...at, x:cx+(at.x/4), y:cy+(at.y/4)}));
            else { const d = equipped.type === 'element' ? elementData[equipped.key] : recipeData[equipped.key]; atoms.push({...d, x:cx, y:cy, vx:0, vy:0, isMolecule:equipped.type === 'molecule', parts:d.parts || []}); }
        }
    } else { equipped = null; document.querySelectorAll('.item-btn').forEach(x=>x.classList.remove('active')); statusLabel.innerText = "Equipped: None"; mouse.rDown = true; }
};

window.onmousemove = (e) => {
    const p = toWorld(e.clientX, e.clientY); mouse.worldX = p.x; mouse.worldY = p.y;
    hoveredAtom = atoms.find(a => Math.hypot(a.x-p.x, a.y-p.y) < 20/camera.zoom);
    if(mouse.rDown) { camera.x += (e.clientX-mouse.lastX)/camera.zoom; camera.y += (e.clientY-mouse.lastY)/camera.zoom; }
    if(dragging) { dragging.x = p.x; dragging.y = p.y; dragging.vx = 0; dragging.vy = 0; }
    mouse.lastX = e.clientX; mouse.lastY = e.clientY;
};
window.onmouseup = () => { mouse.rDown = false; dragging = null; };
window.onwheel = (e) => { camera.targetZoom *= (e.deltaY > 0 ? 0.85 : 1.15); camera.targetZoom = Math.max(0.1, Math.min(15, camera.targetZoom)); };
window.onkeydown = (e) => { if ((e.key === "Delete" || e.key === "Backspace") && hoveredAtom) atoms = atoms.filter(a => a !== hoveredAtom); };
canvas.oncontextmenu = e => e.preventDefault();

function animate() {
    canvas.width = canvas.parentElement.clientWidth; canvas.height = canvas.parentElement.clientHeight;
    camera.zoom += (camera.targetZoom - camera.zoom) * 0.1;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.save();
    ctx.translate(canvas.width/2, canvas.height/2); ctx.scale(camera.zoom, camera.zoom); ctx.translate(camera.x, camera.y);
    const b = parseFloat(pressSlider.value)/2;
    let waterCount = atoms.filter(a => a.s === 'H₂O').length;
    let isLiquid = (isHumanView && waterCount > atoms.length * 0.3);
    ctx.fillStyle = isLiquid ? '#ccebff' : '#fff'; 
    if(isLiquid) ctx.fillRect(-b, -b+(b*0.3), b*2, b*1.7); else ctx.fillRect(-b, -b, b*2, b*2);
    ctx.strokeStyle = '#3498db'; ctx.strokeRect(-b,-b,b*2,b*2);
    if(isBunsenOn) { ctx.beginPath(); ctx.fillStyle = "rgba(231,76,60,0.3)"; ctx.arc(mouse.worldX, mouse.worldY, 50, 0, Math.PI*2); ctx.fill(); }
    updatePhysics(); atoms.forEach(drawAtom);
    ctx.restore(); requestAnimationFrame(animate);
}

// INITIALIZATION
const elList = document.getElementById('list-elements');
Object.keys(elementData).forEach(k => { if(k==='n')return;
    const btn = document.createElement('div'); btn.className = 'item-btn';
    btn.innerHTML = `<div class="dot" style="background:${elementData[k].c}"></div> ${k}`;
    btn.onclick = () => { equipped = {type:'element', key:k}; statusLabel.innerText = "Equipped: "+k; document.querySelectorAll('.item-btn').forEach(x=>x.classList.remove('active')); btn.classList.add('active'); };
    elList.appendChild(btn);
});

function updateMolList() {
    const list = document.getElementById('list-molecules'); list.innerHTML = '';
    discoveredMolecules.forEach(k => {
        const btn = document.createElement('div'); btn.className = 'item-btn';
        btn.innerHTML = `<div class="dot" style="background:#3498db"></div> ${recipeData[k].s}`;
        btn.onclick = () => { equipped = {type:'molecule', key:k}; statusLabel.innerText = "Equipped: "+recipeData[k].s; document.querySelectorAll('.item-btn').forEach(x=>x.classList.remove('active')); btn.classList.add('active'); };
        list.appendChild(btn);
    });
}

function updateBotList() {
    const list = document.getElementById('list-bottles'); list.innerHTML = '';
    savedBottles.forEach((b, i) => {
        const btn = document.createElement('div'); btn.className = 'item-btn';
        btn.innerHTML = `<div class="dot" style="background:#f1c40f"></div> ${b.name}`;
        btn.onclick = () => { equipped = {type:'bottle', key:i}; statusLabel.innerText = "Equipped: "+b.name; document.querySelectorAll('.item-btn').forEach(x=>x.classList.remove('active')); btn.classList.add('active'); };
        list.appendChild(btn);
    });
}

// ASSIGN UI EVENTS
document.getElementById('tab-btn-elements').onclick = function() { switchUI('list-elements', this); };
document.getElementById('tab-btn-molecules').onclick = function() { switchUI('list-molecules', this); };
document.getElementById('tab-btn-bottles').onclick = function() { switchUI('list-bottles', this); };
document.getElementById('clear-btn').onclick = function() { atoms = []; };

function createBottle() { const n = prompt("Label Bottle:"); if(n) { savedBottles.push({name:n, data:JSON.parse(JSON.stringify(atoms))}); updateBotList(); } }

animate();
setTimeout(() => { document.getElementById('loader').style.opacity = '0'; setTimeout(()=>document.getElementById('loader').remove(), 500); }, 1000);