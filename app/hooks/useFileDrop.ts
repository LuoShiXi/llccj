'use client'

import { useEffect, useRef, useState } from 'react'

type UseFileDropOptions = {
  /** 是否允许把文件添加到当前页面（弹窗打开、移动端等场景可关闭） */
  enabled?: boolean
  /** 收到文件后的回调 */
  onFiles: (files: File[]) => void
  /** 禁用状态下用户仍然拖入文件时的回调 */
  onDisabledDrop?: () => void
  /** 提示层显示延迟，避免快速划过时闪烁 */
  showDelay?: number
  /** 提示层隐藏延迟，避免经过子元素时闪烁 */
  hideDelay?: number
}

function isFileDrag(event: DragEvent) {
  const dataTransfer = event.dataTransfer
  if (!dataTransfer) return false

  // drop 事件里可以直接拿到 files，部分浏览器 dragenter/dragover 阶段 types 不稳定
  if (dataTransfer.files && dataTransfer.files.length > 0) return true

  const types = Array.from(dataTransfer.types || []).map((type) =>
    type.toLowerCase()
  )

  if (types.includes('files')) return true
  // Firefox 从系统拖入文件时使用这个类型
  if (types.includes('application/x-moz-file')) return true

  // Safari 在部分场景下 types 为空，用 items 兜底
  return Array.from(dataTransfer.items || []).some((item) => item.kind === 'file')
}

function countFileItems(event: DragEvent) {
  const items = event.dataTransfer?.items
  if (!items) return 0

  let count = 0
  for (let index = 0; index < items.length; index += 1) {
    if (items[index].kind === 'file') count += 1
  }
  return count
}

/**
 * 监听整个窗口的文件拖拽。
 *
 * 只接管「文件」拖拽，非文件拖拽（例如图库缩略图排序）会原样放行，
 * 避免破坏现有的 HTML5 拖拽排序逻辑。
 */
export function useFileDrop({
  enabled = true,
  onFiles,
  onDisabledDrop,
  showDelay = 60,
  hideDelay = 120,
}: UseFileDropOptions) {
  const [isDragging, setIsDragging] = useState(false)
  const [fileCount, setFileCount] = useState(0)

  const dragDepthRef = useRef(0)
  const showTimerRef = useRef<number | null>(null)
  const hideTimerRef = useRef<number | null>(null)
  const enabledRef = useRef(enabled)
  const onFilesRef = useRef(onFiles)
  const onDisabledDropRef = useRef(onDisabledDrop)

  useEffect(() => {
    enabledRef.current = enabled
  }, [enabled])

  useEffect(() => {
    onFilesRef.current = onFiles
  }, [onFiles])

  useEffect(() => {
    onDisabledDropRef.current = onDisabledDrop
  }, [onDisabledDrop])

  useEffect(() => {
    const clearShowTimer = () => {
      if (showTimerRef.current !== null) {
        window.clearTimeout(showTimerRef.current)
        showTimerRef.current = null
      }
    }

    const clearHideTimer = () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current)
        hideTimerRef.current = null
      }
    }

    const reset = () => {
      dragDepthRef.current = 0
      clearShowTimer()
      clearHideTimer()
      setIsDragging(false)
      setFileCount(0)
    }

    const show = () => {
      if (!enabledRef.current) return
      clearHideTimer()
      if (showTimerRef.current !== null) return

      showTimerRef.current = window.setTimeout(() => {
        showTimerRef.current = null
        setIsDragging(true)
      }, showDelay)
    }

    const scheduleHide = () => {
      clearShowTimer()
      clearHideTimer()
      hideTimerRef.current = window.setTimeout(() => {
        hideTimerRef.current = null
        setIsDragging(false)
        setFileCount(0)
      }, hideDelay)
    }

    const handleDragEnter = (event: DragEvent) => {
      if (!isFileDrag(event)) return

      event.preventDefault()
      event.stopPropagation()

      dragDepthRef.current += 1

      const count = countFileItems(event)
      if (count > 0) setFileCount(count)

      show()
    }

    const handleDragOver = (event: DragEvent) => {
      if (!isFileDrag(event)) return

      event.preventDefault()
      event.stopPropagation()

      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = enabledRef.current ? 'copy' : 'none'
      }

      const count = countFileItems(event)
      if (count > 0) setFileCount(count)

      show()
    }

    const handleDragLeave = (event: DragEvent) => {
      if (!isFileDrag(event) && dragDepthRef.current === 0) return

      event.preventDefault()
      event.stopPropagation()

      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1)
      if (dragDepthRef.current === 0) scheduleHide()
    }

    const handleDrop = (event: DragEvent) => {
      if (!isFileDrag(event)) return

      event.preventDefault()
      event.stopPropagation()

      const files = Array.from(event.dataTransfer?.files || [])
      reset()

      if (files.length === 0) return

      if (enabledRef.current) {
        onFilesRef.current(files)
      } else {
        onDisabledDropRef.current?.()
      }
    }

    const handleDragEnd = () => reset()
    const handleWindowBlur = () => reset()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') reset()
    }

    window.addEventListener('dragenter', handleDragEnter, true)
    window.addEventListener('dragover', handleDragOver, true)
    window.addEventListener('dragleave', handleDragLeave, true)
    window.addEventListener('drop', handleDrop, true)
    window.addEventListener('dragend', handleDragEnd, true)
    window.addEventListener('blur', handleWindowBlur)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('dragenter', handleDragEnter, true)
      window.removeEventListener('dragover', handleDragOver, true)
      window.removeEventListener('dragleave', handleDragLeave, true)
      window.removeEventListener('drop', handleDrop, true)
      window.removeEventListener('dragend', handleDragEnd, true)
      window.removeEventListener('blur', handleWindowBlur)
      document.removeEventListener('keydown', handleKeyDown)
      clearShowTimer()
      clearHideTimer()
    }
  }, [showDelay, hideDelay])

  return { isDragging, fileCount }
}
