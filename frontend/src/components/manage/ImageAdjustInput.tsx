import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Cropper from 'react-easy-crop'
import type { Area, Point } from 'react-easy-crop'
import Check from 'lucide-react/dist/esm/icons/check.js'
import ImageIcon from 'lucide-react/dist/esm/icons/image.js'
import Minus from 'lucide-react/dist/esm/icons/minus.js'
import Plus from 'lucide-react/dist/esm/icons/plus.js'
import RotateCcw from 'lucide-react/dist/esm/icons/rotate-ccw.js'
import Upload from 'lucide-react/dist/esm/icons/upload.js'
import { MediaDropZone } from './MediaDropZone'
import X from 'lucide-react/dist/esm/icons/x.js'

const checkerboard = '[background:repeating-conic-gradient(#e2e8f0_0%_25%,white_0%_50%)_0_0/16px_16px]'
const dialogButton = 'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-(--manage-line) bg-(--manage-surface) px-3.5 text-(length:--t2c-text-xs) font-semibold text-(--manage-ink) cursor-pointer disabled:cursor-wait disabled:opacity-60'
const sliderClass = 'grid gap-2 [&>span]:flex [&>span]:items-center [&>span]:justify-between [&>span]:gap-2 [&_strong]:text-(length:--t2c-text-xs) [&_b]:text-(length:--t2c-text-xs) [&_b]:text-(--manage-muted) [&_input]:w-full [&_input]:accent-(--manage-accent) [&_button]:grid [&_button]:size-8 [&_button]:shrink-0 [&_button]:place-items-center [&_button]:rounded-lg [&_button]:border [&_button]:border-(--manage-line) [&_button]:bg-(--manage-surface)'

export type ImageAdjustMode = 'profile' | 'logo' | 'cover' | 'featured'

const imageModeConfig = {
  profile: { aspect: 1, width: 800, height: 800, cropShape: 'round' as const, guidance: 'Center the face inside the circular safe area.' },
  logo: { aspect: 1, width: 800, height: 800, cropShape: 'rect' as const, guidance: 'Use Fit for a full wordmark, or Fill and zoom in for a square mark that should occupy more of the tile.' },
  cover: { aspect: 2.08, width: 1248, height: 600, cropShape: 'rect' as const, guidance: 'This is a wide 2.08:1 banner (1248 × 600). Portrait images are intentionally cropped; keep the important area in the frame.' },
  featured: { aspect: 1.5, width: 1200, height: 800, cropShape: 'rect' as const, guidance: 'Frame the strongest part of this work sample.' },
}

function imageFromUrl(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.addEventListener('load', () => resolve(image))
    image.addEventListener('error', reject)
    image.setAttribute('crossOrigin', 'anonymous')
    image.src = url
  })
}

function rotatedBounds(width: number, height: number, rotation: number) {
  const radians = rotation * Math.PI / 180
  return {
    width: Math.abs(Math.cos(radians) * width) + Math.abs(Math.sin(radians) * height),
    height: Math.abs(Math.sin(radians) * width) + Math.abs(Math.cos(radians) * height),
  }
}

