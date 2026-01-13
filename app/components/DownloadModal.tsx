'use client';

import React, { useState, useEffect } from 'react';
import { X, Download, MessageSquare, CheckCircle2 } from 'lucide-react';
import { trackEvent } from '~/lib/analytics';

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
}

export default function DownloadModal({
  isOpen,
  onClose,
  onConfirm,
  title = "下载资源",
  description = "由于维持网站运行需要一定的成本，如果该网站对您有帮助，欢迎关注我的公众号支持一下🙏"
}: DownloadModalProps) {
  const [dontShowAgain, setDontShowAgain] = useState(false);

  // Check if we should skip the modal
  useEffect(() => {
    if (isOpen) {
      const skipModal = localStorage.getItem('skip_download_modal');
      if (skipModal === 'true') {
        onConfirm();
        onClose();
      }
    }
  }, [isOpen, onConfirm, onClose]);

  const handleDownload = () => {
    // 发送下载按钮点击埋点
    trackEvent('click_download', {
      label: 'download_modal',
      value: dontShowAgain ? 1 : 0, // 是否勾选了"不再弹出"
    });

    if (dontShowAgain) {
      localStorage.setItem('skip_download_modal', 'true');
    }
    onConfirm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300 pointer-events-auto">
      {/* Click outside to close - Sibling to modal box */}
      <div className="absolute inset-0 cursor-default" onClick={onClose} />

      <div
        className="bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-2xl w-full max-w-sm sm:max-w-2xl max-h-[90vh] sm:max-h-[85vh] overflow-y-auto relative animate-in zoom-in-95 duration-300 border border-white/20 z-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full bg-gray-100/80 dark:bg-gray-700/80 hover:bg-gray-200 dark:hover:bg-gray-600 transition-all z-20 hover:rotate-90"
          aria-label="关闭"
        >
          <X size={18} className="text-gray-500 dark:text-gray-400" />
        </button>

        {/* Header - Premium Gradient */}
        <div className="pt-10 pb-6 px-8 text-center bg-gradient-to-b from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-800 border-b border-gray-100 dark:border-gray-700/50">
          <div className="flex items-center justify-center gap-4 mb-3">
            <div className="w-12 h-12 bg-blue-600 dark:bg-blue-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20 rotate-3">
              <Download size={24} className="-rotate-3" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">
              {title}
            </h2>
          </div>
          <div className="space-y-2">
            <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed px-4">
              {description}
            </p>
            <div className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 text-[10px] sm:text-xs font-bold ring-1 ring-blue-500/20 bg-blue-500/5 py-1 px-4 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
              作者承诺：本站功能永久免费使用
            </div>
          </div>
        </div>

        {/* Content Body - Responsive Grid */}
        <div className="p-8 sm:p-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 items-center">
            {/* Left Column: QR Code */}
            <div className="flex flex-col items-center gap-4">
              <div className="group relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-[2.5rem] opacity-20 blur-xl group-hover:opacity-30 transition-opacity"></div>
                <div className="relative p-3 bg-white border border-gray-100 dark:border-gray-700 rounded-[2rem] shadow-sm overflow-hidden">
                  <img
                    src="/img/wechat.jpg"
                    alt="微信公众号二维码"
                    className="w-44 h-44 sm:w-56 sm:h-56 object-cover rounded-[1.5rem] transition-transform group-hover:scale-105 duration-500"
                  />
                </div>
                {/* Badge */}
                <div className="absolute -bottom-2 -right-2 bg-green-500 text-white px-3 py-1 rounded-full text-[10px] font-bold shadow-lg flex items-center gap-1 border-2 border-white dark:border-gray-800">
                  <CheckCircle2 size={12} />
                  扫码关注
                </div>
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-gray-800 dark:text-gray-200">
                  微信扫码关注公众号
                </p>
                <p className="text-blue-600 dark:text-blue-400 text-xs font-black mt-0.5">
                  「AI取代你我之前」
                </p>
              </div>
            </div>

            {/* Right Column: Actions */}
            <div className="flex flex-col justify-center space-y-8">
              {/* 移动端隐藏关注后可以部分 */}
              <div className="hidden sm:block space-y-4">
                <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                  <MessageSquare size={16} className="text-blue-500" />
                  关注后可以
                </h3>
                <ul className="grid grid-cols-1 gap-3">
                  {['获取AI技术/工具分享', '私信加入交流群', '功能更新抢先看', '私信我你想要的其他功能'].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-xs sm:text-sm text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/30 p-2 rounded-xl border border-gray-100 dark:border-gray-700/50">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0"></div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4 pt-2">
                <button
                  onClick={handleDownload}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-lg shadow-lg shadow-blue-500/30 transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3 group"
                >
                  <span>不关注-直接下载</span>
                  <Download size={20} className="group-hover:translate-y-0.5 transition-transform" />
                </button>

                <label className="flex items-center justify-center sm:justify-start gap-2 cursor-pointer group px-1">
                  <div className="relative flex items-center">
                    <input
                      type="checkbox"
                      checked={dontShowAgain}
                      onChange={(e) => setDontShowAgain(e.target.checked)}
                      className="peer appearance-none w-4 h-4 border-2 border-gray-300 dark:border-gray-600 rounded-md checked:bg-blue-600 checked:border-blue-600 transition-all"
                    />
                    <CheckCircle2
                      size={12}
                      className="absolute left-0.5 text-white opacity-0 peer-checked:opacity-100 transition-opacity"
                    />
                  </div>
                  <span className="text-[11px] text-gray-400 dark:text-gray-500 group-hover:text-gray-700 dark:group-hover:text-gray-300 transition-colors">
                    下次不再弹出此窗口
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
