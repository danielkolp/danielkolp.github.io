import{n as e,s as t,t as n}from"./jsx-runtime-2UHhqg_S.js";import{a as r,n as i,o as a,s as o,t as s}from"./Texture-BMJiMBK0.js";var c=class extends o{constructor(e,{attributes:t={}}={}){Object.assign(t,{position:{size:2,data:new Float32Array([-1,-1,3,-1,-1,3])},uv:{size:2,data:new Float32Array([0,0,2,0,0,2])}}),super(e,t)}},l=t(e(),1),u=n(),d=`#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`,f=`#version 300 es
precision highp float;

uniform sampler2D uTextTexture;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uPointerActive;
uniform float uTime;
uniform float uWarpStrength;
uniform float uWarpScale;
uniform float uSpeed;
uniform float uPointerInfluence;
uniform float uPointerStrength;
uniform float uRefraction;
uniform float uRipple;
uniform float uMotion;
uniform vec3 uColor;

in vec2 vUv;
out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);

  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(p);
    p *= 2.02;
    amplitude *= 0.5;
  }
  return value;
}

vec4 sampleText(vec2 uv) {
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    return vec4(0.0);
  }
  return texture(uTextTexture, uv);
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float time = uTime * uSpeed;
  float scale = max(uWarpScale, 0.001);

  vec2 drift = vec2(time * 0.055, -time * 0.045);
  float n1 = fbm(uv * scale * 3.1 + drift);
  float n2 = fbm((uv + 19.17) * scale * 3.4 - drift.yx);
  vec2 ambient = (vec2(n1, n2) - 0.5) * uWarpStrength * 0.045 * uMotion;

  vec2 pointerDelta = uv - uPointer;
  vec2 aspectDelta = vec2(pointerDelta.x * aspect, pointerDelta.y);
  float dist = length(aspectDelta);
  float radius = max(uPointerInfluence, 0.001);
  float t = clamp(dist / radius, 0.0, 1.0);
  float lens = smoothstep(radius, 0.0, dist) * uPointerActive;
  float bulge = t * (1.0 - t) * (1.0 - t) * 6.75 * uPointerActive;
  vec2 dir = dist > 0.0001 ? vec2(aspectDelta.x / aspect, aspectDelta.y) / dist : vec2(0.0);

  float rippleWave = sin(dist * 28.0 - time * 4.2) * 0.5 + 0.5;
  float rippleRing = (rippleWave - 0.5) * uRipple;
  vec2 pointerWarp = -dir * bulge * uPointerStrength * 0.045;
  pointerWarp += dir * rippleRing * bulge * uPointerStrength * 0.016;

  vec2 displaced = uv + ambient + pointerWarp;
  vec2 splitDir = ambient + pointerWarp;
  float splitLen = length(splitDir);
  splitDir = splitLen > 0.00001 ? splitDir / splitLen : vec2(0.7071, 0.7071);
  vec2 split = splitDir * uRefraction * 0.16 * (0.35 + lens * 1.65);

  vec4 base = sampleText(displaced);
  float r = sampleText(displaced + split).a;
  float g = base.a;
  float b = sampleText(displaced - split).a;
  float a = max(max(sampleText(displaced + split).a, base.a), sampleText(displaced - split).a);

  vec3 color = vec3(r, g, b) * uColor + lens * base.a * 0.055;
  // Anchor the ink tooth to the same source coordinates as the glyph. The
  // texture therefore bends with the letter instead of sitting on the screen,
  // while smooth value noise keeps fine pointer warps from making it sparkle.
  vec2 inkPx = displaced * uResolution;
  float inkGrain = noise(inkPx * 0.35 + vec2(17.0, 53.0));
  float inkLuma = dot(uColor, vec3(0.2126, 0.7152, 0.0722));
  float grainDepth = mix(0.022, 0.014, smoothstep(0.55, 0.85, inkLuma));
  float inkCoverage = 1.0 - grainDepth * (1.0 - inkGrain);
  fragColor = vec4(color, a * inkCoverage);
}
`,p=e=>typeof e==`number`?`${e}px`:e,m=(e,t,n,r)=>{if(r)return e.measureText(t).width;let i=Array.from(t);return i.reduce((t,n)=>t+e.measureText(n).width,0)+Math.max(0,i.length-1)*n},h=(e,t,n,r,i,a)=>{if(a){e.textAlign=`center`,e.fillText(t,n,r);return}e.textAlign=`left`;let o=Array.from(t),s=n-m(e,t,i,!1)/2;o.forEach((t,n)=>{e.fillText(t,s,r),s+=e.measureText(t).width+(n===o.length-1?0:i)})},g=({container:e,width:t,height:n,dpr:r,props:i})=>{let a=document.createElement(`canvas`);a.width=Math.max(1,Math.floor(t*r)),a.height=Math.max(1,Math.floor(n*r));let o=a.getContext(`2d`);if(!o)return a;let s=document.createElement(`span`);s.textContent=i.text,Object.assign(s.style,{position:`absolute`,visibility:`hidden`,pointerEvents:`none`,whiteSpace:`pre`,inset:`0 auto auto 0`,fontFamily:i.fontFamily,fontSize:p(i.fontSize),fontStyle:i.fontStyle,fontWeight:String(i.fontWeight),letterSpacing:p(i.letterSpacing),lineHeight:typeof i.lineHeight==`number`?String(i.lineHeight):i.lineHeight}),e.appendChild(s);let c=window.getComputedStyle(s),l=parseFloat(c.fontSize)||96,u=c.fontFamily||`sans-serif`,d=c.fontStyle||`normal`,f=c.fontWeight||String(i.fontWeight),g=c.letterSpacing===`normal`?0:parseFloat(c.letterSpacing)||0,_=parseFloat(c.lineHeight);Number.isFinite(_)||(_=l*(typeof i.lineHeight==`number`?i.lineHeight:.92)),s.remove(),o.setTransform(r,0,0,r,0,0),o.clearRect(0,0,t,n),o.textBaseline=`middle`,o.fillStyle=`#ffffff`,o.imageSmoothingEnabled=!0,o.imageSmoothingQuality=`high`,`fontKerning`in o&&(o.fontKerning=c.fontKerning||`normal`);let v=String(i.text||``).split(`
`),y=`letterSpacing`in o,b=()=>{o.font=`${d} ${f} ${l}px ${u}`,y&&(o.letterSpacing=`${g}px`)};b();let x=t*Math.max(i.fitWidth,.001),S=n*Math.max(i.fitHeight,.001),C=Math.max(...v.map(e=>m(o,e,g,y)),1),w=Math.max(_*v.length,1),T=Math.min(1,x/C,S/w);T<1&&(l*=T,g*=T,_*=T,b());let E=n/2-_*(v.length-1)/2;return v.forEach((e,n)=>{h(o,e,t/2,E+n*_,g,y)}),a},_=(e,t)=>{let n=e.uniforms;n.uWarpStrength.value=t.warpStrength,n.uWarpScale.value=t.warpScale,n.uSpeed.value=t.speed,n.uPointerInfluence.value=t.pointerInfluence,n.uPointerStrength.value=t.pointerStrength,n.uRefraction.value=t.refraction,n.uRipple.value=+!!t.ripple},v=(e,t)=>{let n=document.createElement(`span`);n.style.position=`absolute`,n.style.visibility=`hidden`,n.style.pointerEvents=`none`,n.style.color=t===`currentColor`?`inherit`:t,e.appendChild(n);let r=window.getComputedStyle(n).color;n.remove();let i=r.match(/[\d.]+/g)?.slice(0,3).map(Number);return!i||i.length<3?[1,1,1]:i.map(e=>e/255)},y=({text:e=`Bend the moment`,color:t=`#f8f5ff`,warpStrength:n=.08,warpScale:o=1.7,speed:p=.55,pointerInfluence:m=.42,pointerStrength:h=.38,refraction:y=.018,ripple:b=!0,fontSize:x=`clamp(3rem, 10vw, 9rem)`,fontWeight:S=800,fontFamily:C=`inherit`,fontStyle:w=`inherit`,letterSpacing:T=`-0.06em`,lineHeight:E=.9,fitWidth:D=.86,fitHeight:O=.78,ariaHidden:k=!1,onReadyChange:A,className:j=``,style:M})=>{let N=(0,l.useRef)(null),P=(0,l.useRef)(A),F=(0,l.useRef)({text:e,color:t,fontSize:x,fontWeight:S,fontFamily:C,fontStyle:w,letterSpacing:T,lineHeight:E,fitWidth:D,fitHeight:O,warpStrength:n,warpScale:o,speed:p,pointerInfluence:m,pointerStrength:h,refraction:y,ripple:b}),I=(0,l.useRef)(null);return(0,l.useEffect)(()=>{P.current=A},[A]),(0,l.useEffect)(()=>{F.current={text:e,color:t,fontSize:x,fontWeight:S,fontFamily:C,fontStyle:w,letterSpacing:T,lineHeight:E,fitWidth:D,fitHeight:O,warpStrength:n,warpScale:o,speed:p,pointerInfluence:m,pointerStrength:h,refraction:y,ripple:b},I.current&&(_(I.current.program,F.current),I.current.updateColor(),I.current.rasterize(),I.current.requestLoop())},[e,t,x,S,C,w,T,E,D,O,n,o,p,m,h,y,b]),(0,l.useEffect)(()=>{let e=N.current;if(!e||typeof window>`u`)return;let t,n,o,l,u,p,m,h,y,b=0,x=0,S=!1,C=!1,w=!0,T=!document.hidden,E=window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches??!1,D=0,O={x:.5,y:.5,tx:.5,ty:.5,active:0,activeTarget:0},k=performance.now(),A=e=>P.current?.(e);A(!1);try{t=new r({webgl:2,alpha:!0,premultipliedAlpha:!1,antialias:!0,dpr:Math.min(window.devicePixelRatio||1,2)}),n=t.gl,n.clearColor(0,0,0,0),m=n.canvas,m.style.position=`absolute`,m.style.inset=`0`,m.style.width=`100%`,m.style.height=`100%`,m.style.display=`block`,m.setAttribute(`aria-hidden`,`true`),e.appendChild(m),p=new s(n,{generateMipmaps:!1,minFilter:n.LINEAR,magFilter:n.LINEAR,wrapS:n.CLAMP_TO_EDGE,wrapT:n.CLAMP_TO_EDGE}),l=new c(n),o=new a(n,{vertex:d,fragment:f,transparent:!0,depthTest:!1,depthWrite:!1,uniforms:{uTextTexture:{value:p},uResolution:{value:new Float32Array([1,1])},uPointer:{value:new Float32Array([.5,.5])},uPointerActive:{value:0},uTime:{value:0},uWarpStrength:{value:F.current.warpStrength},uWarpScale:{value:F.current.warpScale},uSpeed:{value:F.current.speed},uPointerInfluence:{value:F.current.pointerInfluence},uPointerStrength:{value:F.current.pointerStrength},uRefraction:{value:F.current.refraction},uRipple:{value:+!!F.current.ripple},uMotion:{value:+!E},uColor:{value:new Float32Array([1,1,1])}}}),u=new i(n,{geometry:l,program:o})}catch(t){console.warn(`WarpText: WebGL could not be initialized.`,t),A(!1),m?.parentNode===e&&e.removeChild(m);return}let j=()=>{S||C||t.render({scene:u})},M=()=>{let[t,n,r]=v(e,F.current.color),i=o.uniforms.uColor.value;i[0]=t,i[1]=n,i[2]=r,j()},L=async()=>{let t=++D;if(document.fonts?.ready)try{await document.fonts.ready}catch{}if(S||C||t!==D)return;let n=e.getBoundingClientRect();if(n.width<=0||n.height<=0)return;let r=Math.min(window.devicePixelRatio||1,2),i=g({container:e,width:n.width,height:n.height,dpr:r,props:F.current});p.image=i,p.needsUpdate=!0,j(),A(!0)},R=()=>{if(S||C)return;let r=e.getBoundingClientRect();r.width<=0||r.height<=0||(t.dpr=Math.min(window.devicePixelRatio||1,2),t.setSize(r.width,r.height),o.uniforms.uResolution.value[0]=n.drawingBufferWidth,o.uniforms.uResolution.value[1]=n.drawingBufferHeight,L())},z=e=>{if(E||e.pointerType===`touch`)return;let t=m.getBoundingClientRect();t.width<=0||t.height<=0||(O.tx=(e.clientX-t.left)/t.width,O.ty=1-(e.clientY-t.top)/t.height,O.activeTarget=1,H())},B=()=>{O.activeTarget=0},V=e=>{if(b=0,S||C||E||!w||!T)return;let t=(e-k)*.001,n=O.activeTarget>0?.12:.055;if(O.x+=(O.tx-O.x)*n,O.y+=(O.ty-O.y)*n,O.active+=(O.activeTarget-O.active)*.085,o.uniforms.uPointer.value[0]=O.x,o.uniforms.uPointer.value[1]=O.y,o.uniforms.uPointerActive.value=O.active,o.uniforms.uTime.value=t,j(),Math.abs(F.current.warpStrength)<1e-4&&O.activeTarget===0&&O.active<.001){O.active=0,o.uniforms.uPointerActive.value=0;return}b=requestAnimationFrame(V)},H=()=>{!S&&!C&&!E&&w&&T&&!b&&(b=requestAnimationFrame(V))},U=e=>{e.preventDefault(),C=!0,A(!1),b&&cancelAnimationFrame(b),b=0},W=()=>{T=!document.hidden,T&&H(),!T&&b&&(cancelAnimationFrame(b),b=0)},G=window.matchMedia?.(`(prefers-reduced-motion: reduce)`),K=e=>{E=e.matches,o.uniforms.uMotion.value=+!E,E?(O.active=0,O.activeTarget=0,o.uniforms.uPointerActive.value=0,o.uniforms.uTime.value=0,b&&cancelAnimationFrame(b),b=0,j()):H()},q=()=>{window.clearTimeout(x);let e=14,t=()=>{M(),--e,x=e>0?window.setTimeout(t,100):0};t()};return h=new ResizeObserver(R),h.observe(e),y=new IntersectionObserver(([e])=>{w=e.isIntersecting,w&&H(),!w&&b&&(cancelAnimationFrame(b),b=0)},{threshold:0}),y.observe(e),m.addEventListener(`pointermove`,z),m.addEventListener(`pointerleave`,B),m.addEventListener(`webglcontextlost`,U,!1),document.addEventListener(`visibilitychange`,W),window.addEventListener(`themechange`,q),G?.addEventListener(`change`,K),_(o,F.current),M(),I.current={program:o,rasterize:L,updateColor:M,requestLoop:H},R(),H(),()=>{if(S=!0,I.current=null,b&&cancelAnimationFrame(b),window.clearTimeout(x),h?.disconnect(),y?.disconnect(),m.removeEventListener(`pointermove`,z),m.removeEventListener(`pointerleave`,B),m.removeEventListener(`webglcontextlost`,U),document.removeEventListener(`visibilitychange`,W),window.removeEventListener(`themechange`,q),G?.removeEventListener(`change`,K),!C)try{p?.texture&&n.deleteTexture(p.texture),l?.remove?.(),o?.remove?.(),n.getExtension(`WEBGL_lose_context`)?.loseContext()}catch{}m.parentNode===e&&e.removeChild(m)}},[]),(0,u.jsx)(`span`,{ref:N,className:`relative block min-h-[220px] w-full overflow-hidden isolate ${j}`.trim(),style:M,role:k?void 0:`img`,"aria-label":k?void 0:e,"aria-hidden":k?`true`:void 0})};export{y as default};