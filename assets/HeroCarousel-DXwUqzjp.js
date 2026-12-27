import{n as e,s as t,t as n}from"./jsx-runtime-2UHhqg_S.js";import{a as r,c as i,i as a,n as o,o as s,r as c,s as l,t as u}from"./Texture-BMJiMBK0.js";var d=new a,f=new i,p=new i,m=class extends c{constructor(e,{near:t=.1,far:n=100,fov:r=45,aspect:o=1,left:s,right:c,bottom:l,top:u,zoom:d=1}={}){super(),Object.assign(this,{near:t,far:n,fov:r,aspect:o,left:s,right:c,bottom:l,top:u,zoom:d}),this.projectionMatrix=new a,this.viewMatrix=new a,this.projectionViewMatrix=new a,this.worldPosition=new i,this.type=s||c?`orthographic`:`perspective`,this.type===`orthographic`?this.orthographic():this.perspective()}perspective({near:e=this.near,far:t=this.far,fov:n=this.fov,aspect:r=this.aspect}={}){return Object.assign(this,{near:e,far:t,fov:n,aspect:r}),this.projectionMatrix.fromPerspective({fov:Math.PI/180*n,aspect:r,near:e,far:t}),this.type=`perspective`,this}orthographic({near:e=this.near,far:t=this.far,left:n=this.left||-1,right:r=this.right||1,bottom:i=this.bottom||-1,top:a=this.top||1,zoom:o=this.zoom}={}){return Object.assign(this,{near:e,far:t,left:n,right:r,bottom:i,top:a,zoom:o}),n/=o,r/=o,i/=o,a/=o,this.projectionMatrix.fromOrthogonal({left:n,right:r,bottom:i,top:a,near:e,far:t}),this.type=`orthographic`,this}updateMatrixWorld(){return super.updateMatrixWorld(),this.viewMatrix.inverse(this.worldMatrix),this.worldMatrix.getTranslation(this.worldPosition),this.projectionViewMatrix.multiply(this.projectionMatrix,this.viewMatrix),this}updateProjectionMatrix(){return this.type===`perspective`?this.perspective():this.orthographic()}lookAt(e){return super.lookAt(e,!0),this}project(e){return e.applyMatrix4(this.viewMatrix),e.applyMatrix4(this.projectionMatrix),this}unproject(e){return e.applyMatrix4(d.inverse(this.projectionMatrix)),e.applyMatrix4(this.worldMatrix),this}updateFrustum(){this.frustum||=[new i,new i,new i,new i,new i,new i];let e=this.projectionViewMatrix;this.frustum[0].set(e[3]-e[0],e[7]-e[4],e[11]-e[8]).constant=e[15]-e[12],this.frustum[1].set(e[3]+e[0],e[7]+e[4],e[11]+e[8]).constant=e[15]+e[12],this.frustum[2].set(e[3]+e[1],e[7]+e[5],e[11]+e[9]).constant=e[15]+e[13],this.frustum[3].set(e[3]-e[1],e[7]-e[5],e[11]-e[9]).constant=e[15]-e[13],this.frustum[4].set(e[3]-e[2],e[7]-e[6],e[11]-e[10]).constant=e[15]-e[14],this.frustum[5].set(e[3]+e[2],e[7]+e[6],e[11]+e[10]).constant=e[15]+e[14];for(let e=0;e<6;e++){let t=1/this.frustum[e].distance();this.frustum[e].multiply(t),this.frustum[e].constant*=t}}frustumIntersectsMesh(e,t=e.worldMatrix){if(!e.geometry.attributes.position||((!e.geometry.bounds||e.geometry.bounds.radius===1/0)&&e.geometry.computeBoundingSphere(),!e.geometry.bounds))return!0;let n=f;n.copy(e.geometry.bounds.center),n.applyMatrix4(t);let r=e.geometry.bounds.radius*t.getMaxScaleOnAxis();return this.frustumIntersectsSphere(n,r)}frustumIntersectsSphere(e,t){let n=p;for(let r=0;r<6;r++){let i=this.frustum[r];if(n.copy(i).dot(e)+i.constant<-t)return!1}return!0}},h=class e extends l{constructor(t,{width:n=1,height:r=1,widthSegments:i=1,heightSegments:a=1,attributes:o={}}={}){let s=i,c=a,l=(s+1)*(c+1),u=s*c*6,d=new Float32Array(l*3),f=new Float32Array(l*3),p=new Float32Array(l*2),m=u>65536?new Uint32Array(u):new Uint16Array(u);e.buildPlane(d,f,p,m,n,r,0,s,c),Object.assign(o,{position:{size:3,data:d},normal:{size:3,data:f},uv:{size:2,data:p},index:{data:m}}),super(t,o)}static buildPlane(e,t,n,r,i,a,o,s,c,l=0,u=1,d=2,f=1,p=-1,m=0,h=0){let g=m,_=i/s,v=a/c;for(let y=0;y<=c;y++){let b=y*v-a/2;for(let a=0;a<=s;a++,m++){let v=a*_-i/2;if(e[m*3+l]=v*f,e[m*3+u]=b*p,e[m*3+d]=o/2,t[m*3+l]=0,t[m*3+u]=0,t[m*3+d]=o>=0?1:-1,n[m*2]=a/s,n[m*2+1]=1-y/c,y===c||a===s)continue;let x=g+a+y*(s+1),S=g+a+(y+1)*(s+1),C=g+a+(y+1)*(s+1)+1,w=g+a+y*(s+1)+1;r[h*6]=x,r[h*6+1]=S,r[h*6+2]=w,r[h*6+3]=S,r[h*6+4]=C,r[h*6+5]=w,h++}}}},g=t(e(),1),_=n(),v=2.5,y=32,b=2.1,x=.66,S=.014,C=1.55,w=.1,ee=.32,te=1,ne=.42,T=Math.PI/2+.55,re=-.062,ie=.0012,E=.105,D=.64,ae=.9,oe=.03,se=2,O=1536,k=Math.round(O/b),A=.06,ce=`#version 300 es
in vec3 position;
in vec2 uv;

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform vec2 uSize;
uniform float uOffset;
uniform float uFreq;
uniform float uAmp;
uniform float uZAmp;
uniform float uTwist;
uniform float uCurve;
uniform float uPhase;

out vec2 vUv;
out vec3 vNormal;
out vec3 vView;
out float vRun;

vec3 ribbon(vec2 p) {
  float t = uOffset + p.y;
  float phase = t * uFreq + uPhase;
  float theta = uTwist * cos(phase);
  float alpha = theta + uCurve * p.x;

  // The width integrates to an exact arc; the guard is the straight-plate
  // limit, where the arc's radius has run off to infinity.
  vec2 across = abs(uCurve) > 1e-4
    ? vec2(sin(alpha) - sin(theta), cos(theta) - cos(alpha)) / uCurve
    : vec2(cos(theta), sin(theta)) * p.x;

  // Squared, so the strip comes forward wherever it faces the camera and
  // falls back at both ends of the turn rather than only at one of them.
  float lean = cos(phase);
  return vec3(uAmp * sin(phase) + across.x, t, -uZAmp * lean * lean + across.y);
}

void main() {
  vUv = uv;

  // The plate's size is applied here rather than as a mesh scale: the
  // ribbon works in world units, and scaling its output afterwards would
  // stretch the curve itself instead of the sheet of paper lying on it.
  vec2 p = position.xy * uSize;

  vec3 pos = ribbon(p);
  // Sampled rather than differentiated: two neighbours give the exact
  // surface normal of whatever the ribbon happens to be, so the shading
  // can never drift out of step with the geometry.
  vec3 tangentU = ribbon(p + vec2(0.004, 0.0)) - pos;
  vec3 tangentV = ribbon(p + vec2(0.0, 0.004)) - pos;
  vec3 nrm = normalize(cross(tangentU, tangentV));

  // The mesh is parked at the plate's own centre so the renderer can sort
  // the run back to front, so the vertex is emitted relative to it.
  vec4 mv = modelViewMatrix * vec4(pos - ribbon(vec2(0.0)), 1.0);
  // View-space y includes the scene-level drop (and the subtle pointer tilt),
  // so both ends disappear before they can meet the fixed canvas boundary.
  vRun = mv.y;
  vView = -mv.xyz;
  vNormal = mat3(modelViewMatrix) * nrm;
  gl_Position = projectionMatrix * mv;
}
`,le=`#version 300 es
precision highp float;

uniform sampler2D uPlate;
uniform vec3 uSheen;
uniform vec3 uInk;
uniform vec3 uAccent;
uniform float uActive;
uniform float uOpacity;
uniform float uHalfRun;

in vec2 vUv;
in vec3 vNormal;
in vec3 vView;
in float vRun;

out vec4 fragColor;

vec4 plateTap(vec2 uv, vec2 gradX, vec2 gradY, vec2 offsetPx) {
  return textureGrad(
    uPlate,
    uv + gradX * offsetPx.x + gradY * offsetPx.y,
    gradX,
    gradY
  );
}

vec4 blurredPlate(vec2 uv, float amount) {
  vec2 gradX = dFdx(uv);
  vec2 gradY = dFdy(uv);
  vec4 center = plateTap(uv, gradX, gradY, vec2(0.0));

  // The sharp majority of each plate stays at one lookup. Only the coherent
  // exit strip pays for the full kernel, keeping the reel inexpensive at rest.
  if (amount < 0.001) return center;

  float radius = amount * 11.0;
  float inner = radius * 0.42;
  float diagonal = inner * 0.70710678;
  float outer = radius * 0.84;
  vec4 result = center * 0.18;

  result += (
    plateTap(uv, gradX, gradY, vec2( inner, 0.0)) +
    plateTap(uv, gradX, gradY, vec2(-inner, 0.0)) +
    plateTap(uv, gradX, gradY, vec2(0.0,  inner)) +
    plateTap(uv, gradX, gradY, vec2(0.0, -inner))
  ) * 0.085;

  result += (
    plateTap(uv, gradX, gradY, vec2( diagonal,  diagonal)) +
    plateTap(uv, gradX, gradY, vec2(-diagonal,  diagonal)) +
    plateTap(uv, gradX, gradY, vec2( diagonal, -diagonal)) +
    plateTap(uv, gradX, gradY, vec2(-diagonal, -diagonal))
  ) * 0.085;

  vec2 outerA = vec2(0.9238795, 0.3826834) * outer;
  vec2 outerB = vec2(-0.3826834, 0.9238795) * outer;
  result += (
    plateTap(uv, gradX, gradY,  outerA) +
    plateTap(uv, gradX, gradY, -outerA) +
    plateTap(uv, gradX, gradY,  outerB) +
    plateTap(uv, gradX, gradY, -outerB)
  ) * 0.035;

  return result;
}

void main() {
  // Let focus fall away before opacity does. Sampling in screen-pixel
  // directions keeps the blur round and continuous even where the curved
  // plate is sharply foreshortened.
  float departure = smoothstep(uHalfRun - EXIT_LEN, uHalfRun, abs(vRun));
  float blur = smoothstep(0.0, 0.68, departure);
  vec4 plate = blurredPlate(vUv, blur);

  vec3 n = normalize(vNormal);
  vec3 v = normalize(vView);
  float facing = clamp(abs(dot(n, v)), 0.0, 1.0);

  // Turned paper is lit UP, never down: a grazing plate gains a warm sheen
  // rather than sinking toward grey, and what shading there is runs toward
  // the warm end of the palette rather than toward neutral. Kept light —
  // a strong sheen bleaches the screenshot it is supposed to be lighting.
  vec3 color = plate.rgb * mix(vec3(0.88, 0.84, 0.78), vec3(1.0), facing);
  color += uSheen * pow(1.0 - facing, 2.6) * 0.22;
  color += uAccent * uActive * 0.05;

  // A pixel-resolved frame. Measured in fragments rather than in uv, so the
  // hairline stays exactly one pixel wide however far the plate has turned —
  // and since the plates now butt up against each other, the two hairlines
  // meeting at a join are the divider between one frame of film and the next.
  vec2 edge = min(vUv, 1.0 - vUv) / max(fwidth(vUv), vec2(1e-6));
  float frame = 1.0 - smoothstep(0.6, 1.6, min(edge.x, edge.y));
  float frameVisibility = 1.0 - smoothstep(0.12, 0.55, departure);
  color = mix(color, mix(uInk, uAccent, uActive), frame * 0.9 * frameVisibility);

  // Soften the plate silhouette as it leaves, then use opacity only to finish
  // the disappearance after the image and its frame have gone out of focus.
  float silhouette = smoothstep(0.0, mix(0.75, 8.0, blur), min(edge.x, edge.y));
  float fade = 1.0 - smoothstep(0.36, 1.0, departure);
  fragColor = vec4(color, plate.a * silhouette * fade * uOpacity);
}
`.replace(`EXIT_LEN`,D.toFixed(3));function j(){let e=getComputedStyle(document.documentElement),t=t=>e.getPropertyValue(t).trim().split(/\s+/).join(`, `),n=(e,n=1)=>`rgba(${t(e)}, ${n})`,r=e=>t(e).split(`, `).map(e=>Number(e)/255);return{ground:n(`--reel-plate`),accent:n(`--color-accent`),inkVec:r(`--reel-edge`),accentVec:r(`--color-accent`),sheenVec:[.62,.44,.24]}}function M(e,t,n){let r=e.getContext(`2d`);if(!r||(r.setTransform(1,0,0,1,0,0),r.imageSmoothingEnabled=!0,r.imageSmoothingQuality=`high`,r.clearRect(0,0,O,k),r.fillStyle=n.ground,r.fillRect(0,0,O,k),!t))return;let i=O*(1-A*2),a=k*(1-A*2),o=Math.min(i/t.naturalWidth,a/t.naturalHeight),s=t.naturalWidth*o,c=t.naturalHeight*o;r.drawImage(t,(O-s)/2,(k-c)/2,s,c)}var N=new Map;function ue(e){let t=N.get(e);if(t)return t;let n=new Promise(t=>{let n=new Image;n.decoding=`async`,n.onload=()=>t(n),n.onerror=()=>t(null),n.src=e});return N.set(e,n),n}function P({items:e,onActiveChange:t,onSelect:n,onFailure:a}){let l=(0,g.useRef)(null),d=(0,g.useRef)({onActiveChange:t,onSelect:n,onFailure:a});return(0,g.useEffect)(()=>{d.current={onActiveChange:t,onSelect:n,onFailure:a}},[t,n,a]),(0,g.useEffect)(()=>{let t=l.current;if(!t||typeof window>`u`||e.length===0)return;let n,a,f,p,g,_,D,A,N=0,P=0,F=!1,I=!1,L=!0,R=!document.hidden,z=window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches??!1,B=e.length*2,V=[],H=new Map,U=1,W=1/b,G=W*(1+S),K=G*B,q=.3,J={scroll:0,velocity:0,pageScroll:0,dragging:!1,lastPointerY:0,travelled:0,hover:0,hoverTarget:0,tiltX:0,tiltY:0,tiltTargetX:0,tiltTargetY:0,pointer:null,active:-1,easing:!0,last:performance.now()},Y=new i,de=e=>{let t=e*C+T,n=Math.cos(t);return{x:q*Math.sin(t),y:e,z:-ee*n*n}};try{if(n=new r({webgl:2,alpha:!0,premultipliedAlpha:!1,antialias:!0,dpr:Math.min(window.devicePixelRatio||1,se)}),a=n.gl,!a.texImage3D)throw Error(`WebGL2 unavailable`);a.clearColor(0,0,0,0),f=a.canvas,f.style.position=`absolute`,f.style.inset=`0`,f.style.width=`100%`,f.style.height=`100%`,f.style.display=`block`,f.setAttribute(`aria-hidden`,`true`),t.appendChild(f),p=new c,p.position.y=-E,g=new m(a,{fov:y,near:.1,far:40}),g.position.z=v/2/Math.tan(y/2*(Math.PI/180));let i=j();_=new h(a,{width:1,height:1,widthSegments:28,heightSegments:28}),e.forEach(e=>{let t=document.createElement(`canvas`);t.width=O,t.height=k;let n=new u(a,{generateMipmaps:!0,minFilter:a.LINEAR_MIPMAP_LINEAR,magFilter:a.LINEAR,wrapS:a.CLAMP_TO_EDGE,wrapT:a.CLAMP_TO_EDGE,anisotropy:16});M(t,null,i),n.image=t,H.set(e.id,{canvas:t,image:null,texture:n})});for(let t=0;t<B;t+=1){let n=t%e.length,r=e[n],c=new s(a,{vertex:ce,fragment:le,transparent:!0,cullFace:!1,depthWrite:!1,uniforms:{uPlate:{value:H.get(r.id).texture},uSize:{value:new Float32Array([U,W])},uOffset:{value:t*G},uFreq:{value:C},uAmp:{value:q},uZAmp:{value:ee},uTwist:{value:te},uCurve:{value:ne},uPhase:{value:T},uSheen:{value:new Float32Array(i.sheenVec)},uInk:{value:new Float32Array(i.inkVec)},uAccent:{value:new Float32Array(i.accentVec)},uActive:{value:0},uOpacity:{value:+!!z},uHalfRun:{value:v/2}}}),l=new o(a,{geometry:_,program:c});l.setParent(p),V.push({mesh:l,program:c,item:r,itemIndex:n,base:t*G,fade:+!!z,highlight:0,nearest:!1})}}catch(e){console.warn(`HeroCarousel: WebGL could not be initialized.`,e),d.current.onFailure?.(),f?.parentNode===t&&t.removeChild(f);return}let fe=()=>{let e=j();H.forEach(t=>{t.image&&(M(t.canvas,t.image,e),t.texture.image=t.canvas,t.texture.needsUpdate=!0)}),V.forEach(({program:t})=>{t.uniforms.uSheen.value.set(e.sheenVec),t.uniforms.uInk.value.set(e.inkVec),t.uniforms.uAccent.value.set(e.accentVec)}),X()};e.forEach(e=>{ue(e.image).then(t=>{if(F||!t)return;let n=H.get(e.id);n&&(n.image=t,M(n.canvas,t,j()),n.texture.image=n.canvas,n.texture.needsUpdate=!0,X())})});let pe=e=>{J.hover+=(J.hoverTarget-J.hover)*Math.min(e*7,1),J.tiltX+=(J.tiltTargetX-J.tiltX)*Math.min(e*4.5,1),J.tiltY+=(J.tiltTargetY-J.tiltY)*Math.min(e*4.5,1),z||(J.dragging||(J.scroll+=re*(1-J.hover)*e,J.scroll+=J.velocity*e,J.velocity*=ae**(e*60),Math.abs(J.velocity)<4e-4&&(J.velocity=0)),J.pageScroll=window.scrollY*ie,p.rotation.y=J.tiltX*.1,p.rotation.x=J.tiltY*.07);let t=J.scroll+J.pageScroll,n=K/2,r=null,i=1/0;V.forEach(a=>{let o=a.base-t+n,s=o-Math.floor(o/K)*K-n,c=de(s);a.offset=s,a.mesh.position.set(c.x,c.y,c.z),a.program.uniforms.uOffset.value=s,a.fade+=(1-a.fade)*Math.min(e*3.4,1),a.program.uniforms.uOpacity.value=a.fade;let l=Math.abs(s-E)*1.4;J.pointer&&(Y.set(c.x,c.y,c.z).applyMatrix4(p.worldMatrix).applyMatrix4(g.projectionViewMatrix),l=Math.hypot((Y.x-J.pointer.x)*.85,Y.y-J.pointer.y)),l<i&&(i=l,r=a)});let a=Math.abs(J.hoverTarget-J.hover)>.002;V.forEach(t=>{t.nearest=t===r;let n=t.nearest&&J.hover>.02?1:0;t.highlight+=(n-t.highlight)*Math.min(e*6,1),t.program.uniforms.uActive.value=t.highlight,Math.abs(n-t.highlight)>.002&&(a=!0),1-t.fade>.002&&(a=!0)}),J.easing=a;let o=r?r.itemIndex:-1;o!==J.active&&(J.active=o,d.current.onActiveChange?.(o))},me=()=>z&&!J.dragging&&J.velocity===0&&!J.easing,he=e=>{if(N=0,F||I)return;let t=Math.min((e-J.last)/1e3,.05);J.last=e,pe(t),n.render({scene:p,camera:g}),me()||X()},X=()=>{F||I||!L||!R||N||(J.last=performance.now(),N=requestAnimationFrame(he))},Z=()=>{N&&cancelAnimationFrame(N),N=0},ge=()=>{if(F||I)return;let e=t.getBoundingClientRect();if(e.width<=0||e.height<=0)return;n.dpr=Math.min(window.devicePixelRatio||1,se),n.setSize(e.width,e.height);let r=e.width/e.height;g.perspective({aspect:r});let i=v*r;U=i*x,W=U/b,G=W*(1+S),K=G*B,q=i*w,V.forEach((e,t)=>{e.base=t*G;let n=e.program.uniforms;n.uSize.value.set([U,W]),n.uAmp.value=q,n.uHalfRun.value=v/2}),pe(0),n.render({scene:p,camera:g}),X()},_e=e=>{let t=f.getBoundingClientRect();return t.width<=0||t.height<=0?null:{x:(e.clientX-t.left)/t.width*2-1,y:1-(e.clientY-t.top)/t.height*2}},ve=e=>{if(J.pointer=_e(e),J.dragging){let t=f.getBoundingClientRect(),n=(e.clientY-J.lastPointerY)/t.height*v;J.lastPointerY=e.clientY,J.travelled+=Math.abs(n),J.scroll+=n,J.velocity=n*14}X()},ye=()=>{J.hoverTarget=1,X()},be=()=>{J.hoverTarget=0,J.pointer=null,X()},xe=e=>{e.button||(J.dragging=!0,J.travelled=0,J.lastPointerY=e.clientY,J.velocity=0,J.pointer=_e(e),J.hoverTarget=1,f.setPointerCapture?.(e.pointerId),t.dataset.dragging=`true`,X())},Q=e=>{J.dragging&&(J.dragging=!1,f.releasePointerCapture?.(e.pointerId),delete t.dataset.dragging,J.travelled<oe&&J.active>=0&&e.type===`pointerup`&&d.current.onSelect?.(J.active),X())},Se=e=>{z||(J.tiltTargetX=e.clientX/window.innerWidth*2-1,J.tiltTargetY=e.clientY/window.innerHeight*2-1,X())},Ce=()=>X(),$=e=>{e.preventDefault(),I=!0,Z(),d.current.onFailure?.()},we=()=>{R=!document.hidden,R?X():Z()},Te=window.matchMedia?.(`(prefers-reduced-motion: reduce)`),Ee=e=>{z=e.matches,z&&(J.velocity=0,p.rotation.set(0,0,0),V.forEach(e=>{e.fade=1,e.program.uniforms.uOpacity.value=1})),X()},De=()=>{fe(),window.clearTimeout(P),P=window.setTimeout(fe,700)};return D=new ResizeObserver(ge),D.observe(t),A=new IntersectionObserver(([e])=>{L=e.isIntersecting,L?X():Z()},{threshold:0}),A.observe(t),f.addEventListener(`pointermove`,ve),f.addEventListener(`pointerenter`,ye),f.addEventListener(`pointerleave`,be),f.addEventListener(`pointerdown`,xe),f.addEventListener(`pointerup`,Q),f.addEventListener(`pointercancel`,Q),f.addEventListener(`webglcontextlost`,$,!1),window.addEventListener(`pointermove`,Se,{passive:!0}),window.addEventListener(`scroll`,Ce,{passive:!0}),document.addEventListener(`visibilitychange`,we),window.addEventListener(`themechange`,De),Te?.addEventListener(`change`,Ee),ge(),()=>{if(F=!0,Z(),window.clearTimeout(P),D?.disconnect(),A?.disconnect(),f.removeEventListener(`pointermove`,ve),f.removeEventListener(`pointerenter`,ye),f.removeEventListener(`pointerleave`,be),f.removeEventListener(`pointerdown`,xe),f.removeEventListener(`pointerup`,Q),f.removeEventListener(`pointercancel`,Q),f.removeEventListener(`webglcontextlost`,$),window.removeEventListener(`pointermove`,Se),window.removeEventListener(`scroll`,Ce),document.removeEventListener(`visibilitychange`,we),window.removeEventListener(`themechange`,De),Te?.removeEventListener(`change`,Ee),!I)try{H.forEach(e=>{e.texture.texture&&a.deleteTexture(e.texture.texture)}),V.forEach(e=>e.program.remove?.()),_?.remove?.(),a.getExtension(`WEBGL_lose_context`)?.loseContext()}catch{}f.parentNode===t&&t.removeChild(f)}},[e]),(0,_.jsx)(`div`,{ref:l,className:`hero-reel__stage`})}export{P as default};