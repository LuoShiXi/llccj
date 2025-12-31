import { Scissors, Grid3x3 } from "lucide-react";

export interface TutorialStep {
  title: string;
  content: string; // 50-100字
  image?: string;
  imageAlt?: string;
}

export interface TutorialTip {
  title: string;
  content: string[];
}

export interface TutorialFAQ {
  question: string;
  answer: string;
}

export interface Tutorial {
  id: string;
  icon: any;
  title: string;
  subtitle: string; // 100字内导读
  keywords: string[];
  steps: TutorialStep[]; // 3步核心步骤
  tips?: TutorialTip[];
  faqs?: TutorialFAQ[];
  seoTitle: string; // 40-50字符
  seoDescription: string; // 100字内
  relatedTutorials?: string[];
}

export const tutorials: Tutorial[] = [
  {
    id: 'crop',
    icon: Scissors,
    title: '免费在线图片裁剪教程：3步精准裁剪',
    subtitle: '无需下载App，在浏览器中通过图片自由编辑工具进行精准裁剪。隐私安全，高清无损。适合头像、封面、社交媒体配图。',
    keywords: ['图片裁剪', '在线裁剪', '图片剪裁', '照片裁剪', '图片编辑裁剪', '图片自由编辑'],
    seoTitle: '图片自由编辑工具：3步精准裁剪教程 | IMeL',
    seoDescription: '无需下载App，在浏览器中使用图片自由编辑工具进行精准裁剪。隐私安全，高清无损。适合头像、封面、社交媒体配图。',
    steps: [
      {
        title: '1. 双击进入裁剪模式',
        content: '在画布上双击任意图片，进入裁剪界面。裁剪框显示在图片中心，带有8个控制点（四角+四边中点）和网格辅助线。支持自由调整裁剪区域，无固定比例限制。',
        image: '/img/caijian1.png',
        imageAlt: 'IMeL 双击图片进入裁剪模式步骤演示'
      },
      {
        title: '2. 调整裁剪区域',
        content: '拖动8个控制点自由调整裁剪区域大小和位置。拖动裁剪框内部可移动整个裁剪区域。拖动空白处可移动图片位置。使用放大/缩小按钮调整图片缩放，方便查看细节。',
        image: '/gif/caijian.gif',
        imageAlt: 'IMeL 拖动控制点调整裁剪区域演示'
      },
      {
        title: '3. 确认裁剪导出',
        content: '调整好裁剪区域后，点击"确认裁剪"按钮完成裁剪。裁剪后图片立即应用到画布，保持原图清晰度，无画质损失。如需重新裁剪，可再次双击图片。',
        image: '',
        imageAlt: 'IMeL 确认裁剪并导出高清图片步骤演示'
      }
    ],
    tips: [
      {
        title: '常见坑',
        content: [
          '裁剪后模糊？检查导出清晰度设置，确保≥2x。裁剪操作本身不会损失画质，模糊可能是导出清晰度设置过低导致。',
          '裁剪框太小？使用放大按钮放大图片，或拖动控制点扩大裁剪区域，最小尺寸为50x50像素。'
        ]
      },
      {
        title: '高级招',
        content: [
          '精确裁剪：使用放大按钮放大图片查看细节，拖动图片位置选择最佳裁剪区域。',
          '批量处理：裁剪后继续使用滤镜、调整大小等操作，无需重新上传。',
          '快速重置：点击重置按钮可快速恢复初始裁剪框位置和大小。'
        ]
      },
      {
        title: '手机端',
        content: [
          '双指缩放查看细节，单指拖动调整裁剪框，3秒上手。',
          '支持触摸手势，操作流畅，与桌面端功能完全一致。',
          '控制点自动增大，方便触摸操作。'
        ]
      }
    ],
    faqs: [
      {
        question: '为什么裁剪后图片模糊？',
        answer: '选择高清模式，确保导出清晰度≥2x。裁剪操作本身不会损失画质，模糊可能是导出清晰度设置过低导致。裁剪时使用原始图片尺寸，保证高清输出。'
      },
      {
        question: '支持哪些裁剪比例？',
        answer: '支持自由调整裁剪区域，无固定比例限制。通过拖动8个控制点可以调整成任何你需要的比例，如1:1正方形、16:9横屏、9:16竖屏、4:3、3:2等，完全自由控制。'
      },
      {
        question: '裁剪后可以撤销吗？',
        answer: '可以。如果裁剪结果不满意，可以再次双击图片进入裁剪模式重新裁剪。裁剪操作会替换原图，建议在确认前仔细调整裁剪区域。'
      },
      {
        question: '如何精确裁剪？',
        answer: '使用放大按钮放大图片，可以更精确地查看细节。拖动图片位置选择最佳裁剪区域，拖动8个控制点精确调整裁剪框大小和位置。'
      }
    ],
    relatedTutorials: ['collage']
  },
  {
    id: 'collage',
    icon: Grid3x3,
    title: '图片自由编辑工具教程：拼接裁剪全攻略',
    subtitle: '无需下载App，在浏览器中进行图片自由编辑、裁剪、滤镜与多图拼接。隐私安全，高清导出。适合朋友圈/淘宝主图。',
    keywords: ['图片自由编辑', '多图拼接', '长图制作', '图片拼接', '合并长图', '长图生成器', '图片合成', '九宫格拼图'],
    seoTitle: '图片自由编辑工具教程：拼接裁剪全攻略 | IMeL',
    seoDescription: '无需下载App，在浏览器中进行图片自由编辑、裁剪、滤镜与多图拼接。隐私安全，高清导出。适合朋友圈/淘宝主图。',
    steps: [
      {
        title: '1. 上传图片',
        content: '拖拽或点击上传JPG/PNG图片（最多36张）。上传后图片显示在底部图片库，支持拖拽排序调整顺序。',
        image: '/img/shangchuan1.png',
        imageAlt: 'IMeL 上传多张图片步骤演示'
      },
      {
        title: '2. 拖拽拼接',
        content: '点击图片库缩略图添加到画布，拖拽调整位置。选择布局模式：自动排列（PC端支持1-10列，移动端支持1-6列）或自由拖拽。可设置图片间距（0-20px），让拼接更整齐。',
        image: '/img/shangchuan2.png',
        imageAlt: 'IMeL 拖拽拼接图片演示，支持自动排列'
      },
      {
        title: '3. 导出分享',
        content: '点击"下载"按钮，选择导出清晰度（1x、2x、3x、4x）。选择下载方式：按画布尺寸（含背景边框）或按图片区域（仅图片内容）。PNG格式，支持透明背景。',
        image: '/img/shangchuan3.png',
        imageAlt: 'IMeL 导出拼接结果，支持1x、2x、3x、4x多倍清晰度导出'
      }
    ],
    tips: [
      {
        title: '常见坑',
        content: [
          '间距太小导致拥挤？设置图片间距（0-20px），让图片排列更整齐。',
          '长图超出画布？选择"不限制比例"模式，画布自动调整大小，或选择9:16竖屏比例。',
          '自动排列列数不够？PC端支持1-10列，移动端支持1-6列，根据设备选择合适的列数。'
        ]
      },
      {
        title: '高级招',
        content: [
          '制作九宫格：设置3列3行，启用自动排列，图片间距设为0，确保对齐。',
          '图片大小不一致？先调整每张图片大小，再排列。建议拼接前先裁剪，确保比例一致。',
          '排列&间距：间距设置和自动排列功能已整合到同一面板，操作更便捷。'
        ]
      },
      {
        title: '手机端',
        content: [
          '双指缩放，单指拖动，3秒上手。支持触摸操作，与桌面端功能完全一致。',
          '横滑查看步骤，响应式布局，移动端体验流畅。'
        ]
      }
    ],
    faqs: [
      {
        question: '为什么导出模糊？',
        answer: '选高清模式，导出清晰度≥2x。支持1x、2x、3x、4x多倍清晰度，最高可导出4x超高清图片，满足专业需求。RAW模式支持高清无损，4x清晰度适合打印和高质量输出。'
      },
      {
        question: '支持多少张图？',
        answer: '最多支持36张图片同时拼接。内存足够的情况下，理论上可以处理更多图片。'
      },
      {
        question: '如何制作九宫格拼图？',
        answer: '设置3列3行，启用自动排列功能，图片间距设为0，一键生成完美九宫格。PC端支持1-10列，移动端支持1-6列。'
      },
      {
        question: '长图制作有什么技巧？',
        answer: '设置列数为1，使用自动排列垂直排列。或手动拖拽调整位置。选择"不限制比例"或"9:16"竖屏比例。'
      }
    ],
    relatedTutorials: ['crop']
  }
];
