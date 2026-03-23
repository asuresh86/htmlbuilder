export type OutputType = 'html-page' | 'html-comp' | 'react-fc' | 'react-tsx' | 'email' | 'landing'
export type Framework = string
export type CssStyle = 'css' | 'scss' | 'less'
export type ColorMode = 'match' | 'dark' | 'light' | 'both'

export interface OutputFile {
  name: string
  lang: string
  code: string
}

export interface GeneratedOutput {
  files: OutputFile[]
}

export interface Options {
  animations: boolean
  comments: boolean
  mobileFirst: boolean
  aria: boolean
  cssVars: boolean
  js: boolean
}

export const OUTPUT_TYPES: [OutputType, string][] = [
  ['html-page', 'HTML Page'],
  ['html-comp', 'HTML Component'],
  ['react-fc',  'React Component'],
  ['react-tsx', 'React + TypeScript'],
  ['email',     'HTML Email'],
  ['landing',   'Landing Section'],
]

export const FRAMEWORKS: Record<OutputType, [string, string][]> = {
  'html-page': [['vanilla','Vanilla'],['tailwind','Tailwind CSS'],['bootstrap','Bootstrap 5'],['css-grid','CSS Grid']],
  'html-comp': [['vanilla','Vanilla'],['tailwind','Tailwind CSS'],['bootstrap','Bootstrap 5'],['css-grid','CSS Grid']],
  'react-fc':  [['inline','Inline Styles'],['styled','Styled Components'],['tailwind','Tailwind CSS'],['emotion','Emotion CSS']],
  'react-tsx': [['inline','Inline Styles'],['styled','Styled Components'],['tailwind','Tailwind CSS'],['emotion','Emotion CSS']],
  'email':     [['vanilla','Inline CSS']],
  'landing':   [['vanilla','Vanilla'],['tailwind','Tailwind CSS'],['bootstrap','Bootstrap 5']],
}

export const CSS_STYLES: [CssStyle, string][] = [['css','CSS'],['scss','SCSS'],['less','LESS']]
export const SUPPORTS_SEP_CSS: OutputType[] = ['html-page','html-comp','landing']

export const LOADING_MSGS = [
  'Reading the layout…',
  'Extracting colors & typography…',
  'Structuring the markup…',
  'Writing styles…',
  'Adding responsive breakpoints…',
  'Polishing final output…',
]
