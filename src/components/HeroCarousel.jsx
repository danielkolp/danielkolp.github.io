import { useEffect, useRef } from 'react'

// The same cylindrical surface, lens, plate proportions and motion as the
// original ribbon, projected and textured using Canvas 2D on every device.
// There is no graphics capability check, second layout or WebGL context.
const VIEW_H = 2.5
const FOV = 32
const PLATE_RATIO = 2.1
const PLATE_FILL = 0.66
const GAP_RATIO = 0.014
const FREQ = 1.55
const AMP = 0.1
const Z_AMP = 0.32
const TWIST = 1
const CURVE = 0.42
const PHASE = Math.PI / 2 + 0.55
const DRIFT = -0.062
const PAGE_PARALLAX = 0.0012
const RIBBON_DROP = 0.105
const CAMERA_Z = VIEW_H / 2 / Math.tan(FOV * Math.PI / 360)
const TEX_W = 768
const TEX_H = Math.round(TEX_W / PLATE_RATIO)
const TEX_PAD = 0.06
const GRID_X = 10
const GRID_Y = 7
const mod = (x, n) => ((x % n) + n) % n

// Cache decoded marks, including when returning from a case study.
const decoded = new Map()
function loadImage(src) {
  if (!decoded.has(src)) {
    decoded.set(src, new Promise(resolve => {
      const image = new Image()
      image.decoding = 'async'
      image.onload = () => resolve(image)
      image.onerror = () => resolve(null)
      image.src = src
    }))
  }
  return decoded.get(src)
}

function tokens() {
  const style = getComputedStyle(document.documentElement)
  const rgb = name => 'rgb(' + style.getPropertyValue(name).trim().split(/\s+/).join(',') + ')'
  return { ground: rgb('--reel-plate'), edge: rgb('--reel-edge'), accent: rgb('--color-accent') }
}

function paintPlate(texture, image, palette) {
  const ctx = texture.getContext('2d')
  ctx.fillStyle = palette.ground
  ctx.fillRect(0, 0, TEX_W, TEX_H)
  if (!image?.naturalWidth) return
  const scale = Math.min(TEX_W * (1 - 2 * TEX_PAD) / image.naturalWidth, TEX_H * (1 - 2 * TEX_PAD) / image.naturalHeight)
  const dw = image.naturalWidth * scale
  const dh = image.naturalHeight * scale
  ctx.drawImage(image, (TEX_W - dw) / 2, (TEX_H - dh) / 2, dw, dh)
}

// Project neighbouring texture cells onto locally affine tiles. Cropping each
// draw to just its source tile, instead of drawing and clipping the entire
// texture several hundred times, keeps the ribbon light enough for phones.
// The continuous outline clips the small overlapping tile edges.
function drawTile(ctx, texture, u, v, du, dv, a, b, c, d, dpr) {
  const ax=((b.x-a.x)+(c.x-d.x))/(2*du), ay=((b.y-a.y)+(c.y-d.y))/(2*du)
  const bx=((d.x-a.x)+(c.x-b.x))/(2*dv), by=((d.y-a.y)+(c.y-b.y))/(2*dv)
  const cx=(a.x+b.x+c.x+d.x)/4-ax*du/2-bx*dv/2
  const cy=(a.y+b.y+c.y+d.y)/4-ay*du/2-by*dv/2
  ctx.setTransform(ax*dpr,ay*dpr,bx*dpr,by*dpr,cx*dpr,cy*dpr)
  // Edge overlap is measured in source texels and clipped to the paper.
  const left=Math.min(2,u),top=Math.min(2,v)
  const right=Math.min(2,TEX_W-u-du),bottom=Math.min(2,TEX_H-v-dv)
  const sw=du+left+right,sh=dv+top+bottom
  ctx.drawImage(texture,u-left,v-top,sw,sh,-left,-top,sw,sh)
}

