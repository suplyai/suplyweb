// Weather presets, sky dome, ray-marched clouds baked into a rolling panorama, rain and lightning.
import { THREE, G, Q, TAU, clamp, lerp, damp, rand, v3 } from './core.js';
import { cloudNoise } from './noise.js';

const C = (r, g, b) => new THREE.Color(r, g, b);
const deg = Math.PI / 180;
// az: degrees clockwise from the bow. Colours are linear HDR radiance.
export const WEATHER = {
  tropical: { label: 'Clear skies', az: 218, el: 40, sun: C(1, .92, .79), sunI: 5.4, zen: C(.085, .215, .48), hor: C(.60, .735, .86), glow: .7, haze: 1.9e-4, cov: .13, dens: 1.0, dark: 0, sea: .85, caps: .35, deep: C(.010, .056, .112), scat: C(.022, .19, .21), exp: .95, amb: 1, rain: 0, bolt: 0, stars: 0, night: 0 },
  afternoon: { label: 'Fresh breeze', az: 78, el: 26, sun: C(1, .86, .66), sunI: 5, zen: C(.080, .185, .41), hor: C(.62, .695, .77), glow: 1.0, haze: 2.2e-4, cov: .24, dens: 1.1, dark: .05, sea: 1.25, caps: .62, deep: C(.010, .050, .098), scat: C(.022, .17, .185), exp: .95, amb: 1, rain: 0, bolt: 0, stars: 0, night: 0 },
  golden: { label: 'Golden hour', az: 62, el: 9, sun: C(1, .60, .28), sunI: 4.6, zen: C(.06, .12, .32), hor: C(.86, .50, .28), glow: 1.6, haze: 1.7e-4, cov: .2, dens: .9, dark: .02, sea: 1.0, caps: .4, deep: C(.008, .042, .088), scat: C(.04, .15, .15), exp: 1.05, amb: .95, rain: 0, bolt: 0, stars: 0, night: 0 },
  dusk: { label: 'Dusk', az: 300, el: 3.6, sun: C(1, .36, .14), sunI: 2.6, zen: C(.030, .045, .15), hor: C(.62, .24, .17), glow: 1.9, haze: 2.0e-4, cov: .28, dens: 1.0, dark: .1, sea: 1.25, caps: .5, deep: C(.007, .026, .062), scat: C(.03, .09, .10), exp: 1.5, amb: 1, rain: 0, bolt: 0, stars: .25, night: .35 },
  mist: { label: 'Sea mist', az: 120, el: 24, sun: C(1, .92, .80), sunI: 1.9, zen: C(.34, .42, .48), hor: C(.58, .63, .65), glow: .35, haze: 2.6e-3, cov: .4, dens: .8, dark: .05, sea: .7, caps: .15, deep: C(.022, .075, .10), scat: C(.04, .15, .16), exp: .95, amb: 1.05, rain: 0, bolt: 0, stars: 0, night: 0 },
  storm: { label: 'Storm force 9', az: 200, el: 32, sun: C(.75, .85, 1), sunI: 1.1, zen: C(.12, .145, .165), hor: C(.29, .325, .335), glow: .05, haze: 7.5e-4, cov: .62, dens: 1.6, dark: .5, sea: 3.1, caps: 1.3, deep: C(.010, .040, .052), scat: C(.02, .095, .095), exp: 2.1, amb: 1, rain: 1, bolt: 1, stars: 0, night: .3 },
  night: { label: 'Moonlit night', az: 38, el: 34, sun: C(.55, .70, 1), sunI: .95, zen: C(.007, .015, .040), hor: C(.030, .052, .088), glow: .05, haze: 2.2e-4, cov: .12, dens: .9, dark: .1, sea: 1.1, caps: .45, deep: C(.0018, .010, .024), scat: C(.002, .018, .024), exp: 4.6, amb: 1, rain: 0, bolt: 0, stars: 1, night: 1 },
  dawn: { label: 'Red dawn', az: 335, el: 6, sun: C(1, .50, .26), sunI: 3.6, zen: C(.055, .08, .20), hor: C(.72, .38, .27), glow: 1.4, haze: 3.0e-4, cov: .33, dens: 1.2, dark: .15, sea: 1.6, caps: .7, deep: C(.008, .036, .070), scat: C(.034, .12, .12), exp: 1.15, amb: 1, rain: 0, bolt: 0, stars: 0, night: .15 },
  gale: { label: 'Gale warning', az: 250, el: 20, sun: C(1, .82, .60), sunI: 1.9, zen: C(.075, .10, .14), hor: C(.30, .30, .28), glow: .5, haze: 4.0e-4, cov: .46, dens: 1.4, dark: .4, sea: 2.4, caps: 1.1, deep: C(.008, .042, .062), scat: C(.024, .12, .12), exp: 1.3, amb: 1, rain: .28, bolt: .55, stars: 0, night: .1 },
  inferno: { label: 'Blood sunset', az: 20, el: 4.5, sun: C(1, .30, .10), sunI: 4.2, zen: C(.055, .045, .11), hor: C(.88, .27, .12), glow: 2.6, haze: 2.4e-4, cov: .33, dens: 1.25, dark: .3, sea: 1.9, caps: .85, deep: C(.009, .024, .050), scat: C(.04, .08, .08), exp: 1.25, amb: 1, rain: 0, bolt: .15, stars: .1, night: .3 },
};