async function adjustedImageFile({
  sourceUrl,
  sourceName,
  crop,
  rotation,
  mode,
  padding,
  background,
}: {
  sourceUrl: string
  sourceName: string
  crop: Area
  rotation: number
  mode: ImageAdjustMode
  padding: number
  background: 'transparent' | 'white'
}) {
  const image = await imageFromUrl(sourceUrl)
  const bounds = rotatedBounds(image.naturalWidth, image.naturalHeight, rotation)
  const rotationCanvas = document.createElement('canvas')
  rotationCanvas.width = Math.ceil(bounds.width)
  rotationCanvas.height = Math.ceil(bounds.height)
  const rotationContext = rotationCanvas.getContext('2d')
  if (!rotationContext) throw new Error('Image editor is unavailable in this browser.')

  rotationContext.translate(rotationCanvas.width / 2, rotationCanvas.height / 2)
  rotationContext.rotate(rotation * Math.PI / 180)
  rotationContext.translate(-image.naturalWidth / 2, -image.naturalHeight / 2)
  rotationContext.drawImage(image, 0, 0)

  const cropCanvas = document.createElement('canvas')
  cropCanvas.width = Math.max(1, Math.round(crop.width))
  cropCanvas.height = Math.max(1, Math.round(crop.height))
  const cropContext = cropCanvas.getContext('2d')
  if (!cropContext) throw new Error('Image editor is unavailable in this browser.')
  cropContext.drawImage(
    rotationCanvas,
    Math.max(0, crop.x),
    Math.max(0, crop.y),
    crop.width,
    crop.height,
    0,
    0,
    cropCanvas.width,
    cropCanvas.height,
  )

  const config = imageModeConfig[mode]
  const output = document.createElement('canvas')
  output.width = config.width
  output.height = config.height
  const outputContext = output.getContext('2d')
  if (!outputContext) throw new Error('Image editor is unavailable in this browser.')
  if (background === 'white' || mode !== 'logo') {
    outputContext.fillStyle = '#ffffff'
    outputContext.fillRect(0, 0, output.width, output.height)
  }

  const inset = mode === 'logo' ? Math.round(Math.min(output.width, output.height) * padding / 200) : 0
  outputContext.drawImage(cropCanvas, inset, inset, output.width - inset * 2, output.height - inset * 2)

  const mimeType = mode === 'logo' ? 'image/png' : 'image/jpeg'
  const extension = mode === 'logo' ? 'png' : 'jpg'
  const baseName = sourceName.replace(/\.[^.]+$/, '') || 'profile-image'
  const blob = await new Promise<Blob>((resolve, reject) => {
    output.toBlob((result) => result ? resolve(result) : reject(new Error('The adjusted image could not be created.')), mimeType, 0.92)
  })
  return new File([blob], `${baseName}-adjusted.${extension}`, { type: mimeType })
}

