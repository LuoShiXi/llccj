/**
 * 百度自动推送组件
 * 仅在客户端执行，避免 SSR hydration 错误
 */
import { useEffect } from "react";

export default function BaiduAutoPush() {
  useEffect(() => {
    // 仅在客户端执行
    if (typeof window === "undefined") return;

    const bp = document.createElement("script");
    const curProtocol = window.location.protocol.split(":")[0];
    
    if (curProtocol === "https") {
      bp.src = "https://zz.bdstatic.com/linksubmit/push.js";
    } else {
      bp.src = "http://push.zhanzhang.baidu.com/push.js";
    }
    
    const s = document.getElementsByTagName("script")[0];
    if (s && s.parentNode) {
      s.parentNode.insertBefore(bp, s);
    }
  }, []);

  // 不渲染任何内容
  return null;
}

