// app/components/GlobalHeader.tsx
import logo from '~/static/img/LOGO.png'
import { ImageIcon } from "lucide-react"
import { useNavigate } from "react-router";

export default function GlobalHeader() {
  const navigate = useNavigate();

  return (
    <div className="w-full flex items-center justify-between px-3 sm:px-6 py-2 sm:py-3 bg-white/95 dark:bg-[#1a0a0a]/95 backdrop-blur-md border-b border-orange-200/60 dark:border-orange-500/40 shadow-sm transition-colors flex-shrink-0 overflow-hidden">
      <div className="flex items-center gap-2 sm:gap-6 min-w-0 flex-1">
        <img
          src={logo}
          alt="logo"
          className="cursor-pointer w-8 h-8 sm:w-10 sm:h-10 flex-shrink-0"
          onClick={() => navigate("/")}
        />
        <div className="hidden sm:flex items-center gap-3 border-l border-orange-200 dark:border-orange-500/40 pl-6 min-w-0">
          <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-amber-600 rounded-lg flex items-center justify-center shadow-sm flex-shrink-0">
            <ImageIcon size={20} className="text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-orange-900 dark:text-orange-100 truncate">在线拼图工具</h1>
            <p className="text-xs text-orange-700 dark:text-orange-300 truncate">上传图片，自由拼接，导出高清作品</p>
          </div>
        </div>
      </div>
      <nav className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
        <button
          onClick={() => navigate("/img_collage")}
          className="text-xs sm:text-sm text-orange-800 dark:text-orange-200 hover:text-orange-600 dark:hover:text-orange-400 transition-colors whitespace-nowrap"
        >
          了解更多
        </button>
      </nav>
    </div>
  );
}
