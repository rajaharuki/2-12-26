const sl = [...document.querySelectorAll('.slide')], N = sl.length, dots = document.getElementById('dots'), prev = document.getElementById('prev'), next = document.getElementById('next');
let i = 0, target = 0;
sl.forEach((_, k) => { const b = document.createElement('button'); b.setAttribute('aria-label', 'Halaman ' + (k + 1)); b.onclick = () => go(k); dots.appendChild(b) });
function go(n) { i = Math.max(0, Math.min(N - 1, n)); sl.forEach((s, k) => s.classList.toggle('on', k === i));[...dots.children].forEach((d, k) => d.classList.toggle('on', k === i)); prev.disabled = i === 0; next.textContent = i === N - 1 ? 'Baca lagi' : 'Lanjut'; target = i / (N - 1) }
const fwd = () => go(i === N - 1 ? 0 : i + 1);
prev.onclick = () => go(i - 1); next.onclick = fwd;
addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === ' ') fwd(); if (e.key === 'ArrowLeft') go(i - 1) });
let sx = 0; addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) d < 0 ? fwd() : go(i - 1) });
document.getElementById('c').onclick = fwd;
go(0);

try {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const R = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true });
    R.setPixelRatio(Math.min(devicePixelRatio, 2));
    const S = new THREE.Scene(); S.background = new THREE.Color(0x1c0e1d); S.fog = new THREE.FogExp2(0x1c0e1d, .028);
    const cam = new THREE.PerspectiveCamera(60, 1, .1, 200);
    S.add(new THREE.HemisphereLight(0xffd6e0, 0x2a1230, 1.1));
    const lamp = new THREE.PointLight(0xffb38a, 2.2, 30); S.add(lamp);
    const pts = []; for (let k = 0; k < N; k++)pts.push(new THREE.Vector3(Math.sin(k * 1.4) * 4, 1.7 + Math.sin(k * .9) * .5, -k * 13));
    const path = new THREE.CatmullRomCurve3(pts);
    const gnd = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x2b1a2e, roughness: 1 }));
    gnd.rotation.x = -Math.PI / 2; gnd.position.z = -50; S.add(gnd);
    const cols = [0xff7a93, 0xf7c6cf, 0xf5c27a, 0xc9a7ff, 0xff9fb2];
    const mats = cols.map(c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .22, roughness: .55 }));
    const pg = new THREE.SphereGeometry(1, 10, 8), sg = new THREE.CylinderGeometry(.04, .06, 1, 6), cg = new THREE.SphereGeometry(.22, 12, 10);
    const stemM = new THREE.MeshStandardMaterial({ color: 0x4f7d5a, roughness: .8 });
    const ctrM = new THREE.MeshStandardMaterial({ color: 0xffd37a, emissive: 0xffb347, emissiveIntensity: .6 });
    const fl = [];
    function flower(x, z, s, ci) {
        const g = new THREE.Group(), h = (.9 + Math.random() * 1.4) * s;
        const st = new THREE.Mesh(sg, stemM); st.scale.y = h; st.position.y = h / 2; g.add(st);
        const head = new THREE.Group(); head.position.y = h; head.rotation.x = .9;
        const n = 7 + (Math.random() * 4 | 0);
        for (let k = 0; k < n; k++) {
            const pv = new THREE.Group(); pv.rotation.y = k / n * Math.PI * 2;
            const p = new THREE.Mesh(pg, mats[ci]); p.scale.set(.2 * s, .05 * s, .5 * s); p.position.z = .42 * s; p.rotation.x = -.25;
            pv.add(p); head.add(pv);
        }
        const ce = new THREE.Mesh(cg, ctrM); ce.scale.set(s, .6 * s, s); head.add(ce);
        g.add(head); g.position.set(x, 0, z); g.userData = { head, ph: Math.random() * 6 };
        S.add(g); fl.push(g);
    }
    for (let k = 0; k < 170; k++) {
        const p = path.getPoint(Math.random()), side = Math.random() < .5 ? -1 : 1, off = 2.4 + Math.pow(Math.random(), 1.4) * 14;
        flower(p.x + side * off, p.z + (Math.random() - .5) * 6, .8 + Math.random() * 1.3, k % 5);
    }
    flower(-3.4, -8, 2.6, 0); flower(3.6, -10, 2.2, 2);
    const M = 260, pp = new Float32Array(M * 3);
    for (let k = 0; k < M; k++) { pp[k * 3] = (Math.random() - .5) * 26; pp[k * 3 + 1] = Math.random() * 8; pp[k * 3 + 2] = 10 - Math.random() * 110 }
    const pgm = new THREE.BufferGeometry(); pgm.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    S.add(new THREE.Points(pgm, new THREE.PointsMaterial({ color: 0xf7c6cf, size: .14, transparent: true, opacity: .8 })));
    function fit() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.userData = w / h < 1 ? 72 : 60; }
    addEventListener('resize', fit); fit();
    let mx = 0, my = 0; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 });
    const clk = new THREE.Clock(); let cur = 0;
    (function loop() {
        requestAnimationFrame(loop);
        const dt = Math.min(clk.getDelta(), .05), t = clk.elapsedTime;
        cur += (target - cur) * (reduce ? 1 : Math.min(1, dt * 1.5));
        const p = path.getPoint(cur), tan = path.getTangent(cur);
        const fly = Math.abs(target - cur);
        cam.fov = cam.userData + fly * 45; cam.updateProjectionMatrix();
        cam.position.set(p.x + mx * .8, p.y - my * .4 + Math.sin(t * .7) * .08, p.z);
        cam.lookAt(p.x + tan.x * 6, p.y - .2 + tan.y * 6, p.z + tan.z * 6);
        lamp.position.copy(cam.position).add(new THREE.Vector3(0, .8, -2));
        if (!reduce) {
            for (const f of fl) { const s = Math.sin(t * .8 + f.userData.ph); f.rotation.z = s * .05; f.userData.head.rotation.x = .9 + s * .08 }
            const a = pgm.attributes.position;
            for (let k = 0; k < M; k++) { let y = a.getY(k) - dt * .35; if (y < 0) y = 8; a.setY(k, y); a.setX(k, a.getX(k) + Math.sin(t + k) * .003) }
            a.needsUpdate = true;
        }
        R.render(S, cam);
    })();
} catch (e) { console.warn(e) }