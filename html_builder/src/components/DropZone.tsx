'use client'
import { useRef, useState, useCallback } from 'react'
import styles from './DropZone.module.css'

interface Props {
  onFile: (file: File) => void
  previewSrc: string | null
  onClear: () => void
}

export default function DropZone({ onFile, previewSrc, onClear }: Props) {
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback((file: File) => {
    if (file?.type.startsWith('image/')) onFile(file)
  }, [onFile])

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }, [handleFile])

  return (
    <div className={styles.wrap}>
      {!previewSrc ? (
        <div
          className={`${styles.zone} ${dragging ? styles.dragging : ''}`}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
        >
          <span className={styles.icon}>🖼️</span>
          <p><strong>Click or drag</strong> image here</p>
          <p className={styles.sub}>PNG · JPG · WebP · GIF</p>
          <input ref={inputRef} type="file" accept="image/*" className={styles.hidden}
            onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
        </div>
      ) : (
        <div className={styles.preview}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewSrc} alt="Preview" className={styles.img} />
          <button onClick={onClear} className={styles.clear}>✕ Remove</button>
        </div>
      )}
    </div>
  )
}
