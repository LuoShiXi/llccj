import {AVCanvas} from '@webav/av-canvas'
import {
  ImgClip,
  MediaStreamClip,
  VisibleSprite,
  renderTxt2ImgBitmap,
} from '@webav/av-cliper'
import {useEffect, useRef, useState} from 'react'
import {AVRecorder} from '@webav/av-recorder'

async function loadFile(accept) {
  const [fileHandle] = await window.showOpenFilePicker({
    types: [{accept}],
  })
  return fileHandle.getFile()
}

export default function LVideo() {
  const [stateText, setStateText] = useState('')
  const avCvsRef = useRef(null)
  const recorderRef = useRef(null)
  const mediaElementsRef = useRef([])
  const spritesRef = useRef([])
  const isPlayingRef = useRef(false) // 新增：跟踪AVCanvas是否在播放

  useEffect(() => {
    return () => {
      cleanupResources()
    }
  }, [])

  function cleanupResources() {
    // 停止录制器
    if (recorderRef.current) {
      recorderRef.current.stop()
      recorderRef.current = null
    }

    // 停止AVCanvas播放
    if (avCvsRef.current && isPlayingRef.current) {
      avCvsRef.current.pause()
      isPlayingRef.current = false
    }

    // 释放所有sprites和media streams
    spritesRef.current.forEach(sprite => {
      if (sprite.clip?.stream) {
        // 停止所有媒体流的tracks
        sprite.clip.stream.getTracks().forEach(track => track.stop())
      }
    })
    spritesRef.current = []

    // 释放所有创建的媒体元素
    mediaElementsRef.current.forEach(el => {
      if (el.srcObject) {
        el.srcObject.getTracks().forEach(track => track.stop())
      }
      el.src = ''
      el.remove()
    })
    mediaElementsRef.current = []

    // 销毁AVCanvas
    if (avCvsRef.current) {
      avCvsRef.current.destroy()
      avCvsRef.current = null
    }
  }

  function createEl(tagName) {
    const el = document.createElement(tagName)
    mediaElementsRef.current.push(el)
    return el
  }

  async function startRecord() {
    if (!avCvsRef.current) return

    // 开始AVCanvas播放
    if (!isPlayingRef.current) {
      avCvsRef.current.play({start: 0, end: Infinity})
      isPlayingRef.current = true
    }

    const fileHandle = await window.showSaveFilePicker({
      suggestedName: `WebAV-${Date.now()}.mp4`,
    })
    const writer = await fileHandle.createWritable()
    recorderRef.current = new AVRecorder(avCvsRef.current.captureStream(), {
      bitrate: 5e6,
    })
    recorderRef.current.start().pipeTo(writer).catch(console.error)
  }

  async function handleAddCamera() {
    if (!avCvsRef.current) return
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    })
    const spr = new VisibleSprite(new MediaStreamClip(stream))
    await avCvsRef.current.addSprite(spr)
    spritesRef.current.push(spr)
  }

  async function handleAddScreen() {
    if (!avCvsRef.current) return
    const stream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: true,
    })
    const spr = new VisibleSprite(new MediaStreamClip(stream))
    await avCvsRef.current.addSprite(spr)
    spritesRef.current.push(spr)
  }

  async function handleAddImage() {
    if (!avCvsRef.current) return
    const localFile = await loadFile({
      'image/*': ['.png', '.gif', '.jpeg', '.jpg'],
    })
    const opts = localFile.name.endsWith('.gif')
      ? {type: 'image/gif', stream: localFile.stream()}
      : localFile.stream()
    const spr = new VisibleSprite(new ImgClip(opts))
    // spr.time.offset = 5e6 // 视频第 10s 开始绘制素材
    // spr.setAnimation(
    //   {
    //     '0%': { x: 0, y: 0 },
    //     '25%': { x: 10, y: 0 },
    //     '50%': { x: 20, y: 0 },
    //     '75%': { x: 30, y: 0 },
    //     '100%': { x: 60, y: 0 },
    //   },
    //   { duration: 4e6, iterCount: 1 },
    // );
    // spr.on('propsChange', res => {
    //   // console.log(res)
    // })
    await avCvsRef.current.addSprite(spr)
    spritesRef.current.push(spr)
  }

  async function handleAddVideo() {
    if (!avCvsRef.current) return
    const videoEl = createEl('video')
    videoEl.src = URL.createObjectURL(
      await loadFile({'video/*': ['.webm', '.mp4', '.mov', '.mkv']})
    )
    videoEl.loop = true
    videoEl.autoplay = true
    await videoEl.play()

    const stream = videoEl.captureStream()
    const spr = new VisibleSprite(new MediaStreamClip(stream))
    await avCvsRef.current.addSprite(spr)
    spritesRef.current.push(spr)
  }

  async function handleAddAudio() {
    if (!avCvsRef.current) return
    const audioEl = createEl('audio')
    audioEl.src = URL.createObjectURL(
      await loadFile({'audio/*': ['.mp3', '.wav', '.ogg', '.m4a']})
    ) // 修正为audio/*
    audioEl.loop = true
    audioEl.autoplay = true
    await audioEl.play()

    const stream = audioEl.captureStream()
    const spr = new VisibleSprite(new MediaStreamClip(stream))
    await avCvsRef.current.addSprite(spr)
    spritesRef.current.push(spr)
  }

  async function handleAddText() {
    if (!avCvsRef.current) return
    const spr = new VisibleSprite(
      new ImgClip(
        await renderTxt2ImgBitmap('示例文字', 'font-size: 80px; color: red;')
      )
    )
    await avCvsRef.current.addSprite(spr)
    spritesRef.current.push(spr)
  }

  async function handleStartRecord() {
    await startRecord()
    setStateText('录制中...')
  }

  async function handleStopRecord() {
    // 停止AVCanvas播放
    if (avCvsRef.current && isPlayingRef.current) {
      avCvsRef.current.pause()
      isPlayingRef.current = false
    }

    cleanupResources()
    setStateText('视频已保存')
  }

  function initCvs(attachEl) {
    if (!attachEl) return
    avCvsRef.current = new AVCanvas(attachEl, {
      bgColor: '#333',
      width: 1920,
      height: 1080,
    })
    // 不再立即调用play()
    avCvsRef.current.on('activeSpriteChange', (s) => {
      // Active sprite changed
    })
  }

  return (
    <section className="p-3">
      <div className="mb-2">添加素材：</div>
      <div className="flex flex-wrap gap-2 mb-4">
        <button className="btn-primary" disabled onClick={handleAddCamera}>
          Camera & Micphone
        </button>
        <button className="btn-primary" disabled onClick={handleAddScreen}>
          Share screen
        </button>
        <button className="btn-primary" onClick={handleAddImage}>
          Image
        </button>
        <button className="btn-primary" onClick={handleAddVideo}>
          Video
        </button>
        <button className="btn-primary" onClick={handleAddAudio}>
          Audio
        </button>
        <button className="btn-primary" onClick={handleAddText}>
          Text
        </button>
      </div>
      <hr className="my-4"/>
      <div className="flex items-center gap-4 mb-2">
        <button
          className="btn-green"
          onClick={handleStartRecord}
        >
          Start Record
        </button>
        <button
          className="btn-red"
          onClick={handleStopRecord}
        >
          Stop Record
        </button>
        <span className="text-gray-600">{stateText}</span>
      </div>
      <div
        ref={initCvs}
        className="relative aspect-video overflow-hidden"
      >
      </div>
    </section>
  )
}
