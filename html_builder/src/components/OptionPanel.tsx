'use client'
import type { OutputType, CssStyle, ColorMode, Options } from '@/lib/types'
import { OUTPUT_TYPES, FRAMEWORKS, CSS_STYLES, SUPPORTS_SEP_CSS } from '@/lib/types'
import styles from './OptionPanel.module.css'

interface Props {
  outputType: OutputType
  framework: string
  cssStyle: CssStyle
  colorMode: ColorMode
  separateCSS: boolean
  opts: Options
  extra: string
  onOutputType: (v: OutputType) => void
  onFramework: (v: string) => void
  onCssStyle: (v: CssStyle) => void
  onColorMode: (v: ColorMode) => void
  onSeparateCSS: (v: boolean) => void
  onOpt: (key: keyof Options) => void
  onExtra: (v: string) => void
}

export default function OptionPanel(p: Props) {
  const isReact = p.outputType.startsWith('react')
  const showCssLang = !isReact && p.framework !== 'tailwind' && p.framework !== 'bootstrap'
  const showSepCss  = SUPPORTS_SEP_CSS.includes(p.outputType)

  return (
    <div className={styles.root}>

      {/* Output Type */}
      <div className={styles.sec}>
        <div className={styles.secLbl}>Output Type</div>
        <div className={styles.typeGrid}>
          {OUTPUT_TYPES.map(([v, l]) => (
            <button key={v} onClick={() => p.onOutputType(v)}
              className={`${styles.typeBtn} ${p.outputType === v ? styles.typeBtnActive : ''}`}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Framework */}
      <div className={styles.sec}>
        <div className={styles.secLbl}>Framework</div>
        <select className={styles.sel} value={p.framework} onChange={e => p.onFramework(e.target.value)}>
          {(FRAMEWORKS[p.outputType] || []).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>

        {showCssLang && (
          <>
            <div className={styles.secLbl} style={{ marginTop: 12 }}>Style Language</div>
            <div className={styles.cssRow}>
              {CSS_STYLES.map(([v, l]) => (
                <button key={v} onClick={() => p.onCssStyle(v)}
                  className={`${styles.cssBtn} ${p.cssStyle === v ? styles.cssBtnActive : ''}`}>
                  {l}
                </button>
              ))}
            </div>
          </>
        )}

        {showSepCss && (
          <label className={`${styles.check} ${p.separateCSS ? styles.checkOn : ''}`}>
            <input type="checkbox" checked={p.separateCSS} onChange={e => p.onSeparateCSS(e.target.checked)} className={styles.checkInput} />
            <span className={styles.checkBox}>{p.separateCSS ? '✓' : ''}</span>
            Separate styles.{p.cssStyle} file
          </label>
        )}
      </div>

      {/* Color + Toggles */}
      <div className={styles.sec}>
        <div className={styles.secLbl}>Color Mode</div>
        <select className={styles.sel} value={p.colorMode} onChange={e => p.onColorMode(e.target.value as ColorMode)}>
          <option value="match">Match image colors</option>
          <option value="dark">Dark mode</option>
          <option value="light">Light mode</option>
          <option value="both">Both (CSS vars)</option>
        </select>

        <div className={styles.secLbl} style={{ marginTop: 12 }}>Options</div>
        <div className={styles.checkGrid}>
          {([
            ['animations', 'Animations'],
            ['comments',   'Comments'],
            ['mobileFirst','Mobile-first'],
            ['aria',       'ARIA attrs'],
            ['cssVars',    'CSS vars'],
            ['js',         'Add JS'],
          ] as [keyof Options, string][]).map(([id, lbl]) => (
            <label key={id} className={`${styles.check} ${p.opts[id] ? styles.checkOn : ''}`}>
              <input type="checkbox" checked={p.opts[id]} onChange={() => p.onOpt(id)} className={styles.checkInput} />
              <span className={styles.checkBox}>{p.opts[id] ? '✓' : ''}</span>
              {lbl}
            </label>
          ))}
        </div>
      </div>

      {/* Extra Instructions */}
      <div className={styles.sec}>
        <div className={styles.secLbl}>Extra Instructions</div>
        <textarea
          className={styles.textarea}
          value={p.extra}
          onChange={e => p.onExtra(e.target.value)}
          placeholder="e.g. 'Dark glassmorphism', 'Pulse on hover'…"
          rows={3}
        />
      </div>
    </div>
  )
}
