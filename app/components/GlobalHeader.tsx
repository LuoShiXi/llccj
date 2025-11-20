// app/components/GlobalHeader.tsx
import logo from '~/static/img/LOGO.png'
import { ImageIcon } from "lucide-react"
import { useNavigate } from "react-router";

export default function GlobalHeader() {
  const navigate = useNavigate();

  return (
    <div className="w-full flex items-center justify-between px-3 sm:px-6 py-2 sm:py-3 bg-white dark:bg-[#111111] border-b border-gray-200 dark:border-gray-700 shadow-sm transition-colors flex-shrink-0 overflow-hidden">
      <div className="flex items-center gap-2 sm:gap-6 min-w-0 flex-1">
        <img
          src={logo}
          alt="logo"
          className="cursor-pointer w-8 h-8 sm:w-10 sm:h-10 flex-shrink-0"
          onClick={() => navigate("/")}
        />
        <div className="hidden sm:flex items-center gap-3 border-l border-gray-200 dark:border-gray-700 pl-6 min-w-0">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-sm flex-shrink-0">
            <ImageIcon size={20} className="text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-gray-900 dark:text-gray-100 truncate">图片拼贴工具</h1>
            <p className="text-xs text-gray-600 dark:text-gray-400 truncate">上传图片，自由拼贴，导出高清作品</p>
          </div>
        </div>
      </div>
      <nav className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
        <button
          onClick={() => navigate("/img_collage")}
          className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 transition-colors whitespace-nowrap"
        >
          产品介绍
        </button>
      </nav>
    </div>
  );
}
