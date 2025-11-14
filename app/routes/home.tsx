import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Upload, Move, Download, ArrowUp, Github, MessageCircle } from "lucide-react";
import { Button } from "~/components/ui/Button";
// @ts-ignore - LightRays component
import LightRays from "~/components/LightRays";
import logo from '~/static/img/LOGO.png';

export function meta() {
  return [{ title: "拼出你的创意 - 免费在线拼图工具" }];
}

// 数据定义
const features = [
  { icon: Upload, title: "上传图片", desc: "支持多张图片上传，选中你想要的图片进行拼贴" },
  { icon: Move, title: "拼接图片", desc: "拖拽、拼接、吸附、背景、缩放、裁剪、旋转等丰富功能" },
  { icon: Download, title: "拼图下载", desc: "一键导出高清图片，保存你的创意作品" },
];

const tips = [
  "上传图片后，在图片库中选中图片添加到画布进行拼贴",
  "拖拽图片调整位置，使用缩放和旋转功能调整图片大小和角度",
  "双击图片可以裁剪，使用磁性吸附功能让图片自动对齐",
  "调整背景颜色或上传背景图片，设置透明度和缩放打造独特效果",
];

export default function Home() {
  const navigate = useNavigate();
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 300);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen relative" style={{ background: 'linear-gradient(to bottom, #020617, #0a0a1a, #1a1a2e)' }}>
      {/* 光线背景效果 */}
      <div className="fixed inset-0 z-0" style={{ width: '100vw', height: '100vh' }}>
        <LightRays 
          raysOrigin="top-center"
          raysColor="#ffffff"
          raysSpeed={0.8}
          lightSpread={0.6}
          rayLength={2.5}
          pulsating={false}
          fadeDistance={1.0}
          saturation={1.0}
          followMouse={false}
          mouseInfluence={0}
        />
      </div>
      
      {/* 内容层 */}
      <div className="relative z-10 min-h-screen">

      {/* 头部导航 */}
      <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 py-4">
        <div className="container mx-auto flex items-center justify-between gap-4">
          {/* 左侧 Logo 和名称 */}
          <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10 hover:bg-white/10 transition-all">
            <img src={logo} alt="logo" className="w-5 h-5 sm:w-6 sm:h-6 cursor-pointer flex-shrink-0" onClick={() => navigate("/")} />
            <span className="text-white text-xs sm:text-sm font-medium whitespace-nowrap">图片拼贴工具</span>
          </div>
          {/* 右侧导航 */}
          <nav className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10">
            <button onClick={() => navigate("/")} className="px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium text-white hover:bg-white/10 rounded-full transition-all">
              首页
            </button>
            <button onClick={() => navigate("/img_collage")} className="px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium text-white hover:bg-white/10 rounded-full transition-all">
              开始拼图
            </button>
          </nav>
        </div>
      </header>

      {/* Hero 区域 */}
      <section className="pt-32 sm:pt-40 pb-20 sm:pb-32 px-4 min-h-[85vh] flex items-center justify-center">
        <div className="container mx-auto max-w-4xl text-center space-y-8 sm:space-y-12">
          <div className="space-y-6 sm:space-y-8">
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-purple-300">在线免费拼图</span>
            </h1>
            <p className="text-xl sm:text-2xl md:text-3xl text-gray-200/90 max-w-3xl mx-auto leading-relaxed">
              专业图片拼贴工具，拖拽拼接，一键导出高清作品
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-sm sm:text-base text-gray-300/80">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                <span>完全免费</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                <span>无需注册</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-purple-400 rounded-full"></span>
                <span>即开即用</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-pink-400 rounded-full"></span>
                <span>高清导出</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-4">
            <Button 
              onClick={() => navigate('/img_collage')} 
              className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg bg-white/5 hover:bg-white/10 text-white border border-white/20 rounded-full backdrop-blur-sm transition-all font-medium"
            >
              了解更多
            </Button>
            <Button 
              onClick={() => navigate('/img_collage')} 
              className="w-full sm:w-auto px-8 sm:px-10 py-4 sm:py-5 text-base sm:text-lg bg-green-500 text-gray-900 rounded-full transition-all font-semibold shadow-lg hover:shadow-xl"
            >
              立即开始拼图
            </Button>
          </div>
        </div>
      </section>

      {/* 核心功能 */}
      <section className="py-16 sm:py-20 md:py-24 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-12 sm:mb-16 text-white">核心功能</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {features.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div key={i} className="p-6 sm:p-8 rounded-2xl border border-white/10 hover:border-white/20 hover:bg-white/5 transition-all text-center backdrop-blur-sm">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-xl flex items-center justify-center mx-auto mb-4 sm:mb-6 border border-white/10">
                    <Icon size={28} className="sm:w-8 sm:h-8 text-white" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold mb-2 sm:mb-3 text-white">{feature.title}</h3>
                  <p className="text-sm sm:text-base text-gray-300/80 leading-relaxed">{feature.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 拼图技巧 */}
      <section className="py-16 sm:py-20 md:py-24 px-4">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-12 sm:mb-16 text-white">拼图小技巧</h2>
          <div className="space-y-4 sm:space-y-6">
            {tips.map((tip, i) => (
              <div key={i} className="flex items-start gap-4 sm:gap-6 p-5 sm:p-6 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 hover:bg-white/10 transition-all">
                <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-400/30 to-purple-400/30 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0 border border-white/20 text-sm sm:text-base">
                  {i + 1}
                </div>
                <p className="text-gray-200 flex-1 text-base sm:text-lg leading-relaxed">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 关于我 */}
      <section className="py-16 sm:py-20 md:py-24 px-4">
        <div className="container mx-auto max-w-2xl text-center space-y-6 sm:space-y-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">关于我</h2>
          <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-br from-blue-400/30 to-purple-400/30 rounded-full flex items-center justify-center text-white text-2xl sm:text-3xl font-bold mx-auto border border-white/20 backdrop-blur-sm">
            L
          </div>
          <p className="text-gray-200/90 text-base sm:text-lg leading-relaxed max-w-xl mx-auto px-4">
            一个热爱创意设计的开发者，致力于打造简单易用的在线工具，让每个人都能轻松表达自己的创意。
          </p>
          <div className="flex items-center justify-center gap-4 pt-2 sm:pt-4">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="w-11 h-11 sm:w-12 sm:h-12 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center border border-white/20 transition-all backdrop-blur-sm">
              <Github size={20} className="sm:w-[22px] sm:h-[22px]" />
            </a>
            <a href="#" className="w-11 h-11 sm:w-12 sm:h-12 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center border border-white/20 transition-all backdrop-blur-sm">
              <MessageCircle size={20} className="sm:w-[22px] sm:h-[22px]" />
            </a>
          </div>
        </div>
      </section>

      {/* 返回顶部 */}
      {showBackToTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 w-12 h-12 bg-white/10 hover:bg-white/20 text-white rounded-full border border-white/20 backdrop-blur-sm transition-all flex items-center justify-center z-50 shadow-lg hover:shadow-xl"
          aria-label="返回顶部"
        >
          <ArrowUp size={20} className="sm:w-6 sm:h-6" />
        </button>
      )}
      </div>
    </div>
  );
}
