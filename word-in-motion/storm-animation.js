/* Word in Motion: an original real-time, articulated 3D story.
   All positions are derived from the media clock, so seek/pause/replay are exact.
   No remote service, generated media, or third-party character assets. */
(() => {
"use strict";
const T=window.THREE;
if(!T)return;
const PI=Math.PI, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t, smooth=x=>{x=clamp(x);return x*x*(3-2*x)}, between=(t,a,b)=>smooth((t-a)/(b-a)), V=(x,y,z)=>new T.Vector3(x,y,z);
const color=(hex)=>new T.Color(hex);
const m=(hex,roughness=.85)=>new T.MeshStandardMaterial({color:hex,roughness,metalness:0});
function surfaceTexture(kind){
 const canvas=document.createElement("canvas");canvas.width=canvas.height=128;let c=canvas.getContext("2d"),im=c.createImageData(128,128);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){let i=(y*128+x)*4;let grain=kind==="wood"?Math.sin(y*.23+Math.sin(x*.027)*3.2)+.35*Math.sin(y*1.11+x*.02):.30*Math.sin(x*PI*.5)+.30*Math.sin(y*PI*.5);let n=228+grain*(kind==="wood"?17:7)+Math.sin(x*21.17+y*38.91)*7;im.data[i]=im.data[i+1]=im.data[i+2]=n;im.data[i+3]=255;}c.putImageData(im,0,0);let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(kind==="wood"?2:4,kind==="wood"?3:4);return tex;
}
const clothTex=surfaceTexture("cloth"),woodTex=surfaceTexture("wood");
const sgeo=new T.SphereGeometry(1,20,14),cgeo=new T.CylinderGeometry(1,1,1,12),conegeo=new T.CylinderGeometry(.8,1,1,15);
const wood=m(0x86502e),woodDark=m(0x3a261e),woodLight=m(0xc0884e),ropeMat=m(0xbda477),goldMat=m(0xd2a768);wood.map=woodTex;woodLight.map=woodTex;
function mesh(g,mat,parent,x=0,y=0,z=0){const o=new T.Mesh(g,mat);o.position.set(x,y,z);parent.add(o);return o}
function ell(parent,mat,x,y,z,sx,sy,sz){let o=mesh(sgeo,mat,parent,x,y,z);o.scale.set(sx,sy,sz);return o}
function box(parent,mat,x,y,z,sx,sy,sz){return mesh(new T.BoxGeometry(sx,sy,sz),mat,parent,x,y,z)}
function lineTube(parent,points,r,mat){let curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));return mesh(new T.TubeGeometry(curve,Math.max(10,points.length*5),r,6,false),mat,parent)}
function cylinderBetween(o,a,b,w1,w2=w1){const d=b.clone().sub(a);o.position.copy(a).add(b).multiplyScalar(.5);o.scale.set(w1,d.length(),w2);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
function limb(parent,mat,mat2,skin) {
 const upper=mesh(conegeo,mat,parent),fore=mesh(conegeo,mat2,parent),joint=ell(parent,mat,0,0,0,.10,.10,.10),hand=ell(parent,skin,0,0,0,.1,.15,.08),thumb=ell(parent,skin,0,0,0,.045,.075,.04);
 return {set(a,b,c){cylinderBetween(upper,a,b,.128);cylinderBetween(fore,b,c,.091);joint.position.copy(b);const dir=c.clone().sub(b).normalize();hand.position.copy(c).addScaledVector(dir,.055);hand.quaternion.setFromUnitVectors(V(0,1,0),dir);thumb.position.copy(hand.position).add(V(.066,.018,.025));}};
}
function robeGeometry(){
 const pts=[new T.Vector2(.41,0),new T.Vector2(.45,.12),new T.Vector2(.39,.40),new T.Vector2(.27,.82),new T.Vector2(.33,1.19),new T.Vector2(.34,1.33),new T.Vector2(.18,1.43),new T.Vector2(.14,1.45)];
 const g=new T.LatheGeometry(pts,32);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),m=1+.05*Math.sin(a*7+y*2)+.025*Math.sin(a*13);p.setXYZ(i,x*m,y,z*m)}g.computeVertexNormals();return g;
}
const robeGeo=robeGeometry();
function character(parent,opt={}){
 const g=new T.Group();parent.add(g);const body=new T.Group();g.add(body);
 const skin=m(opt.skin||0xbb815c),skinShadow=m(opt.skinShadow||0x966044),hair=m(opt.hair||0x392820),robe=m(opt.robe||0xb4a782),robeDark=m(opt.robeDark||0x8f805b),cloak=m(opt.cloak||0x786044),cloakDark=m(opt.cloakDark||0x554335),shoe=m(0x614331),eyeWhite=m(0xfff5df),iris=m(0x362820),black=m(0x1a1615),lip=m(0x955b4e);
 // Sandals, garment, layered folds, belt and shoulder wrap.
 const feet=[];for(const x of [-.17,.17]){const foot=new T.Group();foot.position.x=x;body.add(foot);ell(foot,shoe,0,.1,.10,.15,.1,.26);ell(foot,skin,0,.17,.12,.11,.08,.14);feet.push(foot);}
 mesh(robeGeo,robe,body,0,.12,0);
 for(const [x,z] of [[-.26,.23],[.25,.22],[-.14,.34],[.13,.34]])lineTube(body,[[x,.26,z],[x*.8,.48,z*.9],[x*.55,.77,z*.77]],.019,robeDark);
 robe.map=clothTex;robeDark.map=clothTex;cloak.map=clothTex;cloakDark.map=clothTex;const belt=mesh(new T.CylinderGeometry(.29,.30,.10,32),cloakDark,body,0,.98,0);belt.scale.z=.89;
 // Sculpted fabric mantle curves diagonally with a loose front panel.
 let cape=new T.Shape();cape.moveTo(-.36,1.54);cape.bezierCurveTo(-.18,1.62,.20,1.57,.35,1.48);cape.lineTo(.28,1.27);cape.bezierCurveTo(.07,1.25,-.04,.89,-.28,.48);cape.bezierCurveTo(-.39,.65,-.34,.99,-.28,1.18);cape.closePath();
 let mantle=mesh(new T.ExtrudeGeometry(cape,{depth:.08,bevelEnabled:true,bevelSize:.025,bevelThickness:.02,bevelSegments:2,steps:1}),cloak,body,0,0,.23);mantle.rotation.y=-.08;
 lineTube(body,[[-.31,1.48,.39],[-.05,1.35,.39],[-.13,1.07,.42],[-.32,.62,.39]],.023,cloakDark);
 ell(body,skin,0,1.57,0,.14,.20,.14);
 const head=new T.Group();head.position.set(0,1.78,0);body.add(head);
 ell(head,skin,0,0,.015,.283,.342,.257);
 // Cheeks, nose, ears, upper-lid, eyebrows, beard and animated eyes.
 ell(head,skinShadow,-.29,-.015,.008,.065,.111,.073);ell(head,skinShadow,.29,-.015,.008,.065,.111,.073);
 ell(head,skin,0,-.012,.244,.065,.105,.073);
 const eyes=[];for(const x of [-.108,.108]){const eg=new T.Group();eg.position.set(x,.052,.222);head.add(eg);ell(eg,eyeWhite,0,0,.010,.060,.030,.021);ell(eg,iris,0,0,.028,.025,.026,.010);ell(eg,black,0,0,.036,.013,.018,.006);ell(eg,m(0xffffff),-.008,.009,.040,.006,.008,.005);eyes.push(eg);lineTube(head,[[x-.068,.126,.234],[x,.145,.252],[x+.068,.124,.234]],.021,hair);}
 // Hair cap and back locks, rounded but clearly sculpted.
 const cap=mesh(new T.SphereGeometry(.29,24,16,0,PI*2,0,PI*.43),hair,head,0,.10,-.035);cap.scale.set(1.06,.97,1.03);
 if(opt.jesus){for(let i=0;i<7;i++){let angle=(i/6-.5)*2.2;let tuft=ell(head,hair,Math.sin(angle)*.215,.22+Math.cos(angle)*.075,-.08+Math.cos(angle)*.11,.12,.10,.15);tuft.rotation.z=-angle*.5;}}

 ell(head,hair,0,.012,-.155,.29,.30,.13);
 const long=!!opt.jesus; const hairLocks=[];
 for(const side of [-1,1]){for(let j=0;j<(long?3:1);j++){const lock=ell(head,hair,side*(.238+j*.018),-.03-j*.125,-.07+j*.01,.105,.19,.12);lock.rotation.z=side*(.13+j*.08);hairLocks.push(lock);}}
 if(opt.beard!==false){
  ell(head,hair,0,-.175,.098,.219,.155,.164);ell(head,skin,0,-.100,.228,.142,.094,.045);
  ell(head,hair,-.07,-.095,.257,.079,.027,.021);ell(head,hair,.07,-.095,.257,.079,.027,.021);
 }
 const mouth=ell(head,lip,0,-.137,.278,.058,.014,.012);
 // A simple fabric headband for a few of the fishermen.
 if(opt.band){ const band=mesh(new T.CylinderGeometry(.296,.302,.08,24),cloak,head,0,.157,0);band.scale.z=.94;}
 const arms=[limb(body,robeDark,robe,skin),limb(body,robeDark,robe,skin)];
 const shoulder=(side)=>V(side*.31,1.39,.01);
 return {g,body,head,eyes,mouth,hairLocks,arms,pose(o){
   g.position.set(o.x,o.y,o.z);g.rotation.set(o.rx||0,o.ry||0,o.rz||0);g.scale.setScalar(o.scale||1);
   body.rotation.z=o.lean||0;for(let i=0;i<feet.length;i++){const phase=(o.t||0)*7+i*PI,walk=o.walk||0;feet[i].position.y=Math.max(0,Math.sin(phase))*.11*walk;feet[i].position.z=Math.cos(phase)*.15*walk}head.rotation.set(o.lookX||0,o.lookY||0,o.lookZ||0);
   for(let i=0;i<2;i++){let side=i?1:-1;const a=shoulder(side),pts=(i?o.right:o.left)||[[side*.44,1.09,.07],[side*.39,.76,.23]];arms[i].set(a,V(...pts[0]),V(...pts[1]));}
   const blink=o.sleep?0.04:Math.max(.06,1- Math.exp(-Math.pow(((o.t||0)+((opt.seed||0)*.43))%4.7-.10,2)/.003)*.98);
   for(const eye of eyes)eye.scale.y=blink;
   mouth.scale.y=(o.talk?(.019+.035*Math.abs(Math.sin((o.t||0)*13))):.014)+(o.worried?.014:0);
   for(let i=0;i<hairLocks.length;i++)hairLocks[i].rotation.z=(i<Math.ceil(hairLocks.length/2)?-1:1)*(.18+Math.sin((o.t||0)*2+i)*.05*(o.wind||.15));
 }};
}
function hull(parent,length=8.4,width=3.1,height=1.08){
 const g=new T.Group();parent.add(g);let N=36,R=10;
 const shape=(u,v)=>{let x=(u-.5)*length,span=Math.pow(Math.max(.015,Math.sin(PI*u)),.68)*width/2,tip=.38*Math.pow(Math.abs(u-.5)*2,3),theta=v*PI-PI/2;return V(x,-height*.65+(1-Math.cos(theta))*height+tip,span*Math.sin(theta))};
 let vertices=[],indices=[],colors=[];
 for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){let p=shape(i/N,j/R);vertices.push(p.x,p.y,p.z);const c=color([0x855230,0x9f6639,0x805031,0x9a653e,0x6f442c][j%5]);colors.push(c.r,c.g,c.b);}
 for(let j=0;j<R;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;indices.push(a,c,b,b,c,d)}
 const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(vertices,3));geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide}),g);
 // Gunwales, decorative planking and timber floor.
 for(let side of [0,1]){let pts=[];for(let i=0;i<=N;i++)pts.push(shape(i/N,side).toArray());lineTube(g,pts,.064,woodLight)}
 for(let v of [.08,.2,.8,.92]){let pts=[];for(let i=0;i<=N;i++)pts.push(shape(i/N,v).toArray());lineTube(g,pts,.013,woodDark)}
 const floor=new T.Shape();floor.moveTo(-length*.44,0);floor.bezierCurveTo(-length*.35,width*.30,length*.28,width*.36,length*.44,0);floor.bezierCurveTo(length*.30,-width*.36,-length*.35,-width*.32,-length*.44,0);const f=mesh(new T.ShapeGeometry(floor,20),wood,g,0,.17,0);f.rotation.x=-PI/2;f.material.side=T.DoubleSide;
 for(let x of [-2.25,-.95,.95,2.25]){box(g,woodDark,x,.26,0,.18,.16,1.9);box(g,woodLight,x,.38,0,.29,.10,2.1)}
 return g;
}
function createSail(parent){
 const mast=box(parent,woodDark,.25,2.18,-.35,.11,3.9,.11);const spar=box(parent,woodLight,.25,3.91,-.35,2.95,.10,.10);
 const geometry=new T.PlaneGeometry(2.76,2.05,15,14);const orig=geometry.attributes.position.array.slice();
 const canvas=document.createElement("canvas");canvas.width=canvas.height=128;const c=canvas.getContext("2d");c.fillStyle="#e9d4a5";c.fillRect(0,0,128,128);c.strokeStyle="#b9a57933";for(let i=0;i<128;i+=4){c.beginPath();c.moveTo(i,0);c.lineTo(i,128);c.stroke()}c.strokeStyle="#aa967866";c.lineWidth=2;c.strokeRect(3,3,122,122);const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const sail=mesh(geometry,new T.MeshStandardMaterial({map:tex,color:0xfff0cd,side:T.DoubleSide,roughness:.98}),parent,.25,2.85,-.35);
 lineTube(parent,[[-3.66,.80,-.05],[.25,4.12,-.35],[3.66,.8,-.05]],.034,ropeMat);
 lineTube(parent,[[.25,3.91,-.35],[-1.15,3.92,-.35],[-2.9,.60,-.07]],.026,ropeMat);
 lineTube(parent,[[1.65,3.9,-.35],[2.85,.6,.05]],.026,ropeMat);
 return {update(t,storm){const p=geometry.attributes.position;for(let i=0;i<p.count;i++){const x=orig[i*3],y=orig[i*3+1];let f=(1-Math.pow(Math.abs(x)/1.38,2))*(.25+.75*(1-((y+1.025)/2.05)));p.setXYZ(i,x,y,Math.sin(x*3.4+t*2.0+y*.55)*(.15+storm*.17)*f+.25*f)}p.needsUpdate=true;geometry.computeVertexNormals();sail.scale.y=1-storm*.38;sail.position.y=2.85+storm*.38;spar.rotation.z=Math.sin(t*1.3)*storm*.06}};
}
function oar(parent,x,z,side){
 const pivot=new T.Group();pivot.position.set(x,.72,z);parent.add(pivot);
 let staff=mesh(new T.CylinderGeometry(.047,.048,2.8,12),woodLight,pivot,0,0,.70);staff.rotation.x=PI/2;
 let blade=ell(pivot,woodDark,0,0,2.04,.14,.042,.40);return {pivot,update(t,storm,offset){pivot.rotation.set(side*(.16+Math.sin(t*1.65+offset)*(.16+storm*.04)),Math.sin(t*1.65+offset)*.35,0);pivot.scale.z=side}};
}
function buildWorld(canvas) {
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:"low-power"});renderer.setClearColor(0x183548);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
 const scene=new T.Scene();scene.fog=new T.FogExp2(0x8aa1b6,.016);const camera=new T.PerspectiveCamera(40,16/9,.1,150);
 const hemi=new T.HemisphereLight(0xffe6c2,0x53646f,2.05);scene.add(hemi);const sun=new T.DirectionalLight(0xffd4a0,2.2);sun.position.set(-7,9,7);scene.add(sun);const fill=new T.DirectionalLight(0x8ec7ef,1.1);fill.position.set(4,5,-6);scene.add(fill);
 const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{storm:{value:0},time:{value:0}},vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec3 d;uniform float storm,time;
 void main(){vec3 v=normalize(d);float h=clamp(v.y,0.,1.);vec3 s=mix(vec3(.97,.65,.43),vec3(.17,.40,.58),smoothstep(-.02,.67,h));vec3 n=mix(vec3(.31,.42,.51),vec3(.055,.10,.18),smoothstep(0.,.72,h));vec3 sunDir=normalize(vec3(-.56,.17,-.8));float glow=pow(max(dot(v,sunDir),0.),10.0);float disc=smoothstep(.996,.998,dot(v,sunDir));s+=vec3(1.,.45,.14)*glow*.35+vec3(1.,.88,.5)*disc*.7;
 float clouds=sin(v.x*11.+time*.02)+.6*sin(v.x*21.+v.z*10.-time*.03)+.36*sin(v.y*24.+v.z*9.)+.19*sin(v.x*49.+v.z*31.+v.y*13.);
 float cloud=(smoothstep(.10,1.1,clouds))*smoothstep(.04,.18,h)*(1.-smoothstep(.44,.78,h));s=mix(s,mix(vec3(.70,.44,.43),vec3(.94,.76,.59),smoothstep(.12,.45,h)),cloud*.48);n=mix(n,vec3(.09,.15,.22),cloud*.65);gl_FragColor=vec4(mix(s,n,storm),1.);}`});mesh(new T.SphereGeometry(80,32,20),skyMat,scene);
 const oceanMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time:{value:0},storm:{value:0}},vertexShader:`uniform float time,storm;varying vec3 p;varying float h;void main(){vec3 v=position;float x=v.x,z=v.y;float a=.06+storm*.62;h=a*(sin(x*.85+time*1.6)*.54+sin(z*.7+x*.3+time*1.14)*.33+sin(x*1.57-z*.9+time*2.)*.21);v.z=h;p=vec3(x,z,h);gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,fragmentShader:`uniform float time,storm;varying vec3 p;varying float h;void main(){float q=sin(p.y*7.6+p.x*1.3+sin(p.x*2.8)*.45+time*1.65)+.44*sin(p.y*12.9-p.x*3.15+time*2.15)+.23*sin(p.x*13.0+p.y*18.9-time*3.2);float ripple=smoothstep(.76,1.43,q);vec3 calm=mix(vec3(.034,.14,.23),vec3(.13,.43,.48),clamp(.42+h*.55+ripple*.23,0.,1.));vec3 rough=mix(vec3(.018,.06,.13),vec3(.18,.31,.41),clamp(.45+h*1.2+ripple*.22,0.,1.));float foam=smoothstep(.36,.55,h)*smoothstep(.15,.7,q)*storm;vec3 c=mix(calm,rough,storm);c=mix(c,vec3(.68,.84,.85),foam*.9);float gold=pow(max(0.,1.-abs(p.x+7.0)*.065),4.)*ripple*(1.-storm);c+=vec3(.61,.34,.13)*gold*.48;float f=smoothstep(19.,50.,length(p.xy));c=mix(c,mix(vec3(.45,.58,.61),vec3(.19,.30,.37),storm),f);gl_FragColor=vec4(c,1.);}`});
 const ocean=mesh(new T.PlaneGeometry(105,105,128,128),oceanMat,scene,0,0,0);ocean.rotation.x=-PI/2;
 // Layered Galilean hills and distant fishing village.
 const hills=new T.Group();scene.add(hills);const hillMats=[m(0x78816c),m(0x617364),m(0x485c53),m(0x716047)];
 for(let j=2;j>=0;j--){const w=105,d=11,N=54,M=10;const terr=new T.PlaneGeometry(w,d,N,M);terr.rotateX(-PI/2);let p=terr.attributes.position,cs=[];const base=hillMats[j].color;for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i),profile=2.3+2.1*Math.sin(x*.13+j*.6)+1.1*Math.sin(x*.23+j*1.4)+.38*Math.sin(x*.9+j)+.16*Math.sin(x*1.9+z*.7);const ridge=profile*Math.sin(PI*clamp((z+d*.5)/d))*.85+1.0;let y=Math.max(-.45,ridge-.65);p.setY(i,y);const c=base.clone().lerp(color(0xaeb18a),clamp((y+.1)*.12));cs.push(c.r,c.g,c.b);}terr.setAttribute("color",new T.Float32BufferAttribute(cs,3));terr.computeVertexNormals();mesh(terr,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}),hills,0,-.5,-22-j*9);}
 // Olive trees and scattered rocks on the shoreline, each with actual volume.
 const trunk=m(0x63523b),leaves=m(0x64774a),rock=m(0x9c9b80);
 for(let i=0;i<37;i++){let x=-37+i*2.0,z=-19.2-((i*13.17)%3.1),h=.35+((i*2.73)%1)*.35;let tr=mesh(new T.CylinderGeometry(.045,.065,h,7),trunk,hills,x,.15+h/2,z);ell(hills,leaves,x,.24+h,z,.33,.29,.32);ell(hills,leaves,x+.18,.21+h,z-.07,.24,.23,.25);if(i%3===0)ell(hills,rock,x-.7,.09,z+.35,.35,.18,.28);}

 const stone=m(0xd4bc95),roof=m(0x9c7043),olive=m(0x596d46);for(let i=0;i<13;i++){let x=-19+i*1.2,z=-19.0-Math.sin(i*1.2)*.4;let y=.7+Math.abs(Math.sin(i*.55))*.55;box(hills,stone,x,y,z,.8,.8,.66);box(hills,roof,x,y+.44,z,.88,.10,.73);box(hills,woodDark,x,y-.05,z+.34,.18,.36,.02);ell(hills,olive,x+.46,y+.34,z-.3,.31,.55,.30)}
 const boat=new T.Group();scene.add(boat);hull(boat);const sail=createSail(boat);
 const cushion=ell(boat,m(0x944b3d),-2.72,.50,.04,.57,.13,.52);
 for(const x of [-.75,2.3]){ell(boat,m(0xa88754),x,.31,-1.02,.29,.24,.28);lineTube(boat,[[x-.17,.33,-1.13],[x,.44,-1.10],[x+.16,.33,-1.13]],.031,ropeMat)}
 const jesus=character(boat,{jesus:true,robe:0xe4d7ae,robeDark:0xbca97e,cloak:0x9e4837,cloakDark:0x71372d,skin:0xad7654,hair:0x34251e,seed:1});
 const d1=character(boat,{robe:0x81988d,robeDark:0x60756d,cloak:0x735442,cloakDark:0x4f3a30,skin:0xbc895e,band:true,hair:0x49332b,seed:2});
 const d2=character(boat,{robe:0xbca273,robeDark:0x93805e,cloak:0x6a7b70,cloakDark:0x4e5f56,hair:0x48342a,skin:0x9c674a,seed:3});
 const d3=character(boat,{robe:0xb39c88,robeDark:0x877160,cloak:0x8b5a3b,cloakDark:0x6a402d,skin:0xc28c64,seed:4});
 const d4=character(boat,{robe:0x718299,robeDark:0x50647b,cloak:0x947e5a,cloakDark:0x736047,skin:0xae7451,band:true,seed:7});
 const o1=oar(boat,1.56,1.03,1),o2=oar(boat,-.50,-1.05,-1);
 // Other boats in the distance, moving independently.
 const others=[];for(let i=0;i<3;i++){let o=new T.Group();scene.add(o);let h=hull(o,5,2,.7);createSail(o);o.scale.setScalar(.65);o.position.set(5+i*4,0,-8-i*3);others.push(o)}
 // Rain is an animated volume of line segments, tied to the story clock.
 const rainCount=340,rainGeo=new T.BufferGeometry(),rainPos=new Float32Array(rainCount*6);rainGeo.setAttribute("position",new T.BufferAttribute(rainPos,3));const rainMat=new T.LineBasicMaterial({color:0xb5daf0,transparent:true,opacity:0,depthWrite:false});let rain=new T.LineSegments(rainGeo,rainMat);scene.add(rain);rain.frustumCulled=false;
 const sprayCount=86,sprayPos=new Float32Array(sprayCount*3),sprayGeo=new T.BufferGeometry();sprayGeo.setAttribute("position",new T.BufferAttribute(sprayPos,3));let sprayMat=new T.PointsMaterial({color:0xd5f2f6,size:.075,transparent:true,opacity:0,depthWrite:false}),spray=new T.Points(sprayGeo,sprayMat);scene.add(spray);spray.frustumCulled=false;
 let lastW=0,lastH=0;
 function resize(){const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);if(w!==lastW||h!==lastH){lastW=w;lastH=h;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5,980/w));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}}
 function draw(t,reduced=false){
  resize();
  // Actions follow the seven verse boundaries (35:0, 36:4.96, 37:12.8, 38:19.44, 39:27.6, 40:37.64, 41:43.08).
  const storm=between(t,11.8,15.2)*(1-between(t,32.4,36.0)),wind=reduced?0:storm,tPhase=reduced?Math.floor(t):t;
  const sleep=between(t,8.8,12.4)*(1-between(t,25.15,29.3)),rise=between(t,26.2,29.8),stand=1-sleep;
  const jtalk=(t<4.8)||(t>29.9&&t<33.8)||(t>37.65&&t<43.03),raised=between(t,28.8,31.1)*(1-between(t,34.0,37.2)),early=between(t,.5,1.6)*(1-between(t,3.9,5.4)),question=between(t,37.2,39)*(1-between(t,42.2,44));
  skyMat.uniforms.storm.value=storm;skyMat.uniforms.time.value=tPhase;oceanMat.uniforms.storm.value=storm;oceanMat.uniforms.time.value=tPhase;scene.fog.color.copy(color(0x91a9b7).lerp(color(0x233747),storm));hemi.intensity=mix(2.05,1.22,storm);sun.intensity=mix(2.3,.42,storm);sun.color.copy(color(0xffd4a0).lerp(color(0xadc4d6),storm));fill.intensity=mix(.85,1.2,storm);
  boat.position.set(Math.sin(tPhase*.16)*.12,Math.sin(tPhase*1.8)*(.065+wind*.34),0);boat.rotation.set(Math.sin(tPhase*1.36)*(.018+wind*.16),Math.sin(tPhase*.14)*.055,Math.sin(tPhase*1.75+.7)*(.018+wind*.10));sail.update(tPhase,wind);o1.update(tPhase,wind,0);o2.update(tPhase,wind,1.8);
  for(let i=0;i<others.length;i++){let o=others[i];o.position.x=6+i*5+Math.sin(tPhase*.13+i)*.8+t*.08;o.position.y=Math.sin(tPhase*1.4+i)*(.055+wind*.22);o.rotation.z=Math.sin(tPhase*1.1+i)*(.03+wind*.12);}
  // Jesus changes from standing at departure to lying on the cushion, wakes, rises and gestures.
  const jx=mix(-2.1,-1.15,sleep)+rise*.70;
  const jy=mix(.40,.67,sleep);const jz=mix(.15,.83,rise);
  const jl=[[-.43,1.10,.14],[-.25,.90,.34]],jr=[ [.43,1.12,.15],[.45,.79,.30] ];
  const salute=raised+early*.50+question*.55;
  jr[0]=[mix(.43,.70,salute),mix(1.12,1.49,salute),mix(.15,.17,salute)];jr[1]=[mix(.45,.91,salute),mix(.79,1.94,salute),mix(.30,.22,salute)];
  if(sleep>.01){for(let k=0;k<2;k++){jl[k]=jl[k].map((v,i)=>mix(v,[[-.32,1.13,.19],[-.07,1.43,.28]][k][i],sleep));jr[k]=jr[k].map((v,i)=>mix(v,[[.30,1.11,.18],[.06,1.40,.29]][k][i],sleep));}}
  jesus.pose({x:jx,y:jy,z:jz,rz:sleep*1.48,ry:mix(.16,-.16,question),lookY:mix(.07,.35,question),lookX:mix(0,.10,sleep),left:jl,right:jr,sleep:sleep>.62,talk:jtalk&&sleep<.2,t:tPhase,wind:wind});
  // Rowers, then frightened crew, then a disciple reaches down to wake Jesus.
  const row=Math.sin(tPhase*1.65),row2=Math.sin(tPhase*1.65+1.8),alarm=between(t,12.2,15)*(1-between(t,34,38)),wake=between(t,19,21.4)*(1-between(t,27.2,29.1)),awe=between(t,39,44);
  const d1left=[[-.40,1.18,.28],[-.28,.94,.54]],d1right=[[.47,1.1,.29],[.42,.87,.59]];
  d1left[1][0]+=row*.18*(1-alarm);d1right[1][0]+=row*.18*(1-alarm);d1right[0][1]+=.12*alarm;d1right[1][1]+=.42*alarm;d1left[0][1]+=.24*alarm;d1left[1][1]+=.46*alarm;
  d1.pose({x:1.75,y:.37,z:.60,ry:-.42,lean:row*.045+alarm*.12,lookY:mix(.10,-.55,awe),lookX:-.05*alarm,talk:t>44&&t<47,worried:alarm>.2,left:d1left,right:d1right,t:tPhase,wind});
  const d2left=[[-.39,1.1,.16],[-.38,.77+row2*.09,.42]],d2right=[[.46,1.08,.16],[.48,.84+row2*.10,.43]];
  d2right[1][1]+=.49*alarm;d2left[1][1]+=.25*alarm;d2.pose({x:.55,y:.39,z:-.64,ry:.05,lean:-row2*.06-alarm*.10,lookY:mix(.15,-.6,alarm),talk:t>46&&t<50,worried:alarm>.25,left:d2left,right:d2right,t:tPhase,wind,scale:.93});
  const d3left=[[-.43,1.14,.13],[-.4,.88,.30]],d3right=[[.42,1.1,.16],[.44,.84,.31]];
  d3left[0][0]-=.15*wake;d3left[1][0]-=.30*wake;d3left[1][1]-=.23*wake;d3right[0][1]+=.22*alarm;d3right[1][1]+=.38*alarm;
  d3.pose({x:mix(-.55,-1.67,wake)+rise*.12,y:.38-wake*.03,z:mix(.63,-.35,rise),ry:mix(.09,-.48,wake),lean:.24*wake+.05*Math.sin(tPhase*1.4)*alarm,lookY:-.5*wake,lookX:.18*wake,talk:t>21.5&&t<27.4,worried:alarm>.2,left:d3left,right:d3right,t:tPhase,wind,scale:.94});
  const d4left=[[-.42,1.12,.18],[-.41,.85,.34]],d4right=[[.45,1.12,.18],[.47,.84,.33]];
  d4left[1][1]+=.43*alarm+.23*awe;d4right[1][1]+=.28*alarm+.14*awe;
  d4.pose({x:2.95,y:.40,z:-.10,ry:-.20,lean:-.10*alarm,lookY:mix(.03,-.60,awe),lookX:-.08*awe,talk:t>43.2&&t<45,worried:alarm>.2,left:d4left,right:d4right,t:tPhase,wind,scale:.88});
  rain.visible=wind>.015;rainMat.opacity=wind*.58;
  for(let i=0;i<rainCount;i++){let x=((i*1.713+tPhase*2.2)%17)-8.5,z=((i*3.717+tPhase*.3)%14)-7,y=6.5-((i*2.315+tPhase*8.0)%8.5);let j=i*6;rainPos[j]=x;rainPos[j+1]=y;rainPos[j+2]=z;rainPos[j+3]=x+.18;rainPos[j+4]=y+.52;rainPos[j+5]=z+.07}rainGeo.attributes.position.needsUpdate=true;
  spray.visible=wind>.03;sprayMat.opacity=wind*.72;for(let i=0;i<sprayCount;i++){let k=(tPhase*1.2+i*.27)%1,side=i%2?1:-1;let j=i*3;sprayPos[j]=(-3.5+(i*.477)%7)+k*.5;sprayPos[j+1]=.11+Math.sin(PI*k)*(.20+wind*.95)*((i%5+2)/6);sprayPos[j+2]=side*(1.45+k*.5);}sprayGeo.attributes.position.needsUpdate=true;
  // Deliberate cinematic framing, including close shots for sleeping/waking and the rebuke.
  // Position and angle changes are eased, not simply zooming still frames.
  let cp,look;
  if(t<4.96){cp=V(4.8-t*.22,4.7,11.6-t*.10);look=V(-.3,1.45,0)}
  else if(t<12.8){let k=(t-4.96)/7.84;cp=V(mix(2.0,4.2,k),mix(4.2,4.6,k),mix(12.5,11.7,k));look=V(.25,1.35,0)}
  else if(t<19.44){let k=(t-12.8)/6.64;cp=V(3.3-k*1.2,4.9,11.2);look=V(.2,1.45,0)}
  else if(t<27.6){let k=(t-19.44)/8.16;cp=V(-2.7-k*.45,3.15,7.0);look=V(-1.9,1.15,.1)}
  else if(t<37.64){let k=(t-27.6)/10.04;cp=V(-3.5+1.3*k,3.55,6.8+1.1*k);look=V(-1.40,1.70,.3)}
  else if(t<43.08){cp=V(-2.6,3.15,7.6);look=V(-1.0,1.56,.18)}
  else{let k=(t-43.08)/7.31;cp=V(2.8+1.1*k,3.8,9.9+2.1*k);look=V(.03,1.45,0)}
  if(reduced){cp.y+=.55;cp.z+=1.3}
  camera.position.copy(cp);camera.lookAt(look);renderer.render(scene,camera);
 }
 return {draw,dispose(){renderer.dispose();scene.traverse(o=>{if(o.isMesh||o.isPoints||o.isLineSegments){o.geometry?.dispose?.();if(o.material?.map)o.material.map.dispose();o.material?.dispose?.()}})}};
}
// Additional animated episodes are constructed below.