export const skyU = {
  uSunDir: { value: v3(0, 1, 0) }, uSunCol: { value: C(1, 1, 1) }, uZen: { value: C(.1, .3, .6) }, uHor: { value: C(.5, .7, .9) }, uGlow: { value: 1 },
  uPanoA: { value: null }, uPanoB: { value: null }, uFade: { value: 1 }, uFlash: { value: 0 }, uFlashDir: { value: v3(0, .2, -1) }, uStars: { value: 0 }, uNight: { value: 0 }, uTime: { value: 0 }, uGE: { value: 1 },
};
export const SKY_GLSL = /* glsl */`
uniform vec3 uSunDir,uSunCol,uZen,uHor,uFlashDir; uniform float uGlow,uFade,uFlash,uStars,uNight,uTime,uGE; uniform sampler2D uPanoA,uPanoB;
vec3 skyBase(vec3 d){
  float h=max(d.y,0.), m=max(dot(d,uSunDir),0.);
  vec3 c=mix(uHor,uZen,1.-exp(-h*4.2));
  c=mix(c,uHor*1.12,exp(-h*22.)*.55);
  float low=exp(-h*3.2);
  c+=uSunCol*uGlow*(pow(m,3.)*.030*low+pow(m,14.)*.045*(low*.7+.3)+pow(m,110.)*.09+pow(m,900.)*.4);
  c*=mix(1.,.86+.14*smoothstep(-1.,.6,dot(normalize(vec3(d.x,0.,d.z)+1e-5),normalize(vec3(uSunDir.x,0.,uSunDir.z)+1e-5))),low);
  c+=uFlash*vec3(.55,.62,.85)*(.10+.9*pow(max(dot(d,uFlashDir),0.),7.));
  return c;
}
// Sea and sky share one film-like grade so they sit together under the final tone map.
vec3 grade(vec3 c){ c=max(c*uGE,0.); vec3 lo=.52*pow(c,vec3(1.5))+.75*pow(c,vec3(4.5)),hi=1.27*pow(c,vec3(1.55)); return mix(lo,hi,step(1.,c))/uGE; }
vec2 panoUV(vec3 d){ return vec2(atan(d.z,d.x)*.15915494+.5, sqrt(clamp(asin(clamp(d.y,0.,1.))*.63661977,0.,1.))); }
vec4 cloudAt(vec3 d,float lod){ vec2 uv=panoUV(d); uv.y=clamp(uv.y,.003,.997); return mix(textureLod(uPanoA,uv,lod),textureLod(uPanoB,uv,lod),uFade); }
vec3 skyColor(vec3 d,float lod){ vec4 c=cloudAt(d,lod); return skyBase(d)*(1.-c.a)+c.rgb*(1.+uFlash*(1.5+5.*pow(max(dot(d,uFlashDir),0.),5.))); }
`;

