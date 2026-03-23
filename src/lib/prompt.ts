import type { OutputType, Framework, CssStyle, ColorMode, Options, OutputFile } from './types'
import { FRAMEWORKS } from './types'

interface BuildPromptArgs {
  outputType: OutputType
  framework: Framework
  cssStyle: CssStyle
  colorMode: ColorMode
  separateCSS: boolean
  opts: Options
  extra: string
}

export function buildPrompt(args: BuildPromptArgs): string {
  const { outputType, framework, cssStyle, colorMode, separateCSS, opts, extra } = args
  const isReact = outputType.startsWith('react')
  const isTSX   = outputType === 'react-tsx'
  const cssLang = cssStyle.toUpperCase()
  const fwLabel = (FRAMEWORKS[outputType] || []).find(([v]) => v === framework)?.[1] || framework

  const colorInstruction =
    colorMode === 'match' ? 'Extract and match the exact colors from the image.' :
    colorMode === 'both'  ? 'Support light and dark mode via CSS custom properties.' :
    `Use ${colorMode} mode.`

  const typeDesc: Record<OutputType, string> = {
    'html-page': 'a complete standalone HTML page',
    'html-comp': 'a self-contained HTML snippet (no doctype, just markup + style block)',
    'react-fc':  'a React functional component (default export, single self-contained file)',
    'react-tsx': 'a React TypeScript functional component (default export, single .tsx file, proper types)',
    'email':     'an HTML email template (table-based, inline CSS, email-client-safe)',
    'landing':   'a landing page section (hero/feature/CTA)',
  }

  let styleInstr = ''
  if (isReact) {
    if (framework === 'styled')    styleInstr = 'Use Styled Components — define all styled components inline at the top of the file. Do NOT import from any external file.'
    else if (framework === 'tailwind') styleInstr = 'Use Tailwind CSS utility classes only. Include the Tailwind CDN script tag.'
    else if (framework === 'emotion')  styleInstr = "Use Emotion CSS — use the css helper and cx utilities inline. Import from '@emotion/css'."
    else styleInstr = 'Use plain JavaScript style objects (no external CSS files, no local imports).'
  } else {
    if (separateCSS) {
      styleInstr = `Output TWO files: the HTML/markup file and a separate styles.${cssStyle} file. The HTML must link to styles.${cssStyle}. Write ${cssLang} syntax in the style file.`
    } else {
      styleInstr = `Embed all styles in a <style> block inside the file. Write ${cssLang} syntax.`
    }
  }

  const flags = [
    opts.animations  && '- Add smooth animations and transitions where appropriate.',
    opts.comments    && '- Add inline comments explaining structure and key styles.',
    opts.mobileFirst && '- Write mobile-first CSS with responsive breakpoints.',
    opts.aria        && '- Add ARIA roles and semantic HTML.',
    opts.cssVars     && '- Use CSS custom properties for colours, spacing, and typography.',
    opts.js && !isReact && '- Add relevant vanilla JavaScript for interactivity.',
    extra && `\nExtra instructions: ${extra}`,
  ].filter(Boolean).join('\n')

  const ext = isReact ? (isTSX ? 'tsx' : 'jsx') : 'html'
  const isMultiFile = separateCSS && !isReact

  let fmt = ''
  if (isMultiFile) {
    const cssFileName = `styles.${cssStyle}`
    fmt = `\nReturn your answer in EXACTLY this format — nothing else, no markdown, no backticks:\n===FILE: index.html===\n<complete HTML here>\n===FILE: ${cssFileName}===\n<complete ${cssLang} here>`
  } else if (isReact) {
    fmt = `\nReturn ONLY the raw ${ext} code. No markdown, no backticks, no explanation. The component must be fully self-contained in a single file with no local file imports.`
  } else {
    fmt = `\nReturn ONLY the raw ${outputType === 'html-page' ? 'HTML starting with <!DOCTYPE html>' : 'HTML markup'}. No markdown, no backticks, no explanation.`
  }

  return `You are an expert frontend developer. Analyze this image carefully and convert it into ${typeDesc[outputType]}.

Framework/styling: ${fwLabel}
Style approach: ${styleInstr}
Color: ${colorInstruction}
${flags}
${fmt}`
}

export function parseOutput(raw: string, isReact: boolean, isTSX: boolean): OutputFile[] {
  const matches = [...raw.matchAll(/===FILE:\s*(.+?)===\n([\s\S]*?)(?====FILE:|$)/g)]
  if (matches.length >= 2) {
    return matches.map(m => {
      const name = m[1].trim()
      const code = m[2].trim()
      const ext  = name.split('.').pop() || 'html'
      const lang = ['scss','less','tsx','jsx','ts','css'].includes(ext) ? ext : 'html'
      return { name, lang, code }
    })
  }
  const code = raw.replace(/^```[\w]*\n?/i, '').replace(/\n?```$/, '').trim()
  const ext  = isReact ? (isTSX ? 'tsx' : 'jsx') : 'html'
  return [{ name: isReact ? `Component.${ext}` : 'index.html', lang: ext, code }]
}
