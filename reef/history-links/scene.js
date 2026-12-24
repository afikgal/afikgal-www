// Everything drawn in 3D: sky, terrain, water, trees, grass, flag, balls and aim marks.
function makeScene(canvas) {
  const T = THREE, G = Golf, V = (x, y, z) => new T.Vector3(x, y, z);
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.setScissorTest(true);
  const scene = new T.Scene(), FOG = new T.Color(.56, .70, .82); scene.fog = new T.Fog(FOG, 180, 1300);
  const SUN = V(-.66, .56, .30).normalize();
  const NOISE = `float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
    float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){return vn(p)*.5+vn(p*2.03+7.)*.26+vn(p*4.1+3.)*.14+vn(p*8.3)*.1;}`;

  // Sky, drawn once into a cube and reused for the background and reflections.
  const cube = new T.WebGLCubeRenderTarget(768, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
  {
    const s = new T.Scene(), m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, toneMapped: false, uniforms: { sun: { value: SUN }, fog: { value: FOG } },
      vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: NOISE + `varying vec3 d;uniform vec3 sun,fog;void main(){vec3 v=normalize(d);float h=max(v.y,0.);
        vec3 c=mix(fog,vec3(.10,.27,.62),pow(smoothstep(0.,.75,h),.62));float s=max(dot(v,sun),0.);
        c+=vec3(1.,.85,.6)*(pow(s,8.)*.12+pow(s,90.)*.35)+vec3(1.,.95,.85)*smoothstep(.9993,.9997,s)*14.;
        vec2 p=v.xz/(h+.16)*1.25;float n=fb(p+vec2(3.,1.)),k=smoothstep(.50,.74,n)*smoothstep(.015,.2,h);
        float lit=clamp((n-fb(p+vec2(3.,1.)+sun.xz*.16))*3.+.62,0.,1.);
        c=mix(c,mix(vec3(.55,.62,.72),vec3(1.35,1.3,1.22),lit),k*.88);gl_FragColor=vec4(c,1.);}` });
    s.add(new T.Mesh(new T.SphereGeometry(50, 48, 24), m)); new T.CubeCamera(.1, 100, cube).update(renderer, s); m.dispose();
  }
  scene.background = cube.texture;
  scene.add(new T.HemisphereLight(0xbfd8f2, 0x56682f, 1.5));
  const sun = new T.DirectionalLight(0xffedd0, 3.6); sun.castShadow = true; sun.shadow.bias = -.0006; sun.shadow.normalBias = .25; scene.add(sun, sun.target);

  // Painted textures
  const paint = (w, h, fn, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const leafTex = paint(256, 256, (g, w) => { const r = G.rng(5); for (let i = 0; i < 330; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 108, x = w / 2 + Math.cos(a) * q, y = w / 2 + Math.sin(a) * q; g.save(); g.translate(x, y); g.rotate(r() * 6.28); const l = 26 + r() * 30 + (i / 330) * 14; g.fillStyle = `hsl(${78 + r() * 26} ${38 + r() * 18}% ${l}%)`; g.beginPath(); g.ellipse(0, 0, 6 + r() * 7, 3.5 + r() * 3.5, 0, 0, 7); g.fill(); g.restore(); } });
  const pineTex = paint(256, 256, (g, w) => { const r = G.rng(8); for (let k = 0; k < 9; k++) { const y0 = 20 + k * 25, len = 118 - Math.abs(k - 5) * 9; for (const s of [-1, 1]) for (let i = 0; i < 64; i++) { const t = i / 64, x = w / 2 + s * t * len, y = y0 + t * 20; g.strokeStyle = `hsl(${105 + r() * 28} ${28 + r() * 16}% ${27 + r() * 26}%)`; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * (5 + r() * 12), y + 7 + r() * 17); g.stroke(); } } });
  const barkTex = paint(64, 128, (g, w, h) => { g.fillStyle = '#5b4a39'; g.fillRect(0, 0, w, h); const r = G.rng(3); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${r() < .5 ? '25,18,12' : '150,128,102'},.35)`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 8 + r() * 26); } });
  const softTex = paint(64, 64, g => { const q = g.createRadialGradient(32, 32, 4, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,.75)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });

  // Tree shapes: many small leaf cards with rounded lighting.
  function cards(list) { const p = [], n = [], u = [], ix = []; for (const c of list) { const b = p.length / 3; for (const [a, e] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const v = V(0, 0, 0).addScaledVector(c.a, a * c.s).addScaledVector(c.b, e * c.s).add(c.c); p.push(v.x, v.y, v.z); const q = c.n ? c.n : v.clone().sub(c.o).normalize(); n.push(q.x, q.y, q.z); u.push((a + 1) / 2, (e + 1) / 2); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g; }
  const oakGeo = (() => { const r = G.rng(17), L = [], o = V(0, .55, 0); for (let i = 0; i < 46; i++) { const y = 1 - 2 * (i + .5) / 46, a = i * 2.4, q = Math.sqrt(1 - y * y), w = .8 + r() * .3, c = V(Math.cos(a) * q * .31 * w, .62 + y * .27 * w, Math.sin(a) * q * .31 * w); const e = new T.Euler(r() * 6, r() * 6, r() * 6); L.push({ c, a: V(1, 0, 0).applyEuler(e), b: V(0, 1, 0).applyEuler(e), s: .13 + r() * .06, o }); } return cards(L); })();
  const pineGeo = (() => { const r = G.rng(29), L = []; for (let k = 0; k < 9; k++) { const y = .2 + k * .088, R = .21 * (1 - k / 9.6), m = 6; for (let i = 0; i < m; i++) { const a = i / m * 6.28 + k * .7 + r() * .3, out = V(Math.cos(a), 0, Math.sin(a)), side = V(-Math.sin(a), 0, Math.cos(a)); L.push({ c: out.clone().multiplyScalar(R * .55).setY(y), a: side, b: V(0, .75, 0).addScaledVector(out, -.62).normalize(), s: R * .62 + .035, n: out.clone().setY(.55).normalize() }); } } return cards(L); })();
  const trunkGeo = new T.CylinderGeometry(.014, .026, .6, 7).translate(0, .28, 0);
  const leafMat = map => { const m = new T.MeshLambertMaterial({ map, alphaTest: .42, side: T.DoubleSide }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <clipping_planes_fragment>', 'if(vViewPosition.z<7.)discard;'); }; return m; };
  const oakMat = leafMat(leafTex), pineMat = leafMat(pineTex), barkMat = new T.MeshLambertMaterial({ map: barkTex });

  // Terrain material: crisp surface edges from a distance map, plus mowing stripes and grain.
  const terrainMat = () => { const u = { sd: { value: null }, sdT: { value: null }, org: { value: new T.Vector2() }, ext: { value: new T.Vector2() } }; const m = new T.MeshLambertMaterial(); m.userData.u = u;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;');
      s.fragmentShader = NOISE + 'varying vec3 vW;uniform sampler2D sd,sdT;uniform vec2 org,ext;\n' + s.fragmentShader.replace('#include <color_fragment>', `
        vec2 w=vec2(vW.x,-vW.z),q=(w-org)/ext;vec4 S=(texture2D(sd,q)-.5)*16.;float tee=(texture2D(sdT,q).r-.5)*16.;
        float far=length(vViewPosition),aa=max(.12,far*.006);
        float n1=vn(w*.05),n2=vn(w*.4),n3=mix(vn(w*2.7),.5,smoothstep(25.,120.,far)),n4=mix(vn(w*vec2(21.,15.))*.6+vn(w*47.)*.4,.5,smoothstep(5.,40.,far));
        float grain=.62+.5*n3+.42*n4-.08;
        vec3 rough=mix(vec3(.050,.098,.018),vec3(.115,.150,.035),n1*.55+n2*.45)*(.55+.55*n3+.6*n4);
        float st=smoothstep(-.12,.12,sin(w.x*.62+w.y*.10)),s2=smoothstep(-.2,.2,sin(w.x*1.9)),s3=smoothstep(-.2,.2,sin(w.y*1.9));
        vec3 fair=mix(vec3(.088,.185,.030),vec3(.125,.240,.045),st)*(.9+.2*n1)*(.72+.28*grain+.12*(n2-.5));
        vec3 green=mix(vec3(.125,.270,.058),vec3(.155,.315,.072),s2*.5+s3*.5)*(.9+.1*n2+.12*(n4-.5));
        vec3 sand=vec3(.70,.59,.41)*(.86+.12*n2+.07*sin(w.y*7.+n2*9.)*smoothstep(40.,8.,far)+.16*(n4-.5));
        vec3 c=rough;
        c=mix(c,fair*.86,smoothstep(1.6+aa,1.6-aa,S.r));c=mix(c,fair,smoothstep(aa,-aa,S.r));
        c=mix(c,fair*1.04,smoothstep(1.8+aa,1.8-aa,S.g));
        c=mix(c,green,smoothstep(aa,-aa,tee));
        c=mix(c,vec3(.10,.085,.03)*grain,smoothstep(.45+aa,.3-aa*.2,S.b));c=mix(c,sand,smoothstep(aa*.6,-aa*.6,S.b));
        c=mix(c,green,smoothstep(aa,-aa,S.g));
        c=mix(c,vec3(.085,.07,.035)*(.7+.6*n3),smoothstep(.75,.15,vW.y));
        float o=length(max(max(org-w,w-org-ext),0.));c=mix(c,mix(vec3(.030,.062,.018),vec3(.060,.095,.030),vn(w*.09)*.6+vn(w*.021)*.4),smoothstep(10.,120.,o));
        diffuseColor.rgb=c;`); };
    return m; };
  const groundMat = terrainMat();

  const waterMat = new T.ShaderMaterial({ transparent: true, uniforms: { sky: { value: cube.texture }, t: { value: 0 }, sun: { value: SUN }, fog: { value: FOG } },
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: NOISE + `varying vec3 w;uniform samplerCube sky;uniform float t;uniform vec3 sun,fog;
      float H(vec2 p){return vn(p*.55+t*vec2(.35,.22))+.5*vn(p*1.5-t*vec2(.3,.5))+.22*vn(p*4.2+t*.8);}
      void main(){vec3 v=cameraPosition-w;float d=length(v);v/=d;vec2 e=vec2(.12,0);float h=H(w.xz),k=.22/(1.+d*.02);
        vec3 n=normalize(vec3((h-H(w.xz+e.xy))*k/.12,1.,(h-H(w.xz+e.yx))*k/.12));vec3 r=reflect(-v,n);r.y=abs(r.y)+.02;
        float f=.04+.96*pow(1.-max(dot(n,v),0.),4.);vec3 c=mix(vec3(.012,.058,.062),textureCube(sky,r,1.5).rgb,clamp(f,0.,.92));
        c+=vec3(1.,.9,.7)*pow(max(dot(r,sun),0.),260.)*2.2;c=mix(c,fog,smoothstep(180.,1300.,d));
        gl_FragColor=vec4(c,mix(.86,1.,f));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });

  // Long grass around each ball that lies in the rough.
  const tuftGeo = (() => { const r = G.rng(44), p = [], n = [], c = []; for (let i = 0; i < 7; i++) { const a = r() * 6.28, q = r() * .1, x = Math.cos(a) * q, z = Math.sin(a) * q, b = r() * 6.28, h = .6 + r() * .4, w = .016, lx = Math.cos(b) * .22 * h, lz = Math.sin(b) * .22 * h, sx = -Math.sin(b) * w, sz = Math.cos(b) * w; p.push(x - sx, 0, z - sz, x + sx, 0, z + sz, x + lx, h, z + lz); for (let k = 0; k < 3; k++) n.push(0, 1, 0); c.push(.45, .45, .45, .45, .45, .45, 1.25, 1.25, 1.1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g; })();
  const tuftMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); tuftMat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); };
  const TUFTS = 3200;

  let hole = null, world = null, flag = null; const M = new T.Matrix4(), Q = new T.Quaternion(), UP = V(0, 1, 0), C = new T.Color();

  // Per player things: ball, shadow, trail, aim marks, grass patch, camera.
  const players = [0, 1].map(p => {
    const paintBall = d => paint(256, 128, (g, w, h) => { g.fillStyle = d.main; g.fillRect(0, 0, w, h); if (d.stripe) { g.fillStyle = d.stripe; g.fillRect(0, h * .37, w, h * .26); } g.fillStyle = 'rgba(90,100,95,.28)'; for (let j = 0; j < 12; j++) for (let i = 0; i < 24; i++) { g.beginPath(); g.arc((i + (j % 2) / 2 + .25) * w / 24, (j + .5) * h / 12, 2.7, 0, 7); g.fill(); } });
    const ball = new T.Mesh(new T.SphereGeometry(1, 28, 18), new T.MeshStandardMaterial({ map: paintBall(Balls.DEFAULT[p]), roughness: .32, envMap: cube.texture, envMapIntensity: .35 }));
    const blob = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: softTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
    const strip = (n, op) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3)); const ix = []; for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: p ? 0x9cc4ff : 0xffb3a6, transparent: true, opacity: op, depthTest: false, side: T.DoubleSide, fog: false, toneMapped: false })); m.frustumCulled = false; m.renderOrder = 5; m.layers.set(p + 1); m.visible = false; scene.add(m); return m; };
    const line = strip(40, .85), ring = strip(65, .95), mid = strip(33, .95);
    const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.BufferAttribute(new Float32Array(300 * 3), 3)); const trail = new T.Line(tg, new T.LineBasicMaterial({ color: Balls.DEFAULT[p].main, transparent: true, opacity: .8, fog: false })); trail.frustumCulled = false; trail.visible = false;
    const grass = new T.InstancedMesh(tuftGeo, tuftMat, TUFTS); grass.count = 0; grass.frustumCulled = false; grass.receiveShadow = true;
    scene.add(ball, blob, trail, grass);
    const cam = new T.PerspectiveCamera(55, 1, .15, 2600); cam.layers.enable(p + 1);
    const setBall = d => { ball.quaternion.setFromEuler(new T.Euler(-.4, 0, .4)); ball.material.map.dispose(); ball.material.map = paintBall(d); trail.material.color.set(d.main); };
    return { setBall, ball, blob, line, ring, mid, trail, n: 0, grass, cam, pos: V(0, 10, 20), look: V(0, 0, -50), spin: V(1, 0, 0) };
  });

  function setHole(h) {
    if (world) { scene.remove(world); world.traverse(o => { if (o.userData.own) { o.geometry.dispose(); o.material.map?.dispose(); if (o.userData.own > 1) o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); }); }
    hole = h; world = new T.Group(); scene.add(world);
    // ground
    const { nx, nf, X, F, H, core } = h, pos = new Float32Array(nx * nf * 3), nor = new Float32Array(nx * nf * 3), ix = new Uint32Array((nx - 1) * (nf - 1) * 6);
    let k = 0; for (let j = 0; j < nf; j++) for (let i = 0; i < nx; i++) { const a = j * nx + i, o = a * 3; pos[o] = X[i]; pos[o + 1] = H[a]; pos[o + 2] = -F[j]; const i0 = Math.max(0, i - 1), i1 = Math.min(nx - 1, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(nf - 1, j + 1), dx = (H[j * nx + i1] - H[j * nx + i0]) / (X[i1] - X[i0]), df = (H[j1 * nx + i] - H[j0 * nx + i]) / (F[j1] - F[j0]), L = Math.hypot(dx, 1, df); nor[o] = -dx / L; nor[o + 1] = 1 / L; nor[o + 2] = df / L; if (i < nx - 1 && j < nf - 1) { ix[k++] = a; ix[k++] = a + 1; ix[k++] = a + nx; ix[k++] = a + 1; ix[k++] = a + nx + 1; ix[k++] = a + nx; } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setIndex(new T.BufferAttribute(ix, 1));
    const w = core.x1 - core.x0 + 1, l = core.f1 - core.f0 + 1, px = new Uint8Array(w * l * 4), p2 = new Uint8Array(w * l * 4), enc = d => G.clamp(Math.round((d / 16 + .5) * 255), 0, 255);
    for (let j = 0; j < l; j++) for (let i = 0; i < w; i++) { const x = core.x0 + i, f = core.f0 + j, o = (j * w + i) * 4; px[o] = enc(h.sdF(x, f)); px[o + 1] = enc(h.sdG(x, f)); px[o + 2] = enc(h.sdB(x, f)); px[o + 3] = 255; p2[o] = enc(h.sdT(x, f)); p2[o + 3] = 255; }
    const u = groundMat.userData.u; u.sd.value?.dispose(); u.sdT.value?.dispose();
    for (const [n, d] of [['sd', px], ['sdT', p2]]) { const t = new T.DataTexture(d, w, l); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; u[n].value = t; }
    u.org.value.set(core.x0 - .5, core.f0 - .5); u.ext.value.set(w, l);
    const ground = new T.Mesh(g, groundMat); ground.receiveShadow = true; ground.userData.own = 1; world.add(ground);
    if (h.pond) { const wm = new T.Mesh(new T.PlaneGeometry(core.x1 - core.x0 + 160, core.f1 - core.f0).rotateX(-Math.PI / 2), waterMat); wm.position.set((core.x0 + core.x1) / 2, G.WL, -(core.f0 + core.f1) / 2); wm.userData.own = 1; world.add(wm); }
    // trees
    for (const kind of ['oak', 'pine']) for (const [set, sh] of [[h.trees, true], [h.far, false]]) {
      const L = set.filter(t => t.kind === kind); if (!L.length) continue;
      const leaves = new T.InstancedMesh(kind === 'oak' ? oakGeo : pineGeo, kind === 'oak' ? oakMat : pineMat, L.length), trunks = new T.InstancedMesh(trunkGeo, barkMat, L.length);
      L.forEach((t, i) => { Q.setFromAxisAngle(UP, t.rot); M.compose(V(t.x, t.y - .15, -t.f), Q, V(t.size * (.9 + t.tint * .25), t.size, t.size * (.9 + t.tint * .25))); leaves.setMatrixAt(i, M); trunks.setMatrixAt(i, M); leaves.setColorAt(i, C.setRGB(.72 + t.tint * .42, .78 + t.tint * .24, .62 + (1 - t.tint) * .3)); });
      leaves.castShadow = trunks.castShadow = sh; leaves.receiveShadow = false; leaves.frustumCulled = trunks.frustumCulled = false; world.add(leaves, trunks);
    }
    // tee markers
    for (const s of [-1, 1]) { const m = new T.Mesh(new T.SphereGeometry(.085, 16, 10), new T.MeshStandardMaterial({ color: 0xf4f1e6, roughness: .5 })); m.position.set(s * 3.8, h.groundY(s * 3.8, 1.2) + .07, -1.2); m.castShadow = true; m.userData.own = 2; world.add(m); }
    // cup and flag
    const gy = h.groundY(h.pin.x, h.pin.f), at = (m, y) => { m.position.set(h.pin.x, gy + y, -h.pin.f); m.userData.own = 2; world.add(m); return m; };
    const off = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 };
    at(new T.Mesh(new T.CircleGeometry(.19, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xf3f3ee, ...off })), .012);
    at(new T.Mesh(new T.CircleGeometry(.165, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x0b0f0a, ...off, polygonOffsetFactor: -4 })), .016);
    flag = new T.Group(); flag.position.set(h.pin.x, gy, -h.pin.f);
    const pole = new T.Mesh(new T.CylinderGeometry(.022, .022, 2.5, 8).translate(0, 1.25, 0), new T.MeshStandardMaterial({ color: 0xf2efe0, roughness: .4 })); pole.castShadow = true; pole.userData.own = 2;
    const cloth = new T.Mesh(new T.PlaneGeometry(.95, .6, 10, 3).translate(.475, 2.18, 0), new T.MeshBasicMaterial({ side: T.DoubleSide, color: 0xf0f0f0, map: paint(192, 120, (c, a, b) => { c.fillStyle = '#c3261c'; c.fillRect(0, 0, a, b); c.fillStyle = '#fff'; c.font = '700 92px Zilla Slab, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(h.flag || h.n + 1, a / 2, b / 2 + 6); }) })); cloth.castShadow = true; cloth.userData.own = 2; flag.cloth = cloth; flag.add(pole, cloth); world.add(flag);
    // sun shadow box fitted to the hole
    const mx = (core.x0 + core.x1) / 2, mf = (core.f0 + core.f1) / 2; sun.target.position.set(mx, 0, -mf); sun.position.copy(sun.target.position).addScaledVector(SUN, 500); sun.updateMatrixWorld(); sun.target.updateMatrixWorld();
    const sc = sun.shadow.camera; sc.position.copy(sun.position); sc.lookAt(sun.target.position); sc.updateMatrixWorld(); const inv = sc.matrixWorld.clone().invert(); let b = [1e9, -1e9, 1e9, -1e9];
    for (const x of [core.x0, core.x1]) for (const f of [core.f0, core.f1]) for (const y of [-2, 20]) { const v = V(x, y, -f).applyMatrix4(inv); b = [Math.min(b[0], v.x), Math.max(b[1], v.x), Math.min(b[2], v.y), Math.max(b[3], v.y)]; }
    Object.assign(sc, { left: b[0], right: b[1], bottom: b[2], top: b[3], near: 10, far: 1100 }); sc.updateProjectionMatrix();
    const mxs = Math.min(4096, renderer.capabilities.maxTextureSize); sun.shadow.mapSize.set(Math.min(mxs, 3072), Math.min(mxs, 3072)); sun.shadow.map?.dispose(); sun.shadow.map = null; renderer.shadowMap.needsUpdate = true;
    players.forEach(p => { p.trail.visible = false; p.grass.count = 0; });
  }

  function grassAt(p, b) { // dense blades where the grass is long
    const P = players[p], r = G.rng(Math.round(b.x * 31 + b.f * 17)); let n = 0;
    if (Math.hypot(b.x - hole.pin.x, b.f - hole.pin.f) > 6) for (let i = 0; i < TUFTS * 1.5 && n < TUFTS; i++) {
      const a = r() * 6.28, q = .35 + Math.pow(r(), .75) * 15, x = b.x + Math.cos(a) * q, f = b.f + Math.sin(a) * q;
      if (hole.sdF(x, f) < 1.2 || hole.sdG(x, f) < 2 || hole.sdB(x, f) < .5 || hole.sdT(x, f) < .3) continue; const y = hole.groundY(x, f); if (y < .5) continue;
      const s = (.13 + r() * .2) * (1 - q / 17); Q.setFromAxisAngle(UP, r() * 6.28); M.compose(V(x, y - .01, -f), Q, V(1.1, s * 1.5, 1.1)); P.grass.setMatrixAt(n, M); const t = G.noise(x * .4, f * .4); P.grass.setColorAt(n++, C.setRGB(.10 + t * .10, .19 + t * .09, .035 + t * .02));
    }
    P.grass.count = n; P.grass.instanceMatrix.needsUpdate = true; if (P.grass.instanceColor) P.grass.instanceColor.needsUpdate = true;
  }
  function ribbon(mesh, pts, half) { // flat strip following the ground
    const a = mesh.geometry.attributes.position, n = a.count / 2;
    for (let i = 0; i < n; i++) { const c = pts(i / (n - 1)), d = pts(Math.min(1, (i + 1) / (n - 1))), e = pts(Math.max(0, (i - 1) / (n - 1))); let tx = d[0] - e[0], tf = d[1] - e[1]; const L = Math.hypot(tx, tf) || 1, w = half(c); tx *= w / L; tf *= w / L; a.setXYZ(i * 2, c[0] - tf, hole.groundY(c[0] - tf, c[1] + tx) + .03, -(c[1] + tx)); a.setXYZ(i * 2 + 1, c[0] + tf, hole.groundY(c[0] + tf, c[1] - tx) + .03, -(c[1] - tx)); }
    a.needsUpdate = true; mesh.visible = true;
  }
  function aimMarks(p, b, a) { // a: {putt, heading, dist, spread} or null to hide
    const P = players[p]; if (!a) { P.line.visible = P.ring.visible = P.mid.visible = false; return; }
    const s = Math.sin(a.heading), c = Math.cos(a.heading), end = [b.x + s * a.dist, b.f + c * a.dist], q = P.pos, wd = m => o => Math.hypot(o[0] - q.x, o[1] + q.z) * m + .008;
    const st = Math.min(.25, a.dist * .2);
    ribbon(P.line, t => [b.x + s * (st + (a.dist - st) * t), b.f + c * (st + (a.dist - st) * t)], wd(a.putt ? .0022 : .0014));
    const R = Math.max(a.putt ? .13 : .5, a.spread), ring = R => t => [end[0] + Math.cos(t * 6.2832) * R, end[1] + Math.sin(t * 6.2832) * R];
    ribbon(P.ring, ring(R), wd(.0032)); if (a.putt) P.mid.visible = false; else ribbon(P.mid, ring(Math.max(.3, a.dist * .006)), wd(.003));
  }
  function trailStart(p) { players[p].n = 0; players[p].trail.visible = true; players[p].trail.geometry.setDrawRange(0, 0); }
  function trailAdd(p, b) { const P = players[p], a = P.trail.geometry.attributes.position; if (P.n < 300) { a.setXYZ(P.n++, b.x, b.y + .06, -b.f); a.needsUpdate = true; P.trail.geometry.setDrawRange(0, P.n); } }

  const tmp = V(0, 0, 0);
  function placeBall(p, b, dt) {
    const P = players[p]; P.ball.userData.b = b; const v = Math.hypot(b.vx, b.vf);
    if (v > .02) { P.spin.set(-b.vf, 0, -b.vx).normalize(); Q.setFromAxisAngle(P.spin, Math.min(v * dt / .065, .9)); P.ball.quaternion.premultiply(Q); }
  }
  function moveCam(p, pos, look, k) { const P = players[p]; const g = hole ? hole.groundY(pos[0], pos[2]) : 0; tmp.set(pos[0], Math.max(pos[1], g + .45), -pos[2]); P.pos.lerp(tmp, k); tmp.set(look[0], look[1], -look[2]); P.look.lerp(tmp, k); }
  function resize(w, h, dpr) { renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); }
  function draw(views, time) { // views: [{p, x, y, w, h}], y from the top
    waterMat.uniforms.t.value = time;
    if (flag) { const a = flag.cloth.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i); a.setZ(i, Math.sin(x * 6 - time * 5) * .10 * x); } a.needsUpdate = true; flag.cloth.geometry.computeVertexNormals(); }
    const full = renderer.getSize(new T.Vector2()).y;
    for (const v of views) {
      const P = players[v.p], cam = P.cam; cam.aspect = v.w / v.h; cam.fov = cam.aspect > 1.2 ? 48 : cam.aspect > .75 ? 56 : 64; cam.position.copy(P.pos); cam.lookAt(P.look); if (v.lift > .5) cam.setViewOffset(v.w, v.h, 0, v.lift, v.w, v.h); else if (cam.view) cam.clearViewOffset(); cam.updateProjectionMatrix();
      for (const o of players) { const b = o.ball.userData.b; if (!b) { o.ball.visible = o.blob.visible = false; continue; } const d = Math.hypot(b.x - P.pos.x, b.y - P.pos.y, b.f + P.pos.z), r = Math.max(.065, d * .0042), g = hole.groundY(b.x, b.f), up = Math.max(0, b.y - g);
        o.ball.visible = o.blob.visible = !b.gone; o.ball.scale.setScalar(r); o.ball.position.set(b.x, b.y + r * .95, -b.f); o.blob.position.set(b.x + up * .3, hole.groundY(b.x, b.f) + .02, -b.f + up * .18); o.blob.scale.setScalar(r * 3.4 + up * .06); o.blob.material.opacity = Math.max(.25, .9 - up * .03); }
      if (flag) { const d = flag.position.distanceTo(P.pos); const s = G.clamp(d / 62, 1, 4); flag.scale.setScalar(s); flag.rotation.y = 0; }
      const y = full - v.y - v.h; renderer.setViewport(v.x, y, v.w, v.h); renderer.setScissor(v.x, y, v.w, v.h); renderer.render(scene, cam);
    }
  }
  return { renderer, players, setHole, grassAt, aimMarks, trailStart, trailAdd, placeBall, moveCam, resize, draw };
}
