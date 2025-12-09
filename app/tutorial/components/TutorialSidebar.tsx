'use client'

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { BookOpen, Menu, X } from "lucide-react";
import { lightTheme } from "~/theme/homeTheme";
import { tutorials } from '../tutorialData';

export default function TutorialSidebar() {
  const pathname = usePathname();
  const theme = lightTheme;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    { id: 'index', title: '教程首页', icon: BookOpen, href: '/tutorial' },
    ...tutorials.map(tutorial => ({
      id: tutorial.id,
      title: tutorial.title,
      icon: tutorial.icon,
      href: `/tutorial/${tutorial.id}`
    }))
  ];

  return (
    <>
      {/* 移动端菜单按钮 */}
      <button
        className="md:hidden fixed top-20 left-4 z-40 p-2 rounded-lg backdrop-blur-md"
        style={{
          backgroundColor: theme.background.card,
          borderColor: theme.border.default,
          borderWidth: '1px',
          borderStyle: 'solid',
          color: theme.text.primary,
        }}
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="打开菜单"
      >
        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* 移动端遮罩层 */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-30 bg-black/50"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* 侧边栏 */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 md:z-auto w-64 shrink-0 border-r transform transition-transform duration-300 ease-in-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
        style={{
          borderColor: theme.border.default,
          backgroundColor: theme.background.card,
        }}
      >
        <div className="sticky top-20 p-4 space-y-2 h-[calc(100vh-5rem)] overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold px-2" style={{ color: theme.text.primary }}>
              教程目录
            </h2>
            <button
              className="md:hidden p-1"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="关闭菜单"
              style={{ color: theme.text.primary }}
            >
              <X size={20} />
            </button>
          </div>
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.id === 'index' && pathname === '/tutorial');
              
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${
                    isActive ? 'font-semibold' : ''
                  }`}
                  style={{
                    backgroundColor: isActive ? theme.background.cardHover : 'transparent',
                    color: isActive ? theme.gradient.to : theme.text.primary,
                  }}
                  onClick={() => setMobileMenuOpen(false)}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = theme.background.cardHover;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  <Icon size={20} aria-hidden="true" />
                  <span className="text-sm">{item.title}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>
    </>
  );
}