const FSQ_V = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;

export class Sky {
  constructor(renderer, scene) {
    this.r = renderer; this.scene = scene; this.cur = null; this.t = 0; this.tile = 0; this.flashT = 0; this.nextBolt = 6; this.envAge = 99;
    this.w = {}; this.from = null; this.to = null; this.k = 1; this.kSpeed = 0; this.name = '';
    this.noise = cloudNoise(48);
    this.buildPano(); this.buildDome(); this.buildLights(); this.buildRain(); this.buildBolt();
  }
  buildPano() {
    const [w, h] = Q().pano; this.pw = w; this.ph = h;
    this.panos?.forEach(p => p.dispose());
    this.panos = [0, 1].map(() => { const t = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, wrapS: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); return t; });
    this.front = 0; skyU.uPanoA.value = this.panos[1].texture; skyU.uPanoB.value = this.panos[0].texture;
    this.cloudMat ??= new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false,
      uniforms: { ...skyU, tN: { value: this.noise }, uCov: { value: .4 }, uDens: { value: 1 }, uDark: { value: 0 }, uWind: { value: new THREE.Vector2() }, uVis: { value: 40 }, uAmb: { value: 1 } },
      defines: { STEPS: Q().steps },
      vertexShader: FSQ_V.replace('varying', 'out'),
      fragmentShader: `precision highp sampler3D; in vec2 vUv; out vec4 o; uniform sampler3D tN; uniform float uCov,uDens,uDark,uVis,uAmb; uniform vec2 uWind;
      uniform vec3 uSunDir,uSunCol,uZen,uHor;
      const float B=1.15,T=3.1;
      float dens(vec3 p,float h,bool fine){
        vec3 q=vec3(p.x+uWind.x,p.y,p.z+uWind.y);
        float wm=texture(tN,vec3(q.xz*.021,.37)).r*.62+texture(tN,vec3(q.zx*.058,.81)).r*.38;
        float cov=clamp(uCov+(wm-.5)*1.15,0.,1.);
        float prof=smoothstep(0.,.10,h)*(1.-smoothstep(.22+.55*cov,.55+.5*cov,h));
        float n=texture(tN,q*vec3(.145,.19,.145)).r;
        float d=n*prof-(1.-cov)*.92+.10; if(d<=0.) return 0.;
        if(fine){ vec2 w=texture(tN,q*vec3(.62,.70,.62)+vec3(0.,uWind.x*.04,0.)).rg; float w2=texture(tN,q*1.73).g; float fd=smoothstep(22.,5.,length(p.xz)); d-=(1.-w.g)*.17*(1.-h*.45)*(.45+.55*fd)+(1.-w2)*.075*fd; }
        return smoothstep(0.,.30,d)*uDens;
      }
      float hg(float c,float g){ float g2=g*g; return (1.-g2)/(12.566*pow(1.+g2-2.*g*c,1.5)); }
      void main(){
        float az=(vUv.x-.5)*6.2831853, el=vUv.y*vUv.y*1.5707963; vec3 d=vec3(cos(el)*cos(az),sin(el),cos(el)*sin(az));
        const float R=6371.; float s=d.y*R; float t0=-s+sqrt(s*s+2.*R*B+B*B),t1=-s+sqrt(s*s+2.*R*T+T*T);
        t1=min(t1,t0+26.); float dt=(t1-t0)/float(STEPS); float jit=.5+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.22;
        float mu=dot(d,uSunDir), ph=min(mix(hg(mu,.62),hg(mu,-.2),.5),.34)*1.05+.05, tr=1.; vec3 col=vec3(0.); float hz=0.,wz=0.;
        vec3 ambT=mix(uZen,uHor,.45)*uAmb*1.25, ambB=mix(uHor,uZen,.35)*uAmb*.62;
        for(int i=0;i<STEPS;i++){
          float t=t0+(float(i)+jit)*dt; vec3 p=d*t; float alt=p.y+dot(p.xz,p.xz)/(2.*R); float h=(alt-B)/(T-B); p.y=alt;
          float de=dens(p,h,true);
          if(de>.003){
            float od=0.,ls=.13; vec3 lp=p; for(int j=0;j<5;j++){ lp+=uSunDir*ls; od+=dens(lp,(lp.y-B)/(T-B),j<2)*ls; ls*=1.65; }
            float ext=de*7.5; vec3 sun=uSunCol*(exp(-od*8.)+.32*exp(-od*2.1)+.10*exp(-od*.6))*ph*(1.-.6*exp(-de*6.))*3.1415;
            vec3 amb=mix(ambB,ambT,clamp(h*1.2,0.,1.)); vec3 S=(sun*.95+amb*vec3(1.12,1.04,.92))*(1.-uDark*(1.-h*.55));
            float a=1.-exp(-ext*dt); col+=S*a*tr; hz+=t*a*tr; wz+=a*tr; tr*=1.-a; if(tr<.015) break;
          }
        }
        float a=1.-tr, dist=wz>0.?hz/wz:0., vis=exp(-dist/uVis)*smoothstep(0.,.035,d.y);
        o=vec4(col*vis,a*vis);
      }`,
    });
    this.cloudMat.defines.STEPS = Q().steps; this.cloudMat.needsUpdate = true;
    this.fsScene ??= new THREE.Scene(); this.fsCam ??= new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.fsMesh ??= new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.cloudMat); this.fsMesh.frustumCulled = false; this.fsScene.add(this.fsMesh);
    this.tiles = 48; this.tile = 0;
  }
  renderTiles(n) {
    const r = this.r, back = this.panos[1 - this.front], w = this.pw, tw = w / this.tiles, old = r.getRenderTarget(), ac = r.autoClear;
    r.autoClear = false; back.scissorTest = true; back.texture.generateMipmaps = false;
    for (let i = 0; i < n && this.tile < this.tiles; i++, this.tile++) {
      if (this.tile === this.tiles - 1) back.texture.generateMipmaps = true;
      back.scissor.set(Math.floor(this.tile * tw), 0, Math.ceil(tw), this.ph);
      r.setRenderTarget(back); r.render(this.fsScene, this.fsCam);
    }
    r.setRenderTarget(old); r.autoClear = ac;
    if (this.tile >= this.tiles && skyU.uFade.value >= 1) {
      skyU.uPanoA.value = this.panos[this.front].texture; this.front = 1 - this.front; skyU.uPanoB.value = this.panos[this.front].texture; skyU.uFade.value = 0; this.tile = 0;
    }
  }
  buildDome() {
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { ...skyU, uEnvPass: { value: 0 } },
      vertexShader: `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
      fragmentShader: SKY_GLSL + `varying vec3 vD; uniform float uEnvPass;
      vec4 softCloud(vec3 d){ vec2 uv=panoUV(d),px=.62/vec2(textureSize(uPanoA,0)); vec4 s=vec4(0.); for(int i=0;i<4;i++){ vec2 u=uv+px*vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.); u.y=clamp(u.y,.003,.997); s+=mix(textureLod(uPanoA,u,0.),textureLod(uPanoB,u,0.),uFade); } return s*.25; }
      float h3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){
        vec3 d=normalize(vD); vec3 dd=d; dd.y=abs(dd.y); vec4 c=softCloud(dd); vec3 s=skyBase(dd); float vis=1.-c.a;
        if(uEnvPass<.5){
          float m=dot(d,uSunDir);
          if(uStars>0.&&d.y>0.){ vec3 q=d*170.,i=floor(q),f=fract(q)-.5; float r=h3(i); vec3 o=vec3(h3(i+3.1),h3(i+7.7),h3(i+5.3))-.5; float tw=.7+.3*sin(uTime*(2.+r*5.)+r*60.);
            float st=step(.963,r)*smoothstep(.16,.0,length(f-o*.6))*pow(fract(r*917.),3.)*1.6*tw; float band=pow(max(0.,1.-abs(dot(d,normalize(vec3(.5,.55,.66))))*2.6),2.)*vn(d*6.)*vn(d*17.); s+=(st*mix(vec3(1.,.85,.7),vec3(.7,.85,1.),fract(r*37.))+band*vec3(.018,.022,.036))*uStars*smoothstep(.0,.22,d.y); }
          if(uNight>.8){ float ang=acos(clamp(m,-1.,1.)); if(ang<.0125){ vec3 u=normalize(cross(uSunDir,vec3(0.,1.,0.))),v=cross(u,uSunDir); vec2 p=vec2(dot(d,u),dot(d,v))/.0125; float z=sqrt(max(0.,1.-dot(p,p))); vec3 n=vec3(p,z); float cr=vn(n*2.6+3.)*.6+vn(n*7.)*.3+vn(n*17.)*.1; s+=vec3(.92,.96,1.)*(.30+.65*smoothstep(.35,.62,cr))*(.55+.45*z)*1.5*smoothstep(1.,.93,length(p)); } }
          else s+=uSunCol*(smoothstep(.99994,.99998,m)*26.+pow(max(m,0.),5200.)*3.)*smoothstep(-.02,.02,d.y);
        }
        s=s*vis+c.rgb*(1.+uFlash*(1.5+5.*pow(max(dot(d,uFlashDir),0.),5.)));
        if(uEnvPass>.5&&d.y<0.) s=mix(s*.22,vec3(.01,.05,.08)*uHor*1.6,.45);
        gl_FragColor=vec4(uEnvPass>.5?s:grade(s),1.);
      }`,
    });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m); this.dome.frustumCulled = false; this.dome.renderOrder = -100; this.scene.add(this.dome);
    this.envScene = new THREE.Scene(); this.envDome = new THREE.Mesh(this.dome.geometry, m.clone());
    this.envDome.material.uniforms = { ...skyU, uEnvPass: { value: 1 } }; this.envDome.frustumCulled = false; this.envScene.add(this.envDome);
    this.pmrem = new THREE.PMREMGenerator(this.r);
  }
  bakeEnv() {
    const t = this.pmrem.fromScene(this.envScene, 0.02, 0.1, 10); this.scene.environment = t.texture; if (G.vmScene) G.vmScene.environment = t.texture;
    this.envRT?.dispose(); this.envRT = t; this.envAge = 0;
  }
  buildLights() {
    this.sun = new THREE.DirectionalLight(0xffffff, 4); this.sun.castShadow = true; this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.045;
    this.scene.add(this.sun, this.sun.target); this.setShadow('bridge');
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x334455, 0); this.scene.add(this.hemi);
    this.scene.fog = new THREE.FogExp2(0x88aacc, 1e-4);
  }
  setShadow(scope) {
    const s = this.sun.shadow, c = s.camera, size = Q().shadow; if (this.scope === scope && s.mapSize.x === size) return; this.scope = scope;
    const e = scope === 'ship' ? 215 : 46; c.left = -e; c.right = e; c.top = e; c.bottom = -e; c.near = 10; c.far = 620; c.updateProjectionMatrix();
    s.mapSize.set(size, size); s.map?.dispose(); s.map = null; s.normalBias = scope === 'ship' ? 0.25 : 0.05; this.shadowC = scope === 'ship' ? v3(0, 20, 0) : v3(0, 34, 22);
  }
  buildRain() {
    const n = 7000, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); g.setAttribute('s', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    this.rainMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uC: { value: v3() }, uA: { value: 0 }, uCol: { value: C(.4, .45, .5) }, uInv: { value: new THREE.Matrix4() }, uWindV: { value: v3(5, -24, 7) } },
      vertexShader: `attribute vec4 s; uniform float uT,uA; uniform vec3 uC,uWindV; uniform mat4 uInv; varying float vA; varying vec2 vQ;
      void main(){ vec3 B=vec3(46.,34.,46.); vec3 p=mod(s.xyz*B+uWindV*uT*(.85+.3*s.w)-uC,B)-B*.5+uC; vec3 dir=normalize(uWindV); vec3 l=(uInv*vec4(p,1.)).xyz;
        float len=1.0+s.w*.9; vec3 view=normalize(p-uC); vec3 side=normalize(cross(dir,view)); float d=length(p-uC);
        vec3 q=p+dir*(-position.y*len)+side*position.x*(.0045+d*.0006); vA=uA*smoothstep(23.,10.,d)*smoothstep(.5,2.5,d)*step(s.w,uA*1.2); vQ=position.xy;
        bool in1=abs(l.x)<12.7&&l.z>19.2&&l.z<30.8&&l.y>39.&&l.y<43.6; bool in2=abs(l.x)<31.&&l.z>20.&&l.z<34.&&l.y<40.; if(in1||in2) vA=0.;
        gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); if(vA<=0.) gl_Position=vec4(2.,2.,2.,1.); }`,
      fragmentShader: `uniform vec3 uCol; varying float vA; varying vec2 vQ; void main(){ gl_FragColor=vec4(uCol,vA*.42*(1.-vQ.x*vQ.x)*sin(vQ.y*3.14)); }`,
    });
    this.rain = new THREE.Mesh(g, this.rainMat); this.rain.frustumCulled = false; this.rain.renderOrder = 30; this.rain.visible = false; this.scene.add(this.rain);
  }
  buildBolt() {
    this.boltMat = new THREE.MeshBasicMaterial({ color: C(9, 11, 18), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });
    this.bolt = new THREE.Mesh(new THREE.BufferGeometry(), this.boltMat); this.bolt.visible = false; this.bolt.frustumCulled = false; this.scene.add(this.bolt);
  }
  strike(az = rand(TAU), dist = rand(1800, 6000)) {
    const base = v3(Math.sin(az) * dist, 0, -Math.cos(az) * dist), P = [], I = [], right = v3(Math.cos(az), 0, Math.sin(az));
    const seg = (a, b, w) => { const i = P.length / 3; for (const [p, s] of [[a, -1], [a, 1], [b, 1], [b, -1]]) P.push(p.x + right.x * w * s, p.y, p.z + right.z * w * s); I.push(i, i + 1, i + 2, i, i + 2, i + 3); };
    const run = (p, h, w, dep) => { let q = p.clone(); while (q.y > 0 && h-- > 0) { const n = q.clone(); n.y -= rand(30, 75); n.addScaledVector(right, rand(-38, 38)); n.y = Math.max(n.y, 0); seg(q, n, w); if (dep && Math.random() < .22) run(n, 3 + rand(5), w * .45, dep - 1); q = n; } };
    run(base.clone().setY(1150), 40, dist * .0011, 2);
    this.bolt.geometry.dispose(); const g = this.bolt.geometry = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
    skyU.uFlashDir.value.set(Math.sin(az), .22, -Math.cos(az)).normalize(); this.flashT = 1; this.flashS = rand(9); this.bolt.visible = true;
    G.audio?.thunder(dist, az); return dist;
  }
  // Move towards a weather preset over `secs`.
  set(name, secs = 0) {
    const to = WEATHER[name]; this.name = name; this.from = secs ? this.snap() : null; this.to = to; this.k = secs ? 0 : 1; this.kSpeed = secs ? 1 / secs : 0;
    this.apply(1 - (secs ? 1 : 0)); if (!secs) { this.warm(); }
  }
  warm() { skyU.uFade.value = 1; this.tile = 0; this.renderTiles(this.tiles); skyU.uFade.value = 1; this.renderTiles(this.tiles); skyU.uFade.value = 1; this.bakeEnv(); }
  snap() { const o = {}; for (const k in this.w) o[k] = this.w[k]?.isColor ? this.w[k].clone() : this.w[k]; return o; }
  apply(k) {
    const f = this.from || this.to, t = this.to, w = this.w;
    for (const key in t) { const a = f[key], b = t[key]; if (b?.isColor) (w[key] ??= C(0, 0, 0)).copy(a).lerp(b, k); else if (typeof b === 'number') w[key] = key === 'az' ? a + (((b - a + 540) % 360) - 180) * k : key === 'haze' ? Math.exp(lerp(Math.log(a), Math.log(b), k)) : lerp(a, b, k); }
    const az = w.az * deg, el = w.el * deg; skyU.uSunDir.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
    skyU.uSunCol.value.copy(w.sun).multiplyScalar(w.sunI); skyU.uZen.value.copy(w.zen); skyU.uHor.value.copy(w.hor); skyU.uGlow.value = w.glow; skyU.uStars.value = w.stars; skyU.uNight.value = w.night;
    const u = this.cloudMat.uniforms; u.uCov.value = w.cov; u.uDens.value = w.dens; u.uDark.value = w.dark; u.uAmb.value = w.amb; u.uVis.value = clamp(4.2 / (w.haze * 1000 + .02), 3, 46);
    this.sun.color.copy(w.sun); this.sunFade = clamp(1.15 - w.cov * .35, .7, 1); this.sun.intensity = w.sunI * this.sunFade; this.scene.fog.density = w.haze; G.exposure = w.exp; skyU.uGE.value = w.exp / .95;
  }
  update(dt, camera) {
    this.t += dt; skyU.uTime.value = this.t;
    if (this.k < 1) { this.k = Math.min(1, this.k + this.kSpeed * dt); this.apply(this.k * this.k * (3 - 2 * this.k)); this.envAge += dt * 3; }
    this.cloudMat.uniforms.uWind.value.set(this.t * .006, -this.t * .011);
    skyU.uFade.value = Math.min(1, skyU.uFade.value + dt * (this.k < 1 ? 1.6 : .55)); this.renderTiles(1);
    this.envAge += dt; if (this.envAge > 9 && this.k < 1 || this.envAge > 40) this.bakeEnv();
    // Lightning
    if (this.w.bolt > 0) { this.nextBolt -= dt * this.w.bolt; if (this.nextBolt < 0) { this.nextBolt = rand(5, 16); this.strike(); } }
    let f = 0; if (this.flashT > 0) { this.flashT -= dt * 1.9; const q = 1 - this.flashT; f = Math.max(0, this.flashT) * (Math.sin(q * 40 + this.flashS) > -.2 ? 1 : .15) * (q < .12 ? 1.6 : 1); this.boltMat.opacity = clamp(f * 1.6, 0, 1); if (this.flashT < .25) this.bolt.visible = false; }
    skyU.uFlash.value = f * (.35 + .65 * this.w.night);
    this.hemi.intensity = f * 2.2; this.hemi.color.setRGB(.7, .8, 1);
    // Fog takes the horizon colour in the direction the camera faces.
    const d = this._d ??= v3(); camera.getWorldDirection(d); const sd = skyU.uSunDir.value, m = Math.max(0, d.x * sd.x + d.z * sd.z), h = this.w.hor;
    this.scene.fog.color.setRGB(h.r, h.g, h.b).multiplyScalar(1 + .35 * m * this.w.glow * .5 + f * .5); { const e = skyU.uGE.value, c = this.scene.fog.color, q = v => { v *= e; return (v < 1 ? .52 * v ** 1.5 + .75 * v ** 4.5 : 1.27 * v ** 1.55) / e; }; this.fogRaw ??= new THREE.Color(); this.fogRaw.copy(c); c.setRGB(q(c.r), q(c.g), q(c.b)); }
    // Sun follows the ship so shadow texels stay useful.
    const c = this._c ??= v3(); c.copy(this.shadowC); if (this.scope === 'bridge' && G.player) { c.set(clamp(G.player.pos.x, -26, 26), clamp(G.player.pos.y - 5, 18, 36), clamp(G.player.pos.z, -20, 60)); }
    if (G.ship) G.ship.group.localToWorld(c);
    this.sun.target.position.copy(c); this.sun.position.copy(c).addScaledVector(sd, 320); this.sun.target.updateMatrixWorld();
    // Rain
    const R = this.w.rain; this.rain.visible = R > .02; if (this.rain.visible) { const u = this.rainMat.uniforms; u.uT.value = this.t; camera.getWorldPosition(u.uC.value); u.uA.value = R; u.uCol.value.copy(this.w.hor).multiplyScalar(2.6).addScalar(f * .8); if (G.ship) u.uInv.value.copy(G.ship.group.matrixWorld).invert(); }
  }
}
