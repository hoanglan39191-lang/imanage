/**
 * Markdown 渲染器组件
 * 
 * 使用增强的代码块渲染 Markdown 内容
 */

import { useMemo } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import CodeBlockEnhanced from './CodeBlockEnhanced';
import { createRoot } from 'react-dom/client';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

/**
 * 自定义 Marked 渲染器
 */
const createRenderer = () => {
  const renderer = new marked.Renderer();

  // 覆盖代码块渲染（marked v17+ API）
  renderer.code = ({ text, lang, escaped }: any) => {
    // 生成唯一 ID
    const id = `code-block-${Math.random().toString(36).substr(2, 9)}`;
    
    // 返回占位符，稍后用 React 组件替换
    return `<div class="code-block-placeholder" data-code-id="${id}" data-language="${lang || 'plaintext'}" data-code="${encodeURIComponent(text)}"></div>`;
  };

  return renderer;
};

// 配置 marked
marked.setOptions({
  renderer: createRenderer(),
  gfm: true, // GitHub Flavored Markdown
  breaks: true, // 换行符转换为 <br>
});

export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  // 渲染 Markdown
  const html = useMemo(() => {
    try {
      const raw = marked.parse(content);
      const htmlContent = typeof raw === 'string' ? raw : '';
      // 使用 DOMPurify 清理 HTML
      return DOMPurify.sanitize(htmlContent || '', {
        ADD_TAGS: ['div'],
        ADD_ATTR: ['class', 'data-code-id', 'data-language', 'data-code'],
      });
    } catch (error) {
      console.error('Markdown 渲染失败:', error);
      return content;
    }
  }, [content]);

  // 渲染后处理：替换代码块占位符
  const processCodeBlocks = (containerRef: HTMLDivElement | null) => {
    if (!containerRef) return;

    const placeholders = containerRef.querySelectorAll('.code-block-placeholder');
    
    placeholders.forEach((placeholder) => {
      const codeId = placeholder.getAttribute('data-code-id');
      const language = placeholder.getAttribute('data-language') || 'plaintext';
      const encodedCode = placeholder.getAttribute('data-code') || '';
      
      try {
        const code = decodeURIComponent(encodedCode);
        
        // 创建 React 根节点并渲染 CodeBlockEnhanced
        const root = createRoot(placeholder);
        root.render(
          <CodeBlockEnhanced
            code={code}
            language={language}
            showLineNumbers={true}
          />
        );
      } catch (error) {
        console.error('代码块渲染失败:', error);
      }
    });
  };

  return (
    <div
      className={`markdown-renderer ${className || ''}`}
      dangerouslySetInnerHTML={{ __html: html }}
      ref={processCodeBlocks}
    />
  );
}

export default MarkdownRenderer;

