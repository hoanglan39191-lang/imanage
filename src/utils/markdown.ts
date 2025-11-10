/**
 * Markdown 渲染工具
 * 使用 marked + highlight.js + DOMPurify
 */

import { marked } from 'marked';
import hljs from 'highlight.js';
import DOMPurify from 'dompurify';

// ==================== Marked 配置 ====================

/**
 * 配置 marked 渲染器
 */
function configureMarked() {
  marked.setOptions({
    breaks: true, // 支持 GFM 换行
    gfm: true, // 启用 GitHub Flavored Markdown
  });

  // 自定义渲染器
  const renderer = new marked.Renderer();

  // 代码块渲染
  renderer.code = ({ text, lang }: { text: string; lang?: string }) => {
    const validLanguage = lang && hljs.getLanguage(lang) ? lang : 'plaintext';
    const highlighted = hljs.highlight(text, { language: validLanguage }).value;
    
    return `<pre><code class="hljs language-${validLanguage}">${highlighted}</code></pre>`;
  };

  // 链接渲染(在新窗口打开)
  renderer.link = ({ href, title, tokens }: { href: string; title?: string | null; tokens: any[] }) => {
    const text = tokens.map(t => (t as any).raw || '').join('');
    const titleAttr = title ? ` title="${title}"` : '';
    return `<a href="${href}"${titleAttr} target="_blank" rel="noopener noreferrer">${text}</a>`;
  };

  // 图片渲染
  renderer.image = ({ href, title, text }: { href: string; title?: string | null; text: string }) => {
    const titleAttr = title ? ` title="${title}"` : '';
    const altAttr = text ? ` alt="${text}"` : '';
    return `<img src="${href}"${titleAttr}${altAttr} loading="lazy" style="max-width: 100%;" />`;
  };

  marked.use({ renderer });
}

// 初始化配置
configureMarked();

// ==================== DOMPurify 配置 ====================

/**
 * DOMPurify 安全配置
 */
const PURIFY_CONFIG = {
  ALLOWED_TAGS: [
    'p', 'br', 'strong', 'em', 'u', 's', 'code', 'pre',
    'a', 'img', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'ul', 'ol', 'li', 'blockquote', 'hr',
    'table', 'thead', 'tbody', 'tr', 'th', 'td',
    'div', 'span',
  ],
  ALLOWED_ATTR: [
    'href', 'title', 'target', 'rel',
    'src', 'alt', 'loading',
    'class', 'style',
  ],
  ALLOW_DATA_ATTR: false,
};

// ==================== 主要函数 ====================

/**
 * 渲染 Markdown 为 HTML
 */
export function renderMarkdown(markdown: string): string {
  if (!markdown) return '';
  
  try {
    // 1. 使用 marked 转换 Markdown
    const rawHtml = marked.parse(markdown) as string;
    
    // 2. 使用 DOMPurify 清理 HTML(防止 XSS)
    const cleanHtml = DOMPurify.sanitize(rawHtml, PURIFY_CONFIG);
    
    return cleanHtml;
  } catch (error) {
    console.error('Failed to render markdown:', error);
    return markdown; // 失败时返回原始文本
  }
}

/**
 * 渲染纯文本(去除所有 HTML)
 */
export function renderPlainText(markdown: string): string {
  if (!markdown) return '';
  
  try {
    const html = marked.parse(markdown) as string;
    const clean = DOMPurify.sanitize(html, { ALLOWED_TAGS: [] });
    return clean;
  } catch (error) {
    console.error('Failed to render plain text:', error);
    return markdown;
  }
}

/**
 * 提取 Markdown 中的代码块
 */
export function extractCodeBlocks(markdown: string): Array<{ language: string; code: string }> {
  const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
  const blocks: Array<{ language: string; code: string }> = [];
  
  let match;
  while ((match = codeBlockRegex.exec(markdown)) !== null) {
    blocks.push({
      language: match[1] || 'plaintext',
      code: match[2].trim(),
    });
  }
  
  return blocks;
}

/**
 * 高亮代码
 */
export function highlightCode(code: string, language: string = 'plaintext'): string {
  try {
    const validLanguage = hljs.getLanguage(language) ? language : 'plaintext';
    const result = hljs.highlight(code, { language: validLanguage });
    return result.value;
  } catch (error) {
    console.error('Failed to highlight code:', error);
    return code;
  }
}

/**
 * 自动检测代码语言
 */
export function detectLanguage(code: string): string {
  try {
    const result = hljs.highlightAuto(code);
    return result.language || 'plaintext';
  } catch (error) {
    console.error('Failed to detect language:', error);
    return 'plaintext';
  }
}

/**
 * 从 Markdown 中提取纯文本摘要
 */
export function extractSummary(markdown: string, maxLength: number = 100): string {
  const plainText = renderPlainText(markdown);
  const cleaned = plainText.replace(/\s+/g, ' ').trim();
  
  if (cleaned.length <= maxLength) return cleaned;
  return cleaned.slice(0, maxLength) + '...';
}

/**
 * 统计 Markdown 字数
 */
export function countWords(markdown: string): number {
  const plainText = renderPlainText(markdown);
  const words = plainText.trim().split(/\s+/);
  return words.filter(word => word.length > 0).length;
}

/**
 * 检查是否包含代码块
 */
export function hasCodeBlocks(markdown: string): boolean {
  return /```[\s\S]*?```/.test(markdown);
}

/**
 * 检查是否包含链接
 */
export function hasLinks(markdown: string): boolean {
  return /\[.*?\]\(.*?\)/.test(markdown) || /https?:\/\/[^\s]+/.test(markdown);
}

/**
 * 检查是否包含图片
 */
export function hasImages(markdown: string): boolean {
  return /!\[.*?\]\(.*?\)/.test(markdown);
}

// ==================== React 组件辅助函数 ====================

/**
 * 为 React 组件创建安全的 HTML props
 */
export function createSafeHtmlProps(markdown: string) {
  return {
    dangerouslySetInnerHTML: {
      __html: renderMarkdown(markdown),
    },
  };
}

/**
 * 流式渲染辅助：为不完整的代码块添加闭合标记
 */
export function sanitizeStreamingMarkdown(markdown: string): string {
  // 检查是否有未闭合的代码块
  const openBlocks = (markdown.match(/```/g) || []).length;
  
  // 如果数量为奇数，说明有未闭合的代码块
  if (openBlocks % 2 !== 0) {
    return markdown + '\n```';
  }
  
  return markdown;
}

