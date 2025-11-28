import{j as t,r as f,w as J,g as X,U as Q,d as ee,P as te,l as oe,Z as re,m as ae,n as ne,f as se,G as le,o as ie,p as ce,D as ue,q as de,A as me}from"./entry.client-n3K9EBa8.js";import{l as fe}from"./LOGO-RFpwZd5x.js";import{R as ge,T as xe,P as pe,C as O,M as he}from"./vendor-C2xpch4n.js";import{u as be}from"./ThemeContext-CXTEd_uT.js";import{T as ye}from"./ThemeToggle-C_LNrGXb.js";const ve=({children:o,onClick:n,className:a="",disabled:c=!1,style:r,onMouseEnter:e,onMouseLeave:l,...u})=>t.jsx("button",{onClick:n,onTouchEnd:y=>{!c&&n&&(y.preventDefault(),n())},disabled:c,className:`px-4 py-2 rounded-md transition-all duration-200 bg-blue-500 hover:bg-blue-600 text-white touch-manipulation ${c?"opacity-50 cursor-not-allowed":""} ${a}`,style:r,onMouseEnter:e,onMouseLeave:l,...u,children:o}),we={background:{gradient:"#1a0a0a",card:"rgba(255, 255, 255, 0.10)",cardHover:"rgba(255, 255, 255, 0.15)",icon:"rgba(251, 146, 60, 0.30)",iconTo:"rgba(245, 158, 11, 0.30)",iconNumber:"rgba(251, 146, 60, 0.40)",iconNumberTo:"rgba(245, 158, 11, 0.40)"},text:{primary:"#fff7ed",secondary:"rgba(255, 247, 237, 0.95)",tertiary:"rgba(254, 243, 199, 0.90)",muted:"rgba(253, 230, 138, 0.80)"},border:{default:"rgba(255, 255, 255, 0.15)",hover:"rgba(255, 255, 255, 0.25)",strong:"rgba(251, 146, 60, 0.40)"},button:{primary:"#f97316",primaryText:"#ffffff",secondary:"rgba(255, 255, 255, 0.10)",secondaryHover:"rgba(255, 255, 255, 0.15)",secondaryText:"#fff7ed",secondaryBorder:"rgba(251, 146, 60, 0.50)"},gradient:{from:"#fb923c",to:"#fbbf24"},status:{green:"#34d399",blue:"#60a5fa",purple:"#f472b6",pink:"#fb7185"},rays:{color:"#fbbf24",opacity:1}},Ce={background:{gradient:"#fffbf5",card:"rgba(255, 255, 255, 0.95)",cardHover:"rgba(255, 255, 255, 1)",icon:"rgba(251, 146, 60, 0.20)",iconTo:"rgba(245, 158, 11, 0.20)",iconNumber:"rgba(251, 146, 60, 0.25)",iconNumberTo:"rgba(245, 158, 11, 0.25)"},text:{primary:"#7c2d12",secondary:"rgba(124, 45, 18, 0.90)",tertiary:"rgba(154, 52, 18, 0.85)",muted:"rgba(194, 65, 12, 0.75)"},border:{default:"rgba(251, 146, 60, 0.20)",hover:"rgba(251, 146, 60, 0.30)",strong:"rgba(251, 146, 60, 0.35)"},button:{primary:"#f97316",primaryText:"#ffffff",secondary:"rgba(255, 255, 255, 0.95)",secondaryHover:"rgba(255, 255, 255, 1)",secondaryText:"#7c2d12",secondaryBorder:"rgba(251, 146, 60, 0.40)"},gradient:{from:"#f97316",to:"#f59e0b"},status:{green:"#10b981",blue:"#3b82f6",purple:"#f472b6",pink:"#fb7185"},rays:{color:"#f59e0b",opacity:.85}},Te=o=>o==="dark"?we:Ce,Ne=`
attribute vec2 uv;
attribute vec2 position;

varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0, 1);
}
`,je=`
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
`;function ke({focal:o=[.5,.5],rotation:n=[1,0],starSpeed:a=.5,density:c=1,hueShift:r=140,disableAnimation:e=!1,speed:l=1,mouseInteraction:u=!0,glowIntensity:y=.3,saturation:s=0,mouseRepulsion:d=!0,repulsionStrength:g=2,twinkleIntensity:C=.3,rotationSpeed:x=.1,autoCenterRepulsion:B=0,transparent:N=!0,...V}){const k=f.useRef(null),R=f.useRef({x:.5,y:.5}),v=f.useRef({x:.5,y:.5}),E=f.useRef(0),S=f.useRef(0);return f.useEffect(()=>{if(!k.current)return;const p=k.current,L=new ge({alpha:N,premultipliedAlpha:!1}),i=L.gl;N?(i.enable(i.BLEND),i.blendFunc(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA),i.clearColor(0,0,0,0)):i.clearColor(0,0,0,1);let h;function M(){L.setSize(p.offsetWidth*1,p.offsetHeight*1),h&&(h.uniforms.uResolution.value=new O(i.canvas.width,i.canvas.height,i.canvas.width/i.canvas.height))}window.addEventListener("resize",M,!1),M();const $=new xe(i);h=new pe(i,{vertex:Ne,fragment:je,uniforms:{uTime:{value:0},uResolution:{value:new O(i.canvas.width,i.canvas.height,i.canvas.width/i.canvas.height)},uFocal:{value:new Float32Array(o)},uRotation:{value:new Float32Array(n)},uStarSpeed:{value:a},uDensity:{value:c},uHueShift:{value:r},uSpeed:{value:l},uMouse:{value:new Float32Array([v.current.x,v.current.y])},uGlowIntensity:{value:y},uSaturation:{value:s},uMouseRepulsion:{value:d},uTwinkleIntensity:{value:C},uRotationSpeed:{value:x},uRepulsionStrength:{value:g},uMouseActiveFactor:{value:0},uAutoCenterRepulsion:{value:B},uTransparent:{value:N}}});const Y=new he(i,{geometry:$,program:h});let w,A=!0,G=0;const K=16;function I(){A=!document.hidden,A&&!w&&(w=requestAnimationFrame(P))}document.addEventListener("visibilitychange",I);function P(b){if(!A){w=0;return}w=requestAnimationFrame(P),e||(h.uniforms.uTime.value=b*.001,h.uniforms.uStarSpeed.value=b*.001*a/10);const T=.05;v.current.x+=(R.current.x-v.current.x)*T,v.current.y+=(R.current.y-v.current.y)*T,S.current+=(E.current-S.current)*T,h.uniforms.uMouse.value[0]=v.current.x,h.uniforms.uMouse.value[1]=v.current.y,h.uniforms.uMouseActiveFactor.value=S.current,L.render({scene:Y})}w=requestAnimationFrame(P),p.appendChild(i.canvas);function U(b){const T=performance.now();if(T-G<K)return;G=T;const j=p.getBoundingClientRect(),W=(b.clientX-j.left)/j.width,Z=1-(b.clientY-j.top)/j.height;R.current={x:W,y:Z},E.current=1}function H(){E.current=0}return u&&(p.addEventListener("mousemove",U,{passive:!0}),p.addEventListener("mouseleave",H)),()=>{var b;w&&(cancelAnimationFrame(w),w=0),document.removeEventListener("visibilitychange",I),window.removeEventListener("resize",M),u&&(p.removeEventListener("mousemove",U),p.removeEventListener("mouseleave",H)),p.contains(i.canvas)&&p.removeChild(i.canvas),(b=i.getExtension("WEBGL_lose_context"))==null||b.loseContext()}},[o,n,a,c,r,e,l,u,y,s,d,C,x,g,B,N]),t.jsx("div",{ref:k,className:"galaxy-container",...V})}function Re(){const o=new Date().getFullYear(),[n,a]=f.useState("light");return f.useEffect(()=>{if(typeof window<"u"){const c=()=>{const l=localStorage.getItem("themeMode");a(l==="dark"||l==="light"?l:"light")};c();const r=l=>{var u;(u=l.detail)!=null&&u.themeMode?a(l.detail.themeMode):c()};window.addEventListener("themeChange",r);const e=l=>{l.key==="themeMode"&&l.newValue&&a(l.newValue)};return window.addEventListener("storage",e),()=>{window.removeEventListener("themeChange",r),window.removeEventListener("storage",e)}}},[]),t.jsx("footer",{className:"w-full mt-auto transition-colors",children:t.jsxs("div",{className:"flex flex-col items-center py-2",children:[t.jsxs("div",{className:"flex flex-row flex-nowrap gap-2 text-sm/6",style:{color:n==="dark"?"rgba(253, 230, 138, 0.80)":"rgba(194, 65, 12, 0.75)"},children:[t.jsxs("span",{children:["Copyright © ",o," "]}),t.jsx("a",{className:"hover:underline hover:text-orange-600 dark:hover:text-orange-400 transition-colors",style:{color:"inherit"},children:"IMeL"}),t.jsx("span",{className:"max-sm:hidden",children:"版权所有"})]}),t.jsxs("span",{className:"text-sm",style:{color:n==="dark"?"rgba(253, 230, 138, 0.80)":"rgba(194, 65, 12, 0.75)"},children:[" ",t.jsx("a",{target:"_blank",rel:"noopener noreferrer",href:"https://beian.miit.gov.cn/",children:"粤ICP备2025381904号-1"})]})]})})}let m=null;function Ee(){if(typeof window>"u")return"medium";const o=document.createElement("canvas"),n=o.getContext("webgl")||o.getContext("experimental-webgl");if(!n)return"low";const a=n.getExtension("WEBGL_debug_renderer_info");if(a){const r=n.getParameter(a.UNMASKED_RENDERER_WEBGL),e=n.getParameter(a.UNMASKED_VENDOR_WEBGL);if(r.toLowerCase().includes("intel")||r.toLowerCase().includes("integrated")||r.toLowerCase().includes("mali")||r.toLowerCase().includes("adreno")||e.toLowerCase().includes("intel"))return"low";if(r.toLowerCase().includes("nvidia")||r.toLowerCase().includes("amd")||r.toLowerCase().includes("radeon")||r.toLowerCase().includes("geforce")||r.toLowerCase().includes("rtx")||r.toLowerCase().includes("gtx"))return"high"}const c=navigator.hardwareConcurrency||4;return c>=8?"high":c>=4?"medium":"low"}function Se(){if(typeof window>"u")return"medium";const o=performance.memory;if(o){const n=o.jsHeapSizeLimit/1073741824;return n>=4?"high":n>=2?"medium":"low"}return"medium"}async function Le(){return new Promise(o=>{if(typeof window>"u"){o(30);return}const n=document.createElement("canvas");n.width=400,n.height=300;const a=n.getContext("webgl");if(!a){o(30);return}let c=0;const r=performance.now(),e=200;function l(){if(!a){o(30);return}c++;const u=performance.now();if(u-r>=e){const y=c/(u-r)*1e3;o(Math.min(y,60));return}a.clear(a.COLOR_BUFFER_BIT),requestAnimationFrame(l)}requestAnimationFrame(()=>{requestAnimationFrame(l)}),setTimeout(()=>{o(c>10?50:30)},300)})}async function Me(){if(m)return m;if(typeof window<"u"){const a=localStorage.getItem("enableGalaxy");if(a==="false")return m={isHighPerformance:!1,gpuTier:"low",shouldEnableGalaxy:!1},m;if(a==="true")return m={isHighPerformance:!0,gpuTier:"high",shouldEnableGalaxy:!0},m}const o=Ee(),n=Se();if(o==="low")return m={isHighPerformance:!1,gpuTier:"low",shouldEnableGalaxy:!1},m;if("requestIdleCallback"in window&&typeof window<"u")return new Promise(a=>{requestIdleCallback(async()=>{try{const r=await Le()>=45&&(o==="high"||n==="high");m={isHighPerformance:r,gpuTier:o,shouldEnableGalaxy:r},a(m)}catch{m={isHighPerformance:o==="high",gpuTier:o,shouldEnableGalaxy:o==="high"},a(m)}},{timeout:1e3})});{const a=o==="high"||o==="medium"&&n==="high";return m={isHighPerformance:a,gpuTier:o,shouldEnableGalaxy:a},Promise.resolve(m)}}const z="https://llccj.cn",q=`${z}/img_collage`,F="产品介绍 - 在线拼图工具功能说明 - 长图拼接、九宫格拼图、图片在线裁剪",_="了解我们的免费在线图片拼接工具和图片在线裁剪工具的所有功能特性。支持上传多张图片进行自由拼接，提供拖拽移动、缩放调整、旋转角度、双击图片在线裁剪等编辑功能，支持画布比例调整（不限制比例自由切换）、磁性吸附对齐、自定义背景颜色和背景图片、自由格子排列、自动排列、高分辨率导出等。完全免费，无需注册，支持手机和电脑使用。支持长图拼接、拼长图、九宫格拼图、图片合成、图片在线裁剪、在线图片裁剪、图片裁剪工具、在线拼接等功能。",Ae="拼图工具介绍,图片拼接功能,在线拼图说明,产品介绍,功能特性,拼图教程,长图拼接,拼长图,九宫格,在线拼图,在线拼接,图片裁剪,在线图片裁剪,图片在线裁剪,图片裁剪工具,在线裁剪,裁剪图片,图片编辑裁剪,高分辨率,在线图片编辑,图片合成,图片合成工具,拼图制作,图片排版,图片设计",D=`${z}/static/img/LOGO.png`;function He(){return[{title:F},{name:"description",content:_},{name:"keywords",content:Ae},{property:"og:type",content:"website"},{property:"og:url",content:q},{property:"og:title",content:F},{property:"og:description",content:_},{property:"og:image",content:D},{property:"og:image:width",content:"1200"},{property:"og:image:height",content:"630"},{property:"og:locale",content:"zh_CN"},{property:"og:site_name",content:"拼图"},{name:"twitter:card",content:"summary_large_image"},{name:"twitter:title",content:F},{name:"twitter:description",content:_},{name:"twitter:image",content:D},{name:"author",content:"IMeL"},{name:"robots",content:"index, follow"},{name:"language",content:"zh-CN"},{name:"mobile-web-app-capable",content:"yes"},{name:"apple-mobile-web-app-capable",content:"yes"},{name:"application-name",content:"在线拼图工具"},{name:"theme-color",content:"#3b82f6"}]}function Oe(){return[{rel:"canonical",href:q}]}const Pe=[{icon:Q,title:"图片上传",desc:"支持同时上传多张图片，支持JPG、PNG等常见格式。图片库中可预览、选择、删除和重新排序，轻松管理你的图片素材。",alt:"图片上传功能"},{icon:ee,title:"比例调整",desc:"支持多种画布比例选择（1:1、16:9、9:16、4:3等），也可开启不限制比例模式，画布将铺满可见区域并支持滚动，自由切换适应不同需求。",alt:"比例调整功能"},{icon:te,title:"背景设置",desc:"支持自定义背景颜色，或上传背景图片。可调整背景图片的透明度和缩放比例，打造独特的拼接风格。",alt:"背景设置功能"},{icon:oe,title:"拖拽移动",desc:"自由拖拽图片到画布任意位置，实时预览拼接效果。支持鼠标和触摸操作，移动端也能流畅使用。",alt:"拖拽移动功能"},{icon:re,title:"缩放调整",desc:"通过拖拽边缘或角落控制点，自由调整图片大小。支持等比缩放和自由缩放，精确控制每张图片的显示尺寸。",alt:"缩放调整功能"},{icon:ae,title:"旋转角度",desc:"轻松旋转图片到任意角度，支持360度自由旋转。通过旋转控制点或设置面板精确调整，打造完美的拼接角度。",alt:"旋转角度功能"},{icon:ne,title:"图片裁剪",desc:"双击图片即可进入裁剪模式，自由选择裁剪区域。支持自定义裁剪框大小和位置，精确裁剪出你需要的部分。",alt:"图片裁剪功能"},{icon:se,title:"磁性吸附",desc:"智能对齐功能，拖拽图片时自动吸附到其他图片的边缘或中心。可自定义吸附距离，让拼接更加整齐美观。",alt:"磁性吸附功能"},{icon:le,title:"自由排列",desc:"支持自由拖拽排列图片，打造个性化拼接布局。也可一键启用自动排列功能，按照网格布局自动排列所有图片，支持自定义列数（1-6列），快速生成整齐的拼接效果。",alt:"自由排列功能"},{icon:ie,title:"图片间距",desc:"可设置图片之间的间距（0-20像素），创建留白效果或紧密拼接。间距功能与磁性吸附互斥，根据需要灵活选择。",alt:"图片间距功能"},{icon:ce,title:"边框设置",desc:"支持为拼图作品添加边框装饰，可调整边框大小（0-50像素）和颜色。边框位置可选择画布边界或图片区域边界，当开启不限制比例模式时，边框自动绘制在图片区域边界。边框会随作品一起导出，适合制作相框效果或突出作品边界。",alt:"边框设置功能"},{icon:ue,title:"下载选项",desc:"支持1x到8x多倍清晰度导出，最高可导出超高清作品。可选择按画布尺寸或按内容区域导出，导出格式为PNG，保留透明背景，适合打印和分享。",alt:"下载选项功能"}],Fe=["上传图片后，在图片库中选中图片添加到画布进行拼接","根据需求选择合适的画布比例（1:1、16:9、9:16、4:3等），或开启不限制比例模式自由调整","拖拽图片调整位置，使用缩放和旋转功能调整图片大小和角度","双击图片可以裁剪，使用磁性吸附功能让图片自动对齐","调整背景颜色或上传背景图片，设置透明度和缩放打造独特效果","可自由拖拽排列图片，或启用自动排列功能按照网格布局快速生成整齐的拼接效果","导出时选择合适的分辨率倍数和下载方式（按画布尺寸或按内容区域），获得最佳效果"],De=J(function(){const n=X(),[a,c]=f.useState(!1),{themeMode:r}=be(),e=f.useMemo(()=>Te(r),[r]),l=f.useMemo(()=>r==="dark"?[{iconColor:"#60a5fa",iconBg:"rgba(96, 165, 250, 0.15)",textColor:e.text.primary},{iconColor:"#22d3ee",iconBg:"rgba(34, 211, 238, 0.15)",textColor:e.text.primary},{iconColor:"#818cf8",iconBg:"rgba(129, 140, 248, 0.15)",textColor:e.text.primary},{iconColor:"#a78bfa",iconBg:"rgba(167, 139, 250, 0.15)",textColor:e.text.primary},{iconColor:"#60a5fa",iconBg:"rgba(96, 165, 250, 0.15)",textColor:e.text.primary},{iconColor:"#22d3ee",iconBg:"rgba(34, 211, 238, 0.15)",textColor:e.text.primary},{iconColor:"#818cf8",iconBg:"rgba(129, 140, 248, 0.15)",textColor:e.text.primary},{iconColor:"#a78bfa",iconBg:"rgba(167, 139, 250, 0.15)",textColor:e.text.primary},{iconColor:"#60a5fa",iconBg:"rgba(96, 165, 250, 0.15)",textColor:e.text.primary},{iconColor:"#22d3ee",iconBg:"rgba(34, 211, 238, 0.15)",textColor:e.text.primary},{iconColor:"#818cf8",iconBg:"rgba(129, 140, 248, 0.15)",textColor:e.text.primary}]:[{iconColor:"#f97316",iconBg:"rgba(249, 115, 22, 0.15)",textColor:e.text.primary},{iconColor:"#f59e0b",iconBg:"rgba(245, 158, 11, 0.15)",textColor:e.text.primary},{iconColor:"#fb7185",iconBg:"rgba(251, 113, 133, 0.15)",textColor:e.text.primary},{iconColor:"#f97316",iconBg:"rgba(249, 115, 22, 0.15)",textColor:e.text.primary},{iconColor:"#f59e0b",iconBg:"rgba(245, 158, 11, 0.15)",textColor:e.text.primary},{iconColor:"#fb7185",iconBg:"rgba(251, 113, 133, 0.15)",textColor:e.text.primary},{iconColor:"#f97316",iconBg:"rgba(249, 115, 22, 0.15)",textColor:e.text.primary},{iconColor:"#f59e0b",iconBg:"rgba(245, 158, 11, 0.15)",textColor:e.text.primary},{iconColor:"#fb7185",iconBg:"rgba(251, 113, 133, 0.15)",textColor:e.text.primary},{iconColor:"#f97316",iconBg:"rgba(249, 115, 22, 0.15)",textColor:e.text.primary},{iconColor:"#f59e0b",iconBg:"rgba(245, 158, 11, 0.15)",textColor:e.text.primary}],[r,e]),[u,y]=f.useState(!1);return f.useEffect(()=>{if(typeof window>"u"||localStorage.getItem("enableGalaxy")==="false")return;const d=async()=>{try{(await Me()).shouldEnableGalaxy&&y(!0)}catch(g){console.warn("Performance detection failed:",g)}};"requestIdleCallback"in window?requestIdleCallback(d,{timeout:2e3}):setTimeout(d,1e3)},[]),f.useEffect(()=>{let s=!1;const d=()=>{s||(window.requestAnimationFrame(()=>{c(window.scrollY>300),s=!1}),s=!0)};return window.addEventListener("scroll",d,{passive:!0}),()=>window.removeEventListener("scroll",d)},[]),t.jsxs("main",{className:"min-h-screen relative",style:{background:e.background.gradient},children:[u&&t.jsx("div",{className:"fixed inset-0 z-10 pointer-events-none",style:{width:"100vw",height:"100vh",opacity:r==="light"?0:1},children:t.jsx(ke,{mouseRepulsion:!0,mouseInteraction:!0,density:1.5,glowIntensity:.12,saturation:0,hueShift:0})}),t.jsxs("div",{className:"relative z-10 min-h-screen",children:[t.jsx(ye,{}),t.jsx("header",{className:"fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4",children:t.jsx("div",{className:"container mx-auto flex items-center justify-between gap-4",children:t.jsxs("div",{className:"flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 backdrop-blur-md rounded-full transition-all",style:{willChange:"background-color"},onMouseEnter:s=>{s.currentTarget.style.backgroundColor=e.background.cardHover},onMouseLeave:s=>{s.currentTarget.style.backgroundColor="unset"},children:[t.jsx("img",{src:fe,alt:"logo",className:"w-5 h-5 sm:w-6 sm:h-6 cursor-pointer flex-shrink-0",onClick:()=>n("/")}),t.jsx("span",{className:"text-xs sm:text-sm font-medium whitespace-nowrap",style:{color:e.text.primary},children:"在线拼图工具"})]})})}),t.jsx("section",{className:"pt-28 sm:pt-36 pb-14 sm:pb-20 px-4 min-h-[70vh] flex items-center justify-center",children:t.jsxs("div",{className:"container mx-auto max-w-4xl text-center space-y-5 sm:space-y-7",children:[t.jsxs("div",{className:"space-y-5 sm:space-y-6",children:[t.jsx("h1",{className:"text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight",style:{color:e.text.primary},children:t.jsx("span",{className:"text-transparent bg-clip-text bg-gradient-to-r",style:{backgroundImage:`linear-gradient(to right, ${e.gradient.from}, ${e.gradient.to})`},children:"免费在线拼图"})}),t.jsx("p",{className:"text-xl sm:text-2xl md:text-3xl max-w-3xl mx-auto leading-relaxed",style:{color:e.text.secondary},children:"专业图片拼接工具，拖拽拼接，一键导出高清作品"}),t.jsxs("div",{className:"flex flex-wrap items-center justify-center gap-4 sm:gap-5 text-sm sm:text-base",style:{color:e.text.tertiary},children:[t.jsxs("div",{className:"flex items-center gap-2",children:[t.jsx("span",{className:"w-2 h-2 rounded-full",style:{backgroundColor:e.status.green}}),t.jsx("span",{children:"完全免费"})]}),t.jsxs("div",{className:"flex items-center gap-2",children:[t.jsx("span",{className:"w-2 h-2 rounded-full",style:{backgroundColor:e.status.blue}}),t.jsx("span",{children:"无需注册"})]}),t.jsxs("div",{className:"flex items-center gap-2",children:[t.jsx("span",{className:"w-2 h-2 rounded-full",style:{backgroundColor:e.status.purple}}),t.jsx("span",{children:"即开即用"})]}),t.jsxs("div",{className:"flex items-center gap-2",children:[t.jsx("span",{className:"w-2 h-2 rounded-full",style:{backgroundColor:e.status.pink}}),t.jsx("span",{children:"高清导出"})]})]})]}),t.jsx("div",{className:"flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-1",children:t.jsx(ve,{onClick:()=>n("/"),onTouchEnd:s=>{s.preventDefault(),n("/")},className:"w-full sm:w-auto px-8 sm:px-10 py-4 sm:py-5 text-base sm:text-lg rounded-full transition-all font-semibold shadow-lg hover:shadow-xl touch-manipulation",style:{backgroundColor:e.button.primary,color:e.button.primaryText},children:"立即开始拼图"})})]})}),t.jsx("section",{className:"py-12 sm:py-16 md:py-20 px-4",children:t.jsxs("div",{className:"container mx-auto max-w-7xl",children:[t.jsx("h2",{className:"text-2xl sm:text-3xl font-bold text-center mb-10 sm:mb-14",style:{color:e.text.primary},children:"核心功能"}),t.jsx("div",{className:"grid sm:grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6",children:Pe.map((s,d)=>{const g=s.icon,C=l[d%l.length];return t.jsx("div",{className:"p-6 sm:p-8 rounded-2xl transition-all backdrop-blur-sm shadow-lg hover:shadow-xl",style:{backgroundColor:e.background.card,borderColor:e.border.default,borderWidth:"1px",borderStyle:"solid",willChange:"transform, box-shadow, background-color"},onMouseEnter:x=>{x.currentTarget.style.transform="translateY(-4px)",x.currentTarget.style.boxShadow="0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",x.currentTarget.style.backgroundColor=e.background.cardHover},onMouseLeave:x=>{x.currentTarget.style.transform="translateY(0)",x.currentTarget.style.boxShadow="",x.currentTarget.style.backgroundColor=e.background.card},children:t.jsxs("div",{className:"flex items-start gap-5 sm:gap-6",children:[t.jsx("div",{className:"w-16 h-16 sm:w-20 sm:h-20 rounded-xl flex items-center justify-center flex-shrink-0 border shadow-md",style:{backgroundColor:C.iconBg,borderColor:`${C.iconColor}40`,backdropFilter:"blur(10px)"},role:"img","aria-label":s.alt,children:t.jsx(g,{size:32,className:"sm:w-10 sm:h-10",style:{color:C.iconColor},"aria-hidden":"true"})}),t.jsxs("div",{className:"flex-1 min-w-0",children:[t.jsx("h3",{className:"text-xl sm:text-2xl font-bold mb-2 sm:mb-3",style:{color:C.textColor},children:s.title}),t.jsx("p",{className:"text-sm sm:text-base leading-relaxed",style:{color:e.text.secondary},children:s.desc})]})]})},d)})})]})}),t.jsx("section",{className:"py-12 sm:py-16 md:py-20 px-4",children:t.jsxs("div",{className:"container mx-auto max-w-4xl",children:[t.jsx("h2",{className:"text-2xl sm:text-3xl font-bold text-center mb-10 sm:mb-14",style:{color:e.text.primary},children:"拼图小技巧"}),t.jsx("div",{className:"space-y-4 sm:space-y-5",children:Fe.map((s,d)=>t.jsxs("div",{className:"flex items-start gap-4 sm:gap-5 p-5 sm:p-6 backdrop-blur-sm rounded-xl border transition-all",style:{backgroundColor:e.background.card,borderColor:e.border.default,willChange:"background-color"},onMouseEnter:g=>{g.currentTarget.style.backgroundColor=e.background.cardHover},onMouseLeave:g=>{g.currentTarget.style.backgroundColor=e.background.card},children:[t.jsx("div",{className:"w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br rounded-full flex items-center justify-center font-bold flex-shrink-0 border text-sm sm:text-base",style:{backgroundImage:`linear-gradient(to bottom right, ${e.background.iconNumber}, ${e.background.iconNumberTo})`,borderColor:e.border.strong,color:e.text.primary},children:d+1}),t.jsx("p",{className:"flex-1 text-base sm:text-lg leading-relaxed",style:{color:e.text.secondary},children:s})]},d))})]})}),t.jsx("section",{className:"py-12 sm:py-16 md:py-20 px-4",children:t.jsxs("div",{className:"container mx-auto max-w-2xl text-center space-y-5 sm:space-y-6",children:[t.jsx("h4",{className:"text-2xl sm:text-3xl font-bold",style:{color:e.text.primary},children:"关于我"}),t.jsx("div",{className:"w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br rounded-full flex items-center justify-center text-2xl sm:text-3xl font-bold mx-auto border backdrop-blur-sm",style:{backgroundImage:`linear-gradient(to bottom right, ${e.background.iconNumber}, ${e.background.iconNumberTo})`,borderColor:e.border.strong,color:e.text.primary},children:"IMeL"}),t.jsx("p",{className:"text-base sm:text-lg leading-relaxed max-w-xl mx-auto px-4",style:{color:e.text.secondary},children:"一个热爱创意设计的开发者，致力于打造简单易用的在线工具，让每个人都能轻松表达自己的创意。"}),t.jsxs("div",{className:"space-y-2",children:[t.jsx("p",{className:"text-base sm:text-lg font-semibold",style:{color:e.text.primary},children:"联系我"}),t.jsxs("a",{href:"mailto:95xiluo@gmail.com",className:"text-base sm:text-lg transition-all hover:underline inline-flex items-center gap-2",style:{color:e.gradient.from},onMouseEnter:s=>{s.currentTarget.style.color=e.gradient.to},onMouseLeave:s=>{s.currentTarget.style.color=e.gradient.from},children:[t.jsx(de,{size:18,className:"sm:w-5 sm:h-5"}),"95xiluo@gmail.com"]})]})]})}),a&&t.jsx("button",{onClick:()=>window.scrollTo({top:0,behavior:"smooth"}),className:"fixed bottom-6 right-6 sm:bottom-8 sm:right-8 w-12 h-12 rounded-full border backdrop-blur-sm transition-all flex items-center justify-center z-50 shadow-lg hover:shadow-xl",style:{backgroundColor:e.background.card,borderColor:e.border.strong,color:e.text.primary},onMouseEnter:s=>{s.currentTarget.style.backgroundColor=e.background.cardHover},onMouseLeave:s=>{s.currentTarget.style.backgroundColor=e.background.card},"aria-label":"返回顶部",children:t.jsx(me,{size:20,className:"sm:w-6 sm:h-6"})}),t.jsx(Re,{})]})]})});export{De as default,Oe as links,He as meta};
