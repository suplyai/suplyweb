// The sea: Gerstner swell shared by the GPU and the boat physics, spectral ripples, sun glitter,
// foam map for wakes and splashes, and analytic reflection and shadow of the ship.
import { THREE, G, Q, TAU, clamp, lerp, smooth, rand, v3 } from './core.js';
import { SKY_GLSL, skyU } from './sky.js';
import { slopeTexture, foamTexture } from './noise.js';

export const SHIP_SPEED = 9.5; // m/s, about 18 knots
const N = 8;
// wavelength, amplitude at sea state 1, heading offset (radians from the main swell), sharpness
const WAVES = [[183, .46, .05, .55], [112, .36, -.32, .6], [73, .26, .41, .7], [47, .185, -.62, .75], [31, .125, .78, .8], [20.5, .083, -.25, .8], [13.6, .052, 1.1, .8], [9.1, .034, -.95, .8]];
const SWELL = 2.15; // main swell heading

export const hullHalf = z => { const t = clamp((z + 200) / 78, 0, 1); let w = 30.5 * Math.pow(1 - Math.pow(1 - t, 2.1), .92); if (z > 150) { const s = (z - 150) / 50; w *= 1 - .2 * s * s; } return z < -200 || z > 200 ? 0 : w; };

export class Ocean {
  constructor(renderer, scene) {
    this.r = renderer; this.t = 0; this.travel = 0; this.sea = 1; this.kv = WAVES.map(([L, A, a, q]) => { const k = TAU / L; return { L, k, A, q, dx: Math.cos(SWELL + a), dz: Math.sin(SWELL + a), w: Math.sqrt(9.81 * k), ph: rand(TAU), phase: 0 }; });
    this.uW = this.kv.map(() => new THREE.Vector4()); this.uPh = new Float32Array(N);
    this.splashes = []; this.trails = new Set();
    this.lights = Array.from({ length: 4 }, () => ({ p: new THREE.Vector4(0, -999, 0, 0), c: new THREE.Color(0, 0, 0) }));
    this.spots = Array.from({ length: 3 }, () => ({ p: v3(0, -999, 0), d: new THREE.Vector4(0, -1, 0, 1), c: new THREE.Color(0, 0, 0) }));
    this.buildFoam(); this.build(scene);
  }
  build(scene) {
    const q = Q(), seg = q.seg, rings = q.rings; this.wedge = TAU * .5; this.seg = seg;
    const pos = [], idx = []; let c = .012; const far = 5200, near = 14, total = cc => Math.log(1 + cc / .55 * far) / cc; while (total(c) > near + rings - 28) c *= 1.03; this.c = c;
    const R = [0]; let r = 0; while (r < far) { r += .55 + c * r; R.push(r); } while (r < 34000) { r *= 1.22; R.push(r); }
    for (let i = 0; i < R.length; i++) for (let j = 0; j <= seg; j++) pos.push(R[i], j / seg - .5, .55 + c * R[i]);
    for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + 1, d = a + seg + 1, e = d + 1; idx.push(a, d, b, b, d, e); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    if (this.mesh) { this.mesh.geometry.dispose(); this.mesh.geometry = g; return; }
    this.u = {
      ...skyU, uW: { value: this.uW }, uPh: { value: this.uPh }, uCtr: { value: new THREE.Vector2() }, uYaw: { value: 0 }, uWedge: { value: 2.6 }, uPix: { value: .001 },
      tS: { value: slopeTexture(256) }, tF: { value: foamTexture(512) }, uD0: { value: new THREE.Vector4() }, uD1: { value: new THREE.Vector4() }, uD2: { value: new THREE.Vector4() }, uFo: { value: new THREE.Vector4() },
      uDetail: { value: .16 }, uDeep: { value: new THREE.Color() }, uScat: { value: new THREE.Color() }, uHaze: { value: 1e-4 }, uCaps: { value: .4 }, uSea: { value: 1 }, uRain: { value: 0 },
      tW0: { value: this.foamRT[0].texture }, tW1: { value: this.foamRT[1].texture }, uW0: { value: new THREE.Vector3() }, uW1: { value: new THREE.Vector3() },
      uLP: { value: this.lights.map(l => l.p) }, uLC: { value: this.lights.map(l => l.c) }, uSP: { value: this.spots.map(l => l.p) }, uSD: { value: this.spots.map(l => l.d) }, uSC: { value: this.spots.map(l => l.c) },
      uShip: { value: new THREE.Vector2() }, uShipInv: { value: new THREE.Matrix4() }, uAmb: { value: 1 }, uThermal: { value: 0 },
    };
    this.mat = new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.DoubleSide, vertexShader: `
      uniform vec4 uW[8]; uniform float uPh[8]; uniform vec2 uCtr; uniform float uYaw,uWedge; varying vec3 vP; varying vec2 v0; varying float vH;
      void main(){ float a=uYaw+position.y*uWedge; vec2 p=uCtr+vec2(sin(a),-cos(a))*position.x; float sp=max(position.z,abs(position.x*uWedge*${(1 / seg).toFixed(6)}));
        vec3 d=vec3(p.x,0.,p.y); for(int i=0;i<8;i++){ float k=length(uW[i].xy); float L=6.2831853/k; float att=smoothstep(sp*2.2,sp*5.,L); float th=dot(uW[i].xy,p)+uPh[i]; float A=uW[i].z*att; d.y+=A*sin(th); d.xz+=uW[i].xy/k*uW[i].w*A*cos(th); }
        v0=p; vP=d; vH=d.y; d.y-=position.x*position.x/12742000.; gl_Position=projectionMatrix*viewMatrix*vec4(d,1.); }`,
      fragmentShader: SKY_GLSL + `
      uniform vec4 uW[8]; uniform float uPh[8],uPix,uDetail,uHaze,uCaps,uSea,uRain,uAmb,uThermal; uniform sampler2D tS,tF,tW0,tW1; uniform vec4 uD0,uD1,uD2,uFo; uniform vec3 uDeep,uScat,uW0,uW1;
      uniform vec4 uLP[4]; uniform vec3 uLC[4]; uniform vec3 uSP[3]; uniform vec4 uSD[3]; uniform vec3 uSC[3]; uniform mat4 uShipInv;
      varying vec3 vP; varying vec2 v0; varying float vH;
      vec2 rot(vec2 p,vec4 d){ return vec2(p.x*d.x-p.y*d.y,p.x*d.y+p.y*d.x)+d.zw; }
      vec2 irot(vec2 s,vec4 d){ float l=length(d.xy); vec2 c=d.xy/l; return vec2(s.x*c.x+s.y*c.y,-s.x*c.y+s.y*c.x); }
      float hull(float z){ float t=clamp((z+200.)/78.,0.,1.); float w=30.5*pow(1.-pow(1.-t,2.1),.92); float s=max(0.,(z-150.)/50.); return w*(1.-.2*s*s); }
      float boxHit(vec3 o,vec3 d,vec3 lo,vec3 hi){ vec3 i=1./(d+sign(d)*1e-5+step(abs(d),vec3(0.))*1e-5); vec3 a=(lo-o)*i,b=(hi-o)*i; vec3 n=min(a,b),f=max(a,b); float tn=max(max(n.x,n.y),n.z),tf=min(min(f.x,f.y),f.z); return tf>max(tn,0.)?max(tn,.001):-1.; }
      void main(){
        vec3 V=cameraPosition-vP; float dist=length(V); V/=dist; float graz=max(V.y,.02); float foot=dist*uPix/sqrt(graz);
        vec2 s=vec2(0.); float var=0.,crest=0.;
        for(int i=0;i<8;i++){ float k=length(uW[i].xy); float L=6.2831853/k,w=1.-smoothstep(L*.12,L*.45,foot); float th=dot(uW[i].xy,v0)+uPh[i]; float A=uW[i].z; s+=uW[i].xy*A*cos(th)*w; var+=(1.-w*w)*k*k*A*A*.25; crest+=uW[i].w*k*A*sin(th); }
        vec2 wv=v0+(textureLod(tF,v0*.00037,5.5).rg-.5)*130.+(textureLod(tF,v0.yx*.00091+.3,5.5).rg-.5)*48.; vec3 t0=texture2D(tS,rot(wv,uD0)).xyz,t1=texture2D(tS,rot(wv,uD1)).xyz,t2=texture2D(tS,rot(v0,uD2)).xyz; // bent sampling hides the repeat
        float gust=.45+1.1*mix(texture2D(tF,v0*.00131+uFo.xy*.0007).g,texture2D(tF,v0.yx*.00047+uFo.yx*.0003).g,.5); float D=uDetail*gust;
        s+=(irot(t0.xy,uD0)*.62+irot(t1.xy,uD1)*.62+irot(t2.xy,uD2)*.50)*D;
        var+=(max(t0.z-dot(t0.xy,t0.xy),0.)*.38+max(t1.z-dot(t1.xy,t1.xy),0.)*.38+max(t2.z-dot(t2.xy,t2.xy),0.)*.25)*D*D*.5+.00035+uRain*.004;
        // foam map: x fresh foam, y aerated turquoise water, z chop
        vec3 wk=vec3(0.); vec2 u1=(vP.xz-uW1.xy)/uW1.z*.5+.5,u0=(vP.xz-uW0.xy)/uW0.z*.5+.5; vec2 e0=smoothstep(vec2(.5),vec2(.46),abs(u0-.5)),e1=smoothstep(vec2(.5),vec2(.47),abs(u1-.5)); float m0=e0.x*e0.y;
        wk=texture2D(tW1,vec2(u1.x,1.-u1.y)).rgb*e1.x*e1.y; if(m0>0.) wk=mix(wk,texture2D(tW0,vec2(u0.x,1.-u0.y)).rgb,m0);
        // foam sheared along the hull, the bow wave and the long wake astern
        vec2 fp=v0+uFo.xy*0.; vec4 f1=texture2D(tF,(v0+uFo.zw)/11.3),f2=texture2D(tF,(v0.yx+uFo.wz)/37.),f3=texture2D(tF,(v0+uFo.zw)/3.1);
        vec3 lp=(uShipInv*vec4(vP,1.)).xyz; float hw=hull(clamp(lp.z,-200.,200.)); float side=abs(lp.x)-hw; float along=clamp((lp.z+200.)/400.,0.,1.);
        float hf=0.,ae=0.;
        if(lp.z>-203.&&lp.z<201.){ float wd=2.2+along*6.5+(f2.g-.5)*7.; hf=smoothstep(wd,wd*.15,side)*(.55+.45*smoothstep(-200.,-120.,lp.z)); ae=smoothstep(16.+along*10.,0.,side)*.55; }
        float bw=(lp.z+202.); if(bw>0.){ float ln=hw*.0+3.+bw*.235; float o=abs(lp.x)-ln*step(0.,1.); float wd=1.6+bw*.018; float b=smoothstep(wd*2.4,0.,abs(o-(f2.g-.5)*3.))*exp(-bw*.0052)*step(hw-1.,abs(lp.x)); hf=max(hf,b*(.75+.25*f2.r)); ae=max(ae,b*.6); }
        if(lp.z>196.){ float a=lp.z-196.; float hwk=21.+a*.055; float e=smoothstep(hwk,hwk*.55,abs(lp.x)+(f2.g-.5)*14.); float edge=smoothstep(7.,0.,abs(abs(lp.x)-hwk*.86)); hf=max(hf,e*(.50*exp(-a*.0032)+.55*exp(-a*.022))+edge*.42*exp(-a*.0024)); ae=max(ae,e*exp(-a*.0016)*.95); }
        float fm=clamp(wk.x+hf,0.,1.35); ae=max(ae,wk.y);
        float ct=.31-.2*min(uCaps,1.3); float cap=smoothstep(ct,ct+.2,crest*1.15+(f2.g-.5)*.36*uCaps+dot(s,s)*.22)*min(uCaps+.25,1.); cap*=.30+.42*texture2D(tF,(v0+uFo.zw)/19.).r+.30*f1.r; fm=max(fm,cap);
        s*=1.-.35*min(fm,1.); s+=(irot(t2.xy,uD2)*.35+irot(t1.xy,uD1)*.25)*min(wk.z+hf*.8,1.)*.55;
        vec3 Nn=normalize(vec3(-s.x,1.,-s.y)); float nv=max(dot(Nn,V),.0); if(dot(Nn,V)<.02){ Nn=normalize(Nn+V*(.02-dot(Nn,V))); nv=.02; }
        float sig=sqrt(var); float F=.02+.98*pow(1.-nv,5.*exp(-2.69*sig))/(1.+22.7*pow(sig,1.5));
        vec3 R=reflect(-V,Nn); R.y=abs(R.y)+sig*.32; R=normalize(R);
        float lodR=clamp(4.6+log2(1.+sig*34.)+log2(1.+foot*3.)*.6,0.,8.); vec4 cr=cloudAt(R,lodR); cr.rgb/=1.+.30*dot(cr.rgb,vec3(.3,.6,.1)); vec3 sky=skyBase(R)*(1.-cr.a)+cr.rgb*(1.+uFlash*3.);
        // the ship reflected in the water and its shadow across it
        vec3 so=lp; vec3 Rl=(uShipInv*vec4(R,0.)).xyz,Sl=(uShipInv*vec4(uSunDir,0.)).xyz; float near=smoothstep(420.,60.,length(max(abs(lp.xz)-vec2(30.,200.),0.)));
        float sh=1.; if(near>0.){
          float h=boxHit(so,Rl,vec3(-30.,-2.,-178.),vec3(30.,17.,198.)),h2=boxHit(so,Rl,vec3(-26.,16.,-160.),vec3(26.,30.,188.));
          vec3 amb=uHor*.5+uZen*.5; if(h2>0.) sky=mix(sky,amb*vec3(.34,.26,.22),near*.8*smoothstep(.55,.1,sig)); if(h>0.) sky=mix(sky,amb*vec3(.09,.12,.18)+uSunCol*.012*max(-Rl.x*Sl.x*-1.,0.),near*.9*smoothstep(.6,.1,sig));
          float a=boxHit(so,Sl,vec3(-30.,-2.,-180.),vec3(30.,17.,198.)),b=boxHit(so,Sl,vec3(-26.,16.,-160.),vec3(26.,30.,188.)),c=boxHit(so,Sl,vec3(-21.,16.,21.),vec3(21.,43.,34.)); if(a>0.||b>0.||c>0.) sh=.0;
        }
        float cs=mix(1.,smoothstep(.25,.6,texture2D(tF,v0*.00023+uFo.xy*.013).g),.35); // drifting cloud shadow
        vec3 S=uSunCol*sh*cs; float nl=max(dot(Nn,uSunDir),0.);
        vec3 H=normalize(uSunDir+V); vec3 Ht=H-Nn*0.; float hy=max(H.y,.05); vec2 hs=H.xz/hy+s; float v2=2.*var+.0009; float Dd=exp(-dot(hs,hs)/v2)/(3.14159*v2*hy*hy*hy*hy);
        float Fh=.02+.98*pow(1.-max(dot(H,V),0.),5.); vec3 spec=S*min(Fh*Dd/(4.*max(nv,.06)),42.)*smoothstep(-.02,.04,uSunDir.y)/(1.+1.1*sig/max(nv,.04));
        float back=pow(max(dot(uSunDir,-V)*.5+.5,0.),3.); float ht=clamp(vH/(1.6*uSea)+.35,0.,1.6);
        vec3 light=S*.30*(.35+.65*max(uSunDir.y,.15))+(uHor*.45+uZen*.55)*uAmb+uFlash*vec3(.5,.6,.8);
        vec3 body=uDeep*(.55+light*.55)+uScat*light*(.10+.30*ht*ht*(.35+back)+.12*nl+clamp(crest,0.,1.)*.30);
        body=mix(body,(uScat*2.1+vec3(.0,.03,.035)*light)*light*.62,clamp(ae,0.,1.)*.75*(.65+.35*f2.g));
        vec3 col=body*(1.-F)+sky*F+spec;
        // local lights: explosions, flares, searchlights
        vec3 loc=vec3(0.); for(int i=0;i<4;i++){ if(uLP[i].w<=0.) continue; vec3 L=uLP[i].xyz-vP; float d2=dot(L,L); vec3 l=L/sqrt(d2); float at=uLP[i].w/(d2+30.); loc+=uLC[i]*at*max(l.y,.05); vec3 h=normalize(l+V); vec2 q=h.xz/max(h.y,.05)+s; col+=uLC[i]*at*exp(-dot(q,q)/(v2*1.8+.01))*.55; }
        for(int i=0;i<3;i++){ vec3 L=uSP[i]-vP; float d=length(L); vec3 l=L/d; float c=dot(-l,uSD[i].xyz); float k=smoothstep(uSD[i].w,mix(uSD[i].w,1.,.55),c); loc+=uSC[i]*k*(26000./(d*d+22000.)); }
        col+=loc*(uScat*1.1+.018)*(1.-F*.5);
        // foam
        float lace=f1.r*.62+f2.r*.30+f3.b*.22; float fo=smoothstep(1.02-fm*1.0,1.28-fm*.72,lace+fm*.22); fo=mix(fo,fm*.62,smoothstep(1.2,7.,foot)); fo*=smoothstep(.02,.16,fm);
        vec3 fcol=(S*.26*(.25+.75*max(dot(normalize(vec3(-s.x*1.6,1.,-s.y*1.6)),uSunDir),0.))+(uHor*.55+uZen*.6)*uAmb*.85+loc*.8+uFlash*vec3(.4,.45,.55))*(.74+.26*f3.g);
        col=mix(col,fcol,clamp(fo,0.,1.)*.94);
        // haze to the horizon
        vec3 hd=normalize(vec3(-V.x,.004,-V.z)); float hz=1.-exp(-pow(dist*uHaze,1.05)); col=mix(col,skyBase(hd)+cloudAt(vec3(hd.x,.02,hd.z),4.).rgb*.0,clamp(hz,0.,1.)); 
        col=grade(col); if(uThermal>.5) col=vec3(.03+.13*clamp(vH*.45+.4+s.x*1.2,0.,1.)+.16*fo)/uGE;
        gl_FragColor=vec4(col,1.);
      }` });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = -50; scene.add(this.mesh);
  }
  // ---- foam map: every wake and splash is redrawn from above each frame into two nested textures
  buildFoam() {
    this.foamRT?.forEach(r => r.dispose()); const n = Q().foam;
    this.foamRT = [340, 1700].map(h => { const t = new THREE.WebGLRenderTarget(n, n, { depthBuffer: false, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true }); t.half = h; return t; });
    if (this.u) { this.u.tW0.value = this.foamRT[0].texture; this.u.tW1.value = this.foamRT[1].texture; }
    if (this.fScene) return;
    this.fScene = new THREE.Scene(); this.fCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 10);
    const MAXV = this.maxV = 9000, g = this.tg = new THREE.BufferGeometry(); this.tp = new Float32Array(MAXV * 3); this.ta = new Float32Array(MAXV * 4); this.ti = new Uint16Array(MAXV * 3);
    g.setAttribute('position', new THREE.BufferAttribute(this.tp, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('a', new THREE.BufferAttribute(this.ta, 4).setUsage(THREE.DynamicDrawUsage)); g.setIndex(new THREE.BufferAttribute(this.ti, 1).setUsage(THREE.DynamicDrawUsage));
    const vs = `uniform vec3 uC; attribute vec4 a; varying vec4 vA; void main(){ vA=a; gl_Position=vec4((position.x-uC.x)/uC.z,(position.z-uC.y)/uC.z*-1.,0.,1.); }`;
    this.fU = { uC: { value: v3(0, 0, 100) } };
    const blend = { blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide };
    // a = across(-1..1), age 0..1, strength, width metres
    this.trailMesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...blend, uniforms: this.fU, vertexShader: vs, fragmentShader: `varying vec4 vA; void main(){ float x=abs(vA.x),g=vA.y; float core=smoothstep(.62,.2,x)*pow(1.-g,1.05); float arm=smoothstep(.22,.0,abs(x-.82))*pow(1.-g,.9)*.85; float mid=smoothstep(1.,.5,x)*pow(1.-g,1.8)*.75; float f=max(max(core,arm),mid)*vA.z; float ae=smoothstep(.9,.1,x)*pow(1.-g,1.1)*vA.z*.8; gl_FragColor=vec4(f,ae,smoothstep(1.,.7,x)*(1.-g)*vA.z,1.); }` }));
    this.trailMesh.frustumCulled = false; this.fScene.add(this.trailMesh);
    const n2 = this.maxS = 700, sg = this.sg = new THREE.InstancedBufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); sg.setIndex([0, 1, 2, 0, 2, 3]);
    this.sa = new Float32Array(n2 * 4); this.sb = new Float32Array(n2 * 2); sg.setAttribute('s', new THREE.InstancedBufferAttribute(this.sa, 4).setUsage(THREE.DynamicDrawUsage)); sg.setAttribute('b', new THREE.InstancedBufferAttribute(this.sb, 2).setUsage(THREE.DynamicDrawUsage));
    this.splashMesh = new THREE.Mesh(sg, new THREE.ShaderMaterial({ ...blend, uniforms: this.fU, vertexShader: `uniform vec3 uC; attribute vec4 s; attribute vec2 b; varying vec2 q; varying vec2 vB; varying float vG; void main(){ q=position.xy; vB=b; vG=s.w; vec2 p=s.xy+position.xy*s.z; gl_Position=vec4((p.x-uC.x)/uC.z,(p.y-uC.y)/uC.z*-1.,0.,1.); }`,
      fragmentShader: `varying vec2 q,vB; varying float vG; void main(){ float r=length(q); if(r>1.) discard; float k=1.-vG; float ring=smoothstep(.24,.0,abs(r-.74))*k; float fill=smoothstep(1.,.1,r)*k*k; float f=(ring*.8+fill)*vB.x; gl_FragColor=vec4(f,smoothstep(1.,.2,r)*k*vB.x*.9,ring*vB.x,1.); }` }));
    this.splashMesh.frustumCulled = false; this.fScene.add(this.splashMesh);
  }
  splash(x, z, r, life = 1.6, str = 1, grow = 1.6) { if (this.splashes.length >= this.maxS) this.splashes.shift(); this.splashes.push({ x, z, r, t: 0, life, str, grow }); }
  trail(width) { const t = { pts: [], width, on: true, acc: 0, life: 15 }; this.trails.add(t); return t; }
  // Called by boats each frame. Points then drift aft with the water.
  feed(t, x, z, str, dt) { t.acc += dt; const p = t.pts[0]; if (!p || t.acc > .16 || Math.hypot(p.x - x, p.z - z) > 6) { t.acc = 0; t.pts.unshift({ x, z, a: 0, s: str, hx: 0, hz: 0 }); if (t.pts.length > 72) t.pts.pop(); } else { p.x = x; p.z = z; p.s = str; p.a = 0; } }
  drawFoam(cam) {
    let v = 0, ii = 0; const P = this.tp, A = this.ta, I = this.ti;
    for (const t of this.trails) {
      const n = t.pts.length; if (n < 2) continue; let first = v;
      for (let i = 0; i < n; i++) { if (v + 2 > this.maxV) break; const p = t.pts[i], a = t.pts[Math.max(0, i - 1)], b = t.pts[Math.min(n - 1, i + 1)]; let dx = a.x - b.x, dz = a.z - b.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const g = clamp(p.a / t.life, 0, 1), w = t.width * (.8 + 3.6 * Math.pow(g, .6));
        for (const s of [-1, 1]) { P[v * 3] = p.x - dz * w * s; P[v * 3 + 1] = 0; P[v * 3 + 2] = p.z + dx * w * s; A[v * 4] = s; A[v * 4 + 1] = g; A[v * 4 + 2] = p.s * (i === 0 ? .6 : 1); A[v * 4 + 3] = w; v++; } }
      for (let i = first; i + 3 < v; i += 2) { I[ii++] = i; I[ii++] = i + 1; I[ii++] = i + 2; I[ii++] = i + 1; I[ii++] = i + 3; I[ii++] = i + 2; }
    }
    const g = this.tg; g.setDrawRange(0, ii); g.attributes.position.needsUpdate = g.attributes.a.needsUpdate = g.index.needsUpdate = true;
    const n = this.splashes.length; for (let i = 0; i < n; i++) { const s = this.splashes[i], k = s.t / s.life; this.sa.set([s.x, s.z, s.r * (.35 + s.grow * Math.sqrt(k)), k], i * 4); this.sb[i * 2] = s.str; } this.sg.instanceCount = n; this.sg.attributes.s.needsUpdate = this.sg.attributes.b.needsUpdate = true;
    const r = this.r, old = r.getRenderTarget(), cc = this._cc ??= new THREE.Color(), ca = r.getClearAlpha(); r.getClearColor(cc); r.setClearColor(0, 1);
    for (let i = 0; i < 2; i++) { const rt = this.foamRT[i], st = rt.half * 2 / rt.width, x = i ? 0 : Math.round(clamp(cam.x, -60, 60) / st) * st, z = i ? 0 : Math.round(clamp(cam.z, -60, 60) / st) * st; this.fU.uC.value.set(x, z, rt.half); this.u[i ? 'uW1' : 'uW0'].value.set(x, z, rt.half); r.setRenderTarget(rt); r.clear(true, false, false); r.render(this.fScene, this.fCam); }
    r.setRenderTarget(old); r.setClearColor(cc, ca);
  }
  // ---- CPU copy of the vertex shader, used for buoyancy
  height(x, z) {
    let px = x, pz = z, y = 0; const cx = this.ctr.x, cz = this.ctr.y;
    for (let it = 0; it < 3; it++) { let ox = 0, oz = 0; y = 0; const d = Math.hypot(px - cx, pz - cz), sp = .55 + this.c * d; for (const w of this.kv) { const A = w.amp * (sp * 2.2 >= w.L ? 0 : smooth(sp * 2.2, sp * 5, w.L)); if (!A) continue; const th = w.k * (w.dx * px + w.dz * pz) + w.phase, c = Math.cos(th); y += A * Math.sin(th); ox += w.dx * w.q * A * c; oz += w.dz * w.q * A * c; } px = x - ox; pz = z - oz; }
    return y;
  }
  ctr = new THREE.Vector2();
  update(dt, cam, w) {
    this.t += dt; this.travel += SHIP_SPEED * dt; this.sea = w.sea; const u = this.u;
    this.kv.forEach((k, i) => { k.amp = k.A * w.sea * (i > 3 ? Math.pow(w.sea, -.25) : 1); k.phase = (k.ph - k.k * k.dz * this.travel - k.w * this.t) % TAU; this.uW[i].set(k.k * k.dx, k.k * k.dz, k.amp, k.q); this.uPh[i] = k.phase; });
    cam.getWorldPosition(this._cp ??= v3()); const cp = this._cp; this.ctr.set(cp.x, cp.z); u.uCtr.value.copy(this.ctr);
    const d = this._d ??= v3(); cam.getWorldDirection(d); const hf = Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect); const steep = clamp(-d.y, 0, 1); u.uWedge.value = steep > .55 ? TAU : clamp(hf * 2.7 + steep * 2.4, 1.9, TAU);
    const step = u.uWedge.value / this.seg; u.uYaw.value = Math.round(Math.atan2(d.x, -d.z) / step) * step; u.uPix.value = Math.tan(cam.fov * Math.PI / 360) * 2 / (G.renderH || 900);
    const T = this.t, tr = this.travel, det = (U, L, a, vx, vz) => { const c = Math.cos(a) / L, s = Math.sin(a) / L, x = -vx * T, z = -tr - vz * T; U.value.set(c, s, (x * c - z * s) % 1, (x * s + z * c) % 1); };
    det(u.uD0, 71, -SWELL, -1.4, 2.4); det(u.uD1, 23.7, -SWELL + .9, -.4, 1.7); det(u.uD2, 7.3, -SWELL - .7, -1, .5);
    u.uFo.value.set((-T * .8) % 5000, (-tr) % 5000, (-T * .15) % 6283.93, (-tr) % 15467.93); // foam pattern is carried by the water
    u.uDetail.value = lerp(.115, .19, clamp((w.sea - .7) / 2, 0, 1)); u.uDeep.value.copy(w.deep); u.uScat.value.copy(w.scat); u.uHaze.value = w.haze; u.uCaps.value = w.caps; u.uSea.value = w.sea; u.uRain.value = w.rain; u.uAmb.value = w.amb;
    if (G.ship) u.uShipInv.value.copy(G.ship.group.matrixWorld).invert();
    for (const t of this.trails) { for (const p of t.pts) { p.z += SHIP_SPEED * dt; p.a += dt; } while (t.pts.length && t.pts[t.pts.length - 1].a > t.life) t.pts.pop(); if (!t.on && !t.pts.length) this.trails.delete(t); }
    for (let i = this.splashes.length - 1; i >= 0; i--) { const s = this.splashes[i]; s.t += dt; s.z += SHIP_SPEED * dt; if (s.t > s.life) { this.splashes[i] = this.splashes[this.splashes.length - 1]; this.splashes.pop(); } }
    this.drawFoam(cp);
  }
}
