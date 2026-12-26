{
const $=id=>document.getElementById(id);
if(!window.THREE){$('who').textContent='The 3D library didn’t load. Check your connection and reload.';$('start').textContent='Offline'}
else boot();

function boot(){
const T=THREE, calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd=(a=1,b=0)=>b+Math.random()*(a-b), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), TAU=Math.PI*2;
const fmt=n=>Math.round(n).toLocaleString('en-US');

/* ---------- saved progress ---------- */
let save={best:0,relaxedBest:0,stars:0,skater:0,runs:0,mute:false,controls:'classic',ctlRuns:0,relaxed:false,rinkSize:'standard'};
try{Object.assign(save,JSON.parse(localStorage.getItem('double-axel')||'{}'))}catch(e){}
save.relaxed=save.relaxed===true;
if(!['small','standard','big'].includes(save.rinkSize))save.rinkSize='standard';
const store=()=>{try{localStorage.setItem('double-axel',JSON.stringify(save))}catch(e){}};

/* ---------- tuning ---------- */
const DT=1/120, V=7, TURN=TAU/2.8, TIGHT=2;   // one idle circle takes 2.8s
const GAP=134;                                   // steps between doubles: 2.5 gaps per circle, so circling is safe
const HIT=.56, BELL_AT=5, MAX=32, STREAK=4.5, POWER=6;
const RINK_SIZES={small:.8,standard:1,big:1.35};
const SKATERS=[
 {name:'Axel',need:0,scarf:'#d92b22'},{name:'Lutz',need:25,scarf:'#ffb400'},{name:'Salchow',need:75,scarf:'#1f8f7a'},
 {name:'Loop',need:150,scarf:'#7a3fc0'},{name:'Flip',need:300,scarf:'#e8528a'},{name:'The Resurfacer',need:600,scarf:'#ffc531'}];
const SKIES=[
 {top:'#f2857f',bot:'#ffdcb8',ice:'#7fd6e6',snow:'#fff1ee',sun:'#ffd0a0',amb:'#ffe3e6'},
 {top:'#3aa3df',bot:'#d6f2fb',ice:'#74cdf0',snow:'#e6eff7',sun:'#fff3d2',amb:'#d8efff'},
 {top:'#f09a35',bot:'#ffeaae',ice:'#7ed8d6',snow:'#fff0d0',sun:'#ffc56a',amb:'#ffe9cf'},
 {top:'#5b55ad',bot:'#ff9fb0',ice:'#8fb0f5',snow:'#eadcf7',sun:'#ff9fa0',amb:'#cfc4f5'},
 {top:'#0c2a52',bot:'#2fa39a',ice:'#5aa2c8',snow:'#8fb4dc',sun:'#9fd8ff',amb:'#6f9ad6'}];

/* ---------- renderer ---------- */
const canvas=$('view'), R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
let ratio=Math.min(devicePixelRatio||1,2);
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(), cam=new T.PerspectiveCamera(38,1,.5,260);
scene.fog=new T.Fog('#ffdcb8',45,130);
const hemi=new T.HemisphereLight('#fff','#9cc',2.1), sun=new T.DirectionalLight('#fff',2.3);
sun.position.set(-14,17,-4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:60});
const glow=new T.PointLight('#ffd9a0',0,9,1.4);scene.add(hemi,sun,glow);

/* ---------- geometry kit: merges coloured parts into one mesh ---------- */
const S=new T.SphereGeometry(1,16,12),C=new T.ConeGeometry(1,1,12),B=new T.BoxGeometry(1,1,1),Y=new T.CylinderGeometry(1,1,1,14),O=new T.TorusGeometry(1,.3,8,20);
function kit(){
  const pos=[],nor=[],col=[],m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),c=new T.Color();
  const add=(geo,color,x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>{
    m.compose(new T.Vector3(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),new T.Vector3(sx,sy,sz));
    const g=geo.toNonIndexed().applyMatrix4(m);c.set(color);
    pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);
    for(let i=0;i<g.attributes.position.count;i++)col.push(c.r,c.g,c.b);
  };
  const done=()=>{const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));return g};
  return {add,done};
}
function skaterGeo(i,S){
  const k=kit(),a=k.add,pair=(g,c,x,...r)=>{a(g,c,x,...r);const s=[...r];if(s.length>7)s[7]=-s[7];if(s.length>6)s[6]=-s[6];a(g,c,-x,...s)};
  const D='#1c2030',W='#fff6ea';
  const eyes=(x,y,z,r=.055)=>pair(S,D,x,y,z,r,r*1.35,r*.8);
  if(i<5){pair(B,i==0?'#7a2a18':D,.17,.17,.03,.16,.16,.34);pair(B,'#dfe8ee',.17,.05,.04,.05,.1,.46);pair(Y,D,.16,.32,0,.08,.2,.08);
    a(O,SKATERS[i].scarf,0,.93,.02,.25,.25,.4,Math.PI/2)}
  if(i==0){const f='#f26a1b';
    a(S,f,0,.62,0,.34,.38,.31);a(S,W,0,.62,.1,.25,.31,.25);a(S,f,0,1.24,.04,.43,.36,.39);pair(S,W,.2,1.13,.23,.19,.16,.18);
    a(S,W,0,1.12,.4,.13,.1,.18);a(S,D,0,1.17,.58,.06);eyes(.17,1.29,.37);pair(C,f,.26,1.62,0,.16,.38,.1,0,0,-.18);pair(C,D,.29,1.75,0,.075,.16,.07,0,0,-.18);
    a(S,f,0,.6,-.55,.2,.2,.42,.45);a(S,W,0,.8,-.9,.16,.16,.22,.45);pair(S,f,.4,.72,.02,.23,.1,.11,0,0,.35);pair(S,D,.58,.79,.02,.09)}
  if(i==1){const f='#22365c';
    a(S,f,0,.66,0,.42,.46,.38);a(S,W,0,.62,.12,.33,.4,.3);a(S,f,0,1.26,0,.39,.36,.37);pair(S,W,.14,1.24,.16,.18,.2,.21);a(C,'#ff9b1a',0,1.18,.46,.1,.26,.08,Math.PI/2);eyes(.14,1.3,.34);
    pair(S,f,.5,.72,0,.28,.08,.17,0,0,.4);a(C,f,0,.42,-.4,.16,.3,.1,-1.9);a(S,'#ff5a4d',0,1.58,-.02,.3,.14,.3);a(S,W,0,1.74,-.02,.1)}
  if(i==2){const f='#fdf3e2';
    a(S,f,0,.66,0,.47,.46,.42);a(S,f,0,1.27,.04,.46,.39,.41);pair(S,f,.33,1.58,-.02,.14);pair(S,'#e9b7a4',.33,1.58,.06,.08);a(S,'#fffdf7',0,1.16,.38,.18,.14,.15);a(S,D,0,1.23,.51,.075,.05,.05);eyes(.18,1.34,.37);
    pair(S,f,.5,.74,.02,.24,.13,.14,0,0,.3);a(S,f,0,.6,-.44,.12)}
  if(i==3){const f='#c99be8';
    a(S,f,0,.62,0,.34,.38,.32);a(S,W,0,.6,.11,.24,.3,.24);a(S,f,0,1.22,.03,.4,.36,.38);pair(S,f,.17,1.85,-.06,.11,.44,.08,-.15,0,-.12);pair(S,'#ff9fc0',.175,1.85,.01,.06,.33,.04,-.15,0,-.12);
    pair(S,W,.1,1.1,.33,.12,.1,.1);a(S,'#ff6f91',0,1.18,.42,.05);eyes(.18,1.28,.34);a(S,W,0,.55,-.36,.17);pair(S,f,.4,.72,.02,.22,.09,.1,0,0,.35)}
  if(i==4){const f='#5bbf3a';
    a(S,f,0,.6,0,.4,.38,.37);a(S,'#e9f7b8',0,.58,.1,.3,.31,.29);a(S,f,0,1.18,.04,.5,.32,.42);pair(S,f,.26,1.48,.1,.17);pair(S,'#fff',.27,1.51,.18,.125);pair(S,D,.27,1.52,.28,.065);
    a(S,'#2f7d25',0,1.09,.42,.24,.025,.05);pair(S,'#ff9d9d',.36,1.1,.3,.08,.05,.05);pair(S,f,.48,.7,.02,.26,.09,.1,0,0,.4)}
  if(i==5){
    a(B,'#2f77d0',0,.5,0,.86,.5,1.45);a(B,'#fff',0,.83,.22,.86,.34,.98);a(B,'#d92b22',0,.5,.74,.88,.16,.06);a(B,D,0,1.06,.05,.5,.1,.4);a(B,D,0,1,-.5,.56,.5,.12);a(B,'#ffc531',0,.32,-.86,1.02,.24,.3);
    pair(Y,D,.44,.24,.45,.24,.12,.24,0,0,Math.PI/2);pair(Y,D,.44,.24,-.4,.24,.12,.24,0,0,Math.PI/2);pair(S,'#fff3b0',.28,.66,.72,.09);
    a(S,'#f26a1b',0,1.3,-.3,.24);a(S,'#ffc531',0,1.45,-.3,.26,.16,.26);a(S,D,.09,1.32,-.08,.035);a(S,D,-.09,1.32,-.08,.035);a(O,D,0,1.18,0,.12,.12,.12,1.1)}
  return k.done();
}
const iceTint=g=>{const h=g.clone(),c=h.attributes.color,a=new T.Color('#0a2cba'),b=new T.Color('#9dd2ff'),o=new T.Color();
  for(let i=0;i<c.count;i++){const l=.3*c.getX(i)+.59*c.getY(i)+.11*c.getZ(i);o.copy(a).lerp(b,clamp(l*1.15+.08,0,1));c.setXYZ(i,o.r,o.g,o.b)}return h};
