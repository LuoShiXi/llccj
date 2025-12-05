/**
 * 图片滤镜工具函数
 * 提供多种经典照片滤镜效果，通过 RGB 色彩调整实现不同的视觉风格
 */

// 滤镜结果缓存（key: `${imageUrl}_${filterName}`, value: dataUrl）
const filterCache = new Map();
// 缓存最大数量，避免内存溢出
const MAX_CACHE_SIZE = 50;

/**
 * 限制数值在 0-255 范围内
 */
function clamp(v) {
  return Math.max(0, Math.min(255, v));
}

/**
 * 生成缓存键（使用简单的 hash，避免 data URL 太长）
 */
function getCacheKey(imageSource, filterName) {
  if (typeof imageSource === 'string') {
    // 对于 data URL，使用简单的 hash（取前 100 个字符 + 长度）
    if (imageSource.startsWith('data:')) {
      const hash = imageSource.substring(0, 100) + imageSource.length;
      return `${hash}_${filterName}`;
    }
    return `${imageSource}_${filterName}`;
  }
  // 对于图片元素或 canvas，使用 src 或创建临时标识
  if (imageSource instanceof HTMLImageElement) {
    return `${imageSource.src}_${filterName}`;
  }
  if (imageSource instanceof HTMLCanvasElement) {
    // 对于 canvas，使用尺寸和内容 hash（简化版，使用尺寸）
    return `canvas_${imageSource.width}x${imageSource.height}_${filterName}`;
  }
  return null;
}

/**
 * 清理缓存（FIFO 策略）
 */
function cleanCache() {
  if (filterCache.size > MAX_CACHE_SIZE) {
    // 删除最旧的缓存项（Map 保持插入顺序）
    const firstKey = filterCache.keys().next().value;
    filterCache.delete(firstKey);
  }
}

/**
 * 滤镜函数定义
 */
export const filters = {
  Original: () => {}, // 原始图片，不做处理

  VintageWarm: (r, g, b) => {
    return [r * 1.2 + 30, g * 1.1 + 20, b * 1.05 + 40];
  },

  SoftBlue: (r, g, b) => {
    return [r * 1.1 + 15, g * 1.05 + 20, b * 1.15 + 30];
  },

  HighContrast: (r, g, b) => {
    return [r * 1.4 - 30, g * 1.3 - 20, b * 1.5 - 10];
  },

  FreshGreen: (r, g, b) => {
    return [r * 1.1, g * 1.05 + 10, b * 1.15 + 20];
  },

  BlackWhite: (r, g, b) => {
    let gray = r * 0.299 + g * 0.587 + b * 0.114;
    return [gray, gray, gray];
  },

  RetroVintage: (r, g, b) => {
    r = clamp(r * 1.6);
    g = clamp(g * 1.5);
    b = clamp(b * 1.4);
    return [r - 20, g - 15, b - 10];
  },

  SoftGray: (r, g, b) => {
    let gray = r * 0.299 + g * 0.587 + b * 0.114;
    return [gray * 1.2, gray * 1.2, gray * 1.3];
  },

  WarmVintage: (r, g, b) => {
    return [r * 1.3 + 30, g * 1.1 + 10, b * 0.9 - 10];
  },

  WarmEnhanced: (r, g, b) => {
    return [r * 1.1 + 30, g * 1.08 + 25, b * 1.05 + 15];
  },

  CoolTeal: (r, g, b) => {
    return [r * 1.1 + 20, g * 1.15 + 30, b * 1.3 + 10];
  },

  StrongContrast: (r, g, b) => {
    return [r * 1.4 - 20, g * 1.2 - 10, b * 1.5 + 20];
  },

  SoftWarm: (r, g, b) => {
    return [r * 0.9 + 50, g * 0.95 + 40, b * 1.05 + 30];
  },
};

/**
 * 滤镜中文名称映射
 */
export const filterNamesCN = {
  Original: '原图',
  VintageWarm: '复古暖色',
  SoftBlue: '柔和蓝调',
  HighContrast: '高对比',
  FreshGreen: '清新绿调',
  BlackWhite: '黑白',
  RetroVintage: '复古低保真',
  SoftGray: '柔和灰调',
  WarmVintage: '暖调复古',
  WarmEnhanced: '暖色增强',
  CoolTeal: '冷调青绿',
  StrongContrast: '强对比',
  SoftWarm: '柔和暖色',
};

/**
 * 获取滤镜的中文名称
 * @param {string} filterName - 滤镜英文名称
 * @returns {string} 滤镜中文名称
 */
export function getFilterNameCN(filterName) {
  return filterNamesCN[filterName] || filterName;
}

/**
 * 获取所有滤镜名称列表
 */
export function getFilterNames() {
  return Object.keys(filters);
}

/**
 * 应用滤镜到像素数据（同步处理，确保功能正常）
 * @param {Uint8ClampedArray} data - 像素数据
 * @param {Function} filterFn - 滤镜函数
 */
