import type { Metadata } from 'next'
import { tutorials } from '../tutorialData'

const SITE_URL = "https://llccj.cn";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const { id } = resolvedParams;
  const tutorial = tutorials.find(t => t.id === id);
  
  if (!tutorial) {
    return {
      title: "教程未找到 - 在线图片编辑工具",
    };
  }

  const PAGE_URL = `${SITE_URL}/tutorial/${id}`;
  const TITLE = tutorial.seoTitle; // 已经是40-50字符
  const DESCRIPTION = tutorial.seoDescription; // 已经是100字内
  const KEYWORDS = tutorial.keywords.join(',');
  const IMAGE_URL = `${SITE_URL}/img/LOGO.png`;

  return {
    title: TITLE,
    description: DESCRIPTION,
    keywords: KEYWORDS,
    authors: [{ name: "IMeL" }],
    robots: "index, follow",
    openGraph: {
      type: "article",
      url: PAGE_URL,
      title: TITLE,
      description: DESCRIPTION,
      images: [
        {
          url: IMAGE_URL,
          width: 1200,
          height: 630,
        },
      ],
      locale: "zh_CN",
      siteName: "在线图片编辑工具",
    },
    twitter: {
      card: "summary_large_image",
      title: TITLE,
      description: DESCRIPTION,
      images: [IMAGE_URL],
    },
    alternates: {
      canonical: PAGE_URL,
    },
    other: {
      "mobile-web-app-capable": "yes",
      "apple-mobile-web-app-capable": "yes",
      "application-name": "在线图片编辑工具",
      "theme-color": "#3b82f6",
    },
  };
}

export default function TutorialDetailLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}