export function ImageAdjustInput({
  label,
  mode,
  currentUrl,
  onChange,
}: {
  label: string
  mode: ImageAdjustMode
  currentUrl?: string
  onChange: (file: File | null) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const pendingPreviewRef = useRef('')
  const [sourceUrl, setSourceUrl] = useState('')
  const [sourceFile, setSourceFile] = useState<File | null>(null)
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState('')
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [padding, setPadding] = useState(0)
  const [background, setBackground] = useState<'transparent' | 'white'>(mode === 'logo' ? 'transparent' : 'white')
  const [fitMode, setFitMode] = useState<'fit' | 'fill'>('fit')
  const [croppedArea, setCroppedArea] = useState<Area | null>(null)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')
  const config = imageModeConfig[mode]
  const supportsFitMode = mode === 'logo' || mode === 'cover'
  const isFitMode = supportsFitMode && fitMode === 'fit'

  useEffect(() => () => {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl)
  }, [sourceUrl])

  useEffect(() => () => {
    if (pendingPreviewRef.current) URL.revokeObjectURL(pendingPreviewRef.current)
  }, [])

  useEffect(() => {
    // Once the saved image arrives from the API, it supersedes the temporary preview.
    if (!currentUrl || !pendingPreviewRef.current) return
    URL.revokeObjectURL(pendingPreviewRef.current)
    pendingPreviewRef.current = ''
    setPendingPreviewUrl('')
  }, [currentUrl])

  useEffect(() => {
    if (!sourceUrl) return
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !working) closeEditor()
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  })

  function resetAdjustments() {
    setCrop({ x: 0, y: 0 })
    // Zoom is relative to the cropper's object-fit baseline: Fit always starts at 100%.
    setZoom(1)
    setRotation(0)
    setPadding(0)
    setBackground(mode === 'logo' ? 'transparent' : 'white')
    setError('')
  }

  function selectFile(file: File | null) {
    if (!file) return
    if (sourceUrl) URL.revokeObjectURL(sourceUrl)
    const nextUrl = URL.createObjectURL(file)
    setSourceFile(file)
    setSourceUrl(nextUrl)
    setFitMode('fit')
    resetAdjustments()
  }

  function setPendingPreview(file: File) {
    if (pendingPreviewRef.current) URL.revokeObjectURL(pendingPreviewRef.current)
    const nextUrl = URL.createObjectURL(file)
    pendingPreviewRef.current = nextUrl
    setPendingPreviewUrl(nextUrl)
  }

  function closeEditor() {
    if (sourceUrl) URL.revokeObjectURL(sourceUrl)
    setSourceUrl('')
    setSourceFile(null)
    setError('')
  }

  async function applyImage() {
    if (!sourceFile || !croppedArea) return
    setWorking(true)
    setError('')
    try {
      const file = await adjustedImageFile({
        sourceUrl,
        sourceName: sourceFile.name,
        crop: croppedArea,
        rotation,
        mode,
        padding,
        background,
      })
      setPendingPreview(file)
      onChange(file)
      closeEditor()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The image could not be adjusted.')
    } finally {
      setWorking(false)
    }
  }

  const previewUrl = pendingPreviewUrl || currentUrl

  return (
    <>
      <MediaDropZone accept="image/png,image/jpeg,image/webp" onFile={selectFile}>
      <label className="group relative grid min-h-20 cursor-pointer grid-cols-[42px_minmax(0,1fr)_auto] items-center gap-2.5 rounded-lg border border-dashed border-(--manage-line) bg-(--manage-surface) p-2.5 hover:border-(--manage-accent) focus-within:outline-2 focus-within:outline-(--manage-accent) max-[400px]:grid-cols-[36px_minmax(0,1fr)]">
        <span className="grid size-[42px] place-items-center overflow-hidden rounded-lg border border-(--manage-line) bg-(--t2c-theme-surface-subtle) text-(--manage-accent)">
          {previewUrl ? <img className="size-full object-contain" src={previewUrl} alt="" /> : <ImageIcon size={19} aria-hidden="true" />}
        </span>
        <span>
          <strong className="block text-(length:--t2c-text-sm) font-medium text-(--manage-ink)">{label}</strong>
          <small className="mt-0.5 block text-(length:--t2c-text-xs) leading-(--t2c-leading-help) text-(--manage-muted)">{pendingPreviewUrl ? 'Image ready. Save your changes to publish it.' : 'Drop an image here or choose one to crop.'}</small>
        </span>
        <span className="inline-flex items-center gap-1 rounded-lg border border-(--manage-line) bg-(--manage-surface) px-2.5 py-1.5 text-(length:--t2c-text-xs) font-semibold text-(--manage-accent) max-[400px]:col-start-2 max-[400px]:w-fit"><Upload size={13} /> Choose</span>
        <input className="sr-only" ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => { selectFile(event.target.files?.[0] ?? null); event.currentTarget.value = '' }} />
      </label>
      </MediaDropZone>

      {sourceUrl ? createPortal(
        <div className="fixed inset-0 z-[210] grid place-items-center overflow-y-auto bg-slate-900/60 px-3 py-5 backdrop-blur-sm" role="presentation" onMouseDown={(event) => {
          if (event.currentTarget === event.target && !working) closeEditor()
        }}>
          <section className="w-full max-w-[980px] overflow-hidden rounded-2xl border border-(--manage-line) bg-(--manage-surface) text-(--manage-ink) shadow-2xl max-[760px]:max-h-[96vh] max-[760px]:overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="image-adjust-title">
            <header className="flex items-center justify-between gap-3.5 border-b border-(--manage-line) px-5 py-4">
              <div>
                <h2 className="m-0 text-(length:--t2c-text-xl) font-semibold" id="image-adjust-title">Adjust {label.toLowerCase()}</h2>
                <p className="mt-1 mb-0 text-(length:--t2c-text-xs) text-(--manage-muted)">{config.guidance}</p>
              </div>
              <button className="grid size-9 place-items-center rounded-lg bg-(--t2c-theme-surface-subtle) disabled:cursor-wait" type="button" onClick={closeEditor} disabled={working} aria-label="Close image editor"><X size={18} /></button>
            </header>

            <div className="grid grid-cols-[minmax(0,1.45fr)_minmax(260px,0.75fr)] gap-5 p-5 max-[760px]:grid-cols-1">
              <div className={`relative overflow-hidden rounded-xl border border-(--manage-line) bg-white ${mode === 'cover' ? 'aspect-[2.08/1]' : 'min-h-[480px] max-[760px]:min-h-[340px]'} ${background === 'transparent' ? checkerboard : ''} [&_.reactEasyCrop_CropArea]:border-2 [&_.reactEasyCrop_CropArea]:border-dashed [&_.reactEasyCrop_CropArea]:border-teal-500 ${mode === 'profile' ? '[&_.reactEasyCrop_CropArea]:shadow-[0_0_0_9999em_rgba(15,23,42,0.54)]' : '[&_.reactEasyCrop_CropArea]:shadow-[0_0_0_9999em_rgba(255,255,255,0.63)]'}`}>
                <Cropper
                  image={sourceUrl}
                  crop={crop}
                  zoom={zoom}
                  rotation={rotation}
                  aspect={config.aspect}
                  cropShape={config.cropShape}
                  objectFit={isFitMode ? 'contain' : 'cover'}
                  restrictPosition={!isFitMode}
                  minZoom={mode === 'logo' && isFitMode ? 0.5 : 1}
                  maxZoom={3}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onRotationChange={setRotation}
                  onCropComplete={(_, pixels) => setCroppedArea(pixels)}
                  showGrid={mode !== 'logo'}
                />
              </div>

              <aside className="grid content-start gap-[18px]">
                {supportsFitMode ? (
                  <div className="grid grid-cols-2 overflow-hidden rounded-lg border border-(--manage-line)" aria-label={`${label} fit mode`}>
                    {(['fit', 'fill'] as const).map((item) => (
                      <button className={`min-h-10 cursor-pointer text-(length:--t2c-text-xs) font-semibold capitalize ${fitMode === item ? 'bg-(--manage-accent) text-white' : 'bg-(--manage-surface) text-(--manage-ink)'}`} type="button" onClick={() => {
                        setFitMode(item)
                        resetAdjustments()
                      }} key={item}>{item === 'fit' ? 'Fit' : 'Fill'}</button>
                    ))}
                  </div>
                ) : null}

                <label className={sliderClass}>
                  <span><strong>Zoom</strong><b>{Math.round(zoom * 100)}%</b></span>
                  <span><button type="button" onClick={() => setZoom((value) => Math.max(mode === 'logo' ? 0.5 : 1, value - 0.1))}><Minus size={14} /></button><input type="range" min={mode === 'logo' ? 0.5 : 1} max="3" step="0.01" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} /><button type="button" onClick={() => setZoom((value) => Math.min(3, value + 0.1))}><Plus size={14} /></button></span>
                </label>

                <label className={sliderClass}>
                  <span><strong>Rotation</strong><b>{rotation}°</b></span>
                  <span><button type="button" onClick={() => setRotation((value) => Math.max(-180, value - 90))}><RotateCcw size={14} /></button><input type="range" min="-180" max="180" step="1" value={rotation} onChange={(event) => setRotation(Number(event.target.value))} /><button type="button" onClick={() => setRotation((value) => Math.min(180, value + 90))}><RotateCcw className="-scale-x-100" size={14} /></button></span>
                </label>

                {mode === 'logo' ? (
                  <>
                    <label className={sliderClass}>
                      <span><strong>Padding</strong><b>{padding}%</b></span>
                      <span><button type="button" onClick={() => setPadding((value) => Math.max(0, value - 4))}><Minus size={14} /></button><input type="range" min="0" max="40" step="1" value={padding} onChange={(event) => setPadding(Number(event.target.value))} /><button type="button" onClick={() => setPadding((value) => Math.min(40, value + 4))}><Plus size={14} /></button></span>
                    </label>
                    <div className="grid gap-2">
                      <strong className="text-(length:--t2c-text-xs)">Background</strong>
                      <div className="grid grid-cols-2 gap-2">
                        {(['transparent', 'white'] as const).map((item) => (
                          <button className={`relative grid min-h-[70px] cursor-pointer place-items-center gap-1 rounded-lg border bg-(--manage-surface) text-(length:--t2c-text-xs) ${item === background ? 'border-2 border-(--manage-accent) text-(--manage-accent)' : 'border-(--manage-line)'}`} type="button" onClick={() => setBackground(item)} key={item}>
                            {item === background ? <Check className="absolute top-1 right-1" size={12} /> : null}<span className={`size-[34px] rounded-md border border-(--manage-line) bg-white ${item === 'transparent' ? checkerboard : ''}`} />{item === 'transparent' ? 'Transparent' : 'White'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                ) : null}

                <button className={`${dialogButton} w-fit`} type="button" onClick={() => resetAdjustments()}><RotateCcw size={14} /> Reset adjustments</button>
                {error ? <p className="text-(length:--t2c-text-xs) text-(--t2c-theme-danger)" role="alert">{error}</p> : null}
              </aside>
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-(--manage-line) px-5 py-4">
              <button className={dialogButton} type="button" onClick={() => inputRef.current?.click()} disabled={working}><ImageIcon size={15} /> Choose another</button>
              <span className="flex gap-2">
                <button className={dialogButton} type="button" onClick={closeEditor} disabled={working}>Cancel</button>
                <button className={`${dialogButton} min-w-[120px] border-(--manage-accent) bg-(--manage-accent) text-white`} type="button" onClick={() => void applyImage()} disabled={working || !croppedArea}>{working ? 'Applying…' : 'Apply image'}</button>
              </span>
            </footer>
          </section>
        </div>,
        document.body,
      ) : null}
    </>
  )
}
