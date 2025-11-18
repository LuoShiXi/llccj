import{a,p as f}from"./chunk-PVWAREVJ-DQxOL7NJ.js";/**
 * @license lucide-react v0.542.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g=t=>t.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),p=t=>t.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,n,s)=>s?s.toUpperCase():n.toLowerCase()),l=t=>{const e=p(t);return e.charAt(0).toUpperCase()+e.slice(1)},u=(...t)=>t.filter((e,n,s)=>!!e&&e.trim()!==""&&s.indexOf(e)===n).join(" ").trim(),v=t=>{for(const e in t)if(e.startsWith("aria-")||e==="role"||e==="title")return!0};/**
 * @license lucide-react v0.542.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var C={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.542.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k=a.forwardRef(({color:t="currentColor",size:e=24,strokeWidth:n=2,absoluteStrokeWidth:s,className:o="",children:r,iconNode:d,...i},m)=>a.createElement("svg",{ref:m,...C,width:e,height:e,stroke:t,strokeWidth:s?Number(n)*24/Number(e):n,className:u("lucide",o),...!r&&!v(i)&&{"aria-hidden":"true"},...i},[...d.map(([c,w])=>a.createElement(c,w)),...Array.isArray(r)?r:[r]]));/**
 * @license lucide-react v0.542.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const L=(t,e)=>{const n=a.forwardRef(({className:s,...o},r)=>a.createElement(k,{ref:r,iconNode:e,className:u(`lucide-${g(l(t))}`,`lucide-${t}`,s),...o}));return n.displayName=l(t),n},h=a.createContext(null);function x({children:t}){const[e,n]=a.useState(()=>{if(typeof window<"u"){const o=localStorage.getItem("themeMode"),r=o==="dark"||o==="light"?o:"light";return r==="dark"?document.documentElement.classList.add("dark"):document.documentElement.classList.remove("dark"),r}return"light"});a.useLayoutEffect(()=>{typeof window<"u"&&(e==="dark"?document.documentElement.classList.add("dark"):document.documentElement.classList.remove("dark"))},[e]),a.useEffect(()=>{if(typeof window<"u"){const o=localStorage.getItem("themeMode"),r=o==="dark"||o==="light"?o:"light";r!==e&&n(r),r==="dark"?document.documentElement.classList.add("dark"):document.documentElement.classList.remove("dark")}},[]),a.useEffect(()=>{if(typeof window<"u"){const o=d=>{if(d.key==="themeMode"&&d.newValue){const i=d.newValue==="dark"||d.newValue==="light"?d.newValue:"light";n(i)}},r=d=>{var i;if((i=d.detail)!=null&&i.themeMode)n(d.detail.themeMode);else{const m=localStorage.getItem("themeMode");n(m==="dark"||m==="light"?m:"light")}};return window.addEventListener("storage",o),window.addEventListener("themeChange",r),()=>{window.removeEventListener("storage",o),window.removeEventListener("themeChange",r)}}},[]);const s=()=>{const o=e==="dark"?"light":"dark";n(o),localStorage.setItem("themeMode",o),window.dispatchEvent(new CustomEvent("themeChange",{detail:{themeMode:o}}))};return f.jsx(h.Provider,{value:{themeMode:e,setThemeMode:n,toggleTheme:s},children:t})}function T(){const t=a.useContext(h);if(!t)throw new Error("useTheme must be used within ThemeProvider");return t}export{x as T,L as c,T as u};
