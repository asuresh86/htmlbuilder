'use client'
import { useState } from 'react'
import type { GeneratedOutput } from '@/lib/types'
import styles from './CodePanel.module.css'

interface Props {
  output: GeneratedOutput | null
  loading: boolean
  loadingMsg: string
  error: string
}

export default function CodePanel({ output, loading, loadingMsg, error }: Props) {
  const [activeFile, setActiveFile]   = useState(0)
  const [activeTab,  setActiveTab]    = useState<'code' | 'preview'>('code')
  const [copied,     setCopied]       = useState(false)

  const canPreview = !!output?.files.find(f => f.name.endsWith('.html'))
  const currentFile = output?.files[activeFile]

  const getPreviewHtml = () => {
    if (!output) return ''
    const html = output.files.find(f => f.name.endsWith('.html'))
    const css  = output.files.find(f => /\.(css|scss|less)$/.test(f.name))
    if (!html) return ''
    return css ? html.code.replace('</head>', `<style>${css.code}</style></head>`) : html.code
  }

  const copyCode = async () => {
    if (!currentFile) return
    await navigator.clipboard.writeText(currentFile.code)
    setCopied(true); setTimeout(() => setCopied(false), 1800)
  }

  const downloadFile = (f: { name: string; code: string }) => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([f.code], { type: 'text/plain' }))
    a.download = f.name; a.click()
  }

  return (
    <div className={styles.root}>
      {/* Tab bar */}
      <div className={styles.tabBar}>
        <button className={`${styles.tab} ${activeTab === 'code' ? styles.tabActive : ''}`}
          onClick={() => setActiveTab('code')}>Code</button>
        {canPreview && (
          <button className={`${styles.tab} ${activeTab === 'preview' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('preview')}>Preview</button>
        )}

        {output && output.files.length > 1 && activeTab === 'code' && (
          <div className={styles.fileTabs}>
            {output.files.map((f, i) => (
              <button key={i} onClick={() => setActiveFile(i)}
                className={`${styles.fileTab} ${activeFile === i ? styles.fileTabActive : ''}`}>
                {f.name}
              </button>
            ))}
          </div>
        )}

        {output && (
          <div className={styles.actions}>
            <button className={`${styles.actBtn} ${copied ? styles.actBtnHi : ''}`} onClick={copyCode}>
              {copied ? '✓ Copied' : 'Copy'}
            </button>
            {output.files.length > 1
              ? <button className={styles.actBtn} onClick={() => output.files.forEach(f => downloadFile(f))}>↓ All</button>
              : <button className={styles.actBtn} onClick={() => downloadFile(output.files[0])}>↓ Download</button>
            }
          </div>
        )}
      </div>

      {/* Output area */}
      <div className={styles.area}>
        {loading && (
          <div className={styles.overlay}>
            <div className={styles.spinner} />
            <div className={styles.loadTitle}>Analyzing your image…</div>
            <div className={styles.loadSub}>{loadingMsg}</div>
          </div>
        )}

        {error && <div className={styles.error}>⚠ {error}</div>}

        {!output && !loading && (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>⟡</div>
            <p>Upload an image and hit Generate<br/>to convert it into code.</p>
          </div>
        )}

        {output && activeTab === 'code' && currentFile && (
          <div className={styles.codeWrap}>
            <pre className={styles.pre}>{currentFile.code}</pre>
          </div>
        )}

        {output && activeTab === 'preview' && canPreview && (
          <iframe srcDoc={getPreviewHtml()} sandbox="allow-scripts"
            className={styles.iframe} title="Preview" />
        )}
      </div>
    </div>
  )
}
