/**
 * 性能检测工具
 * 用于检测设备性能，决定是否启用高性能动画效果
 */

interface PerformanceInfo {
  isHighPerformance: boolean;
  gpuTier: 'high' | 'medium' | 'low';
  shouldEnableGalaxy: boolean;
}

// 缓存检测结果，避免重复检测
let cachedResult: PerformanceInfo | null = null;

/**
 * 检测设备 GPU 性能等级
 */
function detectGPUTier(): 'high' | 'medium' | 'low' {
  if (typeof window === 'undefined') return 'medium';

  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl') as WebGLRenderingContext | null;
  
  if (!gl) {
    return 'low'; // 不支持 WebGL，性能肯定低
  }

  const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
  if (debugInfo) {
    const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) as string;
    const vendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) as string;
    
    // 检测是否是集成显卡
    const isIntegratedGPU = 
      renderer.toLowerCase().includes('intel') ||
      renderer.toLowerCase().includes('integrated') ||
      renderer.toLowerCase().includes('mali') ||
      renderer.toLowerCase().includes('adreno') ||
      vendor.toLowerCase().includes('intel');
    
    if (isIntegratedGPU) {
      return 'low';
    }
    
    // 检测是否是高端显卡
    const isHighEndGPU =
      renderer.toLowerCase().includes('nvidia') ||
      renderer.toLowerCase().includes('amd') ||
      renderer.toLowerCase().includes('radeon') ||
      renderer.toLowerCase().includes('geforce') ||
      renderer.toLowerCase().includes('rtx') ||
      renderer.toLowerCase().includes('gtx');
    
    if (isHighEndGPU) {
      return 'high';
    }
  }

  // 通过硬件并发数判断（CPU 核心数）
  const hardwareConcurrency = navigator.hardwareConcurrency || 4;
  if (hardwareConcurrency >= 8) {
    return 'high';
  } else if (hardwareConcurrency >= 4) {
    return 'medium';
  } else {
    return 'low';
  }
}

/**
 * 检测设备内存
 */
function detectMemory(): 'high' | 'medium' | 'low' {
  if (typeof window === 'undefined') return 'medium';
  
  // @ts-ignore - 某些浏览器支持
  const memory = (performance as any).memory;
  if (memory) {
    const totalGB = memory.jsHeapSizeLimit / (1024 * 1024 * 1024);
    if (totalGB >= 4) {
      return 'high';
    } else if (totalGB >= 2) {
      return 'medium';
    } else {
      return 'low';
    }
  }
  
  return 'medium'; // 无法检测时默认中等
}

/**
 * 通过帧率测试检测性能（快速版本，不阻塞）
 */
async function testFrameRate(): Promise<number> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(30);
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = 400; // 降低分辨率，加快测试
    canvas.height = 300;
    const gl = canvas.getContext('webgl') as WebGLRenderingContext | null;
    
    if (!gl) {
      resolve(30);
      return;
    }

    let frameCount = 0;
    const startTime = performance.now();
    const testDuration = 200; // 缩短测试时间到 200ms，减少阻塞

    function testFrame() {
      if (!gl) {
        resolve(30);
        return;
      }
      
      frameCount++;
      const currentTime = performance.now();
      
      if (currentTime - startTime >= testDuration) {
        const fps = (frameCount / (currentTime - startTime)) * 1000;
        resolve(Math.min(fps, 60));
        return;
      }
      
      // 简单的渲染操作
      gl.clear(gl.COLOR_BUFFER_BIT);
      requestAnimationFrame(testFrame);
    }

    // 延迟一帧开始，避免立即阻塞
    requestAnimationFrame(() => {
      requestAnimationFrame(testFrame);
    });
    
    // 超时保护，快速返回
    setTimeout(() => {
      resolve(frameCount > 10 ? 50 : 30); // 如果已经有一些帧，假设性能还可以
    }, 300);
  });
}

/**
 * 综合检测设备性能
 */
export async function detectPerformance(): Promise<PerformanceInfo> {
  // 如果已经检测过，直接返回缓存结果
  if (cachedResult) {
    return cachedResult;
  }

  // 检查用户偏好设置（localStorage）
  if (typeof window !== 'undefined') {
    const userPreference = localStorage.getItem('enableGalaxy');
    if (userPreference === 'false') {
      cachedResult = {
        isHighPerformance: false,
        gpuTier: 'low',
        shouldEnableGalaxy: false,
      };
      return cachedResult;
    } else if (userPreference === 'true') {
      cachedResult = {
        isHighPerformance: true,
        gpuTier: 'high',
        shouldEnableGalaxy: true,
      };
      return cachedResult;
    }
  }

  const gpuTier = detectGPUTier();
  const memoryTier = detectMemory();
  
  // 如果是低端 GPU，直接返回不启用
  if (gpuTier === 'low') {
    cachedResult = {
      isHighPerformance: false,
      gpuTier: 'low',
      shouldEnableGalaxy: false,
    };
    return cachedResult;
  }

  // 对于中等和高端设备，进行快速帧率测试（不阻塞）
  // 使用 requestIdleCallback 延迟测试，避免阻塞主线程
  if ('requestIdleCallback' in window && typeof window !== 'undefined') {
    return new Promise((resolve) => {
      requestIdleCallback(async () => {
        try {
          const fps = await testFrameRate();
          const shouldEnable = fps >= 45 && (gpuTier === 'high' || memoryTier === 'high');
          
          cachedResult = {
            isHighPerformance: shouldEnable,
            gpuTier,
            shouldEnableGalaxy: shouldEnable,
          };
          resolve(cachedResult);
        } catch {
          // 测试失败时，根据 GPU 等级决定
          cachedResult = {
            isHighPerformance: gpuTier === 'high',
            gpuTier,
            shouldEnableGalaxy: gpuTier === 'high',
          };
          resolve(cachedResult);
        }
      }, { timeout: 1000 });
    });
  } else {
    // 降级方案：不进行帧率测试，仅根据 GPU 和内存判断
    const shouldEnable = gpuTier === 'high' || (gpuTier === 'medium' && memoryTier === 'high');
    
    cachedResult = {
      isHighPerformance: shouldEnable,
      gpuTier,
      shouldEnableGalaxy: shouldEnable,
    };
    return Promise.resolve(cachedResult);
  }
}

/**
 * 快速检测（同步，不进行帧率测试）
 */
export function detectPerformanceSync(): PerformanceInfo {
  if (cachedResult) {
    return cachedResult;
  }

  const gpuTier = detectGPUTier();
  const memoryTier = detectMemory();
  
  // 低端设备不启用
  if (gpuTier === 'low') {
    cachedResult = {
      isHighPerformance: false,
      gpuTier: 'low',
      shouldEnableGalaxy: false,
    };
    return cachedResult;
  }

  // 高端设备启用，中等设备根据内存决定
  const shouldEnable = gpuTier === 'high' || memoryTier === 'high';
  
  cachedResult = {
    isHighPerformance: shouldEnable,
    gpuTier,
    shouldEnableGalaxy: shouldEnable,
  };

  return cachedResult;
}

/**
 * 清除缓存，强制重新检测
 */
export function clearPerformanceCache() {
  cachedResult = null;
}

/**
 * 设置用户偏好
 */
export function setUserPreference(enable: boolean) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('enableGalaxy', enable ? 'true' : 'false');
    clearPerformanceCache();
  }
}

