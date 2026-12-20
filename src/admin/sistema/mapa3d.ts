// @ts-nocheck — escena 3D del diseño aprobado; se carga solo al abrir el mapa.
import * as THREE from 'three'
import { COLC, camino } from './ruta'
import { NOVA } from './novaterra'

// ── Novaterra en 3D ──
export function mapa3d(caja,alTocar){
  if(THREE.ColorManagement){THREE.ColorManagement.enabled=true;THREE.ColorManagement.legacyMode=false}
  const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches
  let R;try{R=new THREE.WebGLRenderer({antialias:true,powerPreference:'low-power'})}catch{caja.innerHTML='<p class="sin3d">Este equipo no puede mostrar el mapa 3D. La lista de paradas de abajo funciona igual.</p>';return null}
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), M=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o})
  R.outputEncoding=THREE.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap
  caja.innerHTML='';caja.append(R.domElement);R.domElement.setAttribute('aria-label','Mapa 3D de Novaterra')
  const capa=document.createElement('div');capa.className='mlabs';caja.append(capa)
  const E=new THREE.Scene(), cielo=new THREE.Color('#F2DFC4');E.background=cielo;E.fog=new THREE.Fog(cielo,1150,2300)
  const C=new THREE.PerspectiveCamera(34,1,5,4000)
  E.add(new THREE.HemisphereLight('#FFFFFF','#B4B59A',.62))
  const sol=new THREE.DirectionalLight('#FFF1DC',.74);sol.position.set(-420,620,-260);sol.castShadow=true
  Object.assign(sol.shadow.camera,{left:-520,right:520,top:520,bottom:-520,near:100,far:1600});sol.shadow.mapSize.set(2048,2048);sol.shadow.bias=-.0008;sol.shadow.normalBias=.6;E.add(sol)
  const forma=l=>{const s=new THREE.Shape();l.forEach((p,i)=>s[i?'lineTo':'moveTo'](p[0],-p[1]));return s}
  const plano=(l,c,y,al=0)=>{const g=al?new THREE.ExtrudeGeometry(forma(l),{depth:al,bevelEnabled:false}):new THREE.ShapeGeometry(forma(l));g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,c.isMaterial?c:M(c));m.position.y=y;m.receiveShadow=true;m.castShadow=al>2;E.add(m);return m}
  const suelo=new THREE.Mesh(new THREE.CircleGeometry(2400,48).rotateX(-Math.PI/2),M('#C3CC98'));suelo.receiveShadow=true;E.add(suelo)
  // Potreros de alrededor
  for(const [x,z,w,h,c] of [[-250,330,330,300,'#B4C183'],[90,470,260,250,'#A9B877'],[430,120,300,330,'#B9C48A'],[480,-260,330,300,'#C6C791'],[-60,-430,420,170,'#AFBD80'],[460,430,330,260,'#B7B980']]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h).rotateX(-Math.PI/2),M(c));m.position.set(x,.15,z);m.rotation.y=.92;m.receiveShadow=true;E.add(m)}
  NOVA.prado.forEach(l=>plano(l,'#98B872',.5))
  // Calles: cinta con uniones redondas
  const cinta=(l,w,y,mat)=>{const p=[],id=[];const tri=(...v)=>{for(const a of v)p.push(a[0],y,a[1])}
    for(let i=1;i<l.length;i++){const [a,b]=[l[i-1],l[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/L*w/2,(b[0]-a[0])/L*w/2],q=[[a[0]+n[0],a[1]+n[1]],[a[0]-n[0],a[1]-n[1]],[b[0]+n[0],b[1]+n[1]],[b[0]-n[0],b[1]-n[1]]];tri(q[0],q[2],q[1],q[2],q[3],q[1])}
    for(const c of l)for(let k=0;k<10;k++){const a=k*Math.PI/5,b=a+Math.PI/5;tri(c,[c[0]+Math.cos(b)*w/2,c[1]+Math.sin(b)*w/2],[c[0]+Math.cos(a)*w/2,c[1]+Math.sin(a)*w/2])}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.receiveShadow=true;E.add(m);return m}
  const asf=M('#7B6A63',{side:2}),and=M('#FBEFD9',{side:2}),bor=M('#EBDCC2',{side:2})
  for(const [w,l] of NOVA.calles){if(w<3)cinta(l,w+1.2,.95,and);else{if(w>7)cinta(l,w+4,.62,bor);cinta(l,w,w>12?.85:.78,asf)}}
  plano(NOVA.lago,new THREE.MeshPhongMaterial({color:'#6FB4BD',shininess:120,specular:'#FFF3D6'}),.8)
  plano(NOVA.lago.map(p=>p),'#8FCBD0',.7)
  // Conjuntos: terreno con reja de su color
  const CC=NOVA.con, mitad=k=>{const l=CC[k];return [l.reduce((a,p)=>a+p[0],0)/l.length,l.reduce((a,p)=>a+p[1],0)/l.length]}
  for(const k in CC){plano(CC[k],'#C9D3A3',0,1.3);const l=[...CC[k],CC[k][0]];for(let i=1;i<l.length;i++){const [a,b]=[l[i-1],l[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=new THREE.Mesh(new THREE.BoxGeometry(L,3.4,1.1),M(COLC[k]));m.position.set((a[0]+b[0])/2,2.2,(a[1]+b[1])/2);m.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);E.add(m)}}
  // Edificios con ventanas
  const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
  const fach=lienzo(256,192,x=>{x.fillStyle='#FFF3E2';x.fillRect(0,0,256,192);for(let f=0;f<6;f++){x.fillStyle='#E9CDB0';x.fillRect(0,f*32,256,3);for(let v=0;v<8;v++){const b=v%4===1||v%4===2;x.fillStyle=b?'#8A5A4C':'#A77C69';x.fillRect(v*32+(b?3:8),f*32+9,b?26:16,15);x.fillStyle='#FFE7BE';if((f*5+v*3)%7===0)x.fillRect(v*32+(b?3:8),f*32+9,b?26:16,15)}}})
  const cu=new THREE.BoxGeometry(1,1,1),matE=[0,1,2,3,4,5].map(i=>i===2||i===3?M('#E9D3B8'):M('#fff',{map:fach}))
  const inst=(g,m,n)=>{const x=new THREE.InstancedMesh(g,m,n);x.castShadow=x.receiveShadow=true;E.add(x);return x}, O=new THREE.Object3D()
  const pone=(m,i,x,y,z,a,sx,sy,sz)=>{O.position.set(x,y,z);O.rotation.set(0,-a*Math.PI/180,0);O.scale.set(sx,sy,sz);O.updateMatrix();m.setMatrixAt(i,O.matrix)}
  const n=NOVA.edif.length,ed=inst(cu,matE,n),te=inst(cu,M('#C98A66'),n),ta=inst(cu,M('#F4E2CB'),n)
  NOVA.edif.forEach(([x,z,l,w,h,a],i)=>{pone(ed,i,x,h/2+1.2,z,a,l,h,w);pone(te,i,x,h+1.8,z,a,l+1.4,1.2,w+1.4);pone(ta,i,x,h+(h>10?3.6:2.1),z,a,h>10?5:1,h>10?2.8:.4,h>10?4.5:1)})
  // Parqueaderos con carros
  const pq=inst(cu,M('#CDBFB0'),NOVA.parq.length),car=inst(cu,M('#fff'),NOVA.parq.length*21),cc=['#7A1424','#F8F2EA','#5C6F78','#D9A441','#3A2A28','#B9AFA6'];let q=0
  NOVA.parq.forEach(([x,z,l,w,a],i)=>{pone(pq,i,x,2.6,z,a,l,4,w);const r=a*Math.PI/180;for(let f=0;f<3;f++)for(let c=0;c<7;c++){const u=-l/2+4+c*(l-8)/6,v=(f-1)*(w/3);pone(car,q,x+u*Math.cos(r)-v*Math.sin(r),5.4,z+u*Math.sin(r)+v*Math.cos(r),a,(q*7)%5?2.1:.01,1.5,4.3);car.setColorAt(q,new THREE.Color(cc[(q*5)%6]));q++}})
  // Centro comercial
  plano(NOVA.merP,'#CDBFB0',.4,.5);plano(NOVA.mer,'#F3DEC4',.8,15);plano(NOVA.mer,'#7A1424',15.9,1.2)
  // Árboles: parque, andenes y jardines
  let sem=11;const az=()=>(sem=(sem*16807)%2147483647)/2147483647
  const adentro=(p,g)=>{let c=false;for(let i=0,j=g.length-1;i<g.length;j=i++)if(g[i][1]>p[1]!==g[j][1]>p[1]&&p[0]<(g[j][0]-g[i][0])*(p[1]-g[i][1])/(g[j][1]-g[i][1])+g[i][0])c=!c;return c}
  const lejosCalle=(p,m)=>NOVA.calles.every(([w,l])=>l.every((b,i)=>{if(!i)return true;const a=l[i-1],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)>w/2+m}))
  const arb=[];for(let i=0;i<1500&&arb.length<330;i++){const p=[az()*760-360,az()*760-330],en=Object.keys(CC).find(k=>adentro(p,CC[k])),pr=NOVA.prado.some(g=>adentro(p,g));if((!en&&!pr)||adentro(p,NOVA.lago)||!lejosCalle(p,2.5))continue;if(en&&(NOVA.edif.some(e=>Math.hypot(e[0]-p[0],e[1]-p[1])<15)||NOVA.parq.some(e=>Math.hypot(e[0]-p[0],e[1]-p[1])<29)))continue;arb.push(p)}
  const tr=inst(new THREE.CylinderGeometry(.6,.9,1,5),M('#8A6248'),arb.length),co=inst(new THREE.IcosahedronGeometry(1,1),M('#fff',{flatShading:true}),arb.length),vs=['#7F9E56','#93AE63','#6C8C4B','#A9B868']
  arb.forEach((p,i)=>{const s=3.2+az()*2.6;pone(tr,i,p[0],3,p[1],0,1,5,1);pone(co,i,p[0],4.6+s*.8,p[1],az()*90,s,s*1.15,s);co.setColorAt(i,new THREE.Color(vs[i%4]))})
  // El punto de Nidus: camión y banderín
  const N=NOVA.ent.Nidus, nid=new THREE.Group(), bx=(c,x,y,z,a,b,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a,b,d),M(c));m.position.set(x,y,z);m.castShadow=true;nid.add(m);return m}
  bx('#FFF5E9',0,6.6,0,15,8,8);bx('#7A1424',0,5.2,0,15.2,1.8,8.2);bx('#7A1424',10.6,5,0,6,5.6,7.6);bx('#3A2A28',12.6,6.4,0,2.2,2.4,7);for(const x of [-5,9])for(const z of [-3.8,3.8]){const r=new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.7,1.4,12).rotateX(Math.PI/2),M('#2B1A1A'));r.position.set(x,1.9,z);nid.add(r)}
  nid.position.set(N[0],.8,N[1]);nid.rotation.y=-.72;nid.scale.setScalar(1.25);E.add(nid)
  const aro=new THREE.Mesh(new THREE.RingGeometry(15,18,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#F5B54A',transparent:true}));aro.position.set(N[0],1.6,N[1]);E.add(aro)
  // Porterías
  const por={};for(const k in COLC){const p=NOVA.ent[k],g=new THREE.Group(),d=new THREE.Mesh(new THREE.CylinderGeometry(6,6,1.2,24),M('#FFF5E9'));d.position.y=1.8;const e=new THREE.Mesh(new THREE.SphereGeometry(4.2,18,14),M(COLC[k]));e.scale.y=1.28;e.position.y=8;e.castShadow=true;g.add(d,e);g.position.set(p[0],0,p[1]);E.add(g);por[k]=g}
  // Quien entrega, con su cubeta
  const per=new THREE.Group();{const t=new THREE.Mesh(new THREE.CapsuleGeometry(2.1,4.6,4,12),M('#7A1424'));t.position.y=6;const c=new THREE.Mesh(new THREE.SphereGeometry(2,16,12),M('#E0A883'));c.position.y=12;const b=new THREE.Mesh(new THREE.BoxGeometry(6,2.2,4.6),M('#F5B54A'));b.position.set(0,7,3.6);const s=new THREE.Mesh(new THREE.CircleGeometry(4,20).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#2B1A1A',transparent:true,opacity:.28,depthWrite:false}));s.position.y=.7;per.add(t,c,b,s)}per.scale.setScalar(1.25);E.add(per)
  // Letreros
  const lab={};const letrero=(k,t,x,y,z,c)=>{const b=document.createElement('button');b.type='button';b.className='mlab '+c;b.innerHTML=t;b.style.setProperty('--c',COLC[k]||'#7A1424');b.onclick=e=>{e.stopPropagation();alTocar?.(k)};capa.append(b);lab[k]={b,p:V(x,y,z)}}
  for(const k in COLC){const c=mitad(k);letrero(k,k,c[0],26,c[1],'')}letrero('Nidus','Nidus',N[0],26,N[1],'nid')
  // ── Ruta ──
  const gr=new THREE.Group();E.add(gr);let rut,nn=0,foco
  const tx=lienzo(64,16,x=>{x.fillStyle='#B3202F';x.fillRect(0,0,64,16);x.fillStyle='#FFE3A8';x.beginPath();x.moveTo(18,1);x.lineTo(32,8);x.lineTo(18,15);x.lineTo(26,15);x.lineTo(40,8);x.lineTo(26,1);x.fill()});tx.wrapS=THREE.RepeatWrapping
  const cita=(l,w,y,mat)=>{let L=0;const p=[],uv=[],ix=[];l.forEach((c,i)=>{const a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/d*w/2,ny=(b[0]-a[0])/d*w/2;if(i)L+=Math.hypot(c[0]-l[i-1][0],c[1]-l[i-1][1]);p.push(c[0]+nx,y,c[1]+ny,c[0]-nx,y,c[1]-ny);uv.push(L/16,1,L/16,0);if(i){const k=i*2;ix.push(k-2,k,k-1,k,k+1,k-1)}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);const m=new THREE.Mesh(g,mat);m.renderOrder=3;gr.add(m);return {m,L}}
  // Suaviza las esquinas del camino
  const suave=l=>{const o=[];for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.round(d/5));for(let j=0;j<k;j++)o.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k])}o.push(l.at(-1));for(let r=0;r<3;r++)for(let i=1;i<o.length-1;i++)o[i]=[(o[i-1][0]+2*o[i][0]+o[i+1][0])/4,(o[i-1][1]+2*o[i][1]+o[i+1][1])/4];return o}
  function ruta(v,tramo=-1){ // tramo -1 = todo el viaje; 0..n = hacia esa parada; n = de vuelta
    while(gr.children.length){const m=gr.children.pop();m.geometry.dispose()}
    const par=v?['Nidus',...v.par.map(x=>x.con),'Nidus']:[]
    for(const k in lab){const i=par.indexOf(k);lab[k].b.classList.toggle('si',i>0);lab[k].b.classList.toggle('no',!!v&&i<0);lab[k].b.classList.toggle('ya',tramo>=0&&i>0&&i<=tramo);lab[k].b.innerHTML=i>0?`<i>${i}</i>${k}<em>${v.par[i-1].n}</em>`:k}
    for(const k in lab)if(k!=='Nidus'){const e=par.includes(k)?NOVA.ent[k]:mitad(k);lab[k].p.set(e[0],par.includes(k)?19:26,e[1])}
    for(const k in por)por[k].scale.setScalar(par.includes(k)?1.5:.8)
    rut=null;if(!v){per.visible=false;return}
    const bg=new THREE.MeshBasicMaterial({color:'#FFF5E9',side:2,transparent:true,depthTest:false}),fl=new THREE.MeshBasicMaterial({map:tx,side:2,transparent:true,depthTest:false}),ba=new THREE.MeshBasicMaterial({color:'#D69A86',side:2,transparent:true,opacity:.85,depthTest:false})
    let todo=[];for(let i=1;i<par.length;i++){const c=suave(camino(par[i-1],par[i])),on=tramo<0?i<par.length-1:i-1===tramo;if(on){cita(c,10,2.2,bg);cita(c,7,2.4,fl);todo=todo.concat(c)}else cita(c,4,2.1,ba)}
    rut=todo;nn=0;per.visible=todo.length>1
    foco=todo.length?todo:[N];encuadra()
  }
  // ── Cámara: un dedo mueve, dos dedos acercan y giran ──
  const base={t:V(-10,0,-10),r:1080,g:2.53,i:.86};let cam={t:base.t.clone(),r:base.r,g:base.g,i:base.i},ir={t:base.t.clone(),r:base.r,g:base.g,i:base.i}
  let W=1,H=1
  // Acomoda la cámara hasta que todos los puntos caben, dejando libre la franja de los botones
  const prueba=new THREE.PerspectiveCamera(34,1,5,4000)
  const ojo=(c,o)=>{c.position.set(o.t.x+Math.sin(o.g)*Math.sin(o.i)*o.r,Math.cos(o.i)*o.r,o.t.z+Math.cos(o.g)*Math.sin(o.i)*o.r);c.lookAt(o.t)}
  function encuadra(todo){
    if(W<2)return
    const l=(todo||!foco?[...Object.values(CC).flat(),...Object.keys(CC).map(mitad)]:foco.concat([N])).map(p=>V(p[0],todo||!foco?10:30,p[1]))
    const x0=-1+110/W,x1=1-140/W,y0=-1+120/H,y1=1-(todo?50:90)/H,u=V(0,0,0);prueba.aspect=W/H;prueba.updateProjectionMatrix()
    ir.t.set(l.reduce((a,p)=>a+p.x,0)/l.length,0,l.reduce((a,p)=>a+p.z,0)/l.length);ir.r=1900
    for(let n=0;n<22;n++){ojo(prueba,ir);prueba.updateMatrixWorld();let a=9,b=-9,c=9,d=-9;for(const p of l){u.copy(p).project(prueba);a=Math.min(a,u.x);b=Math.max(b,u.x);c=Math.min(c,u.y);d=Math.max(d,u.y)}
      const k=ir.r*Math.tan(17*Math.PI/180),dx=((a+b)/2-(x0+x1)/2)*k*W/H,dy=((c+d)/2-(y0+y1)/2)*k/Math.cos(ir.i);ir.t.x+=dx*Math.cos(ir.g)-dy*Math.sin(ir.g);ir.t.z+=-dx*Math.sin(ir.g)-dy*Math.cos(ir.g)
      ir.r=Math.max(330,Math.min(2300,ir.r*(1+(Math.max((b-a)/(x1-x0),(d-c)/(y1-y0))-1)*.8)))}
  }
  const ded=new Map(),dom=R.domElement;let pz
  dom.addEventListener('pointerdown',e=>{dom.setPointerCapture(e.pointerId);ded.set(e.pointerId,[e.clientX,e.clientY,e.button||e.shiftKey?1:0]);pz=null})
  dom.addEventListener('pointermove',e=>{const a=ded.get(e.pointerId);if(!a)return;const esc=caja.getBoundingClientRect().width/W||1,dx=(e.clientX-a[0])/esc,dy=(e.clientY-a[1])/esc;a[0]=e.clientX;a[1]=e.clientY
    if(ded.size===1){if(a[2]){ir.g-=dx*.006;ir.i=Math.max(.15,Math.min(1.25,ir.i-dy*.005))}else{const k=ir.r*.62/H;const u=[Math.cos(ir.g),-Math.sin(ir.g)],v=[Math.sin(ir.g),Math.cos(ir.g)];ir.t.x-=(dx*u[0]+dy*v[0]*1.4)*k;ir.t.z-=(dx*u[1]+dy*v[1]*1.4)*k;ir.t.x=Math.max(-420,Math.min(420,ir.t.x));ir.t.z=Math.max(-420,Math.min(420,ir.t.z))}}
    else{const [p,q]=[...ded.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]),g=Math.atan2(p[1]-q[1],p[0]-q[0]);if(pz){ir.r=Math.max(180,Math.min(2300,ir.r*pz[0]/d));let z=g-pz[1];if(z>Math.PI)z-=2*Math.PI;if(z<-Math.PI)z+=2*Math.PI;ir.g+=z}pz=[d,g]}})
  for(const t of ['pointerup','pointercancel'])dom.addEventListener(t,e=>{ded.delete(e.pointerId);pz=null})
  dom.addEventListener('wheel',e=>{e.preventDefault();ir.r=Math.max(180,Math.min(2000,ir.r*Math.exp(e.deltaY*.001)))},{passive:false});dom.addEventListener('contextmenu',e=>e.preventDefault())
  function mide(){const w=caja.clientWidth,h=caja.clientHeight;if(!w||!h||w===W&&h===H)return;W=w;H=h;R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix();encuadra(!rut);cam.t.copy(ir.t);cam.r=ir.r}
  let ult=0,vivo=true,primera=true;const P=V(0,0,0)
  function cuadro(t){
    if(!vivo)return;if(!caja.isConnected){vivo=false;R.dispose();R.forceContextLoss?.();return}
    requestAnimationFrame(cuadro);if(t-ult<30||document.hidden)return;const dt=Math.min(.35,(t-ult)/1000);ult=t;mide()
    const k=quieto?1:1-Math.exp(-dt*6);cam.t.lerp(ir.t,k);cam.r+=(ir.r-cam.r)*k;cam.g+=(ir.g-cam.g)*k;cam.i+=(ir.i-cam.i)*k
    ojo(C,cam)
    E.fog.near=cam.r*1.1;E.fog.far=cam.r*2.6
    if(!quieto){tx.offset.x-=dt*.9;const z=(t/1600)%1;aro.scale.setScalar(.8+z*.9);aro.material.opacity=1-z}
    if(rut&&rut.length>1){nn=quieto?rut.length*.4:(nn+dt*7)%(rut.length-1);const i=Math.floor(nn),a=rut[i],b=rut[Math.min(rut.length-1,i+1)],f=nn-i;per.position.set(a[0]+(b[0]-a[0])*f,2+(quieto?0:Math.abs(Math.sin(t/130))*1.1),a[1]+(b[1]-a[1])*f);per.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1])}
    if(primera){R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;primera=false}
    R.render(E,C)
    // Letreros: los de la ruta mandan; los que se tapan se esconden
    const pu=[];const or=Object.keys(lab).sort((a,b)=>pes(b)-pes(a));for(const k of or){const {b,p}=lab[k];P.copy(p).project(C);const x=(P.x+1)/2*W,y=(1-P.y)/2*H,w=(b.dataset.w||=b.offsetWidth||60)/2+3,fuera=P.z>1||x<-20||x>W+20||y<-10||y>H+20,tapa=pu.some(o=>Math.abs(o[0]-x)<o[2]+ +w&&Math.abs(o[1]-y)<27);b.style.visibility=fuera||tapa?'hidden':'visible';if(!fuera&&!tapa)pu.push([x,y,+w]);b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`}
  }
  const pes=k=>lab[k].b.classList.contains('si')?2:k==='Nidus'?1.5:0
  requestAnimationFrame(cuadro)
  return {ruta:(v,t)=>{ruta(v,t);for(const k in lab)delete lab[k].b.dataset.w},todo:()=>encuadra(true),foco:()=>encuadra(),gira:()=>{ir.g+=Math.PI/4},arriba:()=>{ir.i=ir.i<.3?.92:.02;encuadra(!rut)},zoom:f=>{ir.r=Math.max(180,Math.min(2000,ir.r*f))},info:()=>R.info.render}
}
