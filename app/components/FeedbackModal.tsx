'use client';

import React from 'react';
import { X, MessageSquare } from 'lucide-react';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FeedbackModal({ isOpen, onClose }: FeedbackModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden relative animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors z-10"
          aria-label="关闭"
        >
          <X size={20} className="text-gray-500 dark:text-gray-400" />
        </button>

        {/* Header */}
        <div className="pt-10 pb-6 px-8 text-center bg-gradient-to-b from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-800">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-blue-600 dark:text-blue-400">
            <MessageSquare size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">建议反馈</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            您的每一条建议对网站的优化都至关重要，我都会虚心接受并尽快实现
          </p>
        </div>

        {/* Content */}
        <div className="px-8 pb-10 flex flex-col items-center gap-6">
          <div className="p-3 bg-white border border-gray-100 rounded-2xl shadow-sm">
            <img
              src="/img/wechat.jpg"
              alt="微信 gzh 二维码"
              className="w-48 h-48 object-cover rounded-xl"
            />
          </div>

          <div className="text-center space-y-2">
            <p className="font-bold text-gray-800 dark:text-gray-200">
              扫码关注 gzh 私信反馈
            </p>
            <div className="flex items-center justify-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                1小时内我会及时回复您
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Click outside to close */}
      <div className="absolute inset-0 -z-10" onClick={onClose} />
    </div>
  );
}
