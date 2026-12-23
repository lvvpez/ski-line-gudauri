/* Ski Line : la planche sort du cadre, on entre dans le masque, le matériel défile. Aucune librairie. Sans ce fichier ou en « animations réduites », la page reste complète. */
(function () {
  var R = document.documentElement, $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var lim = function (v, a, b) { return v < a ? a : v > b ? b : v; }, pas = function (a, b, v) { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  var mix = function (a, b, t) { return a + (b - a) * t; }, sort = function (t) { t = lim(t, 0, 1); return 1 - Math.pow(1 - t, 3); }, has = function (a, b) { return a + Math.random() * (b - a); };

  /* bouton rond : seulement quand aucun bouton de contact n'est à l'écran */
  var fab = $('.fab'), voit = function () { return $$('main .btn[href*="wa.me"],main .big,.ls .btn,.m-t .btn').some(function (b) { var r = b.getBoundingClientRect(); return r.width && r.top < innerHeight - 20 && r.bottom > 40 && r.left < innerWidth && r.right > 0 && getComputedStyle(b).visibility !== 'hidden' && !(b.closest('.hero') && scrollY > innerHeight * .35); }); };
  var fabq = 0; function majFab() { if (fabq) return; fabq = setTimeout(function () { fabq = 0; fab.classList.toggle('vu', scrollY > innerHeight * .5 && !voit()); }, 120); }
  addEventListener('scroll', majFab, { passive: true });
  /* page du matériel : le bouton collé emporte la liste cochée */
  var fm = $('.ls form'), ct = $('[data-cta]'); if (fm && ct) fm.addEventListener('input', function () { var v = function (i) { return $(i).value.trim(); }, l = $$('.ch :checked', fm).map(function (c) { return c.value; }).join(', '), m = fm.dataset.m + (l ? l + '.' : '') + '\n' + fm.dataset.d + v('#fd') + '\n' + fm.dataset.h + [v('#fr'), v('#fs')].filter(Boolean).join(', '); ct.href = ct.href.split('?')[0] + '?text=' + encodeURIComponent(m); });
  if (!R.classList.contains('pret')) return;
  var G = innerWidth <= 1000;

  /* souris, doigt, téléphone penché */
  var tx = 0, ty = 0, mx = 0, my = 0;
  addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  addEventListener('deviceorientation', function (e) { if (e.gamma == null) return; tx = lim(e.gamma / 28, -1, 1); ty = lim((e.beta - 45) / 32, -1, 1); });

  /* ---------- la neige : gerbes blanches et noires, un seul canvas pour la page ---------- */
  var neige = (function () {
    var c = document.createElement('canvas'), g = c.getContext('2d'), P = [], W, H, D, va = false, t0 = 0, max = G ? 220 : 420; c.className = 'neige'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
    function taille() { D = Math.min(devicePixelRatio || 1, G ? 1.4 : 1.25); W = innerWidth; H = innerHeight; c.width = W * D; c.height = H * D; } taille(); addEventListener('resize', taille);
    function grain(co, dur) { var s = document.createElement('canvas'), q = s.getContext('2d'); s.width = s.height = 64; var r = q.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(' + co + ',1)'); r.addColorStop(dur, 'rgba(' + co + ',' + (dur > .4 ? 1 : .5) + ')'); r.addColorStop(1, 'rgba(' + co + ',0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); return s; }
    var S = { b: grain('255,255,255', .62), n: grain('11,36,38', .7), v: grain('255,255,255', .12), j: grain('255,178,60', .6) };
    function boucle(t) {
      var d = Math.min(.04, (t - t0) / 1000 || .016); t0 = t; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
      for (var i = P.length; i--;) {
        var p = P[i]; p.a += d; if (p.a >= p.f || p.y > H + 60) { P[i] = P[P.length - 1]; P.pop(); continue; }
        var fr = Math.exp(-p.fr * d); p.vx *= fr; p.vy = p.vy * fr + p.g * d; p.x += p.vx * d; p.y += p.vy * d; if (p.a < 0) continue;
        var u = p.a / p.f, v = Math.hypot(p.vx, p.vy), l = p.s * (p.k === 'v' ? 1 + u * 1.8 : 1), long = p.k === 'v' ? 1 : lim(1 + v / 420, 1, 4), an = long > 1.05 ? Math.atan2(p.vy, p.vx) : 0, co = Math.cos(an) * D, si = Math.sin(an) * D;
        g.globalAlpha = p.o * Math.min(1, u * 12) * (1 - u * u); g.setTransform(co, si, -si, co, p.x * D, p.y * D); g.drawImage(S[p.k], -l * long, -l, l * 2 * long, l * 2);
      }
      g.globalAlpha = 1; if (P.length) requestAnimationFrame(boucle); else va = false;
    }
    /* jet(x, y, combien, {an, ev, v, t, noir, f, g}) : angle et éventail en radians, vitesse px/s */
    return function (x, y, n, o) {
      o = o || {}; if (document.hidden) return; n = Math.round(n * (G ? .55 : 1));
      for (var i = 0; i < n && P.length < max; i++) {
        var a = (o.an == null ? -Math.PI / 2 : o.an) + has(-1, 1) * (o.ev == null ? .7 : o.ev), v = (o.v || 500) * Math.pow(Math.random(), .7) * (G ? .72 : 1), voile = Math.random() < (o.voile == null ? .16 : o.voile);
        P.push({ x: x + has(-1, 1) * (o.l || 8), y: y + has(-1, 1) * (o.h || 6), vx: Math.cos(a) * v * (voile ? .55 : 1), vy: Math.sin(a) * v * (voile ? .5 : 1), a: -(o.et || 0) * Math.random(), f: has(.5, 1.25) * (o.f || 1), g: voile ? 90 : (o.g == null ? 900 : o.g), fr: voile ? 2.4 : 1.15, s: voile ? has(26, 74) * (G ? .7 : 1) : Math.pow(Math.random(), 2.2) * (o.t || 7) + 1.2, o: voile ? .5 : has(.75, 1), k: voile ? 'v' : Math.random() < (o.noir || 0) ? 'n' : 'b' });
      }
      if (!va) { va = true; t0 = performance.now(); requestAnimationFrame(boucle); }
    };
  })();

  /* ---------- l'accueil : ouverture, plongée dans le masque, six affiches ---------- */
  var film = $('.film');
  if (film) (function () {
    var ec = $('.ecran'), hero = $('.hero'), cam = $('.cam'), rid = $('.rider'), pl = $$('.r-pl'), co = $('.r-co'), te = $('.r-te'), txt = $('.hero-t'), mots = $$('h1 span', txt), bas = $('.bas'), et = $('.etal'), dit = $$('.bas>:not(.etal)'), sol = $('.e-sol'), skis = $$('.e-sk'), ch = $('.e-ch'), tas = $('.e-tas'), omb = $('.e-omb'), bd = $$('.r-bd'), pose = 0, place = 0, rh = 0, bh = 0, carre = $('.carre'), suite = $('.suite'), titre = $('.film-h');
    var cm = $('.c-monde'), g = cm.getContext('2d'), M = $$('.m').map(function (m) { return { m: m, i: $('.m-in', m), w: $('.mot', m), e: {} }; });
    var VERRE = [[1051,311.7],[1041,313.3],[1031,314],[1021.1,315.8],[1013.4,322.4],[1009.2,332],[1007.3,342],[1007.5,352],[1008,362],[1008.1,372],[1011.5,379.7],[1017.8,385.2],[1024.8,391],[1033.6,397.6],[1043.1,403.2],[1053,405.3],[1063,406.2],[1073,406.5],[1083,404.1],[1093,400.3],[1103,399.4],[1111.7,403.7],[1119.6,408.8],[1129,408.7],[1139,406.3],[1148.1,403.9],[1155.6,399.9],[1161.9,392.7],[1167.4,383],[1171.8,373],[1173.6,363.1],[1170.4,354.7],[1166,346.9],[1161.9,337.7],[1155.9,328.7],[1147.8,323.2],[1138,321.2],[1128,319.4],[1118,317.9],[1108,316.6],[1098.2,315.6],[1088.7,314.4],[1079,313.2],[1069,312.4],[1059,311.5]], W, H, D, X = 0, Y = 0, s = 1, DPR, bx, by, L, S, F0, FL, vit = 0, sy = 0;
    var monde = $('.m-fond img'), saut = $('.j-saut'), ombre = null, colle = $('.colle'), LIB = M.slice(3);
    function taille() {
      W = ec.clientWidth; H = ec.clientHeight; G = innerWidth <= 1000; DPR = Math.min(devicePixelRatio || 1, G ? 1.5 : 1.4); cm.width = W * DPR; cm.height = H * DPR; D = .70 * H; L = .46 * H; S = [D, 1.04 * H, 1.50 * H]; F0 = D * .9; FL = S[1] + L * .75 - F0;
      bx = rid.offsetLeft; by = rid.offsetTop; rh = rid.offsetHeight; bh = bas.offsetTop; s = rid.offsetWidth / 1600;
    }
    taille(); addEventListener('resize', taille);
    var CO = ['#fff', '#fff', '#fff', '#0B2426', '#0B2426', '#fff'];
    /* silhouette du skieur, vue à travers le verre */
    function fonce() { if (!saut.naturalWidth) return; ombre = document.createElement('canvas'); ombre.width = saut.naturalWidth; ombre.height = saut.naturalHeight; var q = ombre.getContext('2d'); q.drawImage(saut, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#2A0416'; q.fillRect(0, 0, ombre.width, ombre.height); ombre.className = 'j-ombre'; ombre.style.visibility = 'hidden'; M[0].i.appendChild(ombre); }
    saut.complete ? fonce() : saut.addEventListener('load', fonce);

    var ouvert = false, t0 = 0, t1 = 0, tp = 0, th = 77, vth = 0, cible = 0, y = 0, marche = false, visible = true, fait = {}, avantY = 0, couche = -1;
    var une = function (k, f) { if (!fait[k]) { fait[k] = 1; f(); } };
    function vol(u) { return { x: W * mix(1.18, -.16, u), y: H * ((G ? .82 : .76) - (G ? 2.2 : 2.12) * u * (1 - u)), h: H * (G ? mix(.26, .52, u) : mix(.34, .66, u)), r: mix(-26, 26, u) }; }

    function boucle(now) {
      if (!visible || document.hidden) { marche = false; return; }
      if (!ouvert) { ouvert = true; document.documentElement.classList.add('go'); }
      var t = t0 ? (now - t0) / 1000 : 0, tm = t1 ? (now - t1) / 1000 : 0, dt = Math.min(.034, Math.max(.001, t - tp)); tp = t;
      var but = but_(), am = 1 - Math.exp(-dt * 13); vit = Math.abs(scrollY - sy); sy = scrollY; y += (but - y) * (Math.abs(but - y) > H * 1.4 ? 1 : 1 - Math.exp(-dt * 13)); if (Math.abs(but - y) < .3) y = but;
      mx += (tx - mx) * .07; my += (ty - my) * .07;
      var d = lim(y / D, 0, 1), e = pas(.02, .97, d);

      /* ----- le rider ----- */
      if (y < S[1] + L * .4) {
        if (t > .44) { var n = Math.max(1, Math.ceil(dt / .012)), h = dt / n, bu = cible + (mx * (mx > 0 ? 4 : 9) + Math.sin(t * .62) * 2.4) * (1 - e); while (n--) { vth += (-(t < 2.4 ? 25 : 46) * (th - bu) - (t < 2.4 ? 6 : 7.6) * vth) * h; th += vth * h; } }
        var a = lim((t - .40) / .95, 0, 1), sur = a < 1 ? 1 - Math.pow(1 - a, 3) * Math.cos(a * 7.2) : 1, haut = Math.max(0, sur - 1), mb = sort((t - .24) / .34), res = Math.sin(t * 1.05) * 2.2 * s * (1 - e);
        var cx = mx * -5 * s, cy = (1 - Math.min(1, sur)) * 900 * s, hx = mx * 9 * s + Math.sin(t * .8) * 1.6 * s, hy = cy + my * 5 * s + res * 1.5 - haut * 760 * s;
        var T = 'perspective(' + (1180 * s).toFixed(0) + 'px) translate3d(' + (cx * .4).toFixed(2) + 'px,' + ((1 - mb) * 1050 * s + res - haut * 640 * s).toFixed(2) + 'px,0) rotateY(' + th.toFixed(2) + 'deg) rotateZ(' + (Math.sin(t * .7) * .7 - my * (my > 0 ? .7 : 1.6) - (1 - mb) * 16).toFixed(2) + 'deg)';
        pl[0].style.transform = T; pl[1].style.transform = T;
        co.style.transform = 'translate3d(' + cx.toFixed(2) + 'px,' + (cy + res).toFixed(2) + 'px,0) scale(' + (1 + haut * .96).toFixed(4) + ')'; te.style.transform = 'translate3d(' + hx.toFixed(2) + 'px,' + hy.toFixed(2) + 'px,0)';
        /* la caméra entre dans le verre gauche du masque */
        var lx = bx + 1090 * s + hx, ly = by + 360 * s + hy, Z = Math.exp(Math.log(Math.max(W * 1.055 / (166 * s), H * 1.13 / (97 * s))) * Math.pow(e, 1.12)), q = pas(0, .72, d), Cx = mix(lx, W / 2, q), Cy = mix(ly, H / 2, q);
        cam.style.transform = 'translate3d(' + (Cx - lx * Z).toFixed(2) + 'px,' + (Cy - ly * Z).toFixed(2) + 'px,0) scale(' + Z.toFixed(4) + ')'; cam.style.visibility = d > .97 ? 'hidden' : '';
        hero.style.visibility = y > S[1] ? 'hidden' : '';
        /* textes */
        var part = pas(.03, .34, d);
        mots.forEach(function (m, k) { var u = lim((tm - .66 - k * .15) / .19, 0, 1), v = u * u * (3 - 2 * u), p = lim(d * 3.9 - k * .10, 0, 1); m.style.opacity = v; m.style.visibility = p > .98 ? 'hidden' : ''; m.style.transform = 'translate3d(' + ((1 - v) * -60 - p * p * W * 1.2).toFixed(1) + 'px,0,0) rotate(' + ((1 - v) * -9).toFixed(2) + 'deg) scale(' + (1 + (1 - v) * 1.15).toFixed(3) + ')';
          if (u > .82) une('m' + k, function () { var r = m.getBoundingClientRect(); neige(r.left + r.width * .5, r.bottom - 8, 16, { an: -.25, ev: .55, v: 430, t: 4.5, noir: .5, l: r.width * .5, h: 5, voile: .06, f: .62 }); }); });
        bas.style.transform = G ? 'translate3d(0,' + Math.min(part * H * .42, Math.max(0, Cy + (by + rh * .955 - ly) * Z - bh - W * .035 - 10)).toFixed(1) + 'px,0)' : ''; dit.forEach(function (q) { q.style.transform = G ? '' : 'translate3d(' + (-part * W * .6).toFixed(1) + 'px,0,0)'; }); bas.style.visibility = part > .98 ? 'hidden' : ''; if (suite) suite.style.opacity = d > .02 ? 0 : 1;
        /* le matériel se pose un à un, puis passe sous la caméra */
        var pe = pas(.01, .32, d); et.style.transform = 'translate3d(' + (-mx * 8 * (1 - pe)).toFixed(1) + 'px,' + (pe * H * (G ? .05 : .14) - my * 3).toFixed(1) + 'px,0) scale(' + Math.exp(pe * 1.35).toFixed(4) + ')'; et.style.visibility = pe > .985 ? 'hidden' : '';
        if (pose < 2) {
          if (!place) place = skis.map(function (q) { q.style.transform = 'none'; var r = q.getBoundingClientRect(); return [r.right, r.top, q.offsetWidth, et.offsetWidth]; }); pose = t > 2.6 ? 2 : 1; var ew = place[0][3], tb = t - 1.36, sq = tb > 0 ? Math.exp(-7 * tb) * Math.sin(tb * 24) * .055 : 0, cb = lim((t - 1.04) / .32, 0, 1), ts = sort((t - 1.30) / .22);
          sol.style.transform = 'translate3d(0,' + ((1 - sort((t - .30) / .5)) * 104).toFixed(1) + '%,0)';
          skis.forEach(function (q, k) { var u = sort((t - .62 - k * .16) / .62); q.style.transform = 'translate3d(' + (-(1 - u) * 118).toFixed(2) + '%,0,0)'; if (u > .12 && u < .97) { var dl = (1 - u) * 1.18 * place[k][2]; neige(place[k][0] - dl * .991 - ew * .02, place[k][1] + dl * .131 + ew * .035, G ? 1 : 4, { an: -.5, ev: .7, v: 520, t: 6, noir: .2, voile: .16, f: .6 }); } });
          bd.forEach(function (q, k) { var u = lim((t - .52 - k * .13) / .55, 0, 1), v = u < 1 ? 1 - Math.pow(1 - u, 3) * Math.cos(u * 5) : 1; q.style.transform = 'translate3d(0,' + ((1 - v) * 105).toFixed(2) + '%,0)'; });
          ch.style.transform = 'translate3d(0,' + (-(1 - cb * cb) * H * 1.1).toFixed(1) + 'px,0) scale(' + (1 + sq).toFixed(4) + ',' + (1 - sq).toFixed(4) + ')'; omb.style.opacity = (cb * cb).toFixed(3); tas.style.transform = 'scale(' + (.7 + .3 * ts).toFixed(3) + ',' + ts.toFixed(3) + ')';
          if (tb > 0) une('bottes', function () { var r = ch.getBoundingClientRect(); neige(r.left + r.width * .5, r.bottom - 6, G ? 32 : 74, { ev: 1.25, v: 640, t: 8, noir: .12, l: r.width * .42, h: 6, voile: .22, f: .75, g: 1300 }); });
        }
        /* coup de carre puis gerbe */
        if (t < 1.4) { var k1 = sort(t / .34), k2 = pas(.30, .50, t); carre.style.transform = 'rotate(-15deg) scaleX(' + k1.toFixed(3) + ') scaleY(' + (1 - k2).toFixed(3) + ')';
          if (t > .02 && t < .36) { var fx = W * (1.05 - 1.1 * k1), fy = H * .62 + (W * .5 - fx) * .268; neige(fx, fy, 7, { an: -.9, ev: .5, v: 620, t: 5, noir: .55, voile: .1, f: .7 }); } } else if (carre.style.opacity !== '0') carre.style.opacity = 0;
        if (t > .25) une('gerbe', function () { var gx = bx + 1010 * s, gy = H * (G ? .80 : .97); neige(gx, gy, G ? 190 : 175, { ev: 1.05, v: G ? 1050 : 1500, t: 11, noir: .42, l: W * .16, h: 14, et: .16, f: 1.15, g: 1500, voile: .2 }); });
        if (t > .86) une('fouet', function () { neige(bx + 230 * s, by + 520 * s, 46, { an: Math.PI * .98, ev: .8, v: 900, t: 8, noir: .3, h: 120 * s, l: 60 * s }); });
      }

      /* ----- le monde dans le verre ----- */
      if (y < S[1] + L * .36) {
        g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H);
        if (monde.complete && monde.naturalWidth && t > .3) {
          var iw = monde.naturalWidth, ih = monde.naturalHeight, u0 = (y - D) / (S[1] - D), kk = Math.exp(mix(Math.log(166 * s * 1.25 / (iw * (G ? .8 : .55))), Math.log(Math.max(W / iw, H / ih) * 1.16), e));
          var chemin = function () { for (var i = 0; i < VERRE.length; i++) { var px = Cx + (bx + VERRE[i][0] * s + hx - lx) * Z, py = Cy + (by + VERRE[i][1] * s + hy - ly) * Z; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); };
          /* de près, la monture remplace la photo agrandie */
          if (d > .45) { g.globalAlpha = pas(.45, .80, d); g.beginPath(); g.rect(0, 0, W, H); chemin(); g.fillStyle = '#071718'; g.fill('evenodd'); g.globalAlpha = 1; }
          g.save(); g.beginPath(); chemin();
          g.clip(); g.globalAlpha = mix(.86, 1, pas(0, .2, d)) * pas(.3, .7, t);
          var ox = lim(.5 + mx * mix(.13, .035, e) + Math.sin(t * .33) * mix(.05, .008, e) + (u0 > 0 ? u0 * .05 : 0), .12, .88), oy = .5 + my * .03; var gx0 = lim(Cx - iw * kk * ox, d > .9 ? W - iw * kk : -9e9, d > .9 ? 0 : 9e9), gy0 = lim(Cy - ih * kk * oy, d > .9 ? H - ih * kk : -9e9, d > .9 ? 0 : 9e9);
          g.drawImage(monde, gx0, gy0, iw * kk, ih * kk);
          if (ombre) { var v0 = vol(lim((y - F0) / FL, 0, 1)); ombre.style.visibility = y > D * .86 && M[0].on ? 'visible' : 'hidden'; if (y > D * .86) ombre.style.transform = 'translate3d(' + (v0.x - ombre.offsetWidth / 2).toFixed(1) + 'px,' + (v0.y - ombre.offsetHeight / 2).toFixed(1) + 'px,0) rotate(' + v0.r.toFixed(2) + 'deg) scale(' + (v0.h / ombre.offsetHeight).toFixed(4) + ')'; }
          /* le verre : éclats et bord */
          g.globalAlpha = 1; var ec1 = 166 * s * Z, xg = Cx - ec1 / 2 + mx * ec1 * .06, lu = g.createLinearGradient(xg, Cy - ec1 * .3, xg + ec1, Cy + ec1 * .3), f = mix(.42, .13, e); lu.addColorStop(.10, 'rgba(255,240,210,0)'); lu.addColorStop(.17, 'rgba(255,240,210,' + f + ')'); lu.addColorStop(.25, 'rgba(255,240,210,' + f * .7 + ')'); lu.addColorStop(.255, 'rgba(255,240,210,0)'); lu.addColorStop(.29, 'rgba(255,240,210,' + f * .5 + ')'); lu.addColorStop(.31, 'rgba(255,240,210,0)'); lu.addColorStop(1, 'rgba(60,0,10,' + f * .8 + ')'); g.fillStyle = lu; g.fillRect(Math.max(0, Cx - ec1 * .6), Math.max(0, Cy - ec1 * .4), Math.min(W, ec1 * 1.2), Math.min(H, ec1 * .8));
          g.lineJoin = 'round'; g.strokeStyle = 'rgba(20,4,8,.5)'; g.lineWidth = Math.max(1, 5 * s * Z * mix(.8, .5, e)); g.stroke(); g.strokeStyle = 'rgba(20,4,8,.35)'; g.lineWidth *= 2.2; g.stroke(); g.restore();
        }
      }

      /* ----- six affiches ----- */
      var ici = -1; if (d > .62) ici = 0;
      for (var k = 0; k < 3; k++) {
        var o = M[k], qk = (y - S[k]) / L, on = (k ? qk > 0 : d > .60) && (k === 2 || y < S[k + 1] + L * .34); if (o.on !== on) { o.on = on; o.m.classList.toggle('on', on); }
        if (!on) { o.q = qk; continue; }
        var gauche = k % 2 === 0, sg = gauche ? -1 : 1, wq = lim(qk / .31, 0, 1), w = 1 - Math.pow(1 - wq, 2.4), tr = (1 - w) * (W + H * .56) * sg;
        if (k) {
          var fini = w >= 1; if (o.fini !== fini) { o.fini = fini; o.m.classList.toggle('fini', fini); o.m.classList.toggle('g', gauche); }
          o.m.style.transform = fini ? 'none' : 'translate3d(' + tr.toFixed(1) + 'px,0,0) skewX(' + (-12 * sg) + 'deg)'; o.i.style.transform = fini ? 'none' : 'skewX(' + (12 * sg) + 'deg) translate3d(' + (-tr).toFixed(1) + 'px,0,0)';
          if (wq > .02 && wq < .97 && Math.abs(but - y) > 1.5) for (var z = 0; z < 3; z++) { var ry = Math.random() * H, rx = (gauche ? W + H * .16 : -H * .16) + tr - Math.tan(12 * Math.PI / 180) * sg * (ry - H / 2); if (rx > -40 && rx < W + 40) neige(rx, ry, 3, { an: gauche ? -.35 : Math.PI + .35, ev: .7, v: 560, t: 6, noir: k === 4 ? .5 : 0, voile: .22, f: .7 }); }
          if (w > .5) ici = k;
        }
        var mq = k ? sort((qk - .06) / .36) : sort((d - .62) / .36), dx = k === 0 ? 0 : (1 - mq) * W * .62 * sg - lim(qk - .3, -.3, 1.1) * W * (G ? .012 : .035) * sg, ech = k === 0 ? 1 + (1 - mq) * .9 : 1;
        o.w.style.transform = 'translate(-50%,-50%) ' + 'translate3d(' + dx.toFixed(1) + 'px,' + (o.dy || 0).toFixed(1) + 'px,0) scale(' + ech.toFixed(3) + ')'; if (k === 0) o.w.style.opacity = pas(0, .5, mq);
        joue[k](qk, t, o, dt); o.q = qk;
      }
      /* les trois dernières affiches défilent avec la page, leur objet joue pendant qu'elles montent */
      LIB.forEach(function (o, i) {
        var r = o.m.getBoundingClientRect(), p = (H - r.top) / r.height, on = p > 0 && r.bottom > 0, k = i + 3, sg = k % 2 ? 1 : -1; if (o.on !== on) { o.on = on; o.m.classList.toggle('on', on); }
        if (!on) { p = lim(p, 0, 2); if (o.p === p) return; o.p = p; } else { o.p += (p - o.p) * am; p = o.p; }
        var mq = sort((p - [.58, .38, .10][i]) / .32); o.w.style.transform = (k === 5 ? '' : 'translate(-50%,-50%) ') + 'translate3d(' + ((1 - mq) * W * .62 * sg - lim(p - 1, 0, 1) * W * (G ? .02 : .05) * sg).toFixed(1) + 'px,' + (o.dy || 0).toFixed(1) + 'px,0)';
        joue[k]([p * .8 - .1, p * .9 - .1, p * .95 - .27][i], t, o, dt);
      });
      var vu = d > .66; titre.style.opacity = vu ? 1 : 0;
      if (ici !== couche) { couche = ici; if (ici >= 0) { titre.style.color = CO[ici]; } }
      avantY = y; requestAnimationFrame(boucle);
    }

    var carve = $('.j-carve'), trace = $('.m-skis .trace'), ev = $$('.eventail img'), casq = $('.j-casque'), sk = [$('.s-rouge'), $('.s-bleu'), $('.s-multi')], kit = [$('.m-avl .k1'), $('.m-avl .k2'), $('.m-avl .k3')], pousse = [0, 0, 0, 0];
    ev.forEach(function (b, k) { b.addEventListener('pointerenter', function () { pousse[k] = 1; }); });
    var joue = [
      function () {},
      /* skis : le même skieur, masque levé, en vraies couleurs ; puis celui qui carve */
      function (q, t) {
        var v = vol(lim((y - F0) / FL, 0, 1)), hh = v.h, r = hh / saut.offsetHeight || 1;
        saut.style.transformOrigin = '50% 50%'; saut.style.transform = 'translate3d(' + (v.x - saut.offsetWidth / 2).toFixed(1) + 'px,' + (v.y - saut.offsetHeight / 2).toFixed(1) + 'px,0) rotate(' + v.r.toFixed(2) + 'deg) scale(' + r.toFixed(4) + ')';
        var u = lim((q - .34) / .98, 0, 1), cw = carve.offsetWidth, l0 = carve.offsetLeft, dx = mix(W * 1.04 - l0, -cw * .62 - l0, Math.pow(u, .86)), dy = (dx + l0 - W * .3) * -.095 + Math.sin(t * 5) * 1.2; carve.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) rotate(' + (Math.sin(t * 2.1) * .8).toFixed(2) + 'deg)';
        var px = l0 + dx + cw * .30; trace.style.transform = 'rotate(-5.5deg) scaleX(' + lim(1.02 - px / W, 0, 1.1).toFixed(3) + ')';
        if (u > .01 && u < .99) { var bouge = lim(Math.abs(but_() - y) / 20, 0, 1), py = carve.offsetTop + dy + carve.offsetHeight * .93; if (bouge > .1 || Math.random() < .45) neige(px, py, bouge > .1 ? 7 : 2, { an: -.55, ev: .5, v: 620 * (.45 + bouge), t: 6.5, l: cw * .10, voile: .28, f: .9, g: 760 }); }
      },
      /* planches : un jeu de cartes qu'on ouvre */
      function (q, t) {
        var m = sort((q + .02) / .27), ou = pas(.12, .46, q), pasv = (G ? 13.5 : 20);
        ev.forEach(function (b, k) { pousse[k] *= .94; b.style.transform = 'translate3d(0,' + ((1 - m) * H * .95 - pousse[k] * H * .05).toFixed(1) + 'px,0) rotate(' + ((k - 1.5) * pasv * ou + (1 - ou) * (k - 1.5) * 1.6 + mx * (k - 1.5) * 1.6 + mx * 3 + Math.sin(t * .8 + k) * .7).toFixed(2) + 'deg)'; });
        if (q > .16 && (!this.b)) { this.b = 1; neige(W / 2, H, 70, { ev: 1, v: 1100, t: 9, l: W * .16, g: 1300 }); } if (q < .05) this.b = 0;
      },
      /* casque : il tombe, rebondit sur le mot */
      function (q, t, o) {
        var u = lim((q - .16) / .52, 0, 1), yb = u < .4 ? -(1 - Math.pow(u / .4, 2)) : u < .7 ? -.09 * 4 * ((u - .4) / .3) * (1 - (u - .4) / .3) : u < .89 ? -.03 * 4 * ((u - .7) / .19) * (1 - (u - .7) / .19) : 0, ro = u < .4 ? mix(-210, -14, u / .4) : u < .7 ? mix(-14, 9, (u - .4) / .3) : mix(9, 0, pas(.7, .95, u));
        casq.style.transform = 'translate3d(' + (mx * 10).toFixed(1) + 'px,' + (yb * H * .92).toFixed(1) + 'px,0) rotate(' + (ro + (u > .9 ? Math.sin(t * 1.3) * 2.6 + mx * 7 : 0)).toFixed(2) + 'deg)';
        var choc = u >= .4 ? Math.exp(-(u - .4) * 26) + .4 * (u >= .7 ? Math.exp(-(u - .7) * 34) : 0) : 0; o.dy = choc * H * .035;
        if (u >= .4 && (o.u || 0) < .4) { var r = casq.getBoundingClientRect(); neige(r.left + r.width / 2, r.bottom - 6, 60, { an: -Math.PI / 2, ev: 1.5, v: 700, t: 7, noir: .35, l: r.width * .3, g: 1300 }); } o.u = u;
      },
      /* vêtements : trois skieurs nous dépassent et filent dans la photo */
      function (q, t) {
        (G ? [[.08, 1.15, .02, 1.7], [.12, -1.2, .05, 1.8], [.16, 1.35, .03, 1.7]] : [[.10, -.10, .60, 2.3], [.16, -.55, .75, 2.5], [.20, .62, .95, 2.7]]).forEach(function (c, k) {
          var u = sort((q - c[0]) / .62), v = 1 - u, i = sk[k], f = lim(q - .6, 0, .8); i.style.transform = 'translate3d(' + (v * c[1] * W + Math.sin(q * 9 + k * 2) * v * W * .06).toFixed(1) + 'px,' + (v * c[2] * H - f * H * .018).toFixed(1) + 'px,0) scale(' + (1 + v * (c[3] - 1) - f * .05).toFixed(4) + ') rotate(' + (Math.sin(t * 1.1 + k) * .5).toFixed(2) + 'deg)';
          if (u > .02 && u < .985 && vit > 1) { var r = i.getBoundingClientRect(); if (r.top < H && r.right > 0 && r.left < W) neige(r.left + r.width * [.45, .6, .36][k], r.top + r.height * .82, 3, { an: -Math.PI / 2 + .3, ev: .9, v: 330, t: 5, voile: .5, f: .8, noir: .12, g: 500 }); }
        });
      },
      /* avalanche : le kit sort de la neige */
      function (q, t, o) {
        kit.forEach(function (i, k) { var u = lim((q - .07 - k * .045) / .27, 0, 1), b = 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2), a = [-9, 4, 8][k]; i.style.transform = 'translate3d(0,' + ((1 - b) * H * .95).toFixed(1) + 'px,0) rotate(' + (a + mx * (k - 1) * 2 + Math.sin(t * .9 + k * 1.7) * .9 - (1 - b) * 18).toFixed(2) + 'deg)';
          if (u > .22 && !(o.e[k])) { o.e[k] = 1; var r = i.parentElement.getBoundingClientRect(); neige(r.left + r.width * [.16, .5, .76][k], r.bottom - 4, 46, { ev: .75, v: 900, t: 8, l: 46, g: 1400 }); } if (u <= .02) o.e[k] = 0; });
      }
    ];
    function but_() { return lim(-colle.getBoundingClientRect().top, 0, colle.offsetHeight); }

    /* toucher le rider : il fait tourner sa planche */
    hero.addEventListener('click', function (e) { if (e.target.closest('a')) return; cible += 360; neige(e.clientX, e.clientY, 80, { ev: Math.PI, v: 900, t: 9, noir: .4 }); });
    rid.style.cursor = 'pointer';
    function lance() { if (!marche) { marche = true; requestAnimationFrame(boucle); } }
    new IntersectionObserver(function (l) { visible = l[0].isIntersecting; if (visible) lance(); }).observe(film);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) lance(); }); lance();
    var part0 = function () { if (!t0) { t0 = performance.now(); if (!t1) t1 = t0; } };
    Promise.all([pl[0], pl[1], co, te, sol, ch].concat(skis, bd).map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; }).concat(document.fonts ? document.fonts.ready : 0)).then(part0); setTimeout(part0, 9000); setTimeout(function () { if (!t1) t1 = performance.now() - 500; }, 900);
  })();

  /* ---------- la fin : il repart vers la montagne et laisse sa trace ---------- */
  var fin = $('.fin figure');
  if (fin) (function () {
    var rub = $('.ruban', fin), pa = $('.part', fin), u = 0, va = false, vis = false, W, H;
    function boucle() {
      if (!vis) { va = false; return; } var r = fin.getBoundingClientRect(); W = r.width; H = r.height; var b = lim((innerHeight - r.top - H * .22) / (H * .86), 0, 1); u += (b - u) * .09; if (Math.abs(b - u) < .001) u = b;
      var t = .97 * Math.pow(u, .85), z = 1 + 2.4 * t, x = .585 + .30 * Math.sin(t * 6.6 + .35) / Math.pow(z, .72), y = .3484 + .6516 / z, k = 1.2 / z + .26;
      rub.style.clipPath = 'inset(' + (y * 100).toFixed(2) + '% 0 0 0)'; pa.style.transform = 'translate3d(' + (x * W - pa.offsetWidth * .28).toFixed(1) + 'px,' + (y * H - pa.offsetHeight * .77).toFixed(1) + 'px,0) scale(' + k.toFixed(4) + ') rotate(' + (Math.cos(t * 6.6 + .35) * -7).toFixed(2) + 'deg)'; pa.style.opacity = u > .004 ? 1 : 0;
      if (Math.abs(b - u) > .01 && u > .01) neige(r.left + x * W, r.top + y * H, 3, { an: -1.2, ev: 1, v: 420 / z + 90, t: 9 / z + 2, voile: .3, l: 60 / z, f: .7, g: 500 });
      if (u === b) va = false; else requestAnimationFrame(boucle);
    }
    function lance() { if (vis && !va) { va = true; requestAnimationFrame(boucle); } } addEventListener('scroll', lance, { passive: true }); addEventListener('resize', lance);
    new IntersectionObserver(function (l) { vis = l[0].isIntersecting; lance(); }).observe(fin);
  })();

  /* ---------- page du matériel : il entre dans la photo en virage ---------- */
  var vir = $('.snow .sk');
  if (vir) (function () {
    var img = vir, t0 = 0, sec = img.closest('.over'), fini = 0;
    function boucle(n) {
      var t = (n - t0) / 1000, u = sort((t - .18) / 1.25), v = 1 - u, r; img.style.transform = 'translate3d(' + (v * innerWidth * .85).toFixed(1) + 'px,' + (-v * innerWidth * .10).toFixed(1) + 'px,0) rotate(' + (v * 9).toFixed(2) + 'deg) scale(' + (1 - v * .18).toFixed(3) + ')';
      if (t > .2 && t < 1.25) { r = img.getBoundingClientRect(); neige(r.left + r.width * .24, r.top + r.height * .68, 9, { an: -.5, ev: .55, v: 760, t: 7, voile: .3, l: r.width * .08, f: .9 }); }
      if (t < 1.6) requestAnimationFrame(boucle);
    }
    img.style.transform = 'translate3d(90vw,-9vw,0)'; var go = function () { if (!t0) { t0 = performance.now(); requestAnimationFrame(boucle); } }; img.decode ? img.decode().then(go, go) : go(); setTimeout(go, 9000);
  })();

  /* ---------- le sac se remplit ---------- */
  var sac = $('.sac');
  if (sac) (function () {
    var cases = $$('.ch input'), dit = $('p', sac), nb = $('.nb'), corps = $$('.sac-f,.sac-d', sac);
    function compte() { var n = cases.filter(function (c) { return c.checked; }).length; dit.innerHTML = '<b>' + (n ? dit.dataset.s + ': ' + n : dit.dataset.v) + '</b>'; nb.textContent = n || ''; }
    function tasse(d) { corps.forEach(function (c) { c.animate([{ transform: 'none' }, { transform: 'scale(1.05,.91)', offset: .3 }, { transform: 'scale(.98,1.04)', offset: .6 }, { transform: 'none' }], { duration: 420, delay: d, easing: 'ease-out' }); }); }
    cases.forEach(function (c) {
      var a = $('.a' + c.dataset.i, sac);
      function va(vite) {
        a.getAnimations().forEach(function (x) { x.cancel(); });
        if (c.checked) {
          a.classList.add('la'); if (vite) return compte(); var r = a.getBoundingClientRect(), l = c.parentElement.getBoundingClientRect(), dx = l.left + 40 - r.left - r.width / 2, dy = l.top + l.height / 2 - r.top - r.height / 2, h = Math.min(dy, 0) - r.height * .75 - 60;
          a.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.25) rotate(-60deg)', opacity: 0, easing: 'cubic-bezier(.2,.7,.4,1)' }, { opacity: 1, offset: .12 }, { transform: 'translate(' + dx * .22 + 'px,' + h + 'px) scale(1.08) rotate(24deg)', offset: .5, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: 'translate(0,' + r.height * .10 + 'px)', offset: .78, easing: 'ease-out' }, { transform: 'translate(0,' + -r.height * .06 + 'px) rotate(-3deg)', offset: .89, easing: 'ease-in' }, { transform: 'none' }], { duration: 860 });
          tasse(650); setTimeout(function () { var q = sac.getBoundingClientRect(); neige(q.left + q.width / 2, q.top + q.height * .52, 18, { ev: 1.1, v: 420, t: 5, l: q.width * .25, voile: .05 }); }, 660);
        } else { a.classList.remove('la'); a.animate([{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'translateY(-60%) rotate(14deg)', offset: .5 }, { opacity: 0, transform: 'translate(40%,-90%) rotate(40deg) scale(.7)' }], { duration: 420, easing: 'ease-out' }); tasse(0); }
        compte();
      }
      c.addEventListener('change', function () { va(); }); a.addEventListener('click', function () { c.checked = false; va(); }); if (c.checked) va(1);
    });
  })();

  /* ---------- le jeu : chercher le bipeur sous la neige ---------- */
  var champ = $('.champ');
  if (champ) (function () {
    var bip = $('.bip', champ), num = $('.lu b', bip), num2 = $('em', bip), fl = $('.lu svg', bip), cs = $('.sillon', champ), g = cs.getContext('2d'), tr = $('.tresor', champ), h2 = $('h2', champ), titre = h2.textContent, bm = $('.j-montre', champ), libm = bm.textContent, bs = $('.j-son', champ), txt = $('.jeu-t', champ);
    var W, H, D, x, y, vx, vy, px, py, cx, cy, fini, auto = 0, a0, vis = false, va = false, prochain = 0, pas_ = [], son = null, bougé = 0, pings = [0, 1, 2, 3].map(function () { var i = document.createElement('i'); i.className = 'ping'; bip.insertBefore(i, bip.firstChild); return i; }), np = 0;
    function taille() { W = champ.clientWidth; H = champ.clientHeight; D = Math.min(devicePixelRatio || 1, 1.5); cs.width = W * D; cs.height = H * D; g.setTransform(D, 0, 0, D, 0, 0); g.lineCap = 'round'; }
    function neuf() {
      taille(); fini = false; auto = 0; champ.classList.remove('gagne'); h2.textContent = titre; bm.textContent = libm; bip.style.opacity = 1; bip.style.visibility = ''; tr.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
      var bt = txt.offsetTop + txt.offsetHeight; if (innerWidth > 1000) { cx = W * has(.60, .82); cy = H * has(.34, .66); x = W * .40; y = H * .84; } else { cx = W * has(.46, .53); cy = Math.min(H - 180, Math.max(bt + 160, bt + (H - bt) * has(.44, .56))); x = Math.max(W * .15, $('.lu', bip).offsetWidth / 2 + 8); y = Math.min(H, innerHeight) - (bip.offsetHeight - 82) - 82; }
      vx = px = x; vy = py = y; pas_ = [[x, y + 24]]; pose();
    }
    var dist = function () { return Math.hypot(cx - x, cy - y); };
    function pose() { bip.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + lim((vx - x) * .06, -14, 14).toFixed(1) + 'deg)'; }
    function bipbip() { if (!son) return; var o = son.createOscillator(), v = son.createGain(), t = son.currentTime; o.frequency.value = 2350; o.type = 'square'; v.gain.setValueAtTime(.035, t); v.gain.exponentialRampToValueAtTime(.0001, t + .07); o.connect(v); v.connect(son.destination); o.start(t); o.stop(t + .08); }
    function trouve() {
      fini = true; var X0 = cx, Y0 = cy, bo = champ.getBoundingClientRect(); tr.style.transform = 'translate3d(' + X0 + 'px,' + Y0 + 'px,0)'; if (navigator.vibrate && bougé) navigator.vibrate([30, 40, 90]);
      bip.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).onfinish = function () { if (fini) bip.style.visibility = 'hidden'; };
      var S = $('.t2', tr), P = $('.t3', tr), B = $('.t1', tr), f = { fill: 'both' };
      S.animate([{ opacity: 0, transform: 'translate(60px,' + -H + 'px) rotate(-18deg)' }, { opacity: 1, offset: .2 }, { opacity: 1, transform: 'translate(0,26px) rotate(-10deg)', offset: .8 }, { opacity: 1, transform: 'rotate(-12deg)' }], Object.assign({ duration: 430, delay: 160, easing: 'cubic-bezier(.6,0,.9,.5)' }, f));
      setTimeout(function () { if (!fini) return; bo = champ.getBoundingClientRect(); champ.animate([{ transform: 'translateY(7px)' }, { transform: 'translateY(-4px)' }, { transform: 'none' }], { duration: 220 }); neige(bo.left + X0, bo.top + Y0, 60, { ev: Math.PI, v: 620, t: 8, noir: .12 }); }, 560);
      setTimeout(function () { if (!fini) return; bo = champ.getBoundingClientRect(); neige(bo.left + X0, bo.top + Y0, 190, { ev: Math.PI, v: 1250, t: 12, noir: .16, voile: .3, l: 60, h: 60, f: 1.2 }); trou(); },  860);
      P.animate([{ opacity: 0, transform: 'translate(-60px,90px) rotate(-40deg) scale(.3)' }, { opacity: 1, transform: 'translate(8px,-34px) rotate(22deg) scale(1.08)', offset: .62 }, { opacity: 1, transform: 'rotate(16deg)' }], Object.assign({ duration: 640, delay: 900, easing: 'cubic-bezier(.2,.8,.3,1)' }, f));
      B.animate([{ opacity: 0, transform: 'translate(110px,60px) rotate(60deg) scale(.3)' }, { opacity: 1, transform: 'translate(-8px,-30px) rotate(-22deg) scale(1.1)', offset: .62 }, { opacity: 1, transform: 'rotate(-14deg)' }], Object.assign({ duration: 640, delay: 960, easing: 'cubic-bezier(.2,.8,.3,1)' }, f));
      setTimeout(function () { if (!fini) return; champ.classList.add('gagne'); majFab(); h2.textContent = h2.dataset.ok; bm.textContent = bm.dataset.encore; h2.animate([{ transform: 'translateX(-30px) scale(1.5) rotate(-5deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1)' }); }, 1050);
    }
    function bloc(x, y, t, c) { g.fillStyle = c; g.beginPath(); for (var i = 0, n = t > 40 ? 15 : 7, a0 = Math.random() * 6, q = []; i < n; i++) { var a = a0 + i / n * 6.283, r = t * (n > 7 ? has(.90, 1.06) : has(.66, 1.12)); q.push([x + Math.cos(a) * r, y + Math.sin(a) * r * .8]); } for (i = 0; i <= n; i++) { var u = q[i % n], v = q[(i + 1) % n]; i ? g.quadraticCurveTo(u[0], u[1], (u[0] + v[0]) / 2, (u[1] + v[1]) / 2) : g.moveTo((u[0] + v[0]) / 2, (u[1] + v[1]) / 2); } g.closePath(); g.fill(); }
    function trou() {
      var r = innerWidth > 1000 ? 170 : 112, k, q = g.createRadialGradient(cx, cy + 10, r * .1, cx, cy, r * 1.15); q.addColorStop(0, 'rgba(38,86,132,.80)'); q.addColorStop(.62, 'rgba(84,138,184,.55)'); q.addColorStop(.86, 'rgba(140,188,222,.35)'); q.addColorStop(1, 'rgba(170,208,234,0)');
      g.save(); g.translate(cx, cy); g.scale(1.3, 1); g.translate(-cx, -cy); bloc(cx, cy, r, q); bloc(cx, cy, r * .94, q); g.restore();
      for (k = 0; k < 120; k++) { var a = Math.random() * 6.3, d = r * (.98 + Math.pow(Math.random(), 2.4) * .95), t = has(3, 17) * (1.25 - d / r * .45), X = cx + Math.cos(a) * d * 1.28, Y = cy + Math.sin(a) * d * .98; bloc(X + t * .35, Y + t * .5, t, 'rgba(72,122,166,.42)'); bloc(X, Y, t, k % 3 ? '#fff' : '#E6F3FC'); }
    }
    function boucle(n) {
      if (!vis || document.hidden) { va = false; return; }
      if (!fini) {
        if (auto) { var u = (n - a0) / 2600; if (u >= 1) { vx = cx; vy = cy; } else { var e = u * u * (3 - 2 * u), r = (1 - e) * Math.min(W, H) * .30 * Math.sin(e * 9); vx = mix(auto.x, cx, e) + r; vy = mix(auto.y, cy, e) - r * .55; } }
        else if (!bougé) { vx = px + Math.sin(n / 700) * 10; }
        x += (vx - x) * .16; y += (vy - y) * .16; pose();
        if (Math.hypot(x - px, y - py) > 5 && bougé) { pas_.push([x, y + 24]); if (pas_.length > 12) pas_.shift(); [['#6FA6CF', -5, -6, 20], ['#fff', 5, 6, 21], ['#BEDDF1', 0, 0, 20]].forEach(function (c) { g.strokeStyle = c[0]; g.lineWidth = c[3]; g.lineJoin = 'round'; g.beginPath(); (c[1] ? pas_.slice(-2) : pas_).forEach(function (a, i) { i ? g.lineTo(a[0] + c[1], a[1] + c[2]) : g.moveTo(a[0] + c[1], a[1] + c[2]); }); g.stroke(); }); var lo = Math.hypot(x - px, y - py) || 1, nx = -(y - py) / lo, ny = (x - px) / lo; for (var b = 0; b < 4; b++) { var co_ = b % 2 ? 1 : -1, ec_ = co_ * has(12, 19), re = Math.random(), X = px + (x - px) * re + nx * ec_, Y = py + (y - py) * re + 24 + ny * ec_, ta = has(1.6, 5.2); bloc(X + 1.4, Y + 2, ta, 'rgba(96,150,192,.5)'); bloc(X, Y, ta, '#fff'); } px = x; py = y; }
        var d = dist(), m = Math.max(0, d / Math.hypot(W, H) * 62), s = m < 10 ? m.toFixed(1) : String(Math.round(m)); if (num.textContent !== s) num.textContent = num2.textContent = s;
        fl.style.transform = 'rotate(' + (Math.atan2(cy - y, cx - x) * 180 / Math.PI + 90).toFixed(1) + 'deg)';
        if (n > prochain) { prochain = n + lim(m * 34, 85, 1100); pings[np++ % 4].animate([{ opacity: 0, transform: 'scale(.18)' }, { opacity: .95, offset: .15 }, { opacity: 0, transform: 'scale(' + lim(.7 + m / 40, .7, 1.3) + ')' }], { duration: lim(m * 40, 260, 1000), easing: 'ease-out' }); if (bougé) bipbip(); }
        if (d < (innerWidth > 1000 ? 26 : 22) && bougé) trouve();
      }
      requestAnimationFrame(boucle);
    }
    function vers(e) { var r = champ.getBoundingClientRect(); vx = lim(e.clientX - r.left, 20, W - 20); vy = lim(e.clientY - r.top, 40, H - 20); bougé = 1; auto = 0; }
    champ.addEventListener('pointermove', function (e) { if (fini || e.pointerType !== 'mouse' || e.target.closest('.jeu-t')) return; if (e.clientY - champ.getBoundingClientRect().top > 0) vers(e); });
    champ.addEventListener('click', function (e) { if (!fini && !e.target.closest('.jeu-t') && e.detail) vers(e); });
    /* au doigt : on tient l'appareil, le nombre reste visible au-dessus */
    var tenu = 0; bip.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') return; tenu = 1; bip.setPointerCapture(e.pointerId); e.preventDefault(); }); bip.addEventListener('pointermove', function (e) { if (tenu && !fini) vers(e); }); ['pointerup', 'pointercancel'].forEach(function (k) { bip.addEventListener(k, function () { tenu = 0; }); });
    bip.addEventListener('keydown', function (e) { var k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!k || fini) return; e.preventDefault(); bougé = 1; auto = 0; vx = lim(vx + k[0] * 34, 20, W - 20); vy = lim(vy + k[1] * 34, 40, H - 20); });
    bm.addEventListener('click', function () { if (fini) { bougé = 0; neuf(); g.clearRect(0, 0, W, H); return; } bougé = 1; auto = { x: x, y: y }; a0 = performance.now(); });
    bs.addEventListener('click', function () { if (son) { son.close(); son = null; } else { var A = window.AudioContext || window.webkitAudioContext; if (A) son = new A(); } bs.setAttribute('aria-pressed', son ? 'true' : 'false'); });
    neuf(); var lw = innerWidth; addEventListener('resize', function () { if (innerWidth !== lw) { lw = innerWidth; neuf(); } });
    if (document.fonts) document.fonts.ready.then(function () { if (!bougé) neuf(); });
    new IntersectionObserver(function (l) { vis = l[0].isIntersecting; if (vis && !va) { va = true; requestAnimationFrame(boucle); } }).observe(champ);
  })();

  /* ---------- arrivées : seulement ce qui est encore sous l'écran ---------- */
  var arr = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('la'); arr.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  $$('.fin .ct-t>*,.ct .ct-t>*,.ls-t>*,.or>*,.tri li,.ex>*,.mos h2,.mos .cap').forEach(function (e) { if (e.getBoundingClientRect().top < innerHeight) return; var f = [].indexOf.call(e.parentElement.children, e); if (!e.matches('.mos *')) { e.style.setProperty('--ret', Math.min(f, 4) * .09 + 's'); e.style.setProperty('--rec', Math.min(f, 4) * .09 + 's'); } e.classList.add('av2'); arr.observe(e); });
  $$('.mos figure img,.m6 .kit').forEach(function (e) { if (e.getBoundingClientRect().top < innerHeight) return; e.classList.add('co'); arr.observe(e); });
})();
