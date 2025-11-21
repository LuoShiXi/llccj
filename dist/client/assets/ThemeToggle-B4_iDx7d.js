import{a as c,p as a}from"./chunk-PVWAREVJ-BC2EEJd9.js";import{u as w}from"./ThemeContext-ZCadJ47J.js";/**
 * @license lucide-react v0.542.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v=r=>r.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),k=r=>r.replace(/^([A-Z])|[\s-_]+(\w)/g,(t,s,l)=>l?l.toUpperCase():s.toLowerCase()),b=r=>{const t=k(r);return t.charAt(0).toUpperCase()+t.slice(1)},x=(...r)=>r.filter((t,s,l)=>!!t&&t.trim()!==""&&l.indexOf(t)===s).join(" ").trim(),j=r=>{for(const t in r)if(t.startsWith("aria-")||t==="role"||t==="title")return!0};/**
 * @license lucide-react v0.542.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var C={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.542.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N=c.forwardRef(({color:r="currentColor",size:t=24,strokeWidth:s=2,absoluteStrokeWidth:l,className:e="",children:o,iconNode:d,...u},n)=>c.createElement("svg",{ref:n,...C,width:t,height:t,stroke:r,strokeWidth:l?Number(s)*24/Number(t):s,className:x("lucide",e),...!o&&!j(u)&&{"aria-hidden":"true"},...u},[...d.map(([i,p])=>c.createElement(i,p)),...Array.isArray(o)?o:[o]]));/**
 * @license lucide-react v0.542.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m=(r,t)=>{const s=c.forwardRef(({className:l,...e},o)=>c.createElement(N,{ref:o,iconNode:t,className:x(`lucide-${v(b(r))}`,`lucide-${r}`,l),...e}));return s.displayName=b(r),s};/**
 * @license lucide-react v0.542.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T=[["path",{d:"M16.8 11.2c.8-.9 1.2-2 1.2-3.2a6 6 0 0 0-9.3-5",key:"1fkcox"}],["path",{d:"m2 2 20 20",key:"1ooewy"}],["path",{d:"M6.3 6.3a4.67 4.67 0 0 0 1.2 5.2c.7.7 1.3 1.5 1.5 2.5",key:"10m8kw"}],["path",{d:"M9 18h6",key:"x1upvd"}],["path",{d:"M10 22h4",key:"ceow96"}]],M=m("lightbulb-off",T);/**
 * @license lucide-react v0.542.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Y=[["path",{d:"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",key:"1gvzjb"}],["path",{d:"M9 18h6",key:"x1upvd"}],["path",{d:"M10 22h4",key:"ceow96"}]],A=m("lightbulb",Y);function E(){const{themeMode:r,toggleTheme:t}=w(),[s,l]=c.useState(!1),e=r==="dark",o=c.useRef(null),d=n=>{var i,p;if(n.stopPropagation(),"touches"in n||"changedTouches"in n){const g=n,h=((i=g.changedTouches)==null?void 0:i[0])||((p=g.touches)==null?void 0:p[0]);if(o.current&&h){const f=Math.abs(h.clientX-o.current.x),y=Math.abs(h.clientY-o.current.y);if(f>10||y>10){o.current=null;return}}n.preventDefault(),o.current=null}l(!0);try{t()}catch(g){console.error("Failed to toggle theme:",g)}setTimeout(()=>{l(!1)},300)},u=n=>{n.stopPropagation();const i=n.touches[0];i&&(o.current={x:i.clientX,y:i.clientY})};return a.jsxs(a.Fragment,{children:[e&&a.jsxs("div",{className:"fixed top-0 right-4 sm:right-6 z-[99] pointer-events-none",style:{width:"28px",height:"28px",transform:"translateY(28px)"},children:[a.jsx("div",{className:"absolute pointer-events-none",style:{top:"0",left:"50%",transform:"translateX(-50%)",width:"100px",height:"100px",background:"radial-gradient(ellipse at center, rgba(245, 158, 11, 0.20) 0%, rgba(251, 146, 60, 0.12) 30%, transparent 70%)",filter:"blur(10px)",animation:"pulse 3s ease-in-out infinite"}}),a.jsx("div",{className:"absolute pointer-events-none",style:{top:"0",left:"50%",transform:"translateX(-50%)",width:"75px",height:"75px",background:"radial-gradient(ellipse at center, rgba(255, 255, 255, 0.12) 0%, rgba(245, 158, 11, 0.08) 40%, transparent 70%)",filter:"blur(8px)",animation:"pulse 2s ease-in-out infinite",animationDelay:"0.5s"}}),[...Array(8)].map((n,i)=>a.jsx("div",{className:"absolute pointer-events-none",style:{top:"0",left:"50%",transform:`translateX(-50%) rotate(${i*45}deg)`,width:"1px",height:"40px",background:`linear-gradient(to bottom, rgba(245, 158, 11, ${.35-i*.02}), transparent)`,transformOrigin:"top center",filter:"blur(0.5px)",opacity:.6,animation:"pulse 2s ease-in-out infinite",animationDelay:`${i*.1}s`}},i))]}),a.jsxs("div",{className:"fixed top-0 right-4 sm:right-6 z-[100] flex flex-col items-end",children:[a.jsxs("div",{className:"relative pointer-events-none",style:{height:"16px",width:"1px"},children:[a.jsx("div",{className:"absolute inset-0 transition-all duration-500 ease-in-out",style:{width:"1px",background:e?"linear-gradient(to bottom, rgba(245, 158, 11, 1), rgba(251, 146, 60, 0.9), rgba(251, 146, 60, 0.5), rgba(251, 146, 60, 0.15), transparent)":"linear-gradient(to bottom, rgba(148, 163, 184, 0.4), rgba(100, 116, 139, 0.2), rgba(51, 65, 85, 0.1), transparent)",borderRadius:"0.5px",boxShadow:e?"0 0 4px rgba(245, 158, 11, 0.7), 0 0 2px rgba(251, 146, 60, 0.5), inset 0 0 2px rgba(245, 158, 11, 0.4)":"0 0 1px rgba(148, 163, 184, 0.2)"}}),e&&a.jsx("div",{className:"absolute inset-0 transition-all duration-500 ease-in-out",style:{width:"0.5px",left:"0.5px",background:"linear-gradient(to bottom, rgba(255, 255, 255, 0.6), rgba(255, 255, 255, 0.2), transparent)",borderRadius:"0.5px"}}),a.jsx("div",{className:"absolute top-0 left-1/2 -translate-x-1/2 transition-all duration-500 ease-in-out",style:{width:e?"2px":"1.5px",height:e?"2px":"1.5px",borderRadius:"50%",background:e?"radial-gradient(circle, rgba(245, 158, 11, 1), rgba(251, 146, 60, 0.9))":"radial-gradient(circle, rgba(148, 163, 184, 0.5), rgba(100, 116, 139, 0.3))",boxShadow:e?"0 0 3px rgba(245, 158, 11, 0.9), 0 0 1.5px rgba(251, 146, 60, 0.7)":"0 0 1px rgba(148, 163, 184, 0.3)",transform:"translateX(-50%)"}})]}),a.jsxs("button",{onClick:d,onTouchStart:u,onTouchEnd:d,className:`
          relative w-6 h-6 sm:w-7 sm:h-7 rounded-full 
          flex items-center justify-center 
          transition-all duration-300 ease-in-out
          shadow-lg hover:shadow-xl
          touch-manipulation
          pointer-events-auto
          select-none
          min-w-[24px] min-h-[24px]
        `,style:{backgroundColor:e?"rgba(245, 158, 11, 0.95)":"rgba(30, 41, 59, 0.9)",backdropFilter:"blur(10px)",border:`2px solid ${e?"rgba(245, 158, 11, 0.6)":"rgba(15, 23, 42, 0.5)"}`,boxShadow:e?"0 4px 20px rgba(245, 158, 11, 0.5), 0 0 15px rgba(251, 146, 60, 0.4)":"0 4px 12px rgba(0, 0, 0, 0.2)",transform:s?"translateY(8px) scale(0.95)":"translateY(0) scale(1)",zIndex:101},onMouseEnter:n=>{s||(n.currentTarget.style.transform="translateY(0) scale(1.1)")},onMouseLeave:n=>{s||(n.currentTarget.style.transform="translateY(0) scale(1)")},"aria-label":e?"关闭灯光（切换到亮色主题）":"开启灯光（切换到暗色主题）",children:[e&&a.jsxs(a.Fragment,{children:[a.jsx("div",{className:"absolute inset-0 rounded-full animate-pulse",style:{background:"radial-gradient(circle at center, rgba(245, 158, 11, 0.7), rgba(251, 146, 60, 0.4), transparent 80%)"}}),a.jsx("div",{className:"absolute inset-0 rounded-full animate-pulse",style:{background:"radial-gradient(circle at center, rgba(255, 255, 255, 0.3), transparent 60%)",animationDelay:"0.5s"}})]}),a.jsx("div",{className:"relative z-10 transition-all duration-300",style:{filter:e?"drop-shadow(0 0 10px rgba(251, 146, 60, 0.9))":"none",transform:s?"translateY(2px)":"translateY(0)"},children:e?a.jsx(A,{size:10,className:"sm:w-3 sm:h-3",style:{color:"#f59e0b",fill:"rgba(245, 158, 11, 0.25)"}}):a.jsx(M,{size:10,className:"sm:w-3 sm:h-3",style:{color:"#94a3b8"}})})]})]})]})}export{E as T,m as c};