function applyFilterToPixels(data, filterFn) {
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = filterFn(data[i], data[i + 1], data[i + 2]);
    data[i] = clamp(r);
    data[i + 1] = clamp(g);
    data[i + 2] = clamp(b);
    // data[i + 3] 是 alpha 通道，保持不变
  }
}

/**
 * 压缩图片到指定最大尺寸
 * @param {HTMLImageElement|HTMLCanvasElement} source - 图片源
 * @param {number} maxSize - 最大尺寸（宽度或高度）
 * @returns {HTMLCanvasElement} 压缩后的 canvas
 */
function compressImage(source, maxSize) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法获取canvas上下文');

  let width, height;
  if (source instanceof HTMLImageElement) {
    width = source.naturalWidth || source.width;
    height = source.naturalHeight || source.height;
  } else if (source instanceof HTMLCanvasElement) {
    width = source.width;
    height = source.height;
  } else {
    throw new Error('不支持的图片源类型');
  }

  // 如果图片已经小于最大尺寸，不需要压缩
  if (width <= maxSize && height <= maxSize) {
    canvas.width = width;
    canvas.height = height;
    ctx.drawImage(source, 0, 0);
    return canvas;
  }

  // 计算压缩后的尺寸
  const scale = Math.min(maxSize / width, maxSize / height, 1);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);

  // 使用高质量缩放
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);

  return canvas;
}

/**
 * 对图片应用滤镜
 * @param {HTMLImageElement|HTMLCanvasElement|string} imageSource - 图片源（可以是图片元素、canvas元素或图片URL）
 * @param {string} filterName - 滤镜名称
 * @param {Object} options - 选项
 * @param {number} options.maxSize - 最大尺寸（用于压缩，默认1920，预览图建议80）
 * @param {string} options.format - 输出格式 'jpeg' 或 'png'（默认 'jpeg'）
 * @param {number} options.quality - JPEG质量 0-1（默认 0.85）
 * @param {boolean} options.useCache - 是否使用缓存（默认 true）
 * @returns {Promise<string>} 返回处理后的图片 data URL
 */
export async function applyFilter(imageSource, filterName, options = {}) {
  const {
    maxSize = 1920, // 默认最大尺寸1920px，适合大多数显示场景
    format = 'jpeg', // 默认使用JPEG格式，文件更小
    quality = 0.85, // JPEG质量
    useCache = true, // 启用缓存
  } = options;

  // 原始：直接返回，不做任何渲染或压缩
  if (filterName === 'Original') {
    if (typeof imageSource === 'string') {
      return imageSource;
    }
    if (imageSource instanceof HTMLImageElement) {
      return imageSource.src || '';
    }
    if (imageSource instanceof HTMLCanvasElement) {
      // 返回当前画布内容的 data URL，不进行任何像素处理
      return imageSource.toDataURL('image/png');
    }
    throw new Error('不支持的图片源类型');
  }

  const filterFn = filters[filterName];
  if (!filterFn) {
    throw new Error(`未知的滤镜名称: ${filterName}`);
  }

  // 生成缓存键
  const cacheKey = useCache ? getCacheKey(imageSource, `${filterName}_${maxSize}_${format}_${quality}`) : null;
  
  // 检查缓存
  if (cacheKey && filterCache.has(cacheKey)) {
    return filterCache.get(cacheKey);
  }

  // 创建临时 canvas 用于处理
  let canvas = document.createElement('canvas');
  let ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法获取canvas上下文');

  // 加载图片
  let img;
  if (typeof imageSource === 'string') {
    img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = imageSource;
    });
  } else if (imageSource instanceof HTMLImageElement) {
    img = imageSource;
  } else if (imageSource instanceof HTMLCanvasElement) {
    // 如果是 canvas，先压缩（如果需要）
    canvas = compressImage(imageSource, maxSize);
    ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('无法获取canvas上下文');
    
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    // 应用滤镜
    applyFilterToPixels(data, filterFn);

    ctx.putImageData(imageData, 0, 0);
    const result = canvas.toDataURL(`image/${format}`, format === 'jpeg' ? quality : undefined);
    
    // 缓存结果
    if (cacheKey) {
      cleanCache();
      filterCache.set(cacheKey, result);
    }
    
    return result;
  } else {
    throw new Error('不支持的图片源类型');
  }

  // 先压缩图片（如果需要），避免处理大图
  canvas = compressImage(img, maxSize);
  ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法获取canvas上下文');

  // 获取像素数据
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  // 应用滤镜
  applyFilterToPixels(data, filterFn);

  // 将处理后的像素数据写回 canvas
  ctx.putImageData(imageData, 0, 0);

  // 返回 data URL（使用指定格式）
  const result = canvas.toDataURL(`image/${format}`, format === 'jpeg' ? quality : undefined);
  
  // 缓存结果
  if (cacheKey) {
    cleanCache();
    filterCache.set(cacheKey, result);
  }
  
  return result;
}

/**
 * 清除滤镜缓存
 */
export function clearFilterCache() {
  filterCache.clear();
}
