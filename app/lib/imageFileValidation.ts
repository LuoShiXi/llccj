/**
 * 图片文件校验与通用限制。
 *
 * 这些限制同时用于多图上传（useImageUpload）和单图上传（裁剪、马赛克），
 * 避免不同页面出现不同的格式/大小行为。
 */
export const MAX_FILE_SIZE = 30 * 1024 * 1024
export const MAX_IMAGE_SIDE = 16384
export const MAX_IMAGE_PIXELS = 100_000_000
export const MEMORY_WARNING_PIXELS = 300_000_000
export const DECODE_CONCURRENCY = 3

export type ImageFileRejectReason =
  | "empty"
  | "heic"
  | "svg"
  | "unsupported"
  | "tooLarge"
  | "dimensions"
  | "decode"

const SUPPORTED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/pjpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/bmp",
  "image/x-ms-bmp",
])

const SUPPORTED_EXTENSIONS = new Set([
  "jpg",
  "jpeg",
  "jpe",
  "png",
  "webp",
  "gif",
  "avif",
  "bmp",
])

const HEIC_MIME_TYPES = new Set([
  "image/heic",
  "image/heif",
  "image/heic-sequence",
  "image/heif-sequence",
])

const HEIC_EXTENSIONS = new Set(["heic", "heif"])
const SVG_MIME_TYPE = "image/svg+xml"

export function getFileExtension(name = "") {
  const dotIndex = name.lastIndexOf(".")
  return dotIndex >= 0 ? name.slice(dotIndex + 1).toLowerCase() : ""
}

export function getImageFileRejectReason(
  file: File | null | undefined
): ImageFileRejectReason | null {
  if (!file || file.size <= 0) return "empty"

  const type = (file.type || "").toLowerCase()
  const extension = getFileExtension(file.name)

  if (HEIC_MIME_TYPES.has(type) || HEIC_EXTENSIONS.has(extension)) return "heic"
  if (type === SVG_MIME_TYPE || extension === "svg") return "svg"

  if (type) {
    if (SUPPORTED_MIME_TYPES.has(type)) return null
    // 某些系统会给图片带别名 MIME，扩展名可识别时仍然放行
    if (type.startsWith("image/") && SUPPORTED_EXTENSIONS.has(extension)) return null
    return "unsupported"
  }

  return SUPPORTED_EXTENSIONS.has(extension) ? null : "unsupported"
}

export function getImageRejectMessage(reason: ImageFileRejectReason) {
  switch (reason) {
    case "empty":
      return "文件为空或无法读取"
    case "heic":
      return "HEIC/HEIF 文件暂不支持，请先转换为 JPG/PNG"
    case "svg":
      return "SVG 文件暂不支持"
    case "unsupported":
      return "不是支持的图片格式"
    case "tooLarge":
      return "图片超过 30MB，请压缩后再试"
    case "dimensions":
      return "图片尺寸过大（单边超过 16384px 或总像素超过 1 亿）"
    case "decode":
      return "图片无法解码，请换一张图片试试"
    default:
      return "无法读取该图片"
  }
}

export function loadImageDimensions(url: string) {
  return new Promise<{ width: number; height: number } | null>((resolve) => {
    const image = new Image()

    image.onload = () => {
      const width = image.naturalWidth || image.width || 0
      const height = image.naturalHeight || image.height || 0
      resolve(width > 0 && height > 0 ? { width, height } : null)
    }

    image.onerror = () => resolve(null)
    image.src = url
  })
}

/**
 * 校验单个图片文件。成功时返回可直接使用的 object URL；
 * 失败时会自动释放已经创建的 object URL。
 */
export async function validateImageFile(
  file: File
): Promise<
  | { ok: true; url: string; width: number; height: number }
  | { ok: false; reason: ImageFileRejectReason }
> {
  const reason = getImageFileRejectReason(file)
  if (reason) return { ok: false, reason }

  if (file.size > MAX_FILE_SIZE) {
    return { ok: false, reason: "tooLarge" }
  }

  const url = URL.createObjectURL(file)
  const dimensions = await loadImageDimensions(url)

  if (!dimensions) {
    URL.revokeObjectURL(url)
    return { ok: false, reason: "decode" }
  }

  const { width, height } = dimensions
  if (
    width > MAX_IMAGE_SIDE ||
    height > MAX_IMAGE_SIDE ||
    width * height > MAX_IMAGE_PIXELS
  ) {
    URL.revokeObjectURL(url)
    return { ok: false, reason: "dimensions" }
  }

  return { ok: true, url, width, height }
}

export function buildImageRejectMessage(
  reasons: Partial<Record<ImageFileRejectReason | "duplicate", number>>,
  maxImages: number,
  limitSkipped: number
) {
  const parts: string[] = []

  if (reasons.empty) parts.push(`${reasons.empty} 个文件为空或无法读取`)
  if (reasons.heic) parts.push(`${reasons.heic} 个 HEIC/HEIF 文件暂不支持，请先转换为 JPG/PNG`)
  if (reasons.svg) parts.push(`${reasons.svg} 个 SVG 文件暂不支持`)
  if (reasons.unsupported) parts.push(`${reasons.unsupported} 个文件不是支持的图片格式`)
  if (reasons.tooLarge) parts.push(`${reasons.tooLarge} 张图片超过 30MB`)
  if (reasons.dimensions) {
    parts.push(`${reasons.dimensions} 张图片尺寸过大（单边超过 16384px 或总像素超过 1 亿）`)
  }
  if (reasons.decode) parts.push(`${reasons.decode} 张图片无法解码`)
  if (reasons.duplicate) parts.push(`已跳过 ${reasons.duplicate} 张重复图片`)
  if (limitSkipped > 0) {
    parts.push(`已达到 ${maxImages} 张上限，${limitSkipped} 张未添加`)
  }

  return parts.join("；")
}