const geos=SKATERS.map((_,i)=>skaterGeo(i,new T.SphereGeometry(1,14,10)));

/* ---------- world ---------- */
let rx=11.6,rz=8,world=null;
const mSnow=new T.MeshLambertMaterial({color:'#fff',flatShading:true}),mCol=new T.MeshLambertMaterial({vertexColors:true}),mTree=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
const mPeak=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
const skyU={top:{value:new T.Color()},bot:{value:new T.Color()},night:{value:0},t:{value:0}};
const dome=new T.Mesh(new T.SphereGeometry(200,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,
 vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 p;uniform vec3 top,bot;uniform float night,t;
 void main(){float y=abs(p.y);vec3 c=mix(bot,top,smoothstep(.0,.5,y));
  vec2 s=p.xz/max(.12,length(p.xz));float d=length(vec2((s.x+.34)*1.0,(y-.17)*1.05));
  c=mix(c,vec3(1.,.97,.86),(1.-smoothstep(.062,.066,d))*(1.-night)*step(p.z,0.));c+=vec3(.16,.1,.05)*exp(-d*7.)*(1.-night);
  float a=sin(s.x*5.+t*.25)*.05+sin(s.x*11.-t*.18)*.025+.3;float band=smoothstep(a-.02,a+.03,y)*(1.-smoothstep(a+.03,a+.32,y));
  c+=vec3(.12,.75,.5)*band*night*(.6+.4*sin(s.x*38.+t*.6));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`}));
dome.renderOrder=-1;scene.add(dome);

const iceTex=(()=>{const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');
  g.fillStyle='#e9f3f5';g.fillRect(0,0,1024,1024);
  const r=g.createRadialGradient(430,400,60,512,512,540);r.addColorStop(0,'#ffffff');r.addColorStop(1,'#b9d6de');g.fillStyle=r;g.fillRect(0,0,1024,1024);
  g.lineCap='round';
  for(let i=0;i<150;i++){g.strokeStyle=`rgba(255,255,255,${rnd(.5,.12)})`;g.lineWidth=rnd(2.6,.7);g.beginPath();const a=rnd(TAU);g.arc(rnd(1024),rnd(1024),rnd(260,40),a,a+rnd(1.7,.3));g.stroke()}
  g.strokeStyle='rgba(60,120,150,.16)';for(let i=0;i<9;i++){let x=rnd(1024),y=rnd(1024),a=rnd(TAU);g.lineWidth=2;g.beginPath();g.moveTo(x,y);for(let j=0;j<8;j++){a+=rnd(.8,-.8);x+=Math.cos(a)*44;y+=Math.sin(a)*44;g.lineTo(x,y)}g.stroke()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t})();
const mIce=new T.MeshLambertMaterial({map:iceTex,emissiveMap:iceTex,emissiveIntensity:.42,transparent:true,opacity:.84});
const treeGeo=(()=>{const k=kit();k.add(Y,'#6b3f2c',0,.3,0,.14,.6,.14);
  [[.5,1.15,1.2],[1.15,.92,1.1],[1.75,.66,1.05]].forEach(([y,r,h])=>{k.add(new T.ConeGeometry(1,1,7),'#1d6b5c',0,y+h/2,0,r,h,r);k.add(new T.ConeGeometry(1,1,7),'#ffffff',0,y+h*.72,0,r*.62,h*.62,r*.62)});return k.done()})();
const cabinGeo=(()=>{const k=kit(),w='#a8412c';k.add(B,w,0,1,0,3.4,2,2.6);
  k.add(B,'#fff',0,2.62,.86,4.1,.26,2.4,.72);k.add(B,'#fff',0,2.62,-.86,4.1,.26,2.4,-.72);k.add(B,w,0,2.2,0,3.3,.9,1.3);k.add(B,'#6b2a20',1,3.2,-.3,.5,1.3,.5);k.add(B,'#fff',1,3.9,-.3,.62,.16,.62);
  k.add(B,'#5a2219',0,.72,1.32,.74,1.4,.06);for(const x of[-1.1,1.1]){k.add(B,'#fff',x,1.15,1.31,.86,.86,.06);}return k.done()})();
const paneGeo=(()=>{const k=kit();for(const x of[-1.1,1.1]){k.add(B,'#ffd86b',x,1.15,1.34,.68,.68,.06);k.add(B,'#fff',x,1.15,1.36,.06,.68,.06);k.add(B,'#fff',x,1.15,1.36,.68,.06,.06)}return k.done()})(),mPane=new T.MeshBasicMaterial({vertexColors:true});
function wave(x,z){return Math.sin(x*.61+1.3)*Math.cos(z*.53)+Math.sin(x*1.7+z*1.3)*.4}
const edgeAt=(a,off)=>{const c=Math.cos(a),s=Math.sin(a);let nx=c/rx,nz=s/rz;const l=Math.hypot(nx,nz);return [c*rx+nx/l*off,s*rz+nz/l*off]};
function build(){
  if(world){scene.remove(world);world.traverse(o=>{if(o.geometry&&o.userData.own)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()})}
  world=new T.Group();scene.add(world);
  const own=(g,m)=>{const o=new T.Mesh(g,m);o.userData.own=true;return o};
  // snow, one ring mesh from the shoreline to the hills
  const off=[-.12,.05,.35,.9,1.7,3.2,6,11,20,38,80],hgt=[-.02,.28,.5,.52,.4,.5,.9,1.6,3,6,9],N=88,p=[],ix=[];
  for(let i=0;i<=N;i++){const a=i/N*TAU,near=clamp(Math.sin(a),0,1);for(let j=0;j<off.length;j++){const [x,z]=edgeAt(a,off[j]);p.push(x,(hgt[j]+(j>1?wave(x,z)*.12*Math.min(j-1,6):0))*(1-near*.75),z)}}
  const M=off.length;for(let i=0;i<N;i++)for(let j=0;j<M-1;j++){const q=i*M+j;ix.push(q,q+1,q+M,q+1,q+M+1,q+M)}
  const tg=new T.BufferGeometry();tg.setAttribute('position',new T.Float32BufferAttribute(p,3));tg.setIndex(ix);tg.computeVertexNormals();
  if(tg.attributes.normal.getY(5)<0){tg.setIndex(ix.reduce((r,v,i)=>(i%3==0?r.push(ix[i],ix[i+2],ix[i+1]):0,r),[]));tg.computeVertexNormals()}
  // peaks
  const pk=kit();for(let i=0;i<15;i++){const a=Math.PI+(i+.5)/15*Math.PI,d=74+(i%3)*12,h=13+((i*7)%5)*4,w=h*1.05,x=Math.cos(a)*d*1.25,z=Math.sin(a)*d;
    pk.add(new T.ConeGeometry(1,1,6),'#7f9bdc',x,h/2-2,z,w,h,w,0,i);pk.add(new T.ConeGeometry(1,1,6),'#ffffff',x,h*.78-2,z,w*.46,h*.46,w*.46,0,i)}
  const statics=[own(tg,mSnow),own(pk.done(),mPeak)];
  // trees
  const spots=[];let seed=7;const rr=()=>(seed=(seed*16807)%2147483647)/2147483647;
  while(spots.length<86){const a=rr()*TAU,s=Math.sin(a),o=(s>.15?6.5:2.6)+rr()*rr()*24;const [x,z]=edgeAt(a,o);
    if(Math.hypot(x+rx*.62,z+rz+4.2)<4.4||z>rz*.8&&Math.abs(x)<11)continue;spots.push([x,z,.85+rr()*.95,rr()*TAU,a])}
  const mkTrees=()=>{const t=new T.InstancedMesh(treeGeo,mTree,spots.length),d=new T.Object3D();spots.forEach(([x,z,s,r],i)=>{d.position.set(x,.25,z);d.scale.set(s,s*1.15,s);d.rotation.y=r;d.updateMatrix();t.setMatrixAt(i,d.matrix)});t.frustumCulled=false;return t};
  const mkCabin=()=>{const c=new T.Mesh(cabinGeo,mCol);c.position.set(-rx*.62,.35,-rz-4.2);c.rotation.y=.42;c.scale.setScalar(1.15);c.add(new T.Mesh(paneGeo,mPane));return c};
  // lamp posts and a string of bulbs
  const lk=kit(),posts=[];for(let i=0;i<=8;i++){const a=Math.PI*1.0+i/8*Math.PI;const [x,z]=edgeAt(a,.75);posts.push([x,z]);lk.add(Y,'#5b3327',x,1.4,z,.06,2.8,.06);lk.add(S,'#fff',x,2.84,z,.14,.1,.14)}
  const bulbs=['#ff5a4d','#ffd23f','#3fc1ff','#ff8fc4','#6fe08a'];let n=0;
  for(let i=0;i<8;i++)for(let j=1;j<8;j++){const f=j/8,x=posts[i][0]+(posts[i+1][0]-posts[i][0])*f,z=posts[i][1]+(posts[i+1][1]-posts[i][1])*f,y=2.75-Math.sin(f*Math.PI)*.6;lk.add(S,bulbs[n++%5],x,y,z,.11)}
  const lg=lk.done(),mBulb=new T.MeshBasicMaterial({vertexColors:true});
  const real=[...statics,mkTrees(),mkCabin(),own(lg,mBulb)];
  real.forEach(o=>{o.castShadow=o!==statics[1]&&o!==statics[0];o.receiveShadow=true});
  world.add(...real);
  // reflection: the same scenery upside down, seen through the ice
  const mir=new T.Group();mir.scale.y=-1;mir.add(new T.Mesh(tg,mSnow),new T.Mesh(pk.attributes||statics[1].geometry,mPeak),mkTrees(),mkCabin(),new T.Mesh(lg,mBulb));world.add(mir);
  const ice=own(new T.CircleGeometry(1,80).rotateX(-Math.PI/2),mIce);ice.scale.set(rx+.1,1,rz+.1);ice.receiveShadow=true;ice.renderOrder=1;world.add(ice);
}

/* ---------- actors ---------- */
const mBody=new T.MeshStandardMaterial({vertexColors:true,roughness:.75}),mGhost=new T.MeshStandardMaterial({vertexColors:true,roughness:.25,emissive:'#1b49d8',emissiveIntensity:.2});
const hero=new T.Mesh(geos[0],mBody),heroR=new T.Mesh(geos[0],mBody);hero.castShadow=true;hero.rotation.order=heroR.rotation.order='YXZ';
const heroRG=new T.Group();heroRG.scale.y=-1;heroRG.add(heroR);scene.add(hero,heroRG);
let ghosts,ghostsR;const ghostRG=new T.Group();ghostRG.scale.y=-1;scene.add(ghostRG);
function dress(i){
  hero.geometry=heroR.geometry=geos[i];const g=iceTint(skaterGeo(i,new T.SphereGeometry(1,8,6)));
  if(ghosts){scene.remove(ghosts);ghostRG.remove(ghostsR);ghosts.geometry.dispose();ghosts.dispose();ghostsR.dispose()}
  ghosts=new T.InstancedMesh(g,mGhost,MAX);ghostsR=new T.InstancedMesh(g,mGhost,MAX);ghosts.castShadow=true;ghosts.frustumCulled=ghostsR.frustumCulled=false;ghosts.count=ghostsR.count=0;scene.add(ghosts);ghostRG.add(ghostsR);
  mScarf.color.set(SKATERS[i].scarf);
}
// scarf
const SN=8,sc=[...Array(SN)].map(()=>new T.Vector3()),scG=new T.BufferGeometry();scG.setAttribute('position',new T.BufferAttribute(new Float32Array(SN*6),3));
{const ix=[];for(let i=0;i<SN-1;i++){const q=i*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}scG.setIndex(ix)}
const mScarf=new T.MeshBasicMaterial({side:T.DoubleSide}),scarf=new T.Mesh(scG,mScarf);scarf.frustumCulled=false;scarf.castShadow=true;scene.add(scarf);
// carved line on the ice
const TN=760,trG=new T.BufferGeometry(),trP=new Float32Array(TN*6),trC=new Float32Array(TN*8);
trG.setAttribute('position',new T.BufferAttribute(trP,3));trG.setAttribute('color',new T.BufferAttribute(trC,4));
{const ix=[];for(let i=0;i<TN-1;i++){const q=i*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}trG.setIndex(ix)}
const trail=new T.Mesh(trG,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));trail.frustumCulled=false;trail.renderOrder=3;trail.position.y=.018;scene.add(trail);
// star, bell, holes
const starGeo=(()=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i/10*TAU+Math.PI/2,r=i%2?.26:.56;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}return new T.ExtrudeGeometry(s,{depth:.14,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:2}).center()})();
const mStar=new T.MeshStandardMaterial({color:'#ffc01f',roughness:.35,emissive:'#ff9a00',emissiveIntensity:.45});
const ringG=new T.RingGeometry(.82,1,40).rotateX(-Math.PI/2);
const ring=c=>{const m=new T.Mesh(ringG,new T.MeshBasicMaterial({color:c,transparent:true,opacity:.7,depthWrite:false}));m.renderOrder=4;m.position.y=.03;return m};
const stars=[0,1].map(()=>{const g=new T.Group(),m=new T.Mesh(starGeo,mStar);m.castShadow=true;m.position.y=.85;const r=ring('#ffffff');g.add(m,r);g.m=m;g.r=r;scene.add(g);return g});
const bell=(()=>{const g=new T.Group(),k=kit(),c='#ffb81c';
  const lathe=new T.LatheGeometry([[0,.95],[.2,.93],[.34,.78],[.4,.5],[.46,.25],[.62,.05],[.62,-.03],[.5,-.03]].map(p=>new T.Vector2(...p)),20);
  k.add(lathe,c,0,0,0);k.add(O,'#d92b22',0,1.02,0,.15);k.add(S,'#a65a00',0,-.06,0,.16);k.add(S,'#d92b22',.2,.98,.1,.2,.12,.12,0,0,.4);k.add(S,'#d92b22',-.2,.98,.1,.2,.12,.12,0,0,-.4);
  const m=new T.Mesh(k.done(),new T.MeshStandardMaterial({vertexColors:true,roughness:.3,emissive:'#ff8a00',emissiveIntensity:.25,side:T.DoubleSide}));m.castShadow=true;m.position.y=.55;m.scale.setScalar(1.15);
  const r=ring('#d92b22'),r2=ring('#d92b22');g.add(m,r,r2);g.m=m;g.r=r;g.r2=r2;g.visible=false;scene.add(g);return g})();
const holeG=(()=>{const s=new T.Shape(),pts=[];for(let i=0;i<13;i++){const a=i/13*TAU,r=.95+Math.sin(i*2.7)*.12;pts.push([Math.cos(a)*r,Math.sin(a)*r])}pts.forEach((p,i)=>s[i?'lineTo':'moveTo'](...p));return new T.ShapeGeometry(s).rotateX(-Math.PI/2)})();
const holes=[0,1,2,3].map(()=>{const g=new T.Group(),a=new T.Mesh(holeG,new T.MeshBasicMaterial({color:'#f4fdff'})),b=new T.Mesh(holeG,new T.MeshBasicMaterial({color:'#0b4a63'})),c=new T.Mesh(holeG,new T.MeshBasicMaterial({color:'#063347'}));
  a.scale.set(1.22,1,1.22);a.position.y=.022;b.position.y=.03;c.position.y=.034;c.scale.set(.86,1,.8);c.position.x=.06;g.add(a,b,c);g.children.forEach(m=>{m.material.transparent=true;m.renderOrder=2});g.visible=false;scene.add(g);return g});
// heading line and pointer marker
const DN=11,dots=new T.InstancedMesh(new T.CircleGeometry(.11,14).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#d92b22',transparent:true,opacity:.62,depthWrite:false}),DN);dots.frustumCulled=false;dots.renderOrder=5;scene.add(dots);
const mark=ring('#d92b22');mark.scale.setScalar(.5);mark.visible=false;scene.add(mark);
// shards and spray
const PN=420,shG=new T.TetrahedronGeometry(1),shM=new T.InstancedMesh(shG,new T.MeshLambertMaterial({color:'#fff',emissive:'#fff',emissiveIntensity:.15}),PN);shM.frustumCulled=false;scene.add(shM);
const parts=[...Array(PN)].map(()=>({l:0,p:new T.Vector3(),v:new T.Vector3(),s:0,m:1,r:0}));let pi=0;const pc=new T.Color(),dm=new T.Object3D();
for(let i=0;i<PN;i++){dm.scale.setScalar(0);dm.updateMatrix();shM.setMatrixAt(i,dm.matrix);shM.setColorAt(i,pc.set('#fff'))}
function burst(n,x,y,z,sp,up,size,cols,life=.8,vx=0,vz=0){for(let i=0;i<n;i++){const q=parts[pi],a=rnd(TAU),s=rnd(sp,sp*.25);q.l=q.m=life*rnd(1.2,.7);q.p.set(x,y,z);q.v.set(Math.cos(a)*s+vx,rnd(up,up*.2),Math.sin(a)*s+vz);q.s=size*rnd(1.3,.5);q.r=rnd(9);shM.setColorAt(pi,pc.set(cols[i%cols.length]));pi=(pi+1)%PN}shM.instanceColor.needsUpdate=true}
// snowfall
const flakes=(()=>{const n=420,p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=rnd(28,-28);p[i*3+1]=rnd(16);p[i*3+2]=rnd(22,-26)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));
  const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();x.arc(16,16,13,0,TAU);x.fill();
  const m=new T.Points(g,new T.PointsMaterial({size:.15,map:new T.CanvasTexture(c),transparent:true,depthWrite:false,opacity:.9}));m.frustumCulled=false;m.renderOrder=6;scene.add(m);return m})();

/* ---------- sound ---------- */
let ac=null,out,noise,step16=0,nextT=0;
function wake(){if(ac){if(ac.state=='suspended')ac.resume();return}
  try{ac=new (window.AudioContext||webkitAudioContext)();out=ac.createGain();out.gain.value=save.mute?0:.55;const k=ac.createDynamicsCompressor();out.connect(k);k.connect(ac.destination);
    noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;nextT=ac.currentTime+.1}catch(e){ac=null}}
function tone(f,dur=.2,vol=.2,type='triangle',to=0,at=0){if(!ac)return;const t=at||ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.02)}
function hiss(f,dur,vol,q=1,type='bandpass',at=0){if(!ac)return;const t=at||ac.currentTime,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(b);b.connect(g);g.connect(out);s.start(t,rnd(.4));s.stop(t+dur+.02)}
const PENT=[0,2,4,7,9],note=(n,b=523.25)=>b*2**((PENT[((n%5)+5)%5]+12*Math.floor(n/5))/12);
const CH=[[0,4,7],[-3,0,4],[-7,-3,0],[-5,-1,2]],FILL=[0,8,4,12,6,14,2,10,3,11,7,15,1,9,5,13];
function music(){if(!ac||ac.state!='running')return;if(nextT<ac.currentTime-.3)nextT=ac.currentTime+.05;
  while(nextT<ac.currentTime+.16){const live=mode=='play'&&!halt,s=step16%16,c=CH[(step16>>4)%4],q=.15/(live?rate():1);
    if(live||mode=='title'){const n=live?4+Math.min(doubles.length,12):4;   // every double adds a note to the music box
      if(FILL.indexOf(s)<n)tone(523.25*2**((c[(s*2+(s>>2))%3]+(s%5==3?12:0)+(power>0?12:0))/12),.34,.055,'sine',0,nextT);
      if(live&&(s==0||s==8||s==11))tone(130.8*2**(c[0]/12),.28,.12,'triangle',0,nextT);
      if(live&&power>0&&s%2==0)hiss(8000,.04,.09,1,'highpass',nextT)}
    step16++;nextT+=q}}
setInterval(music,60);
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};

/* ---------- game state ---------- */
let mode='title',halt=false,auto=true,x=0,z=0,h=0,om=0,edge=1,held=false,heldT=0,tick=0,acc=0;
let tx=[],tz=[],th=[],to=[],doubles=[],score=0,shown=0,round=1,starsRun=0,starsRound=0,streak=0,streakT=0,power=0,chain=0,bestChain=0,slow=1,slowT=0,shake=0,dieT=0,spin=0,why='',bump=0,sky=0,nHoles=0,scarfOn=true,inv=0,ease=1,runRelaxed=false;
// follow controls: src says what steers, 'ptr' (mouse or finger), 'key' (driven with held keys) or 'free' (keep going after a finger lifts)
let src='free',freeA=0,lock=0,spray=0,mouse=false,kb=false,nudge=0,vx=0,vz=0,sp=V;const aim={x:0,z:0,nx:0,ny:0},keys=new Set();
const DIRS={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};
function held4(){let a=0,b=0;for(const k of keys){a+=DIRS[k][0];b+=DIRS[k][1]}a=Math.sign(a);b=Math.sign(b);const l=Math.hypot(a,b)||1;return [a/l,b/l]}
const P0=new T.Vector3();
const follow=()=>!auto&&save.controls!='classic';
const rate=()=>auto?.9:follow()?Math.min(1.9,.84+(round-1)*.06):Math.min(1.75,.8+(round-1)*.05);
const wrap=a=>a-TAU*Math.round(a/TAU);
function steer(X,Z,H){ // how hard to turn from here to face where the player points
  if(lock>0)return 0;let a=freeA;
  if(src=='ptr'){const dx=aim.x-X,dz=aim.z-Z;if(dx*dx+dz*dz<1.2)return 0;a=Math.atan2(dx,dz)}
  return clamp(wrap(a-H)*8,-TURN*TIGHT,TURN*TIGHT)}
function track(){ // pointer to a spot on the ice, kept clear of the bank
  P0.set(aim.nx,aim.ny,.5).unproject(cam).sub(cam.position);if(P0.y>-.01)return;const t=-cam.position.y/P0.y;let X=cam.position.x+P0.x*t,Z=cam.position.z+P0.z*t;
  const k=Math.hypot(X/(rx-1),Z/(rz-1));if(k>1){X/=k;Z/=k}aim.x=X;aim.z=Z}
const inside=(a,b,m=0)=>(a/(rx-m))**2+(b/(rz-m))**2<1;
function place(far,away=[]){let best=null,bs=-1;for(let i=0;i<40;i++){const a=rnd(TAU),r=Math.sqrt(Math.random()),X=Math.cos(a)*r*(rx-1.7),Z=Math.sin(a)*r*(rz-1.7);
    let s=Math.min(far,Math.hypot(X-x,Z-z));for(const o of away)if(o.visible)s=Math.min(s,Math.hypot(o.position.x-X,o.position.z-Z)*1.2);if(s>bs){bs=s;best=[X,Z]}}return best}
function putStar(s,p){s.visible=false;const q=p||place(5.5,[...stars,bell,...holes.slice(0,nHoles)]);s.position.set(q[0],0,q[1]);s.visible=true;s.age=0}
function newRound(first){
  tx=[];tz=[];th=[];to=[];doubles=[];starsRound=0;bell.visible=false;power=0;chain=0;
  for(let i=0;i<Math.min(round>>1,4);i++)addDouble();
  nHoles=auto||save.relaxed?0:clamp(round-3,0,3);holes.forEach(o=>o.visible=false);
  for(let i=0;i<nHoles;i++){const p=place(5,holes);holes[i].position.set(p[0],0,p[1]);holes[i].rotation.y=rnd(TAU);holes[i].visible=true;holes[i].age=0}
  if(first&&!auto)putStar(stars[0],[x+Math.sin(h)*4.6+Math.cos(h)*1.2,z+Math.cos(h)*4.6-Math.sin(h)*1.2]);else putStar(stars[0]);
  putStar(stars[1]);sky=(round-1)%SKIES.length;
}
function addDouble(){if(doubles.length<MAX)doubles.push({age:0,on:false,near:9,cool:0,dead:false,x:0,z:0,h:0,o:0,ix:-1})}
function begin(a){
  auto=a;runRelaxed=save.relaxed;x=a?0:-rx*.35;z=a?2:rz*.35;h=a?2:Math.PI*.62;om=0;edge=1;held=false;heldT=0;acc=0;score=shown=0;round=1;starsRun=0;streak=0;streakT=0;bestChain=0;slow=1;slowT=0;dieT=0;spin=0;halt=false;scarfOn=true;inv=0;ease=1;lock=0;freeA=h;nudge=0;src=kb?'key':mouse?'ptr':'free';sp=!a&&follow()&&kb?0:V;vx=Math.sin(h)*sp;vz=Math.cos(h)*sp;
  sc.forEach(v=>v.set(x,.9,z));newRound(true);if(a)for(let i=0;i<5;i++)addDouble();
}
function turn(e){if(mode!='play'||halt||dieT||follow())return;const n=e||-edge;if(n!=edge){edge=n;hiss(2600,.13,.16,.8);const s=Math.sin(h),c=Math.cos(h);burst(7,x-s*.2,.08,z-c*.2,2.2,1.7,.085,['#fff'],.45,-c*edge*2.2,s*edge*2.2)}held=true;heldT=0}
function pop(text,px,py,pz,size,color){const v=P0.set(px,py,pz).project(cam),d=document.createElement('div');d.className='pop';d.style.cssText=`transform:translate(${clamp((v.x+1)/2*innerWidth,50,innerWidth-50)}px,${clamp((1-v.y)/2*innerHeight,90,innerHeight-30)}px);font-size:${size}px;color:${color}`;
  const s=document.createElement('span');s.textContent=text;d.append(s);$('pops').append(d);setTimeout(()=>d.remove(),850)}
function add(n){score+=n;const e=$('score');e.classList.remove('hit');void e.offsetWidth;e.classList.add('hit')}
function shout(t){const b=$('big');b.textContent=t;b.classList.remove('on');void b.offsetWidth;b.classList.add('on')}
function slowmo(k,t){if(!calm&&!auto){slow=k;slowT=t}}
let hintT=0;const seen={};
function hint(id,t,secs=4,force){if(auto||save.runs>3&&!force||seen[id])return;seen[id]=1;const e=$('hint');e.textContent=t;e.style.opacity=1;hintT=secs}

function step(){
  tick++;if(auto&&tick%10==0)think();
  if(held)heldT+=DT;if(inv>0)inv-=DT;if(lock>0)lock-=DT;
  const fo=follow(),v=V*(power>0?1.32:1);if(fo&&keys.size){src='key';kb=true;nudge=0;if(!save.keyed){save.keyed=1;hint('k','Hold the keys to skate. Let go and you glide to a stop.',4,true)}}
  const drive=fo&&src=='key';
  if(drive){ // held keys push the skater, ice carries it: quick to answer, slides a little when let go
    const [a,b]=held4(),on=a||b,k=on?.07:.032;
    if(on){const slip=v-(vx*a+vz*b);spray-=DT;if(slip>v*.6&&Math.hypot(vx,vz)>2.5&&spray<=0){spray=.05;burst(2,x,.08,z,1.4,1.8,.09,['#fff'],.4,vx*.35,vz*.35)}
      om+=(clamp(wrap(Math.atan2(a,b)-h)*14,-10,10)-om)*.35}else om*=.88;
    vx+=(a*v-vx)*k;vz+=(b*v-vz)*k;h+=om*DT;sp=Math.hypot(vx,vz)}
  else{const wantO=fo?steer(x,z,h):edge*TURN*(held&&heldT>.13?TIGHT:1);
    if(fo){spray-=DT;if(Math.abs(om)>3&&spray<=0){spray=.07;const o=Math.sign(om);burst(1,x-Math.sin(h)*.2,.08,z-Math.cos(h)*.2,1.4,1.6,.08,['#fff'],.4,-Math.cos(h)*o*2,Math.sin(h)*o*2)}
      if(wantO&&Math.sign(wantO)!=edge&&Math.abs(wantO)>3){edge=Math.sign(wantO);hiss(2600,.13,.12,.8)}}
    om+=(wantO-om)*.13;h+=om*DT;sp+=(v-sp)*.06;vx=Math.sin(h)*sp;vz=Math.cos(h)*sp}
  const s=Math.sin(h),c=Math.cos(h);x+=vx*DT;z+=vz*DT;
  if(drive&&!inside(x,z,.45)){ // driving: slide along the bank instead of bouncing
    const ax=rx-.45,az=rz-.45,k=Math.hypot(x/ax,z/az);let nx=x/ax**2,nz=z/az**2;const l=Math.hypot(nx,nz);nx/=l;nz/=l;x/=k*1.001;z/=k*1.001;const d=vx*nx+vz*nz;
    if(d>0){vx-=d*nx;vz-=d*nz;if(d>3){burst(10,x+nx*.4,.35,z+nz*.4,2.4,2.6,.12,['#fff','#e8f6ff'],.6,-nx*1.5,-nz*1.5);hiss(420,.18,.22,.7);shake=Math.max(shake,.08)}}}
  if(!inside(x,z,.45)){ // the snowbank bounces you back in, it never ends a run
    const ax=rx-.45,az=rz-.45,k=Math.sqrt((x/ax)**2+(z/az)**2);let nx=x/ax**2,nz=z/az**2;const l=Math.hypot(nx,nz);nx/=l;nz/=l;x/=k*1.002;z/=k*1.002;
    const d=s*nx+c*nz;if(d>0){let hx=s-2*d*nx,hz=c-2*d*nz;if(d<.35){hx-=nx*.3;hz-=nz*.3}h=Math.atan2(hx,hz);edge=(hz*-nx-hx*-nz)>0?1:-1;om=fo?0:edge*TURN*.4;held=false;lock=.35;freeA=h;
      burst(12,x+nx*.4,.35,z+nz*.4,2.6,3,.13,['#fff','#e8f6ff'],.6,-nx*1.5,-nz*1.5);if(!auto){hiss(420,.2,.4*clamp(d+.3,0,1),.7);shake=Math.max(shake,.12);bump=1}}}
  if(power<=0&&(tx.length||!drive||sp>.6)){tx.push(x);tz.push(z);th.push(h);to.push(clamp(om,-4.5,4.5))}
  const n=tx.length-1;
  for(let i=0;i<doubles.length;i++){const d=doubles[i];if(d.dead)continue;const k=n-(i+1)*GAP;if(k<0)continue;
    if(!d.on){d.on=true;d.age=0}
    d.age+=DT;d.cool-=DT;d.x=tx[k];d.z=tz[k];d.h=th[k];d.o=to[k];d.ix=k;
    const g=Math.hypot(d.x-x,d.z-z);
    if(power>0){if(g<1.55)smash(d);continue}
    if(auto||d.age<.9)continue;
    if(!save.relaxed&&g<HIT&&inv<=0){if(rescue()){d.dead=true;burst(20,d.x,.8,d.z,5,5,.19,['#8fd0ff','#fff','#2f63ea'],.9);continue}return die('double',(i+1)*GAP*DT/rate())}
    if(g<1.4)d.near=Math.min(d.near,g);else if(d.near<1.4&&g>1.6){d.near=9;if(d.cool<=0){d.cool=1.2;add(20);if(streak)streakT=STREAK;pop('Close! +20',x,1.9,z,21,'#1f4fd6');hiss(5200,.16,.14,2);tone(1318,.12,.07,'sine',1760);slowmo(.55,.1)}}
  }
  if(power<=0&&!auto&&!save.relaxed)for(let i=0;i<nHoles;i++){const o=holes[i];if(o.age>1.2&&Math.hypot(o.position.x-x,o.position.z-z)<.75&&inv<=0){if(rescue())break;return die('hole')}}
  for(const o of stars)if(o.visible&&power<=0&&Math.hypot(o.position.x-x,o.position.z-z)<1.5)grab(o);
  if(bell.visible&&power<=0&&Math.hypot(bell.position.x-x,bell.position.z-z)<1.3)ding();
  if(streakT>0&&power<=0){streakT-=DT;if(streakT<=0)streak=0}
  if(power>0){power-=DT;const left=doubles.some(d=>d.on&&!d.dead);if(power<=0||!left)endPower(!left)}
}
function grab(o){
  const px=o.position.x,pz=o.position.z;putStar(o);burst(14,px,.85,pz,4,4,.13,['#ffc531','#fff3b0','#ff8a3d'],.6);
  if(auto){if(doubles.length<7)addDouble();return}
  streak=Math.min(streak+1,8);streakT=STREAK;starsRun++;starsRound++;save.stars++;const pts=10*streak;add(pts);pop('+'+pts,px,1.2,pz,20+streak*2,'#d92b22');
  tone(note(streak+1),.3,.2);tone(note(streak+3),.25,.08,'sine');buzz(8);addDouble();
  if(starsRun==1)hint('a','See that blue one? That’s you, a second ago. Don’t touch.',4.5);
  if(starsRun==3&&!follow())hint('b','Hold to carve a tighter turn.',3.5);
  if(starsRound>=BELL_AT&&!bell.visible){const p=place(7,[...stars,...holes.slice(0,nHoles)]);bell.position.set(p[0],0,p[1]);bell.visible=true;bell.age=0;tone(784,.5,.14,'sine');tone(1175,.6,.1,'sine');hint('c','The bell freezes your doubles. Wait longer and it pays more.',5)}
}
const worth=()=>{const n=doubles.reduce((k,d)=>k+!d.dead,0);return 25*n*(n+1)};
function ding(){
  bell.visible=false;stars.forEach(s=>s.visible=false);power=POWER;chain=0;streak=0;streakT=0;
  for(const d of doubles)if(!d.on)d.dead=true;
  burst(26,x,1,z,6,5,.17,['#ffc531','#d92b22','#fff'],.8);shake=.3;$('flash').animate&&!calm&&$('flash').animate([{opacity:.75},{opacity:0}],350);
  [523,784,1046,1568].forEach((f,i)=>tone(f,1.2-i*.15,.16,'sine'));hiss(6000,.5,.12,1);buzz(30);shout('Smash!');slowmo(.35,.25);hint('d','Quick, skate through all of them!',2.5);
}
function smash(d){
  d.dead=true;chain++;bestChain=Math.max(bestChain,chain);const p=50*chain;power=Math.min(POWER,power+.5);add(p);
  burst(20,d.x,.8,d.z,5.5,5,.2,['#8fd0ff','#ffffff','#2f63ea','#c9ecff'],.9,Math.sin(h)*3,Math.cos(h)*3);pop('+'+fmt(p),d.x,1.5,d.z,Math.min(26+chain*3,64),chain>5?'#d92b22':'#1f4fd6');
  tone(note(chain+2),.35,.22,'square',0);tone(note(chain+4),.3,.14);hiss(3800+chain*250,.22,.3,.7);shake=Math.min(.55,.16+chain*.035);buzz(14);slowmo(.25,.045);
}
function endPower(clean){
  if(clean&&chain){const b=100*chain;add(b);shout('Clean sweep +'+fmt(b));[0,2,4,7,9].forEach((n,i)=>tone(note(n+3),.4,.14,'triangle',0,ac?ac.currentTime+i*.07:0))}
  else{for(const d of doubles)if(d.on&&!d.dead)burst(8,d.x,.7,d.z,1.2,2.4,.12,['#c9ecff','#fff'],.9);shout('Round '+(round+1))}
  round++;newRound();if(!scarfOn){scarfOn=true;sc.forEach(v=>v.set(x,.9,z));pop('Scarf back!',x,2.2,z,24,'#d92b22')}if(round==4)hint('e','Watch the holes in the ice.',3);
}
function rescue(){
  if(!scarfOn)return false;scarfOn=false;inv=1.8;shake=.35;slowmo(.3,.35);buzz([30,30]);pop('Scarf saved you!',x,2.2,z,26,'#d92b22');
  burst(18,x,1,z,4,5,.15,[SKATERS[save.skater].scarf,'#fff'],.9);tone(660,.3,.2,'triangle',220);hiss(1800,.3,.35,.7);
  hint('f','Your scarf takes one hit for you. Ring the bell to win it back.',4.5);return true}
function die(kind,ago){
  dieT=.0001;why=kind=='hole'?'You found the thin ice.':`You tripped over yourself from ${ago.toFixed(1)} seconds ago.`;
  burst(30,x,.8,z,5,5,.17,['#fff','#c9ecff','#f26a1b'],1);if(kind=='hole')burst(24,x,.1,z,2.5,7,.16,['#0b4a63','#8fd6ee','#fff'],1);
  spin=kind=='hole'?-1:1;shake=.6;tone(392,.7,.25,'triangle',98);tone(196,.8,.2,'sine',55);hiss(700,.4,.5,.6);buzz([40,40,80]);
}
function finish(){
  mode='over';const bestKey=runRelaxed?'relaxedBest':'best',old=save[bestKey],nb=score>old;if(nb)save[bestKey]=score;save.runs++;
  $('why').textContent=why||'Good skate.';$('final').textContent=fmt(score);$('bestl').textContent=nb?(old?`New ${runRelaxed?'relaxed':'challenge'} best, up from ${fmt(old)}`:`Your first ${runRelaxed?'relaxed':'challenge'} best`):`${fmt(old-score)} short of your ${runRelaxed?'relaxed':'challenge'} best, ${fmt(old)}`;
  if(!nb&&old==score)$('bestl').textContent='Level with your best';
  $('fstars').textContent=starsRun;$('fchain').textContent=bestChain;$('fround').textContent=round;
  const was=save.stars-starsRun,got=SKATERS.filter(s=>s.need>was&&s.need<=save.stars).pop(),up=SKATERS.find(s=>s.need>save.stars),n=$('next');n.replaceChildren();n.hidden=!got&&!up;
  const who=got||up;if(who){const im=new Image();im.src=faces[SKATERS.indexOf(who)];im.alt='';const d=document.createElement('div');d.textContent=got?`${got.name} joins you! Pick them under Change skater.`:`${up.need-save.stars} more stars to unlock ${up.name}`;
    if(!got){const b=document.createElement('i'),lo=SKATERS[SKATERS.indexOf(up)-1].need;b.style.setProperty('--w',(save.stars-lo)/(up.need-lo)*100+'%');d.append(b)}n.append(im,d)}
  store();$('over').hidden=false;$('hint').style.opacity=0;$('tag').hidden=true;overAt=performance.now();if(nb&&score)[0,2,4,5,7].forEach((k,i)=>tone(note(k+5),.35,.13,'triangle',0,ac?ac.currentTime+i*.09:0));
}
let overAt=0;

/* autopilot for the title screen: tries both edges a second ahead */
function think(){
  let tgt=null,bd=1e9;const list=stars.filter(s=>s.visible).map(s=>s.position);
  for(const p of list){const d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;tgt=p}}if(!tgt)return;
  let best=edge,bc=1e9;const n=tx.length;
  for(const e of[edge,-edge])for(const flip of[4,8,13,99]){let X=x,Z=z,H=h,O=om,cost=e==edge?0:.3,m=1e9;
    for(let i=0;i<30&&m>1;i++){O+=((i<flip?e:-e)*TURN-O)*.5;H+=O*.05;X+=Math.sin(H)*V*.05;Z+=Math.cos(H)*V*.05;m=Math.min(m,Math.hypot(tgt.x-X,tgt.z-Z)+i*.04);if(!inside(X,Z,.6))cost+=.25;
      for(const d of doubles){const k=d.ix+i*6;if(power<=0&&d.on&&!d.dead&&k<n&&Math.hypot(tx[k]-X,tz[k]-Z)<1.2)cost+=5}
      for(let j=0;j<nHoles;j++)if(Math.hypot(holes[j].position.x-X,holes[j].position.z-Z)<1.3)cost+=5}
    if(m+cost<bc){bc=m+cost;best=e}}
  edge=best;
}

/* ---------- camera ---------- */
const camP=new T.Vector3(),camL=new T.Vector3(),wantP=new T.Vector3(),wantL=new T.Vector3(),playP=new T.Vector3(),playL=new T.Vector3();
function fit(){
  const W=innerWidth,H=innerHeight,as=W/H;R.setPixelRatio(ratio);R.setSize(W,H,false);cam.aspect=as;cam.updateProjectionMatrix();
  const tilt=as<.85?1.16:as<1.3?1.02:.95,d=new T.Vector3(0,Math.sin(tilt),Math.cos(tilt)),top=1-2*Math.min(100,H*.17)/H,t=new T.PerspectiveCamera(38,as,.5,260);
  for(let r=12;r<90;r+=.4){let ok=true;
    let lo=9,hi=-9;t.position.copy(d).multiplyScalar(r);t.lookAt(0,0,0);t.updateMatrixWorld();
    for(let i=0;i<24;i++){const a=i/24*TAU;P0.set(Math.cos(a)*(rx+.25),0,Math.sin(a)*(rz+.25)).project(t);if(Math.abs(P0.x)>.985)ok=false;lo=Math.min(lo,P0.y);hi=Math.max(hi,P0.y)}
    if(ok&&hi-lo<top+.95){const sh=((hi+lo)/2-(top-.95)/2)*r*Math.tan(19*Math.PI/180)/Math.sin(tilt);playL.set(0,0,-sh);playP.copy(d).multiplyScalar(r).add(playL);break}}
}
function shape(){const as=innerWidth/innerHeight,a=as<.85?[7.4,10.4]:as<1.3?[9.4,9]:[11.8,8.2],s=RINK_SIZES[save.rinkSize];a[0]*=s;a[1]*=s;if(a[0]!=rx||a[1]!=rz||!world){[rx,rz]=a;build()}}
function scaleRinkState(sx,sz){
  x*=sx;z*=sz;aim.x*=sx;aim.z*=sz;
  for(let i=0;i<tx.length;i++){tx[i]*=sx;tz[i]*=sz}
  for(const d of doubles){d.x*=sx;d.z*=sz}
  for(const o of [...stars,bell,...holes]){o.position.x*=sx;o.position.z*=sz}
  for(const v of sc){v.x*=sx;v.z*=sz}
}
addEventListener('resize',()=>{if(mode!='play')shape();fit();if(halt)draw(0)});

/* ---------- frame ---------- */
const cur={},tmpC=new T.Color();['top','bot','ice','snow','sun','amb'].forEach(k=>cur[k]=new T.Color(SKIES[0][k]));let night=0;
function paint(dt){const p=SKIES[sky],f=1-Math.exp(-dt*1.8);for(const k in cur)cur[k].lerp(tmpC.set(p[k]),f);night+=((sky==4?1:0)-night)*f;
  skyU.top.value.copy(cur.top);skyU.bot.value.copy(cur.bot);skyU.night.value=night;scene.fog.color.copy(cur.bot);mIce.color.copy(cur.ice);mIce.emissive.copy(cur.ice);mSnow.color.copy(cur.snow);sun.color.copy(cur.sun);hemi.color.copy(cur.amb);hemi.groundColor.copy(cur.ice);hemi.intensity=2.3-night*.7;sun.intensity=2-night*.7;
  if(night>.02||paint.t){paint.t=night>.02;mTree.color.set('#fff').lerp(tmpC.set('#a9c4ea'),night);mPeak.color.copy(mTree.color)}}
const d3=new T.Object3D();d3.rotation.order='YXZ';let time=0;
function draw(dt){
  time+=dt;skyU.t.value=time;paint(dt);
  // skater
  const lean=-clamp(om,-4.5,4.5)*.115;let py=0,ry=h,rz2=lean,rx2=.1;
  if(dieT>0){const q=Math.min(dieT/.9,1);if(spin>0){ry=h+q*9;rx2=1.45*Math.min(1,q*2.2);py=Math.sin(Math.min(1,q*1.6)*Math.PI)*.9+.12}else{py=-q*2.6;rx2=-.4}}
  else py=power>0?Math.abs(Math.sin(time*9))*.18:0;
  for(const o of[hero,heroR]){o.position.set(x,py,z);o.rotation.set(rx2,ry,rz2+Math.sin(time*7)*.05);o.scale.setScalar(1.08*(power>0?1.14:1))}
  hero.visible=inv<=0||Math.sin(time*32)>-.35;scarf.visible=scarfOn;heroRG.visible=py>-.2&&hero.visible;glow.position.set(x,3.2,z+1.6);glow.intensity=night*26;
  // scarf
  const bs=Math.sin(ry),bc=Math.cos(ry),A=scG.attributes.position.array;sc[0].set(x-bs*.26+rz2*-.7*bc,py+.98,z-bc*.26);
  for(let i=1;i<SN;i++){const a=sc[i-1],b=sc[i];b.y+=(py+.95-i*.035+Math.sin(time*11-i*.9)*.05-b.y)*.4;b.sub(a);const l=b.length()||1;b.multiplyScalar(Math.min(1,.17/l)).add(a)}
  for(let i=0;i<SN;i++){const a=sc[Math.max(0,i-1)],b=sc[Math.min(SN-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,w=.1+i*.008;A.set([sc[i].x-dz/l*w,sc[i].y,sc[i].z+dx/l*w,sc[i].x+dz/l*w,sc[i].y+.05,sc[i].z-dx/l*w],i*6)}scG.attributes.position.needsUpdate=true;
  // doubles
  let n=0;const frz=power>0;for(const d of doubles){if(!d.on||d.dead)continue;const g=clamp(d.age/.9,0,1),s=1.02*(1-(1-g)**3)*(g<1?1+Math.sin(g*Math.PI)*.25:1);
    d3.position.set(d.x,0,d.z);d3.rotation.set(.1,d.h,-d.o*.115+(frz&&power<1.2?Math.sin(time*50)*.06:0));d3.scale.setScalar(Math.max(.001,s));d3.updateMatrix();ghosts.setMatrixAt(n,d3.matrix);ghostsR.setMatrixAt(n,d3.matrix);n++}
  ghosts.count=ghostsR.count=n;ghosts.instanceMatrix.needsUpdate=ghostsR.instanceMatrix.needsUpdate=true;
  mGhost.emissive.set(frz?'#ffffff':'#1b49d8');mGhost.emissiveIntensity=frz?.55+Math.sin(time*12)*.15:.2;
  // carved line: blue where a double will still pass, white once it is only a scratch
  const len=tx.length,liveS=doubles.length*GAP,st=6,cnt=Math.min(TN,Math.floor(len/st));
  for(let i=0;i<cnt;i++){const k=len-1-i*st-(len%st),k0=Math.max(0,k),k1=Math.max(0,k-st),k2=Math.min(len-1,k0+st);let dx=tx[k2]-tx[k1],dz=tz[k2]-tz[k1];const l=Math.hypot(dx,dz)||1,ag=i*st,live=ag<liveS,w=live?.1:.045,j=i*6,q=i*8;dx/=l;dz/=l;
    trP[j]=tx[k0]-dz*w;trP[j+2]=tz[k0]+dx*w;trP[j+3]=tx[k0]+dz*w;trP[j+5]=tz[k0]-dx*w;const al=live?.62:.75*clamp(1-(ag-liveS)/1500,0,1);
    for(const o of[q,q+4]){trC[o]=live?.02:1;trC[o+1]=live?.1:1;trC[o+2]=live?.72:1;trC[o+3]=al}}
  trG.setDrawRange(0,Math.max(0,(cnt-1)*6));trG.attributes.position.needsUpdate=trG.attributes.color.needsUpdate=true;
  // pickups
  for(const s of stars){s.age+=dt;const g=clamp(s.age/.35,0,1);s.m.scale.setScalar(g*(1+(1-g)*.6)+.001);s.m.rotation.set(-.75,Math.sin(time*2.6)*.7,Math.sin(time*1.7)*.2);s.m.position.y=.9+Math.sin(time*3+s.position.x)*.12;s.r.scale.setScalar(.75+Math.sin(time*4)*.08)}
  if(bell.visible){bell.age+=dt;const g=clamp(bell.age/.4,0,1);bell.m.scale.setScalar(1.25*g+.001);bell.m.rotation.z=Math.sin(time*7)*.28;bell.m.position.y=.7+Math.abs(Math.sin(time*3.5))*.25;[bell.r,bell.r2].forEach((r,i)=>{const f=(time*.9+i*.5)%1;r.scale.setScalar(.6+f*1.9);r.material.opacity=.8*(1-f)})}
  for(const o of holes)if(o.visible){o.age+=dt;const g=clamp(o.age/1.2,0,1),wob=g<1?Math.sin(time*30)*.05:0;o.scale.setScalar(g*g+wob*.5+.001)}
  // heading line: runs the same steering a second ahead
  const on=mode=='play'&&!dieT,fo=follow();dots.visible=on;mark.visible=on&&fo&&src=='ptr';if(mark.visible)mark.position.set(aim.x,.035,aim.z);
  if(on){let X=x,Z=z,H=h,O=om,n=0,A=vx,E=vz;const dr=fo&&src=='key',[ka,kb2]=held4(),vv=V*(power>0?1.32:1),kk=ka||kb2?.21:.1;for(let i=1;i<=DN*3;i++){if(dr){A+=(ka*vv-A)*kk;E+=(kb2*vv-E)*kk;if(Math.hypot(A,E)<.8)break;X+=A*.027;Z+=E*.027}else{O+=((fo?steer(X,Z,H):edge*TURN*(held&&heldT>.13?TIGHT:1))-O)*.36;H+=O*.027;X+=Math.sin(H)*V*.027;Z+=Math.cos(H)*V*.027}if(!inside(X,Z,.45))break;
      if(i%3==0&&i>3){d3.position.set(X,.04,Z);d3.rotation.set(0,0,0);d3.scale.setScalar(1.15-i/(DN*3)*.8);d3.updateMatrix();dots.setMatrixAt(n++,d3.matrix)}}dots.count=n;dots.instanceMatrix.needsUpdate=true}
  // particles
  let any=false;for(let i=0;i<PN;i++){const q=parts[i];if(q.l<=0)continue;any=true;q.l-=dt;q.v.y-=11*dt;q.p.addScaledVector(q.v,dt);if(q.p.y<.05){q.p.y=.05;q.v.y*=-.35;q.v.x*=.8;q.v.z*=.8}
    dm.position.copy(q.p);dm.rotation.set(q.r+time*6,q.r*2,time*4);dm.scale.setScalar(q.l>0?q.s*Math.min(1,q.l/q.m*1.6):0);dm.updateMatrix();shM.setMatrixAt(i,dm.matrix)}
  if(any)shM.instanceMatrix.needsUpdate=true;
  if(!calm){const f=flakes.geometry.attributes.position,a=f.array;for(let i=0;i<a.length;i+=3){a[i+1]-=dt*(1+i%7*.13);a[i]+=Math.sin(time+i)*dt*.35;if(a[i+1]<0)a[i+1]=16}f.needsUpdate=true}
  // camera
  if(mode=='title'){const po=innerWidth<innerHeight*.85,sw=calm?0:Math.sin(time*.16)*1.6;wantP.set(sw+(po?0:-1),po?4.6:3.7,rz+(po?11:8.5));wantL.set(sw*.3+(po?0:-2.2),po?1.6:2.6,-rz*.5)}
  else{wantP.copy(playP).x+=x*.08;wantP.z+=z*.06;wantL.copy(playL).x+=x*.08;wantL.z+=z*.06;if(dieT>0||mode=='over'){wantP.lerp(P0.set(x,3,z+4),.22)}}
  const f=camP.lengthSq()?1-Math.exp(-dt*(mode=='title'?2.4:4.2)):1;camP.lerp(wantP,f);camL.lerp(wantL,f);cam.position.copy(camP);cam.lookAt(camL);
  shake*=Math.exp(-dt*7);if(!calm&&shake>.004){cam.position.x+=rnd(shake,-shake);cam.position.y+=rnd(shake,-shake);cam.rotation.z+=rnd(shake,-shake)*.03}
  R.render(scene,cam);
}
const bar=$('bar'),barI=bar.firstElementChild,tag=$('tag');let lastCount=-1;
function hudDraw(dt){
  if(mode=='title')return;shown+=(score-shown)*Math.min(1,dt*14);if(Math.abs(score-shown)<1)shown=score;const s=fmt(shown);if($('score').textContent!=s)$('score').textContent=s;
  barI.style.transform=`scaleX(${power>0?power/POWER:clamp(streakT/STREAK,0,1)})`;bar.className=power>0?'power':'';
  const m=power>0?`${chain} smashed`:streak>1?`${streak}× stars`:'';if($('mult').textContent!=m)$('mult').textContent=m;
  const c=doubles.reduce((n,d)=>n+(!d.dead),0);if(c!=lastCount){lastCount=c;$('count').textContent=c;$('countl').textContent=c==1?'double':'doubles'}
  const lf=save.relaxed?'Relaxed skate':scarfOn?'Scarf on':'Scarf lost';if($('life').textContent!=lf){$('life').textContent=lf;$('life').style.color=!save.relaxed&&!scarfOn?'#ffb3a6':''}
  const show=bell.visible&&mode=='play'&&!dieT;if(tag.hidden==show)tag.hidden=!show;if(show){P0.set(bell.position.x,2.7,bell.position.z).project(cam);tag.style.transform=`translate(${clamp((P0.x+1)/2*innerWidth,70,innerWidth-70)}px,${(1-P0.y)/2*innerHeight}px)`;const t='up to '+fmt(worth());if(tag.firstChild.textContent!=t)tag.firstChild.textContent=t}
  if(hintT>0){hintT-=dt;if(hintT<=0)$('hint').style.opacity=0}
}
let last=0,slowN=0;
function frame(now){
  requestAnimationFrame(frame);const raw=(now-last)/1000,dt=Math.min(raw,.05);last=now;if(halt||document.hidden)return;
  // step the resolution down on slow devices
  if(raw>.024&&raw<.2){if(++slowN>70&&ratio>.8){ratio=Math.max(.8,ratio*.8);slowN=0;fit()}}else if(slowN>0)slowN-=.5;
  advance(dt);draw(dt);hudDraw(dt);
}
function danger(){
  if(auto||save.relaxed||power>0||inv>0)return false;const m=tx.length-1;
  for(const d of doubles){if(!d.on||d.dead||d.age<.9)continue;const a=d.x-x,b=d.z-z;if(a*a+b*b>16)continue;
    const j=Math.min(d.ix+6,m),e=(j-d.ix)*DT||1,u=(tx[j]-d.x)/e-vx,w=(tz[j]-d.z)/e-vz,q=u*u+w*w,t=q>.01?-(a*u+b*w)/q:0;if(t>0&&t<.45&&Math.hypot(a+u*t,b+w*t)<.85)return true}
  return false}
function advance(dt){
  if(slowT>0){slowT-=dt;if(slowT<=0)slow=1}
  if(dieT>0){if(mode=='play'){dieT+=dt;if(dieT>1.05)finish()}return}
  if(mode=='over')return;
  if(follow()&&src=='ptr')track();
  ease+=((danger()?(round<6?.5:.8):1)-ease)*Math.min(1,dt*(danger()?16:6));acc+=dt*rate()*slow*ease;while(acc>=DT&&!dieT){acc-=DT;step()}
}

/* ---------- screens ---------- */
const faces=(()=>{const s=new T.Scene(),c=new T.PerspectiveCamera(26,1,.1,20),l=new T.DirectionalLight('#fff',2.4);l.position.set(-2,4,4);s.add(new T.HemisphereLight('#fff','#ffd9c4',2.4),l);c.position.set(1.1,1.9,4.2);c.lookAt(0,.98,0);
  R.setPixelRatio(1);R.setSize(128,128,false);R.setClearColor(0,0);const m=new T.Mesh(geos[0],mBody);s.add(m);
  const u=geos.map(g=>{m.geometry=g;R.render(s,c);return canvas.toDataURL('image/png')});return u})();
function cast(){const box=$('cast');box.replaceChildren();SKATERS.forEach((s,i)=>{const ok=save.stars>=s.need,b=document.createElement('button'),im=new Image();im.src=faces[i];im.alt='';b.append(im);b.id='sk'+i;b.className=ok?'':'lock';b.setAttribute('aria-pressed',i==save.skater);b.setAttribute('aria-label',ok?s.name:`${s.name}, unlocks at ${s.need} stars`);
    b.onclick=e=>{wake();if(e.detail)b.blur();if(ok){save.skater=i;store();dress(i);cast();if(!e.detail)$('sk'+i).focus();tone(note(i+2),.2,.15)}else{$('who').textContent=`${s.name}: ${s.need-save.stars} more stars to unlock`;tone(180,.15,.12,'triangle',140)}};box.append(b)});
  const best=save.relaxed?save.relaxedBest:save.best;
  $('who').textContent=SKATERS[save.skater].name+(best?` · ${save.relaxed?'relaxed':'challenge'} best ${fmt(best)}`:' · collect stars to unlock the rest')}
function updateOptions(){
  document.querySelectorAll('[data-skate-mode]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.skateMode=='relaxed')==save.relaxed)));
  document.querySelectorAll('[data-rink-size]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rinkSize==save.rinkSize)));
}
function setSkateMode(value){
  if(value!='challenge'&&value!='relaxed')return;
  const relaxed=value=='relaxed';if(save.relaxed==relaxed)return;
  save.relaxed=relaxed;store();updateOptions();cast();
  if(mode=='play'){
    if(relaxed){runRelaxed=true;nHoles=0;holes.forEach(o=>o.visible=false)}
    else if(halt)inv=Math.max(inv,1.2);
    if(halt)draw(0);
  }
}
function setRinkSize(size){
  if(!Object.hasOwn(RINK_SIZES,size)||size==save.rinkSize)return;
  const oldX=rx,oldZ=rz;save.rinkSize=size;store();shape();
  scaleRinkState(rx/oldX,rz/oldZ);fit();updateOptions();
  if(mode=='play'&&halt){camP.copy(playP);camL.copy(playL);cam.position.copy(camP);cam.lookAt(camL);draw(0)}
}
document.querySelectorAll('[data-skate-mode]').forEach(b=>b.onclick=()=>setSkateMode(b.dataset.skateMode));
document.querySelectorAll('[data-rink-size]').forEach(b=>b.onclick=()=>setRinkSize(b.dataset.rinkSize));
function play(){wake();document.activeElement&&document.activeElement.blur();shape();fit();mode='play';begin(false);$('title').hidden=$('over').hidden=$('paused').hidden=true;$('hud').hidden=false;$('hint').style.opacity=0;$('pops').replaceChildren();for(const k in seen)delete seen[k];const co=matchMedia('(pointer:coarse)').matches;if(follow())hint('0',co?'Drag your finger. The skater follows it.':kb?'Hold WASD or the arrow keys to skate. Let go to glide to a stop.':'Move the mouse and the skater follows, or hold WASD to drive.',4.5,save.ctlRuns++<3);
  else hint('0',co?'Tap anywhere to switch which way you turn.':'Click or press space to switch which way you turn.',4.5)}
function home(){mode='title';const s0=save.runs%SKIES.length;$('over').hidden=$('paused').hidden=$('hud').hidden=true;$('title').hidden=false;shape();fit();begin(true);sky=s0;cast()}
function hold(on){if(mode!='play'||dieT)return;halt=on;$('paused').hidden=!on;held=false;if(!on){document.activeElement&&document.activeElement.blur();last=performance.now()}}
$('start').onclick=play;$('again').onclick=play;$('home').onclick=home;$('pause').onclick=()=>hold(true);$('resume').onclick=()=>hold(false);
$('quit').onclick=()=>{halt=false;$('paused').hidden=true;why='You left the ice early.';finish()};
const setCtl=c=>{if(c){save.controls=c;store();freeA=h;src=kb?'key':mouse?'ptr':'free'}const f=save.controls!='classic';$('cfollow').setAttribute('aria-pressed',f);$('cclassic').setAttribute('aria-pressed',!f);
  $('chelp').textContent=f?'Hold WASD or the arrow keys to drive, two at once for diagonals. Or point with your mouse or finger and the skater follows.':'One button. Tap or press space to switch which way you turn, and hold to turn tighter. The left and right keys pick a side.'};
$('cfollow').onclick=()=>setCtl('follow');$('cclassic').onclick=()=>setCtl('classic');setCtl();
updateOptions();
const setMute=()=>{$('waves').style.opacity=save.mute?0:1;$('mute').setAttribute('aria-pressed',save.mute);if(out)out.gain.value=save.mute?0:.55};
$('mute').onclick=()=>{save.mute=!save.mute;store();setMute();$('mute').blur()};setMute();
const point=e=>{const nx=e.clientX/innerWidth*2-1,ny=1-e.clientY/innerHeight*2;
  if(mode=='play'&&!halt){ // a bumped mouse must not take over from the keys
    if(src=='key'&&e.type=='pointermove'){nudge+=Math.hypot(nx-aim.nx,ny-aim.ny);aim.nx=nx;aim.ny=ny;if(keys.size||nudge<.35)return}
    mouse=e.pointerType=='mouse';if(mouse||e.type=='pointerdown'||e.buttons){src='ptr';kb=false}}
  else mouse=e.pointerType=='mouse';
  aim.nx=nx;aim.ny=ny};
addEventListener('pointermove',point);
const letGo=()=>{if(src=='ptr'){freeA=Math.hypot(aim.x-x,aim.z-z)<1.1?h:Math.atan2(aim.x-x,aim.z-z);src='free'}};
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerType!='mouse')letGo()});
addEventListener('keyup',e=>{keys.delete(e.code);if(e.key=='Meta')keys.clear()});
addEventListener('blur',()=>keys.clear());
addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;point(e);if(mode=='play')turn();else if(mode=='over'&&!e.target.closest('.card')&&performance.now()-overAt>450)play()});
for(const n of['pointerup','pointercancel','blur'])addEventListener(n,()=>held=false);
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{const k=e.key;if(DIRS[e.code]&&!e.metaKey&&!e.ctrlKey&&!e.altKey){keys.add(e.code);if(mode=='play'&&!halt)e.preventDefault()}if(e.repeat){if(mode=='play'&&k==' ')e.preventDefault();return}
  if(mode=='play'){if(k=='p'||k=='P'||k=='Escape')return hold(!halt);if(k=='m'||k=='M')return $('mute').click();if(halt)return;
    if(follow()){if(k==' ')e.preventDefault();return}
    if(k==' '||k=='Enter'||k=='ArrowUp'){e.preventDefault();turn()}else if(k=='ArrowLeft'||k=='a'||k=='A'){e.preventDefault();turn(1)}else if(k=='ArrowRight'||k=='d'||k=='D'){e.preventDefault();turn(-1)}}
  else if((k==' '||k=='Enter')&&!(e.target.closest&&e.target.closest('button'))){e.preventDefault();if(mode=='title'){kb=true;play()}else if(performance.now()-overAt>450)play()}});
addEventListener('keyup',()=>held=false);
document.addEventListener('visibilitychange',()=>{if(document.hidden)hold(true)});

if(save.stars<SKATERS[save.skater]?.need||!SKATERS[save.skater])save.skater=0;
shape();fit();dress(save.skater);home();$('start').textContent='Skate';$('start').disabled=false;
requestAnimationFrame(t=>{last=t;frame(t)});
}
}
