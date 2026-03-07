// @ts-ignore
import MarkdownIt from 'markdown-it'
// @ts-ignore
import markdownItKatex from 'markdown-it-katex'
import hljs from 'highlight.js'
import 'highlight.js/styles/atom-one-light.css'

// Create markdown-it instance with code highlighting
const md = new MarkdownIt({
  highlight(str: string, lang: string) {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return hljs.highlight(str, { language: lang, ignoreIllegals: true }).value
      } catch (__) {}
    }
    return '' // use external default escaping
  },
  breaks: true,
  linkify: true,
  html: true,
})

// Add LaTeX support
md.use(markdownItKatex)

// Custom rule for double-link syntax: [[title]]
// This will be processed after markdown parsing in the component
const defaultRender = md.renderer.rules.text

md.renderer.rules.text = function (tokens: any[], idx: number, options: any, env: any, self: any) {
  let content = tokens[idx].content
  // Replace [[title]] with a marker that will be processed in Vue
  content = content.replace(/\[\[([^\]]+)\]\]/g, '<wiki-link title="$1">$1</wiki-link>')
  return content
}

// Add id to headings for TOC
md.renderer.rules.heading_open = function (tokens: any[], idx: number, options: any, env: any, self: any) {
  const token = tokens[idx]
  const level = parseInt(token.tag.substring(1))
  
  // Get heading text from next token
  let headingText = ''
  if (idx + 1 < tokens.length && tokens[idx + 1].type === 'inline') {
    headingText = (tokens[idx + 1].content || '')
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/\n/g, '') // Remove newlines
      .trim()
  }
  
  const id = generateHeadingId(headingText)
  
  return `<h${level} id="${id}" class="heading-with-anchor">`
}

function generateHeadingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-\u4e00-\u9fa5]/g, '') // Include Chinese characters
    .substring(0, 100)
}

export function renderMarkdown(content: string): string {
  return md.render(content)
}

// Extract plain text for preview (remove markdown syntax)
export function getPlainTextPreview(content: string, length: number = 80): string {
  // Remove markdown syntax
  let text = content
    .replace(/^#+\s/gm, '') // Remove headings
    .replace(/[*_~`]/g, '') // Remove formatting marks
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1') // Extract link text
    .replace(/\[\[([^\]]+)\]\]/g, '$1') // Extract wiki link text
    .replace(/>\s/g, '') // Remove blockquotes
    .trim()

  // Get first line or truncate
  return text.substring(0, length) + (text.length > length ? '...' : '')
}

export interface TocItem {
  level: number
  text: string
  id: string
}

// Extract table of contents from markdown content
export function extractTableOfContents(content: string): TocItem[] {
  const toc: TocItem[] = []
  const headingRegex = /^(#{1,6})\s+(.+)$/gm
  let match

  while ((match = headingRegex.exec(content)) !== null) {
    const level = (match[1] as string).length
    const text = (match[2] as string).trim()
    const id = generateHeadingId(text)
    toc.push({ level, text, id })
  }

  return toc
}

