import{j as t,r as d,w as J,g as X,k as Q,U as ee,d as te,P as oe,l as re,Z as ae,m as ne,n as se,f as le,G as ie,o as ce,p as ue,D as de,A as me}from"./entry.client-8szM8hWl.js";import{u as xe,l as fe}from"./LOGO-DuQ_Yo0y.js";import{g as ge,F as pe}from"./Footer-CTKIzSag.js";import{R as he,T as be,P as ye,C as H,M as ve}from"./vendor-C2xpch4n.js";import{T as we}from"./ThemeToggle-ADyZmfLT.js";const Ce=({children:n,onClick:a,className:s="",disabled:i=!1,style:r,onMouseEnter:e,onMouseLeave:m,...x})=>t.jsx("button",{onClick:a,onTouchEnd:y=>{!i&&a&&(y.preventDefault(),a())},disabled:i,className:`px-4 py-2 rounded-md transition-all duration-200 bg-blue-500 hover:bg-blue-600 text-white touch-manipulation ${i?"opacity-50 cursor-not-allowed":""} ${s}`,style:r,onMouseEnter:e,onMouseLeave:m,...x,children:n}),Te=`
attribute vec2 uv;
attribute vec2 position;

varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0, 1);
}
`,ke=`
precision highp float;

uniform float uTime;
uniform vec3 uResolution;
uniform vec2 uFocal;
uniform vec2 uRotation;
uniform float uStarSpeed;
uniform float uDensity;
uniform float uHueShift;
uniform float uSpeed;
uniform vec2 uMouse;
uniform float uGlowIntensity;
uniform float uSaturation;
uniform bool uMouseRepulsion;
uniform float uTwinkleIntensity;
uniform float uRotationSpeed;
uniform float uRepulsionStrength;
uniform float uMouseActiveFactor;
uniform float uAutoCenterRepulsion;
uniform bool uTransparent;

varying vec2 vUv;

#define NUM_LAYER 4.0
#define STAR_COLOR_CUTOFF 0.2
#define MAT45 mat2(0.7071, -0.7071, 0.7071, 0.7071)
#define PERIOD 3.0

float Hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float tri(float x) {
  return abs(fract(x) * 2.0 - 1.0);
}

float tris(float x) {
  float t = fract(x);
  return 1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0));
}

float trisn(float x) {
  float t = fract(x);
  return 2.0 * (1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0))) - 1.0;
}

vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

float Star(vec2 uv, float flare) {
  float d = length(uv);
  float m = (0.05 * uGlowIntensity) / d;
  float rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));
  m += rays * flare * uGlowIntensity;
  uv *= MAT45;
  rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));
  m += rays * 0.3 * flare * uGlowIntensity;
  m *= smoothstep(1.0, 0.2, d);
  return m;
}

vec3 StarLayer(vec2 uv) {
  vec3 col = vec3(0.0);

  vec2 gv = fract(uv) - 0.5; 
  vec2 id = floor(uv);

  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 offset = vec2(float(x), float(y));
      vec2 si = id + vec2(float(x), float(y));
      float seed = Hash21(si);
      float size = fract(seed * 345.32);
      float glossLocal = tri(uStarSpeed / (PERIOD * seed + 1.0));
      float flareSize = smoothstep(0.9, 1.0, size) * glossLocal;

      float red = smoothstep(STAR_COLOR_CUTOFF, 1.0, Hash21(si + 1.0)) + STAR_COLOR_CUTOFF;
      float blu = smoothstep(STAR_COLOR_CUTOFF, 1.0, Hash21(si + 3.0)) + STAR_COLOR_CUTOFF;
      float grn = min(red, blu) * seed;
      vec3 base = vec3(red, grn, blu);
      
      float hue = atan(base.g - base.r, base.b - base.r) / (2.0 * 3.14159) + 0.5;
      hue = fract(hue + uHueShift / 360.0);
      float sat = length(base - vec3(dot(base, vec3(0.299, 0.587, 0.114)))) * uSaturation;
      float val = max(max(base.r, base.g), base.b);
      base = hsv2rgb(vec3(hue, sat, val));

      vec2 pad = vec2(tris(seed * 34.0 + uTime * uSpeed / 10.0), tris(seed * 38.0 + uTime * uSpeed / 30.0)) - 0.5;

      float star = Star(gv - offset - pad, flareSize);
      vec3 color = base;

      float twinkle = trisn(uTime * uSpeed + seed * 6.2831) * 0.5 + 1.0;
      twinkle = mix(1.0, twinkle, uTwinkleIntensity);
      star *= twinkle;
      
      col += star * size * color;
    }
  }

  return col;
}

void main() {
  vec2 focalPx = uFocal * uResolution.xy;
  vec2 uv = (vUv * uResolution.xy - focalPx) / uResolution.y;

  vec2 mouseNorm = uMouse - vec2(0.5);
  
  if (uAutoCenterRepulsion > 0.0) {
    vec2 centerUV = vec2(0.0, 0.0);
    float centerDist = length(uv - centerUV);
    vec2 repulsion = normalize(uv - centerUV) * (uAutoCenterRepulsion / (centerDist + 0.1));
    uv += repulsion * 0.05;
  } else if (uMouseRepulsion) {
    vec2 mousePosUV = (uMouse * uResolution.xy - focalPx) / uResolution.y;
    float mouseDist = length(uv - mousePosUV);
    vec2 repulsion = normalize(uv - mousePosUV) * (uRepulsionStrength / (mouseDist + 0.1));
    uv += repulsion * 0.05 * uMouseActiveFactor;
  } else {
    vec2 mouseOffset = mouseNorm * 0.1 * uMouseActiveFactor;
    uv += mouseOffset;
  }

  float autoRotAngle = uTime * uRotationSpeed;
  mat2 autoRot = mat2(cos(autoRotAngle), -sin(autoRotAngle), sin(autoRotAngle), cos(autoRotAngle));
  uv = autoRot * uv;

  uv = mat2(uRotation.x, -uRotation.y, uRotation.y, uRotation.x) * uv;

  vec3 col = vec3(0.0);

  for (float i = 0.0; i < 1.0; i += 1.0 / NUM_LAYER) {
    float depth = fract(i + uStarSpeed * uSpeed);
    float scale = mix(20.0 * uDensity, 0.5 * uDensity, depth);
    float fade = depth * smoothstep(1.0, 0.9, depth);
    col += StarLayer(uv * scale + i * 453.32) * fade;
  }

  if (uTransparent) {
    float alpha = length(col);
    alpha = smoothstep(0.0, 0.3, alpha);
    alpha = min(alpha, 1.0);
    gl_FragColor = vec4(col, alpha);
  } else {
    gl_FragColor = vec4(col, 1.0);
  }
}
`;function Re({focal:n=[.5,.5],rotation:a=[1,0],starSpeed:s=.5,density:i=1,hueShift:r=140,disableAnimation:e=!1,speed:m=1,mouseInteraction:x=!0,glowIntensity:y=.3,saturation:o=0,mouseRepulsion:c=!0,repulsionStrength:f=2,twinkleIntensity:C=.3,rotationSpeed:g=.1,autoCenterRepulsion:B=0,transparent:k=!0,...V}){const N=d.useRef(null),j=d.useRef({x:.5,y:.5}),v=d.useRef({x:.5,y:.5}),S=d.useRef(0),E=d.useRef(0);return d.useEffect(()=>{if(!N.current)return;const p=N.current,L=new he({alpha:k,premultipliedAlpha:!1}),l=L.gl;k?(l.enable(l.BLEND),l.blendFunc(l.SRC_ALPHA,l.ONE_MINUS_SRC_ALPHA),l.clearColor(0,0,0,0)):l.clearColor(0,0,0,1);let h;function M(){L.setSize(p.offsetWidth*1,p.offsetHeight*1),h&&(h.uniforms.uResolution.value=new H(l.canvas.width,l.canvas.height,l.canvas.width/l.canvas.height))}window.addEventListener("resize",M,!1),M();const W=new be(l);h=new ye(l,{vertex:Te,fragment:ke,uniforms:{uTime:{value:0},uResolution:{value:new H(l.canvas.width,l.canvas.height,l.canvas.width/l.canvas.height)},uFocal:{value:new Float32Array(n)},uRotation:{value:new Float32Array(a)},uStarSpeed:{value:s},uDensity:{value:i},uHueShift:{value:r},uSpeed:{value:m},uMouse:{value:new Float32Array([v.current.x,v.current.y])},uGlowIntensity:{value:y},uSaturation:{value:o},uMouseRepulsion:{value:c},uTwinkleIntensity:{value:C},uRotationSpeed:{value:g},uRepulsionStrength:{value:f},uMouseActiveFactor:{value:0},uAutoCenterRepulsion:{value:B},uTransparent:{value:k}}});const $=new ve(l,{geometry:W,program:h});let w,A=!0,G=0;const K=16;function U(){A=!document.hidden,A&&!w&&(w=requestAnimationFrame(P))}document.addEventListener("visibilitychange",U);function P(b){if(!A){w=0;return}w=requestAnimationFrame(P),e||(h.uniforms.uTime.value=b*.001,h.uniforms.uStarSpeed.value=b*.001*s/10);const T=.05;v.current.x+=(j.current.x-v.current.x)*T,v.current.y+=(j.current.y-v.current.y)*T,E.current+=(S.current-E.current)*T,h.uniforms.uMouse.value[0]=v.current.x,h.uniforms.uMouse.value[1]=v.current.y,h.uniforms.uMouseActiveFactor.value=E.current,L.render({scene:$})}w=requestAnimationFrame(P),p.appendChild(l.canvas);function I(b){const T=performance.now();if(T-G<K)return;G=T;const R=p.getBoundingClientRect(),Y=(b.clientX-R.left)/R.width,Z=1-(b.clientY-R.top)/R.height;j.current={x:Y,y:Z},S.current=1}function O(){S.current=0}return x&&(p.addEventListener("mousemove",I,{passive:!0}),p.addEventListener("mouseleave",O)),()=>{var b;w&&(cancelAnimationFrame(w),w=0),document.removeEventListener("visibilitychange",U),window.removeEventListener("resize",M),x&&(p.removeEventListener("mousemove",I),p.removeEventListener("mouseleave",O)),p.contains(l.canvas)&&p.removeChild(l.canvas),(b=l.getExtension("WEBGL_lose_context"))==null||b.loseContext()}},[n,a,s,i,r,e,m,x,y,o,c,C,g,f,B,k]),t.jsx("div",{ref:N,className:"galaxy-container",...V})}let u=null;function Ne(){if(typeof window>"u")return"medium";const n=document.createElement("canvas"),a=n.getContext("webgl")||n.getContext("experimental-webgl");if(!a)return"low";const s=a.getExtension("WEBGL_debug_renderer_info");if(s){const r=a.getParameter(s.UNMASKED_RENDERER_WEBGL),e=a.getParameter(s.UNMASKED_VENDOR_WEBGL);if(r.toLowerCase().includes("intel")||r.toLowerCase().includes("integrated")||r.toLowerCase().includes("mali")||r.toLowerCase().includes("adreno")||e.toLowerCase().includes("intel"))return"low";if(r.toLowerCase().includes("nvidia")||r.toLowerCase().includes("amd")||r.toLowerCase().includes("radeon")||r.toLowerCase().includes("geforce")||r.toLowerCase().includes("rtx")||r.toLowerCase().includes("gtx"))return"high"}const i=navigator.hardwareConcurrency||4;return i>=8?"high":i>=4?"medium":"low"}function je(){if(typeof window>"u")return"medium";const n=performance.memory;if(n){const a=n.jsHeapSizeLimit/1073741824;return a>=4?"high":a>=2?"medium":"low"}return"medium"}async function Se(){return new Promise(n=>{if(typeof window>"u"){n(30);return}const a=document.createElement("canvas");a.width=400,a.height=300;const s=a.getContext("webgl");if(!s){n(30);return}let i=0;const r=performance.now(),e=200;function m(){if(!s){n(30);return}i++;const x=performance.now();if(x-r>=e){const y=i/(x-r)*1e3;n(Math.min(y,60));return}s.clear(s.COLOR_BUFFER_BIT),requestAnimationFrame(m)}requestAnimationFrame(()=>{requestAnimationFrame(m)}),setTimeout(()=>{n(i>10?50:30)},300)})}async function Ee(){if(u)return u;if(typeof window<"u"){const s=localStorage.getItem("enableGalaxy");if(s==="false")return u={isHighPerformance:!1,gpuTier:"low",shouldEnableGalaxy:!1},u;if(s==="true")return u={isHighPerformance:!0,gpuTier:"high",shouldEnableGalaxy:!0},u}const n=Ne(),a=je();if(n==="low")return u={isHighPerformance:!1,gpuTier:"low",shouldEnableGalaxy:!1},u;if("requestIdleCallback"in window&&typeof window<"u")return new Promise(s=>{requestIdleCallback(async()=>{try{const r=await Se()>=45&&(n==="high"||a==="high");u={isHighPerformance:r,gpuTier:n,shouldEnableGalaxy:r},s(u)}catch{u={isHighPerformance:n==="high",gpuTier:n,shouldEnableGalaxy:n==="high"},s(u)}},{timeout:1e3})});{const s=n==="high"||n==="medium"&&a==="high";return u={isHighPerformance:s,gpuTier:n,shouldEnableGalaxy:s},Promise.resolve(u)}}const z="https://llccj.cn",q=`${z}/img_collage`,F="产品介绍 - 在线拼图工具功能说明 - 长图拼接、九宫格拼图、图片在线裁剪",_="了解我们的免费在线图片拼接工具和图片在线裁剪工具的所有功能特性。支持上传多张图片进行自由拼接，提供拖拽移动、缩放调整、旋转角度、双击图片在线裁剪等编辑功能，支持画布比例调整（不限制比例自由切换）、磁性吸附对齐、自定义背景颜色和背景图片、自由格子排列、自动排列、高分辨率导出等。完全免费，无需注册，支持手机和电脑使用。支持长图拼接、拼长图、九宫格拼图、图片合成、图片在线裁剪、在线图片裁剪、图片裁剪工具、在线拼接等功能。",Le="拼图工具介绍,图片拼接功能,在线拼图说明,产品介绍,功能特性,拼图教程,长图拼接,拼长图,九宫格,在线拼图,在线拼接,图片裁剪,在线图片裁剪,图片在线裁剪,图片裁剪工具,在线裁剪,裁剪图片,图片编辑裁剪,高分辨率,在线图片编辑,图片合成,图片合成工具,拼图制作,图片排版,图片设计",D=`${z}/static/img/LOGO.png`;function Ue(){return[{title:F},{name:"description",content:_},{name:"keywords",content:Le},{property:"og:type",content:"website"},{property:"og:url",content:q},{property:"og:title",content:F},{property:"og:description",content:_},{property:"og:image",content:D},{property:"og:image:width",content:"1200"},{property:"og:image:height",content:"630"},{property:"og:locale",content:"zh_CN"},{property:"og:site_name",content:"拼图"},{name:"twitter:card",content:"summary_large_image"},{name:"twitter:title",content:F},{name:"twitter:description",content:_},{name:"twitter:image",content:D},{name:"author",content:"IMeL"},{name:"robots",content:"index, follow"},{name:"language",content:"zh-CN"},{name:"mobile-web-app-capable",content:"yes"},{name:"apple-mobile-web-app-capable",content:"yes"},{name:"application-name",content:"在线拼图工具"},{name:"theme-color",content:"#3b82f6"}]}function Ie(){return[{rel:"canonical",href:q}]}const Me=[{icon:ee,title:"图片上传",desc:"支持同时上传多张图片，支持JPG、PNG等常见格式。图片库中可预览、选择、删除和重新排序，轻松管理你的图片素材。",alt:"图片上传功能"},{icon:te,title:"比例调整",desc:"支持多种画布比例选择（1:1、16:9、9:16、4:3等），也可开启不限制比例模式，画布将铺满可见区域并支持滚动，自由切换适应不同需求。",alt:"比例调整功能"},{icon:oe,title:"背景设置",desc:"支持自定义背景颜色，或上传背景图片。可调整背景图片的透明度和缩放比例，打造独特的拼接风格。",alt:"背景设置功能"},{icon:re,title:"拖拽移动",desc:"自由拖拽图片到画布任意位置，实时预览拼接效果。支持鼠标和触摸操作，移动端也能流畅使用。",alt:"拖拽移动功能"},{icon:ae,title:"缩放调整",desc:"通过拖拽边缘或角落控制点，自由调整图片大小。支持等比缩放和自由缩放，精确控制每张图片的显示尺寸。",alt:"缩放调整功能"},{icon:ne,title:"旋转角度",desc:"轻松旋转图片到任意角度，支持360度自由旋转。通过旋转控制点或设置面板精确调整，打造完美的拼接角度。",alt:"旋转角度功能"},{icon:se,title:"图片裁剪",desc:"双击图片即可进入裁剪模式，自由选择裁剪区域。支持自定义裁剪框大小和位置，精确裁剪出你需要的部分。",alt:"图片裁剪功能"},{icon:le,title:"磁性吸附",desc:"智能对齐功能，拖拽图片时自动吸附到其他图片的边缘或中心。可自定义吸附距离，让拼接更加整齐美观。",alt:"磁性吸附功能"},{icon:ie,title:"自由排列",desc:"支持自由拖拽排列图片，打造个性化拼接布局。也可一键启用自动排列功能，按照网格布局自动排列所有图片，支持自定义列数（1-6列），快速生成整齐的拼接效果。",alt:"自由排列功能"},{icon:ce,title:"图片间距",desc:"可设置图片之间的间距（0-20像素），创建留白效果或紧密拼接。间距功能与磁性吸附互斥，根据需要灵活选择。",alt:"图片间距功能"},{icon:ue,title:"边框设置",desc:"支持为拼图作品添加边框装饰，可调整边框大小（0-50像素）和颜色。边框位置可选择画布边界或图片区域边界，当开启不限制比例模式时，边框自动绘制在图片区域边界。边框会随作品一起导出，适合制作相框效果或突出作品边界。",alt:"边框设置功能"},{icon:de,title:"下载选项",desc:"支持1x到8x多倍清晰度导出，最高可导出超高清作品。可选择按画布尺寸或按内容区域导出，导出格式为PNG，保留透明背景，适合打印和分享。",alt:"下载选项功能"}],Ae=["上传图片后，在图片库中选中图片添加到画布进行拼接","根据需求选择合适的画布比例（1:1、16:9、9:16、4:3等），或开启不限制比例模式自由调整","拖拽图片调整位置，使用缩放和旋转功能调整图片大小和角度","双击图片可以裁剪，使用磁性吸附功能让图片自动对齐","调整背景颜色或上传背景图片，设置透明度和缩放打造独特效果","可自由拖拽排列图片，或启用自动排列功能按照网格布局快速生成整齐的拼接效果","导出时选择合适的分辨率倍数和下载方式（按画布尺寸或按内容区域），获得最佳效果"],Oe=J(function(){const a=X(),[s,i]=d.useState(!1),{themeMode:r}=xe(),e=d.useMemo(()=>ge(r),[r]),m=d.useMemo(()=>r==="dark"?[{iconColor:"#60a5fa",iconBg:"rgba(96, 165, 250, 0.15)",textColor:e.text.primary},{iconColor:"#22d3ee",iconBg:"rgba(34, 211, 238, 0.15)",textColor:e.text.primary},{iconColor:"#818cf8",iconBg:"rgba(129, 140, 248, 0.15)",textColor:e.text.primary},{iconColor:"#a78bfa",iconBg:"rgba(167, 139, 250, 0.15)",textColor:e.text.primary},{iconColor:"#60a5fa",iconBg:"rgba(96, 165, 250, 0.15)",textColor:e.text.primary},{iconColor:"#22d3ee",iconBg:"rgba(34, 211, 238, 0.15)",textColor:e.text.primary},{iconColor:"#818cf8",iconBg:"rgba(129, 140, 248, 0.15)",textColor:e.text.primary},{iconColor:"#a78bfa",iconBg:"rgba(167, 139, 250, 0.15)",textColor:e.text.primary},{iconColor:"#60a5fa",iconBg:"rgba(96, 165, 250, 0.15)",textColor:e.text.primary},{iconColor:"#22d3ee",iconBg:"rgba(34, 211, 238, 0.15)",textColor:e.text.primary},{iconColor:"#818cf8",iconBg:"rgba(129, 140, 248, 0.15)",textColor:e.text.primary}]:[{iconColor:"#f97316",iconBg:"rgba(249, 115, 22, 0.15)",textColor:e.text.primary},{iconColor:"#f59e0b",iconBg:"rgba(245, 158, 11, 0.15)",textColor:e.text.primary},{iconColor:"#fb7185",iconBg:"rgba(251, 113, 133, 0.15)",textColor:e.text.primary},{iconColor:"#f97316",iconBg:"rgba(249, 115, 22, 0.15)",textColor:e.text.primary},{iconColor:"#f59e0b",iconBg:"rgba(245, 158, 11, 0.15)",textColor:e.text.primary},{iconColor:"#fb7185",iconBg:"rgba(251, 113, 133, 0.15)",textColor:e.text.primary},{iconColor:"#f97316",iconBg:"rgba(249, 115, 22, 0.15)",textColor:e.text.primary},{iconColor:"#f59e0b",iconBg:"rgba(245, 158, 11, 0.15)",textColor:e.text.primary},{iconColor:"#fb7185",iconBg:"rgba(251, 113, 133, 0.15)",textColor:e.text.primary},{iconColor:"#f97316",iconBg:"rgba(249, 115, 22, 0.15)",textColor:e.text.primary},{iconColor:"#f59e0b",iconBg:"rgba(245, 158, 11, 0.15)",textColor:e.text.primary}],[r,e]),[x,y]=d.useState(!1);return d.useEffect(()=>{if(typeof window>"u"||localStorage.getItem("enableGalaxy")==="false")return;const c=async()=>{try{(await Ee()).shouldEnableGalaxy&&y(!0)}catch(f){console.warn("Performance detection failed:",f)}};"requestIdleCallback"in window?requestIdleCallback(c,{timeout:2e3}):setTimeout(c,1e3)},[]),d.useEffect(()=>{let o=!1;const c=()=>{o||(window.requestAnimationFrame(()=>{i(window.scrollY>300),o=!1}),o=!0)};return window.addEventListener("scroll",c,{passive:!0}),()=>window.removeEventListener("scroll",c)},[]),t.jsxs("main",{className:"min-h-screen relative",style:{background:e.background.gradient},children:[x&&t.jsx("div",{className:"fixed inset-0 z-10 pointer-events-none",style:{width:"100vw",height:"100vh",opacity:r==="light"?0:1},children:t.jsx(Re,{mouseRepulsion:!0,mouseInteraction:!0,density:1.5,glowIntensity:.12,saturation:0,hueShift:0})}),t.jsxs("div",{className:"relative z-10 min-h-screen",children:[t.jsx(we,{}),t.jsx("header",{className:"fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4",children:t.jsxs("div",{className:"container mx-auto flex items-center justify-between gap-4",children:[t.jsxs("div",{className:"flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 backdrop-blur-md rounded-full transition-all",style:{willChange:"background-color"},onMouseEnter:o=>{o.currentTarget.style.backgroundColor=e.background.cardHover},onMouseLeave:o=>{o.currentTarget.style.backgroundColor="unset"},children:[t.jsx("img",{src:fe,alt:"logo",className:"w-5 h-5 sm:w-6 sm:h-6 cursor-pointer flex-shrink-0",onClick:()=>a("/")}),t.jsx("span",{className:"text-xs sm:text-sm font-medium whitespace-nowrap",style:{color:e.text.primary},children:"在线拼图工具"})]}),t.jsxs("div",{className:"flex items-center gap-2",children:[t.jsx("button",{onClick:()=>a("/"),onTouchEnd:o=>{o.preventDefault(),a("/")},className:"flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all touch-manipulation backdrop-blur-md",style:{backgroundColor:e.background.card,borderColor:e.border.default,borderWidth:"1px",borderStyle:"solid",color:e.text.primary,boxShadow:r==="dark"?"0 2px 4px -1px rgba(0, 0, 0, 0.2)":"0 2px 4px -1px rgba(0, 0, 0, 0.1)"},onMouseEnter:o=>{o.currentTarget.style.backgroundColor=e.background.cardHover,o.currentTarget.style.color=e.gradient.to,o.currentTarget.style.transform="scale(1.05)",o.currentTarget.style.boxShadow=r==="dark"?"0 4px 8px -2px rgba(0, 0, 0, 0.3)":"0 4px 8px -2px rgba(0, 0, 0, 0.15)"},onMouseLeave:o=>{o.currentTarget.style.backgroundColor=e.background.card,o.currentTarget.style.color=e.text.primary,o.currentTarget.style.transform="scale(1)",o.currentTarget.style.boxShadow=r==="dark"?"0 2px 4px -1px rgba(0, 0, 0, 0.2)":"0 2px 4px -1px rgba(0, 0, 0, 0.1)"},"aria-label":"开始拼图",children:t.jsx("span",{className:"text-xs sm:text-sm font-medium whitespace-nowrap",children:"开始拼图"})}),t.jsxs("button",{onClick:()=>a("/about"),onTouchEnd:o=>{o.preventDefault(),a("/about")},className:"flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all touch-manipulation backdrop-blur-md",style:{backgroundColor:e.background.card,borderColor:e.border.default,borderWidth:"1px",borderStyle:"solid",color:e.text.primary,boxShadow:r==="dark"?"0 2px 4px -1px rgba(0, 0, 0, 0.2)":"0 2px 4px -1px rgba(0, 0, 0, 0.1)"},onMouseEnter:o=>{o.currentTarget.style.backgroundColor=e.background.cardHover,o.currentTarget.style.color=e.gradient.to,o.currentTarget.style.transform="scale(1.05)",o.currentTarget.style.boxShadow=r==="dark"?"0 4px 8px -2px rgba(0, 0, 0, 0.3)":"0 4px 8px -2px rgba(0, 0, 0, 0.15)"},onMouseLeave:o=>{o.currentTarget.style.backgroundColor=e.background.card,o.currentTarget.style.color=e.text.primary,o.currentTarget.style.transform="scale(1)",o.currentTarget.style.boxShadow=r==="dark"?"0 2px 4px -1px rgba(0, 0, 0, 0.2)":"0 2px 4px -1px rgba(0, 0, 0, 0.1)"},"aria-label":"联系我",children:[t.jsx(Q,{size:16,className:"sm:w-4 sm:h-4"}),t.jsx("span",{className:"text-xs sm:text-sm font-medium whitespace-nowrap",children:"联系我"})]})]})]})}),t.jsx("section",{className:"pt-28 sm:pt-36 pb-14 sm:pb-20 px-4 min-h-[70vh] flex items-center justify-center",children:t.jsxs("div",{className:"container mx-auto max-w-4xl text-center space-y-5 sm:space-y-7",children:[t.jsxs("div",{className:"space-y-5 sm:space-y-6",children:[t.jsx("h1",{className:"text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight",style:{color:e.text.primary},children:t.jsx("span",{className:"text-transparent bg-clip-text bg-gradient-to-r",style:{backgroundImage:`linear-gradient(to right, ${e.gradient.from}, ${e.gradient.to})`},children:"免费在线拼图"})}),t.jsx("p",{className:"text-xl sm:text-2xl md:text-3xl max-w-3xl mx-auto leading-relaxed",style:{color:e.text.secondary},children:"专业图片拼接工具，拖拽拼接，一键导出高清作品"}),t.jsxs("div",{className:"flex flex-wrap items-center justify-center gap-4 sm:gap-5 text-sm sm:text-base",style:{color:e.text.tertiary},children:[t.jsxs("div",{className:"flex items-center gap-2",children:[t.jsx("span",{className:"w-2 h-2 rounded-full",style:{backgroundColor:e.status.green}}),t.jsx("span",{children:"完全免费"})]}),t.jsxs("div",{className:"flex items-center gap-2",children:[t.jsx("span",{className:"w-2 h-2 rounded-full",style:{backgroundColor:e.status.blue}}),t.jsx("span",{children:"无需注册"})]}),t.jsxs("div",{className:"flex items-center gap-2",children:[t.jsx("span",{className:"w-2 h-2 rounded-full",style:{backgroundColor:e.status.purple}}),t.jsx("span",{children:"即开即用"})]}),t.jsxs("div",{className:"flex items-center gap-2",children:[t.jsx("span",{className:"w-2 h-2 rounded-full",style:{backgroundColor:e.status.pink}}),t.jsx("span",{children:"高清导出"})]})]})]}),t.jsx("div",{className:"flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-1",children:t.jsx(Ce,{onClick:()=>a("/"),onTouchEnd:o=>{o.preventDefault(),a("/")},className:"w-full sm:w-auto px-8 sm:px-10 py-4 sm:py-5 text-base sm:text-lg rounded-full transition-all font-semibold shadow-lg hover:shadow-xl touch-manipulation",style:{backgroundColor:e.button.primary,color:e.button.primaryText},children:"立即开始拼图"})})]})}),t.jsx("section",{className:"py-12 sm:py-16 md:py-20 px-4",children:t.jsxs("div",{className:"container mx-auto max-w-7xl",children:[t.jsx("h2",{className:"text-2xl sm:text-3xl font-bold text-center mb-10 sm:mb-14",style:{color:e.text.primary},children:"核心功能"}),t.jsx("div",{className:"grid sm:grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6",children:Me.map((o,c)=>{const f=o.icon,C=m[c%m.length];return t.jsx("div",{className:"p-6 sm:p-8 rounded-2xl transition-all backdrop-blur-sm shadow-lg hover:shadow-xl",style:{backgroundColor:e.background.card,borderColor:e.border.default,borderWidth:"1px",borderStyle:"solid",willChange:"transform, box-shadow, background-color"},onMouseEnter:g=>{g.currentTarget.style.transform="translateY(-4px)",g.currentTarget.style.boxShadow="0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",g.currentTarget.style.backgroundColor=e.background.cardHover},onMouseLeave:g=>{g.currentTarget.style.transform="translateY(0)",g.currentTarget.style.boxShadow="",g.currentTarget.style.backgroundColor=e.background.card},children:t.jsxs("div",{className:"flex items-start gap-5 sm:gap-6",children:[t.jsx("div",{className:"w-16 h-16 sm:w-20 sm:h-20 rounded-xl flex items-center justify-center flex-shrink-0 border shadow-md",style:{backgroundColor:C.iconBg,borderColor:`${C.iconColor}40`,backdropFilter:"blur(10px)"},role:"img","aria-label":o.alt,children:t.jsx(f,{size:32,className:"sm:w-10 sm:h-10",style:{color:C.iconColor},"aria-hidden":"true"})}),t.jsxs("div",{className:"flex-1 min-w-0",children:[t.jsx("h3",{className:"text-xl sm:text-2xl font-bold mb-2 sm:mb-3",style:{color:C.textColor},children:o.title}),t.jsx("p",{className:"text-sm sm:text-base leading-relaxed",style:{color:e.text.secondary},children:o.desc})]})]})},c)})})]})}),t.jsx("section",{className:"py-12 sm:py-16 md:py-20 px-4",children:t.jsxs("div",{className:"container mx-auto max-w-4xl",children:[t.jsx("h2",{className:"text-2xl sm:text-3xl font-bold text-center mb-10 sm:mb-14",style:{color:e.text.primary},children:"拼图小技巧"}),t.jsx("div",{className:"space-y-4 sm:space-y-5",children:Ae.map((o,c)=>t.jsxs("div",{className:"flex items-start gap-4 sm:gap-5 p-5 sm:p-6 backdrop-blur-sm rounded-xl border transition-all",style:{backgroundColor:e.background.card,borderColor:e.border.default,willChange:"background-color"},onMouseEnter:f=>{f.currentTarget.style.backgroundColor=e.background.cardHover},onMouseLeave:f=>{f.currentTarget.style.backgroundColor=e.background.card},children:[t.jsx("div",{className:"w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br rounded-full flex items-center justify-center font-bold flex-shrink-0 border text-sm sm:text-base",style:{backgroundImage:`linear-gradient(to bottom right, ${e.background.iconNumber}, ${e.background.iconNumberTo})`,borderColor:e.border.strong,color:e.text.primary},children:c+1}),t.jsx("p",{className:"flex-1 text-base sm:text-lg leading-relaxed",style:{color:e.text.secondary},children:o})]},c))})]})}),s&&t.jsx("button",{onClick:()=>window.scrollTo({top:0,behavior:"smooth"}),className:"fixed bottom-6 right-6 sm:bottom-8 sm:right-8 w-12 h-12 rounded-full border backdrop-blur-sm transition-all flex items-center justify-center z-50 shadow-lg hover:shadow-xl",style:{backgroundColor:e.background.card,borderColor:e.border.strong,color:e.text.primary},onMouseEnter:o=>{o.currentTarget.style.backgroundColor=e.background.cardHover},onMouseLeave:o=>{o.currentTarget.style.backgroundColor=e.background.card},"aria-label":"返回顶部",children:t.jsx(me,{size:20,className:"sm:w-6 sm:h-6"})}),t.jsx(pe,{})]})]})});export{Oe as default,Ie as links,Ue as meta};
