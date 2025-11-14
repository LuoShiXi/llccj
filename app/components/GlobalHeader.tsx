// app/components/GlobalHeader.tsx
import logo from '~/static/img/LOGO.png'
import { ImageIcon } from "lucide-react"
import { useNavigate } from "react-router";

export default function GlobalHeader() {
  const navigate = useNavigate();

  return (
    <div className="w-full flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200 shadow-sm">
      <div className="flex items-center gap-6">
        <img
          src={logo}
          alt="logo"
          className="cursor-pointer w-10 h-10"
          onClick={() => navigate("/")}
        />
        <div className="flex items-center gap-3 border-l border-gray-200 pl-6">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
            <ImageIcon size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-gray-900">图片拼贴工具</h1>
            <p className="text-xs text-gray-600">上传图片，自由拼贴，导出高清作品</p>
          </div>
        </div>
      </div>
      <nav className="flex items-center gap-4">
        <button
          onClick={() => navigate("/")}
          className="text-sm text-gray-700 hover:text-gray-900 transition-colors"
        >
          首页
        </button>
      </nav>
    </div>
  );
}