export default function HeroCarousel({ items, onActiveChange, onSelect }) {
  const hostRef = useRef(null)
  const canvasRef = useRef(null)
  const callbacks = useRef({ onActiveChange, onSelect })

  useEffect(() => { callbacks.current = { onActiveChange, onSelect } }, [onActiveChange,onSelect])

  useEffect(() => {
    const host=hostRef.current,canvas=canvasRef.current
    const ctx=canvas?.getContext('2d',{alpha:true})
    if (!host || !ctx || !items.length) return
    let disposed=false, raf=0, themeTimer=0, last=0, w=0,h=0,dpr=1,plateW=1,plateH=1,pitch=1,runLength=items.length
    let onScreen=true, reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let scroll=0,velocity=0,active=-1,pointer=null,dragging=false,travel=0,lastY=0
    let tiltX=0,tiltY=0,targetX=0,targetY=0,hover=0,hoverTarget=0
    let palette=tokens()
    const artwork=items.map(item=>{
      const texture=document.createElement('canvas')
      texture.width=TEX_W;texture.height=TEX_H
      paintPlate(texture,null,palette)
      const entry={texture,image:null}
      loadImage(item.image).then(image=>{
        if(disposed)return
        entry.image=image
        paintPlate(texture,image,palette)
        requestFrame()
      })
      return entry
    })
    const project=(x,t)=>{
      const phase=t*FREQ+PHASE
      const theta=TWIST*Math.cos(phase),alpha=theta+CURVE*x
      const worldX=(VIEW_H*w/h)*AMP*Math.sin(phase)+(Math.sin(alpha)-Math.sin(theta))/CURVE
      const worldZ=-Z_AMP*Math.cos(phase)**2+(Math.cos(theta)-Math.cos(alpha))/CURVE
      // Same small pointer-driven scene rotations as the previous renderer.
      const cy=Math.cos(tiltX),sy=Math.sin(tiltX),cx=Math.cos(tiltY),sx=Math.sin(tiltY)
      const rx=worldX*cy+worldZ*sy
      const rz=-worldX*sy+worldZ*cy
      const ry=t*cx-rz*sx-RIBBON_DROP
      const z=t*sx+rz*cx
      const scale=h/VIEW_H*CAMERA_Z/(CAMERA_Z-z)
      return {x:w/2+rx*scale,y:h/2-ry*scale,z}
    }
    function drawPlate(item, t, highlight) {
      const gx=w<450?7:GRID_X,gy=w<450?6:GRID_Y
      const mesh=Array.from({length:gy+1},(_,j)=>Array.from({length:gx+1},(_,i)=>{
        return project((i/gx-.5)*plateW,t+(.5-j/gy)*plateH)
      }))
      const trace=()=>{
        ctx.beginPath();ctx.moveTo(mesh[0][0].x,mesh[0][0].y)
        for(let i=1;i<=gx;i++)ctx.lineTo(mesh[0][i].x,mesh[0][i].y)
        for(let j=1;j<=gy;j++)ctx.lineTo(mesh[j][gx].x,mesh[j][gx].y)
        for(let i=gx-1;i>=0;i--)ctx.lineTo(mesh[gy][i].x,mesh[gy][i].y)
        for(let j=gy-1;j>0;j--)ctx.lineTo(mesh[j][0].x,mesh[j][0].y)
        ctx.closePath()
      }
      ctx.save();trace();ctx.clip()
      ctx.fillStyle=palette.ground;ctx.fillRect(0,0,w,h)
      for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){
        const u=i*TEX_W/gx,v=j*TEX_H/gy,du=TEX_W/gx,dv=TEX_H/gy
        drawTile(ctx,item.texture,u,v,du,dv,mesh[j][i],mesh[j][i+1],mesh[j+1][i+1],mesh[j+1][i],dpr)
      }
      ctx.setTransform(dpr,0,0,dpr,0,0)
      // Warm, subtle sheen on the turned parts of the same paper surface.
      const lean=Math.abs(Math.cos(t*FREQ+PHASE))
      ctx.fillStyle='rgba(145,111,65,'+(lean*.045)+')'
      ctx.fillRect(0,0,w,h)
      ctx.restore()
      trace();ctx.strokeStyle=highlight?palette.accent:palette.edge;ctx.lineWidth=0.75;ctx.stroke()
    }
    function frame(now){
      raf=0
      if(disposed||!onScreen||document.hidden||!w||!h)return
      const dt=last?Math.min((now-last)/1000,.05):1/60
      last=now
      hover+=(hoverTarget-hover)*Math.min(dt*7,1)
      tiltX+=(targetX-tiltX)*Math.min(dt*4.5,1)
      tiltY+=(targetY-tiltY)*Math.min(dt*4.5,1)
      if(!reduce&&!dragging){
        scroll+=DRIFT*(1-hover)*dt+velocity*dt
        velocity*=.9**(dt*60)
        if(Math.abs(velocity)<.0004)velocity=0
      }
      const progress=scroll+(reduce?0:window.scrollY*PAGE_PARALLAX)
      const visible=[]
      for(let i=0;i<items.length*2;i++){
        const t=mod(i*pitch-progress+runLength/2,runLength)-runLength/2
        if(Math.abs(t)>VIEW_H/2+plateH*.65)continue
        const center=project(0,t)
        const score=pointer?Math.hypot((center.x-pointer.x)*.85,center.y-pointer.y):Math.abs(t-RIBBON_DROP)*h/VIEW_H
        visible.push({index:i%items.length,t,center,score})
      }
      const nearest=visible.reduce((best,p)=>!best||p.score<best.score?p:best,null)
      if(nearest&&active!==nearest.index){active=nearest.index;callbacks.current.onActiveChange?.(active)}
      visible.sort((a,b)=>a.center.z-b.center.z)
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h)
      visible.forEach(p=>drawPlate(artwork[p.index],p.t,p===nearest&&hover>.1))
      // The fade is fixed in camera space; successive plates flow through it.
      ctx.save();ctx.globalCompositeOperation='destination-in'
      const mask=ctx.createLinearGradient(0,0,0,h)
      mask.addColorStop(0,'transparent');mask.addColorStop(.065,'transparent');mask.addColorStop(.25,'white');mask.addColorStop(.76,'white');mask.addColorStop(.91,'transparent');mask.addColorStop(1,'transparent')
      ctx.fillStyle=mask;ctx.fillRect(0,0,w,h);ctx.restore()
      if(!reduce||dragging||Math.abs(hover-hoverTarget)>.01)requestFrame()
    }
    function requestFrame(){if(!disposed&&onScreen&&!document.hidden&&!raf)raf=requestAnimationFrame(frame)}
    function resize(){
      const rect=host.getBoundingClientRect()
      if(!rect.width||!rect.height)return
      w=rect.width;h=rect.height;dpr=Math.min(devicePixelRatio||1,1.5)
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
      plateW=VIEW_H*w/h*PLATE_FILL;plateH=plateW/PLATE_RATIO
      pitch=plateH*(1+GAP_RATIO);runLength=pitch*items.length*2
      requestFrame()
    }
    const coords=e=>{const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
    const pointerMove=e=>{
      pointer=coords(e)
      if(dragging){const delta=(e.clientY-lastY)/h*VIEW_H;lastY=e.clientY;travel+=Math.abs(delta);scroll+=delta;velocity=delta*14}
      requestFrame()
    }
    const pointerDown=e=>{if(e.button!==0)return;dragging=true;travel=0;lastY=e.clientY;velocity=0;pointer=coords(e);hoverTarget=1;host.dataset.dragging='true';canvas.setPointerCapture?.(e.pointerId);requestFrame()}
    const pointerUp=e=>{if(!dragging)return;dragging=false;delete host.dataset.dragging;if(canvas.hasPointerCapture?.(e.pointerId))canvas.releasePointerCapture(e.pointerId);if(travel<.03&&active>=0&&e.type==='pointerup')callbacks.current.onSelect?.(active);if(e.pointerType!=='mouse'){hoverTarget=0;pointer=null}requestFrame()}
    const enter=()=>{hoverTarget=1;requestFrame()}
    const leave=()=>{pointer=null;hoverTarget=0;requestFrame()}
    const tilt=e=>{if(reduce||e.pointerType!=='mouse')return;targetX=(e.clientX/innerWidth*2-1)*.1;targetY=(e.clientY/innerHeight*2-1)*.07;requestFrame()}
    const key=e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();scroll+=(e.key==='ArrowUp'?1:-1)*pitch;velocity=0;pointer=null;requestFrame()}else if(e.key==='Enter'&&active>=0){e.preventDefault();callbacks.current.onSelect?.(active)}}
    const repaint=()=>{palette=tokens();artwork.forEach(a=>paintPlate(a.texture,a.image,palette));requestFrame()}
    const theme=()=>{repaint();clearTimeout(themeTimer);themeTimer=setTimeout(repaint,700)}
    const media=window.matchMedia('(prefers-reduced-motion: reduce)')
    const motion=e=>{reduce=e.matches;if(reduce){velocity=0;targetX=targetY=tiltX=tiltY=0}requestFrame()}
    const ro=typeof ResizeObserver==='function'?new ResizeObserver(resize):null
    ro?.observe(host)
    const io=typeof IntersectionObserver==='function'?new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;last=0;if(onScreen)requestFrame();else if(raf){cancelAnimationFrame(raf);raf=0}}):null
    io?.observe(host)
    const events=[[canvas,'pointermove',pointerMove],[canvas,'pointerdown',pointerDown],[canvas,'pointerup',pointerUp],[canvas,'pointercancel',pointerUp],[canvas,'pointerenter',enter],[canvas,'pointerleave',leave],[host,'keydown',key],[window,'pointermove',tilt],[window,'resize',resize],[window,'scroll',requestFrame],[window,'themechange',theme],[document,'visibilitychange',requestFrame]]
    events.forEach(([target,name,handler])=>target.addEventListener(name,handler))
    if(media.addEventListener)media.addEventListener('change',motion);else media.addListener?.(motion)
    resize()
    return()=>{disposed=true;clearTimeout(themeTimer);if(raf)cancelAnimationFrame(raf);ro?.disconnect();io?.disconnect();events.forEach(([target,name,handler])=>target.removeEventListener(name,handler));if(media.removeEventListener)media.removeEventListener('change',motion);else media.removeListener?.(motion)}
  }, [items])

  return <div ref={hostRef} className="hero-reel__stage" tabIndex={0} role="group" aria-label="Project ribbon. Drag vertically or use arrow keys; press Enter to open the highlighted project."><canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block h-full w-full" /></div>
}
