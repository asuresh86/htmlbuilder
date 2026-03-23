'use client'
import { useState, useRef } from 'react'
import DropZone from '@/components/DropZone'
import OptionPanel from '@/components/OptionPanel'
import CodePanel from '@/components/CodePanel'
import { buildPrompt, parseOutput } from '@/lib/prompt'
import type { OutputType, Framework, CssStyle, ColorMode, Options, GeneratedOutput } from '@/lib/types'
import { FRAMEWORKS, LOADING_MSGS } from '@/lib/types'
import styles from './page.module.css'

export default function Home() {
  const [imageBase64, setImageBase64] = useState<string | null>(null)
  const [imageType,   setImageType]   = useState<string | null>(null)
  const [previewSrc,  setPreviewSrc]  = useState<string | null>(null)
  const [loading,     setLoading]     = useState(false)
  const [loadingMsg,  setLoadingMsg]  = useState(LOADING_MSGS[0])
  const [error,       setError]       = useState('')
  const [output,      setOutput]      = useState<GeneratedOutput | null>(null)
  const loadingRef = useRef<NodeJS.Timeout | null>(null)

  // Options
  const [outputType,  setOutputType]  = useState<OutputType>('html-page')
  const [framework,   setFramework]   = useState<Framework>('vanilla')
  const [cssStyle,    setCssStyle]    = useState<CssStyle>('css')
  const [colorMode,   setColorMode]   = useState<ColorMode>('match')
  const [separateCSS, setSeparateCSS] = useState(false)
  const [opts, setOpts] = useState<Options>({
    animations: true, comments: true, mobileFirst: true, aria: false, cssVars: true, js: false,
  })
  const [extra, setExtra] = useState('')

  const handleFile = (file: File) => {
    setImageType(file.type)
    const reader = new FileReader()
    reader.onload = (e) => {
      const src = e.target?.result as string
      setPreviewSrc(src)
      setImageBase64(src.split(',')[1])
    }
    reader.readAsDataURL(file)
  }

  const clearImage = () => {
    setImageBase64(null); setImageType(null); setPreviewSrc(null)
  }

  const changeOutputType = (t: OutputType) => {
    setOutputType(t)
    setFramework(FRAMEWORKS[t][0][0])
    if (!['html-page','html-comp','landing'].includes(t)) setSeparateCSS(false)
  }

  const toggleOpt = (key: keyof Options) => setOpts(o => ({ ...o, [key]: !o[key] }))

  const startLoadingCycle = () => {
    let i = 0; setLoadingMsg(LOADING_MSGS[0])
    loadingRef.current = setInterval(() => {
      i = (i + 1) % LOADING_MSGS.length
      setLoadingMsg(LOADING_MSGS[i])
    }, 2200)
  }

  const generate = async () => {
    if (!imageBase64 || !imageType) return
    setError(''); setOutput(null); setLoading(true); startLoadingCycle()
    try {
      const prompt = buildPrompt({ outputType, framework, cssStyle, colorMode, separateCSS, opts, extra })
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64, imageType, prompt }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
      const isReact = outputType.startsWith('react')
      const files = parseOutput(data.text, isReact, outputType === 'react-tsx')
      setOutput({ files })
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      if (loadingRef.current) clearInterval(loadingRef.current)
      setLoading(false)
    }
  }

  const canGenerate = !!imageBase64 && !loading

  return (
    <div className={styles.root}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.logo}>✦</div>
        <h1 className={styles.title}>
          Image<span className={styles.titleAccent}>→</span>HTML Studio
        </h1>
        <div className={styles.headerRight}>
          <span className={styles.badge}>Powered by Claude</span>
        </div>
      </header>

      <div className={styles.workspace}>
        {/* Left panel */}
        <aside className={styles.sidebar}>
          <div className={styles.sideSection}>
            <div className={styles.sectionLabel}>01 — Image</div>
            <DropZone onFile={handleFile} previewSrc={previewSrc} onClear={clearImage} />
          </div>

          <div className={styles.sideSection} style={{ flex: 1 }}>
            <div className={styles.sectionLabel}>02 — Settings</div>
            <OptionPanel
              outputType={outputType}
              framework={framework}
              cssStyle={cssStyle}
              colorMode={colorMode}
              separateCSS={separateCSS}
              opts={opts}
              extra={extra}
              onOutputType={changeOutputType}
              onFramework={setFramework}
              onCssStyle={setCssStyle}
              onColorMode={setColorMode}
              onSeparateCSS={setSeparateCSS}
              onOpt={toggleOpt}
              onExtra={setExtra}
            />
          </div>

          <div className={styles.sideFooter}>
            <button
              onClick={generate}
              disabled={!canGenerate}
              className={`${styles.genBtn} ${canGenerate ? styles.genBtnReady : ''}`}
            >
              {loading ? (
                <span className={styles.genBtnInner}>
                  <span className={styles.genSpinner} />
                  Generating…
                </span>
              ) : imageBase64 ? '⚡ Generate Code' : '↑ Upload an image first'}
            </button>
          </div>
        </aside>

        {/* Right panel */}
        <main className={styles.main}>
          <CodePanel output={output} loading={loading} loadingMsg={loadingMsg} error={error} />
        </main>
      </div>
    </div>
  )
}
