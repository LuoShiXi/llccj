import{r as c,w as r,a as l,j as t,M as d,L as u,S as m,b as h,u as p,O as i,i as w}from"./entry.client-DmtQJBo-.js";import{l as f,T as x}from"./LOGO-ZW-MzGk_.js";import"./vendor-C2xpch4n.js";function j(){return c.useEffect(()=>{if(typeof window>"u")return;if(window.location.hostname==="localhost"||window.location.hostname==="127.0.0.1"||window.location.hostname==="[::1]"||window.location.hostname.startsWith("192.168.")||window.location.hostname.startsWith("10.")||window.location.hostname.startsWith("172.")){console.log("[BaiduAutoPush] 本地环境，已禁用百度自动推送");return}const e=()=>{const o=document.createElement("script");window.location.protocol.split(":")[0]==="https"?o.src="https://zz.bdstatic.com/linksubmit/push.js":o.src="http://push.zhanzhang.baidu.com/push.js",o.async=!0,o.defer=!0;const n=document.getElementsByTagName("script")[0];n&&n.parentNode&&n.parentNode.insertBefore(o,n)};document.readyState==="complete"?"requestIdleCallback"in window?requestIdleCallback(e,{timeout:2e3}):setTimeout(e,1500):window.addEventListener("load",()=>{"requestIdleCallback"in window?requestIdleCallback(e,{timeout:2e3}):setTimeout(e,1500)},{once:!0})},[]),null}const b=()=>[{rel:"icon",type:"image/png",href:f}];function E({children:a}){return t.jsxs("html",{lang:"zh-CN",suppressHydrationWarning:!0,children:[t.jsxs("head",{children:[t.jsx("meta",{name:"baidu-site-verification",content:"codeva-KvTPGPM6Gy"}),t.jsx("meta",{name:"baidu-site-verification",content:"codeva-vWO9f5OdHi"}),t.jsx("meta",{name:"google-site-verification",content:"HNcrKYpwX0PxOAhc7uTNZcD63cDn2XVC7RzHu66zqPM"}),t.jsx("meta",{charSet:"utf-8"}),t.jsx("meta",{name:"viewport",content:"width=device-width, initial-scale=1, user-scalable=yes, viewport-fit=cover"}),t.jsx("meta",{name:"keywords",content:"拼图工具,图片拼接功能,在线拼图说明,产品介绍,功能特性,拼图教程,长图拼接,拼长图,九宫格,在线拼图,在线拼接,图片裁剪,在线图片裁剪,图片在线裁剪,图片裁剪工具,在线裁剪,裁剪图片,图片编辑裁剪,高分辨率,在线图片编辑,图片合成,图片合成工具,拼图制作,图片排版,图片设计"}),t.jsx("meta",{name:"description",content:"免费在线拼图工具，图片拼接裁剪一键搞定！支持多图自由拼接、拖拽调整、旋转裁剪、磁性对齐，自定义背景和边框，高清无水印导出。100%安全本地处理，无需注册，手机电脑都能用，完全免费！"}),t.jsx("script",{dangerouslySetInnerHTML:{__html:`
              (function() {
                try {
                  // 只在客户端执行，避免 SSR 错误
                  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
                    const theme = localStorage.getItem('themeMode');
                    if (theme === 'dark') {
                      document.documentElement.classList.add('dark');
                    } else {
                      document.documentElement.classList.remove('dark');
                    }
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
            `}})]}),t.jsxs("body",{children:[t.jsx(x,{children:a}),t.jsx(j,{}),t.jsx(m,{}),t.jsx(h,{})]})]})}const P=r(function(){const e=p(),o=e.pathname==="/",s=e.pathname==="/img_collage",n=e.pathname==="/about";return o||s||n?t.jsx(i,{}):t.jsx("div",{style:{display:"flex",flexDirection:"column",height:"100vh",overflow:"hidden",width:"100%",maxWidth:"100vw"},children:t.jsx(i,{})})}),L=l(function({error:e}){let o="Oops!",s="An unexpected error occurred.",n;return w(e)&&(o=e.status===404?"404":"Error",s=e.status===404?"The requested page could not be found.":e.statusText||s),t.jsxs("main",{className:"pt-16 p-4 container mx-auto",children:[t.jsx("h1",{children:o}),t.jsx("p",{children:s}),n]})});export{L as ErrorBoundary,E as Layout,P as default,b as links};
