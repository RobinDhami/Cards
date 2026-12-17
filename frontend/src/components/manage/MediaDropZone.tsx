import { useState, type DragEvent, type ReactNode } from 'react'

function acceptsFile(file: File, accept?: string) {
  if (!accept) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return accept.split(',').some((rule) => {
    const value = rule.trim().toLowerCase()
    if (value.startsWith('.')) return name.endsWith(value)
    if (value.endsWith('/*')) return type.startsWith(value.slice(0, -1))
    return type === value
  })
}

export function MediaDropZone({ children, accept, onFile, disabled = false }: {
  children: ReactNode
  accept?: string
  onFile: (file: File) => void
  disabled?: boolean
}) {
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  function isFileDrag(event: DragEvent) {
    return Array.from(event.dataTransfer.types).includes('Files')
  }
  return <div
    className={`relative rounded-lg ${dragging ? 'outline-2 outline-offset-2 outline-primary bg-primary-soft' : ''}`}
    onChangeCapture={(event) => {
      const input = event.target
      if (!(input instanceof HTMLInputElement) || input.type !== 'file' || !input.files?.[0]) return
      if (!acceptsFile(input.files[0], accept)) {
        input.value = ''
        event.stopPropagation()
        setError('This file type is not supported.')
      } else {
        setError('')
      }
    }}
    onDragOver={(event) => {
      if (!isFileDrag(event)) return
      event.preventDefault()
      event.dataTransfer.dropEffect = disabled ? 'none' : 'copy'
      if (!disabled) setDragging(true)
    }}
    onDragLeave={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false)
    }}
    onDrop={(event) => {
      if (!isFileDrag(event)) return
      event.preventDefault()
      event.stopPropagation()
      setDragging(false)
      if (disabled) return
      const file = event.dataTransfer.files[0]
      if (!file) return
      if (!acceptsFile(file, accept)) {
        setError('This file type is not supported.')
        return
      }
      setError('')
      onFile(file)
    }}
  >
    {children}
    {error ? <p className="mt-1 text-sm text-danger" role="alert">{error}</p> : null}
  </div>
}