/* Shared renderer for the two land/creation adventures. */
function filmBase(canvas,bg,fog=0x96b4ac){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:"low-power"});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
 const scene=new T.Scene();scene.background=color(bg);scene.fog=new T.FogExp2(fog,.016);const camera=new T.PerspectiveCamera(42,16/9,.1,160);
 const hemi=new T.HemisphereLight(0xffead2,0x526c58,2);scene.add(hemi);const sun=new T.DirectionalLight(0xffd1a1,2.2);sun.position.set(-10,12,6);scene.add(sun);const rim=new T.DirectionalLight(0xc3ddfc,.9);rim.position.set(6,6,-7);scene.add(rim);
 let w=0,h=0;
 return {renderer,scene,camera,hemi,sun,rim,render(pos,look){let nw=Math.max(1,canvas.clientWidth),nh=Math.max(1,canvas.clientHeight);if(w!==nw||h!==nh){w=nw;h=nh;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5,980/w));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}camera.position.copy(pos);camera.lookAt(look);renderer.render(scene,camera)},dispose(){renderer.dispose()}};
}
function terrain(parent,width,depth,colors,fn,x=0,z=0){
 const geo=new T.PlaneGeometry(width,depth,65,50);geo.rotateX(-PI/2);const a=geo.attributes.position,cs=[];
 for(let i=0;i<a.count;i++){let px=a.getX(i),pz=a.getZ(i),y=fn(px,pz);a.setY(i,y);let c=color(colors[0]).lerp(color(colors[1]),clamp(.48+Math.sin(px*.7+pz*.15)*.15+Math.sin(px*2.1-pz*1.1)*.14+y*.12));cs.push(c.r,c.g,c.b)}
 geo.setAttribute("color",new T.Float32BufferAttribute(cs,3));geo.computeVertexNormals();return mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}),parent,x,0,z)
}
function tree(parent,x,y,z,size=1,fruit=false){
 const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(size);parent.add(g);
 const bark=m(0x6b4b31);let trunk=mesh(new T.CylinderGeometry(.07,.12,1.17,10),bark,g,0,.59,0);trunk.rotation.z=.06;for(let i=0;i<3;i++){let a=i*PI*2/3;let branch=mesh(cgeo,bark,g);cylinderBetween(branch,V(0,.70,0),V(Math.cos(a)*.4,1.15,Math.sin(a)*.4),.055)}
 const leaves=[m(0x51764a),m(0x6e8d4e),m(0x83a456)];for(let i=0;i<13;i++){let a=i*2.4,r=i<6?.41:i<10?.25:.11;ell(g,leaves[i%3],Math.cos(a)*r,1.03+Math.floor(i/4)*.19,Math.sin(a)*r,.29+(i%3)*.045,.27+(i%4)*.03,.28+(i%4)*.04)}
 if(fruit){const f=m(0xc96c36);for(let i=0;i<10;i++){let a=i*2.4;ell(g,f,Math.cos(a)*.53,1.10+(i%3)*.13,Math.sin(a)*.53,.072,.077,.073)}}
 return g;
}
function grassPatch(parent,width,depth,n=380){
 const g=new T.Group();parent.add(g);const geo=new T.ConeGeometry(.044,.22,3),mat=m(0x759e48),ins=new T.InstancedMesh(geo,mat,n),dummy=new T.Object3D();
 for(let i=0;i<n;i++){let x=((i*8.317)%width)-width/2,z=((i*5.113)%depth)-depth/2;dummy.position.set(x,.10,z);dummy.rotation.set(Math.sin(i)*.19,i*2.4,Math.cos(i*1.6)*.2);dummy.scale.set(.75+(i%4)*.23,1+(i%5)*.25,.7+(i%3)*.25);dummy.updateMatrix();ins.setMatrixAt(i,dummy.matrix)}g.add(ins);return g
}
function sheep(parent,seed=0,size=.8){
 const g=new T.Group();parent.add(g);g.scale.setScalar(size);const wool=m(0xf2ebd7),woolDark=m(0xc9c1a8),snout=m(seed===99?0x9a7251:0x584b3f),hoof=m(0x443c34),black=m(0x231b17),white=m(0xfff8e5);
 ell(g,wool,0,.65,0,.52,.42,.31);
 for(let i=0;i<16;i++){let a=i*2.399963,by=Math.sin(i*.93)*.18;ell(g,i%4===0?woolDark:wool,Math.cos(a)*.40,.72+by,Math.sin(a)*.23,.20,.19,.20)}
 const neck=new T.Group();neck.position.set(.40,.76,0);g.add(neck);ell(neck,wool,.02,.06,0,.22,.23,.23);ell(neck,snout,.18,.06,0,.26,.22,.20);ell(neck,snout,.34,-.006,0,.13,.105,.13);
 for(const side of [-1,1]){const ear=ell(neck,snout,.02,.18,side*.19,.13,.064,.20);ear.rotation.x=side*.36;ell(neck,white,.18,.12,side*.17,.056,.055,.024);ell(neck,black,.20,.12,side*.192,.027,.036,.014);}
 const feet=[];for(let x of [-.31,.30])for(let z of [-.20,.20]){let leg=new T.Group();leg.position.set(x,.46,z);g.add(leg);let thigh=mesh(cgeo,snout,leg,0,-.17,0);thigh.scale.set(.067,.30,.067);ell(leg,hoof,0,-.34,.018,.071,.072,.085);feet.push(leg)}
 const tail=new T.Group();tail.position.set(-.47,.75,0);g.add(tail);ell(tail,wool,-.09,-.04,0,.13,.17,.10);
 return {g,pose(t,x,z,ry=0,walk=0,y=0,carry=0){g.position.set(x,y+Math.abs(Math.sin(t*7+seed))*.035*walk,z);g.rotation.set(0,ry,carry*.12);for(let i=0;i<4;i++){feet[i].rotation.z=Math.sin(t*7+seed+(i%2)*PI+(i>1?PI:0))*.46*walk+carry*(i>1?.3:-.3)}neck.rotation.z=Math.sin(t*1.6+seed)*.09-.07*carry;neck.rotation.y=Math.sin(t*1.1+seed)*.11;tail.rotation.y=Math.sin(t*6+seed)*.33}};
}
function makeSheepFilm(canvas){
 const f=filmBase(canvas,0xe8c18d,0xc5bca2),{scene}=f;
 // Rich hills, olive grove, fields, and a separate rocky gully. The whole set has volume.
 terrain(scene,82,68,[0x6b8647,0x9fa75e],(x,z)=>Math.sin(x*.15+z*.21)*.45+Math.sin(x*.23-z*.16)*.25-.38,0,-19);
 let meadow=terrain(scene,35,24,[0x819b52,0x9bb96a],(x,z)=>Math.sin(x*.30)*Math.sin(z*.23)*.18-.032,0,0);
 for(let j=0;j<3;j++)terrain(scene,90,9,[0x65794d,0x8c9d68],(x,z)=>Math.max(.1,Math.sin(x*.11+j)*2+3.4)*Math.sin(Math.PI*clamp((z+4.5)/9)),0,-19-j*9);
 const dust=m(0xb69d6e),rockMat=[m(0x9d9b8a),m(0xc4be9f),m(0x817f6e)];
 // path and dusty rocks
 const pathShape=new T.Shape();pathShape.moveTo(-17,2);pathShape.bezierCurveTo(-9,-.6,-2,.2,16,-2);pathShape.lineTo(16,-.7);pathShape.bezierCurveTo(3,1.4,-10,1.1,-17,3.3);pathShape.closePath();let path=mesh(new T.ShapeGeometry(pathShape,35),dust,scene,0,.034,0);path.rotation.x=-PI/2;path.material.side=T.DoubleSide;
 for(let i=0;i<22;i++){let x=9.5+(i*1.36)%5.7,z=-4.25+(i*.92)%2.8;let r=mesh(new T.DodecahedronGeometry(.48+(i%5)*.16,0),rockMat[i%3],scene,x,.28+(i%3)*.11,z);r.scale.set(1.3,.7,1.06);r.rotation.set(i*.3,i*1.2,i*.29)}
 for(let i=0;i<28;i++){const x=-22+(i*3.47)%44,z=-6-((i*5.77)%14);tree(scene,x,0,z,.7+(i%5)*.2)}
 const grass=grassPatch(scene,33,19,850);grass.position.z=-.4;
 const people=[
 character(scene,{jesus:true,robe:0xe4d7ae,robeDark:0xbca97e,cloak:0x9e4837,cloakDark:0x71372d,skin:0xad7654,hair:0x34251e,seed:1}),
 character(scene,{robe:0x81988d,robeDark:0x60756d,cloak:0x735442,cloakDark:0x4f3a30,skin:0xbc895e,band:true,seed:2}),
 character(scene,{robe:0xbca273,robeDark:0x93805e,cloak:0x6a7b70,cloakDark:0x4e5f56,skin:0x9c674a,seed:3}),
 character(scene,{robe:0xb39c88,robeDark:0x877160,cloak:0x8b5a3b,cloakDark:0x6a402d,skin:0xc28c64,seed:4}),
 character(scene,{robe:0x718299,robeDark:0x50647b,cloak:0x947e5a,cloakDark:0x736047,skin:0xae7451,band:true,seed:7}),
 ];
 const shepherd=character(scene,{robe:0xb7a476,robeDark:0x8c7953,cloak:0x586e7e,cloakDark:0x435966,skin:0xad7654,hair:0x3b281e,band:true,seed:5});
 const staff=new T.Group();scene.add(staff);lineTube(staff,[[0,0,0],[0,1.2,0],[.03,1.95,0],[.14,2.1,0],[.30,2.08,0],[.39,1.96,0],[.31,1.88,0]],.055,woodDark);
 const lamb=sheep(scene,99,.65),flock=[];for(let i=0;i<13;i++)flock.push(sheep(scene,i,.75+(i%4)*.08));
 const friends=[character(scene,{robe:0x8c9b8d,cloak:0xb08350,skin:0xa96c4c,seed:8}),character(scene,{robe:0xd3bc93,cloak:0x8b573b,skin:0xc29468,beard:false,seed:9}),character(scene,{robe:0x9386a0,cloak:0x726246,skin:0xad7452,beard:false,seed:10})];
 function draw(t,reduced=false){
  const phase=reduced?Math.floor(t):t,narrative=t>=14.16;
  people.forEach(p=>p.g.visible=!narrative);shepherd.g.visible=narrative;staff.visible=narrative;lamb.g.visible=narrative;flock.forEach(s=>s.g.visible=narrative);friends.forEach(p=>p.g.visible=t>=28.88);
  let cp,look;
  if(!narrative){
   const teaching=between(t,.5,1.5);const gesture=.50+.38*Math.sin(phase*1.8);
   people[0].pose({x:-1.6,y:0,z:.20,ry:.24,t:phase,talk:true,left:[[-.45,1.13,.26],[-.50,1.03,.45]],right:[[.53,1.30,.30],[.78,1.30+gesture*.32,.40]],lookY:.35});
   const spots=[[.25,.3,-.45],[1.6,-.25,-.24],[2.4,.6,-.9],[.5,1.7,.38]];
   people.slice(1).forEach((p,i)=>{const [x,z,rot]=spots[i];const talk=t>=5.12&&t<12.16&&i<2;let raise=talk?.25+.12*Math.sin(phase*2):.03;p.pose({x,y:0,z,ry:rot,lookY:-.45,lookZ:.05*Math.sin(phase+i),t:phase,talk,worried:talk,left:[[-.43,1.1,.15],[-.4,.81+raise,.33]],right:[[.43,1.1,.14],[.40,.84+raise,.35]]})});
   cp=t<5.12?V(3.5,3.05,7.8):t<12.16?V(4.1,2.9,7.2):V(-2.6,2.7,6.5);look=V(.20,1.20,0);
  }else{
   // The lost lamb walks away, the shepherd follows, bends to it, lifts it, and carries it back.
   const search=clamp((t-14.16)/11.24),found=between(t,25.4,26.7),lift=between(t,26.65,28.88),home=clamp((t-28.88)/8.48),rest=between(t,36.9,38.0),sx=t<25.4?mix(-4.7,8.3,smooth(search)):mix(8.3,-3.8,smooth(home)),sz=t<25.4?mix(.55,-.25,search):mix(-.25,.85,home);
   let walk=t<24.6||t>=28.88&&t<37.15?1:0;const turn=t<28.88?PI/2:-PI/2,lean=-.14*found*(1-lift);let y=-.32*found*(1-lift)+Math.abs(Math.sin(phase*6.5))*.04*walk;
   shepherd.pose({x:sx,y,z:sz,ry:turn+(!walk?-.15:0),lean,lookX:.18*found*(1-lift),lookY:t>37.36?.35:0,walk,t:phase,right:[[.43,1.12,.22],[.49,.88+lift*.61,.45]],left:[[-.39,1.14,.23],[-.45,.80+lift*.75,.38]],talk:t>32&&t<37.3});
   staff.visible=lift<.4;staff.position.set(sx-.23,.03,sz+.52);staff.rotation.z=.08*Math.sin(phase*6.5)*walk;
   const lx=mix(-.85,9.12,smooth(clamp((t-14.16)/7.3))),lambX=t>=25.4?mix(9.12,sx+.28,lift):lx,lambZ=t>=25.4?mix(-.4,sz-.02,lift):mix(.5,-.4,search);lamb.pose(phase,lambX,lambZ,t>=25.4?mix(0,PI/2,lift):0,t<22.2?1:0,lift*1.28,lift);
   flock.forEach((s,i)=>s.pose(phase,-6.2+(i%5)*.88+Math.sin(phase*.42+i)*.27,-2.1+Math.floor(i/5)*.8, .2*Math.sin(i+phase*.25),.12));
   friends.forEach((p,i)=>{const raise=.4+.45*Math.abs(Math.sin(phase*1.6+i));p.pose({x:-5.15+i*1.40,y:0,z:-1.2,ry:.30-.49*(i-1),lookY:.3,t:phase,left:[[-.48,1.28,.17],[-.65,1.57+raise*.25,.30]],right:[[.48,1.26,.15],[.67,1.48+raise*.26,.22]],talk:t>34&&t<37.2})});
   if(t<25.4){cp=V(sx+3.9,3.1,7.6);look=V(sx+1.2,.9,sz)}
   else if(t<28.88){cp=V(10.0,2.45,5.7);look=V(8.6,1.22,-.24)}
   else if(t<37.36){cp=V(sx-4.2,3.0,7.2);look=V(sx-.65,1.35,sz)}
   else{cp=V(-5.1,2.8,6.5);look=V(-3.75,1.42,-.05)}
  }
  // The final light warms gently as the neighbours rejoice.
  f.hemi.color.copy(color(0xffe2b6).lerp(color(0xffe9cc),between(t,28.88,37.36)));f.sun.intensity=2.25+between(t,28.88,38)*.35;f.render(cp,look);
 }
 return {draw,dispose:f.dispose};
}
function makeCreationFilm(canvas){
 const f=filmBase(canvas,0x08142b,0x2c465b),{scene}=f;
 // A continuous, symbolic environment. There is no human depiction of God, and no sun disk
 // before days four through six. Light, water, land, and plants change as verses unfold.
 const sky=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{light:{value:0},day:{value:1},time:{value:0},clouds:{value:0}},vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec3 d;uniform float light,day,time,clouds;void main(){vec3 v=normalize(d);float h=clamp(v.y,0.,1.);vec3 dark=mix(vec3(.015,.040,.09),vec3(.004,.009,.026),h);vec3 bright=mix(vec3(.85,.65,.43),vec3(.14,.47,.84),smoothstep(0.,.24,h));float glow=pow(max(dot(v,normalize(vec3(-.4,.18,-.8))),0.),5.);bright+=vec3(.6,.34,.13)*glow*.35;float cloud=sin(v.x*13.+time*.015)+.55*sin(v.x*27.+v.z*14.)+.32*sin(v.y*33.+v.z*21.);bright=mix(bright,vec3(.85,.83,.76),smoothstep(.45,1.4,cloud)*smoothstep(.008,.08,h)*(1.-smoothstep(.6,.95,h))*clouds*.75);gl_FragColor=vec4(mix(dark,bright,light*(.15+.85*day)),1.);}`});
 mesh(new T.SphereGeometry(80,32,20),sky,scene);
 const waterMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time:{value:0},light:{value:0}},vertexShader:`uniform float time;varying vec3 p;varying float h;void main(){vec3 v=position;h=.12*sin(v.x*.86+time*1.17)+.09*sin(v.y*.71+time*.92+v.x*.31);v.z=h;p=v;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,fragmentShader:`varying vec3 p;varying float h;uniform float time,light;void main(){float q=sin(p.y*9.+p.x*1.5+time*1.4+sin(p.x*2.2)*.7)+.38*sin(p.y*14.-p.x*3.1-time*2.1);float r=smoothstep(.75,1.34,q);vec3 water=mix(vec3(.025,.07,.14),vec3(.10,.43,.53),light);water+=r*(.02+light*.14)*vec3(.58,.86,.90);float g=pow(max(0.,1.-abs(p.x+6.)*.052),4.)*r*light;water+=vec3(.62,.35,.11)*g*.36;water=mix(water,mix(vec3(.025,.06,.12),vec3(.48,.65,.72),light),smoothstep(24.,58.,length(p.xy)));gl_FragColor=vec4(water,1.);}`});
 const ocean=mesh(new T.PlaneGeometry(115,115,120,120),waterMat,scene);ocean.rotation.x=-PI/2;
 const cloudLayers=[];const cloudMat=new T.MeshStandardMaterial({color:0xfff2df,roughness:1,transparent:true,opacity:.82,depthWrite:false});
 for(let i=0;i<7;i++){let g=new T.Group();scene.add(g);for(let j=0;j<6;j++){let a=j*2.4;ell(g,cloudMat,Math.cos(a)*1.8,.28*Math.sin(a),Math.sin(a)*.68,.95+(j%3)*.25,.33+(j%4)*.12,.67)}cloudLayers.push(g)}
 const land=new T.Group();scene.add(land);terrain(land,32,23,[0x92734a,0x9db170],(x,z)=>{const d=Math.sqrt(((x+2)/16)**2+((z+1)/11.5)**2);return Math.max(-1.6,(1-d)*3.1)+.30*Math.sin(x*.5)*Math.sin(z*.7)-.42},-6,-2);
 const plants=[];for(let i=0;i<26;i++){let x=-16+(i*4.217)%20,z=-10+(i*3.127)%13;let y=Math.max(-.8,(1-Math.sqrt(((x+8)/16)**2+((z+3)/11.5)**2))*3.1)+.30*Math.sin((x+6)*.5)*Math.sin((z+2)*.7)-.42;const tr=tree(land,x,Math.max(.35,y),z,.7+(i%5)*.22,true);plants.push({g:tr,size:tr.scale.x,delay:(i%7)*.85})}
 // Small seed-bearing plants. Scale individual plant growth in a wave; no creature imagery yet.
 const flora=new T.Group();land.add(flora);const bladeMats=[m(0x53894d),m(0x7eaa43),m(0xb2bf63)],fruitMats=[m(0xdba550),m(0xce7249),m(0xe0cc89)];
 for(let i=0;i<84;i++){let x=-15+(i*3.771)%18,z=-9+(i*5.173)%11,y=Math.max(.15,(1-Math.sqrt(((x+8)/16)**2+((z+3)/11.5)**2))*3.1+.30*Math.sin((x+6)*.5)*Math.sin((z+2)*.7)-.42);const p=new T.Group();p.position.set(x,y,z);flora.add(p);let stem=mesh(new T.CylinderGeometry(.018,.026,.48,5),bladeMats[0],p,0,.24,0);for(let j=0;j<3;j++){let a=j*2.4+i;let e=ell(p,bladeMats[j],Math.cos(a)*.13,.15+j*.075,Math.sin(a)*.13,.22,.036,.09);e.rotation.y=-a;e.rotation.z=.32;}ell(p,fruitMats[i%3],0,.514,0,.068,.069,.068);plants.push({g:p,size:.55+(i%5)*.13,delay:(i%12)*.65})}
 const grassGeo=new T.ConeGeometry(.040,.26,4),grassMat=m(0x82a34a),grassMesh=new T.InstancedMesh(grassGeo,grassMat,920),grassPoints=[],tmpObj=new T.Object3D();land.add(grassMesh);
 for(let i=0;i<920;i++){let x=-16+(i*3.717)%20,z=-10+(i*5.197)%14;let d=Math.sqrt(((x+8)/16)**2+((z+3)/11.5)**2);let y=Math.max(-1.6,(1-d)*3.1)+.30*Math.sin((x+6)*.5)*Math.sin((z+2)*.7)-.42;grassPoints.push({x,y,z,lag:(i%20)*.35,angle:i*2.4})}
 const mist=[];for(let i=0;i<8;i++){const mat=new T.MeshBasicMaterial({color:0xc4d9e2,transparent:true,opacity:.11,depthWrite:false});const o=ell(scene,mat,0,0,0,3.1,.075,1.1);mist.push(o)}
 function draw(t,reduced=false){
  const phase=reduced?Math.floor(t):t,first=between(t,16.3,22.1),landRise=between(t,56.24,64.96),plant=between(t,73.65,85.12);
  let day=1-.7*between(t,27,34.4)+.7*between(t,35.4,39)-.58*between(t,50,55.2)+.58*between(t,56.2,59)-.65*between(t,97,100.8);
  let light=first;sky.uniforms.light.value=light;sky.uniforms.day.value=day;sky.uniforms.time.value=phase;sky.uniforms.clouds.value=between(t,35.32,49.68);waterMat.uniforms.time.value=phase;waterMat.uniforms.light.value=light*(.25+.75*day);
  f.hemi.intensity=.2+light*day*1.8;f.sun.intensity=.05+light*day*2.1;f.scene.fog.color.copy(color(0x1d3348).lerp(color(0xb0cbd1),light*day));
  land.visible=landRise>.001;land.position.y=mix(-4.2,0,landRise);
  let split=between(t,35.32,49.68);cloudMat.opacity=.68*light*day;for(let i=0;i<cloudLayers.length;i++){let o=cloudLayers[i];o.visible=split>.01;o.position.set(-18+i*5.8+Math.sin(phase*.09+i)*1.3,1.3+split*(4.6+i%3*.5),-12-(i%3)*4);o.scale.setScalar(Math.max(.02,split));}
  grassMesh.visible=plant>.005;if(grassMesh.visible){for(let i=0;i<grassPoints.length;i++){let p=grassPoints[i],a=between(t,73.68+p.lag,81.0+p.lag);tmpObj.position.set(p.x,p.y+.08*a,p.z);tmpObj.rotation.set(.10*Math.sin(phase*.9+i),p.angle,.18*Math.sin(phase*.5+i));tmpObj.scale.set(.75*a,Math.max(.001,a*(.70+(i%5)*.16)),.75*a);tmpObj.updateMatrix();grassMesh.setMatrixAt(i,tmpObj.matrix)}grassMesh.instanceMatrix.needsUpdate=true;}
  for(const p of plants){const a=between(t,73.68+p.delay,83.8+p.delay);p.g.visible=a>.01;p.g.scale.setScalar(Math.max(.001,p.size*a));p.g.rotation.z=Math.sin(phase*.8+p.delay)*.035*a;}
  for(let i=0;i<mist.length;i++){let o=mist[i];o.visible=t<20;o.position.set(-12+i*3.4+Math.sin(phase*.20+i)*.65,.22+Math.sin(phase*.47+i)*.03,-6+(i%3)*2.0);o.material.opacity=.09*(1-first*.7);}
  let cp,look;
  if(t<16.84){cp=V(-1.5+Math.sin(phase*.085)*1.6,2.1,8.8);look=V(-3,.20,-10)}
  else if(t<35.32){cp=V(3.8,3.1+between(t,17,25)*.7,12.8);look=V(-7,1.3,-10)}
  else if(t<56.24){cp=V(2.0,5.2+between(t,36,47)*2.1,13.0);look=V(-5,3.5,-12)}
  else if(t<73.68){cp=V(11.8,10.8,17.2);look=V(-4,1.05,-5)}
  else{let k=clamp((t-73.68)/27.2);cp=V(mix(2.7,-1.8,k),mix(5.1,3.5,k),mix(9.8,7.5,k));look=V(-5.0,1.8,-3.0);}
  f.render(cp,look);
 }
 return {draw,dispose:f.dispose};
}
window.StormFilm={create(canvas,id="storm-3d"){return id==="sheep-3d"?makeSheepFilm(canvas):id==="creation-3d"?makeCreationFilm(canvas):buildWorld(canvas)}};
})();
