import{r,w as c,a as l,j as t,M as d,L as u,S as m,b as h,u as p,O as i,i as w}from"./entry.client-8szM8hWl.js";import{l as f,T as x}from"./LOGO-DuQ_Yo0y.js";import"./vendor-C2xpch4n.js";function j(){return r.useEffect(()=>{if(typeof window>"u")return;if(window.location.hostname==="localhost"||window.location.hostname==="127.0.0.1"||window.location.hostname==="[::1]"||window.location.hostname.startsWith("192.168.")||window.location.hostname.startsWith("10.")||window.location.hostname.startsWith("172.")){console.log("[BaiduAutoPush] 本地环境，已禁用百度自动推送");return}const e=()=>{const o=document.createElement("script");window.location.protocol.split(":")[0]==="https"?o.src="https://zz.bdstatic.com/linksubmit/push.js":o.src="http://push.zhanzhang.baidu.com/push.js",o.async=!0,o.defer=!0;const s=document.getElementsByTagName("script")[0];s&&s.parentNode&&s.parentNode.insertBefore(o,s)};document.readyState==="complete"?"requestIdleCallback"in window?requestIdleCallback(e,{timeout:2e3}):setTimeout(e,1500):window.addEventListener("load",()=>{"requestIdleCallback"in window?requestIdleCallback(e,{timeout:2e3}):setTimeout(e,1500)},{once:!0})},[]),null}const b=()=>[{rel:"icon",type:"image/png",href:f}];function E({children:a}){return t.jsxs("html",{lang:"zh-CN",suppressHydrationWarning:!0,children:[t.jsxs("head",{children:[t.jsx("meta",{name:"baidu-site-verification",content:"codeva-KvTPGPM6Gy"}),t.jsx("meta",{name:"baidu-site-verification",content:"codeva-vWO9f5OdHi"}),t.jsx("meta",{name:"google-site-verification",content:"HNcrKYpwX0PxOAhc7uTNZcD63cDn2XVC7RzHu66zqPM"}),t.jsx("meta",{charSet:"utf-8"}),t.jsx("meta",{name:"viewport",content:"width=device-width, initial-scale=1, user-scalable=yes, viewport-fit=cover"}),t.jsx("script",{dangerouslySetInnerHTML:{__html:`
              (function() {
                try {
                  const theme = localStorage.getItem('themeMode');
                  if (theme === 'dark') {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `}}),t.jsx(d,{}),t.jsx(u,{}),t.jsx("script",{dangerouslySetInnerHTML:{__html:`
              (function() {
                // 本地开发环境不加载统计
                var isLocal = 
                  window.location.hostname === 'localhost' || 
                  window.location.hostname === '127.0.0.1' ||
                  window.location.hostname === '[::1]' ||
                  window.location.hostname.startsWith('192.168.') ||
                  window.location.hostname.startsWith('10.') ||
                  window.location.hostname.startsWith('172.');
                
                if (isLocal) {
                  console.log('[BaiduAnalytics] 本地环境，已禁用百度统计');
                  return;
                }
                
                // 百度统计官方推荐代码
                var _hmt = _hmt || [];
                (function() {
                  var hm = document.createElement("script");
                  hm.src = "https://hm.baidu.com/hm.js?b9d4737f2a36ae19629211465ce7f596";
                  var s = document.getElementsByTagName("script")[0];
                  s.parentNode.insertBefore(hm, s);
                })();
              })();
            `}})]}),t.jsxs("body",{children:[t.jsx(x,{children:a}),t.jsx(j,{}),t.jsx(m,{}),t.jsx(h,{})]})]})}const P=c(function(){const e=p(),o=e.pathname==="/",n=e.pathname==="/img_collage",s=e.pathname==="/about";return o||n||s?t.jsx(i,{}):t.jsx("div",{style:{display:"flex",flexDirection:"column",height:"100vh",overflow:"hidden",width:"100%",maxWidth:"100vw"},children:t.jsx(i,{})})}),L=l(function({error:e}){let o="Oops!",n="An unexpected error occurred.",s;return w(e)&&(o=e.status===404?"404":"Error",n=e.status===404?"The requested page could not be found.":e.statusText||n),t.jsxs("main",{className:"pt-16 p-4 container mx-auto",children:[t.jsx("h1",{children:o}),t.jsx("p",{children:n}),s]})});export{L as ErrorBoundary,E as Layout,P as default,b as links};
