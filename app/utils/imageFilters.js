/**
 * 图片滤镜工具函数
 * 参考 Instagram 风格的经典滤镜效果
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

  _1977: (r, g, b) => {
    return [r * 1.2 + 30, g * 1.1 + 20, b * 1.05 + 40];
  },

  Aden: (r, g, b) => {
    return [r * 1.1 + 15, g * 1.05 + 20, b * 1.15 + 30];
  },

  Clarendon: (r, g, b) => {
    return [r * 1.4 - 30, g * 1.3 - 20, b * 1.5 - 10];
  },

  Gingham: (r, g, b) => {
    return [r * 1.1, g * 1.05 + 10, b * 1.15 + 20];
  },

  Inkwell: (r, g, b) => {
    let gray = r * 0.299 + g * 0.587 + b * 0.114;
    return [gray, gray, gray];
  },

  LoFi: (r, g, b) => {
    r = clamp(r * 1.6);
    g = clamp(g * 1.5);
    b = clamp(b * 1.4);
    return [r - 20, g - 15, b - 10];
  },

  Moon: (r, g, b) => {
    let gray = r * 0.299 + g * 0.587 + b * 0.114;
    return [gray * 1.2, gray * 1.2, gray * 1.3];
  },

  Nashville: (r, g, b) => {
    return [r * 1.3 + 30, g * 1.1 + 10, b * 0.9 - 10];
  },

  Valencia: (r, g, b) => {
    return [r * 1.1 + 30, g * 1.08 + 25, b * 1.05 + 15];
  },

  Walden: (r, g, b) => {
    return [r * 1.1 + 20, g * 1.15 + 30, b * 1.3 + 10];
  },

  XPro2: (r, g, b) => {
    return [r * 1.4 - 20, g * 1.2 - 10, b * 1.5 + 20];
  },

  Reyes: (r, g, b) => {
    return [r * 0.9 + 50, g * 0.95 + 40, b * 1.05 + 30];
  },
};

/**
 * 滤镜中文名称映射
 */
export const filterNamesCN = {
  Original: '原始',
  _1977: '1977',
  Aden: '亚丁',
  Clarendon: '克拉伦登',
  Gingham: '格子布',
  Inkwell: '墨水瓶',
  LoFi: '低保真',
  Moon: '月光',
  Nashville: '纳什维尔',
  Valencia: '瓦伦西亚',
  Walden: '瓦尔登',
  XPro2: 'X-Pro2',
  Reyes: '雷耶斯',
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
 * 对图片应用滤镜
 * @param {HTMLImageElement|HTMLCanvasElement|string} imageSource - 图片源（可以是图片元素、canvas元素或图片URL）
 * @param {string} filterName - 滤镜名称
 * @returns {Promise<string>} 返回处理后的图片 data URL
 */
export async function applyFilter(imageSource, filterName) {
  // 如果选择原始滤镜，直接返回原图
  if (filterName === 'Original') {
    if (typeof imageSource === 'string') {
      return imageSource;
    }
    // 如果是元素，转换为 data URL
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (imageSource instanceof HTMLImageElement) {
      canvas.width = imageSource.naturalWidth || imageSource.width;
      canvas.height = imageSource.naturalHeight || imageSource.height;
      ctx.drawImage(imageSource, 0, 0);
    } else if (imageSource instanceof HTMLCanvasElement) {
      canvas.width = imageSource.width;
      canvas.height = imageSource.height;
      ctx.drawImage(imageSource, 0, 0);
    }
    return canvas.toDataURL('image/png');
  }

  const filterFn = filters[filterName];
  if (!filterFn) {
    throw new Error(`未知的滤镜名称: ${filterName}`);
  }

  // 检查缓存（暂时禁用，确保功能正常）
  // const cacheKey = getCacheKey(imageSource, filterName);
  // if (cacheKey && filterCache.has(cacheKey)) {
  //   return filterCache.get(cacheKey);
  // }
  const cacheKey = null; // 暂时禁用缓存

  // 创建临时 canvas 用于处理
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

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
    // 如果是 canvas，直接使用
    canvas.width = imageSource.width;
    canvas.height = imageSource.height;
    ctx.drawImage(imageSource, 0, 0);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    // 应用滤镜
    applyFilterToPixels(data, filterFn);

    ctx.putImageData(imageData, 0, 0);
    const result = canvas.toDataURL('image/png');
    
    // 缓存结果（暂时禁用）
    // if (cacheKey) {
    //   cleanCache();
    //   filterCache.set(cacheKey, result);
    // }
    
    return result;
  } else {
    throw new Error('不支持的图片源类型');
  }

  // 设置 canvas 尺寸
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;

  // 绘制图片到 canvas
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  // 获取像素数据
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  // 应用滤镜
  applyFilterToPixels(data, filterFn);

  // 将处理后的像素数据写回 canvas
  ctx.putImageData(imageData, 0, 0);

  // 返回 data URL
  const result = canvas.toDataURL('image/png');
  
  // 缓存结果（暂时禁用）
  // if (cacheKey) {
  //   cleanCache();
  //   filterCache.set(cacheKey, result);
  // }
  
  return result;
}

/**
 * 清除滤镜缓存
 */
export function clearFilterCache() {
  filterCache.clear();
}

