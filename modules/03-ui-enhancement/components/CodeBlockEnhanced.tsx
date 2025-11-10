/**
 * 增强代码块组件
 * 
 * 功能：
 * - 语法高亮
 * - 一键复制
 * - 行号显示
 * - 代码折叠
 * - 多主题支持
 */

import { useState, useRef, useEffect } from 'react';
import hljs from 'highlight.js';
import 'highlight.js/styles/vs2015.css'; // 默认深色主题

interface CodeBlockEnhancedProps {
  code: string;
  language?: string;
  fileName?: string;
  showLineNumbers?: boolean;
  maxHeight?: number;
  theme?: 'vs2015' | 'github-dark' | 'monokai' | 'atom-one-dark';
}

export function CodeBlockEnhanced({
  code,
  language = 'plaintext',
  fileName,
  showLineNumbers = true,
  maxHeight,
  theme = 'vs2015',
}: CodeBlockEnhancedProps) {
  const [copied, setCopied] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [highlightedCode, setHighlightedCode] = useState('');
  const codeRef = useRef<HTMLElement>(null);

  // 语法高亮
  useEffect(() => {
    try {
      const highlighted = hljs.highlightAuto(code, language ? [language] : undefined);
      setHighlightedCode(highlighted.value);
    } catch (error) {
      console.error('代码高亮失败:', error);
      setHighlightedCode(code);
    }
  }, [code, language]);

  // 复制代码
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      console.log('✅ 代码已复制到剪贴板');
      
      // 2秒后恢复状态
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error('❌ 复制失败:', error);
    }
  };

  // 切换折叠
  const toggleCollapse = () => {
    setCollapsed(!collapsed);
  };

  // 获取语言显示名称
  const getLanguageDisplayName = (lang: string): string => {
    const languageNames: Record<string, string> = {
      javascript: 'JavaScript',
      typescript: 'TypeScript',
      python: 'Python',
      java: 'Java',
      cpp: 'C++',
      csharp: 'C#',
      php: 'PHP',
      ruby: 'Ruby',
      go: 'Go',
      rust: 'Rust',
      swift: 'Swift',
      kotlin: 'Kotlin',
      html: 'HTML',
      css: 'CSS',
      scss: 'SCSS',
      json: 'JSON',
      yaml: 'YAML',
      markdown: 'Markdown',
      sql: 'SQL',
      shell: 'Shell',
      bash: 'Bash',
      powershell: 'PowerShell',
      plaintext: 'Text',
    };
    
    return languageNames[lang.toLowerCase()] || lang.toUpperCase();
  };

  // 计算行数
  const lines = code.split('\n');
  const lineCount = lines.length;

  return (
    <div className="code-block-enhanced">
      {/* 代码块头部 */}
      <div className="code-header">
        <div className="code-header-left">
          {/* 语言标签 */}
          <span className="code-language">
            {getLanguageDisplayName(language)}
          </span>
          
          {/* 文件名 */}
          {fileName && (
            <span className="code-filename">
              📄 {fileName}
            </span>
          )}
          
          {/* 行数统计 */}
          <span className="code-stats">
            {lineCount} 行
          </span>
        </div>

        <div className="code-header-right">
          {/* 折叠按钮 */}
          {lineCount > 10 && (
            <button
              className="code-action-btn"
              onClick={toggleCollapse}
              title={collapsed ? '展开' : '折叠'}
            >
              {collapsed ? '▼' : '▲'}
            </button>
          )}
          
          {/* 复制按钮 */}
          <button
            className="code-action-btn code-copy-btn"
            onClick={handleCopy}
            title="复制代码"
          >
            {copied ? (
              <>
                <span className="code-copy-icon">✓</span>
                <span>已复制</span>
              </>
            ) : (
              <>
                <span className="code-copy-icon">📋</span>
                <span>复制</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 代码内容 */}
      {!collapsed && (
        <div 
          className="code-content"
          style={{ maxHeight: maxHeight ? `${maxHeight}px` : undefined }}
        >
          {showLineNumbers ? (
            <div className="code-with-lines">
              {/* 行号 */}
              <div className="code-line-numbers">
                {lines.map((_, index) => (
                  <div key={index} className="line-number">
                    {index + 1}
                  </div>
                ))}
              </div>
              
              {/* 代码 */}
              <pre className="code-pre">
                <code
                  ref={codeRef}
                  className={`language-${language} hljs`}
                  dangerouslySetInnerHTML={{ __html: highlightedCode }}
                />
              </pre>
            </div>
          ) : (
            <pre className="code-pre">
              <code
                ref={codeRef}
                className={`language-${language} hljs`}
                dangerouslySetInnerHTML={{ __html: highlightedCode }}
              />
            </pre>
          )}
        </div>
      )}

      {/* 折叠时的预览 */}
      {collapsed && (
        <div className="code-collapsed-preview">
          <span className="code-collapsed-text">
            代码已折叠（{lineCount} 行）
          </span>
          <button 
            className="code-expand-btn"
            onClick={toggleCollapse}
          >
            点击展开
          </button>
        </div>
      )}
    </div>
  );
}

export default CodeBlockEnhanced;

