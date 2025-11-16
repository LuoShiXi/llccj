/**
 * 百度SEO相关工具函数
 * 用于百度搜索资源平台的自动推送、统计等功能
 */

// 百度统计代码ID
const BAIDU_ANALYTICS_ID = 'b9d4737f2a36ae19629211465ce7f596'

/**
 * 百度自动推送代码
 * 用于自动向百度提交页面URL，加快收录速度
 * 
 * @returns 返回百度自动推送脚本的HTML字符串
 */
export function getBaiduAutoPushScript(): string {
  return `
(function(){
    var bp = document.createElement('script');
    var curProtocol = window.location.protocol.split(':')[0];
    if (curProtocol === 'https') {
        bp.src = 'https://zz.bdstatic.com/linksubmit/push.js';
    }
    else {
        bp.src = 'http://push.zhanzhang.baidu.com/push.js';
    }
    var s = document.getElementsByTagName("script")[0];
    s.parentNode.insertBefore(bp, s);
})();
  `.trim();
}

/**
 * 百度自动推送脚本组件（用于React）
 * 返回一个script标签的dangerouslySetInnerHTML内容
 */
export function getBaiduAutoPushScriptProps() {
  return {
    dangerouslySetInnerHTML: {
      __html: getBaiduAutoPushScript()
    }
  };
}

/**
 * 百度统计代码
 * 用于统计网站访问数据
 * 
 * @param siteId 百度统计站点ID，默认为配置的ID
 * @returns 返回百度统计脚本的HTML字符串
 */
export function getBaiduAnalyticsScript(siteId: string = BAIDU_ANALYTICS_ID): string {
  return `
var _hmt = _hmt || [];
(function() {
  var hm = document.createElement("script");
  hm.src = "https://hm.baidu.com/hm.js?${siteId}";
  var s = document.getElementsByTagName("script")[0]; 
  s.parentNode.insertBefore(hm, s);
})();
  `.trim();
}

