/**
 * CustomInstructionsEditor 组件
 * 
 * 自定义指令编辑器，用于配置项目的 AI 行为：
 * - 系统提示词
 * - 角色定义
 * - 背景知识
 * - 输出格式
 */

import React, { useState, useEffect } from 'react';
import type { CustomInstructions } from '@/features/projects/types';

interface CustomInstructionsEditorProps {
  /** 初始值 */
  value?: CustomInstructions;
  
  /** 值变化回调 */
  onChange?: (instructions: CustomInstructions) => void;
  
  /** 是否只读 */
  readOnly?: boolean;
  
  /** 显示预览 */
  showPreview?: boolean;
}

export const CustomInstructionsEditor: React.FC<CustomInstructionsEditorProps> = ({
  value,
  onChange,
  readOnly = false,
  showPreview = false,
}) => {
  const [instructions, setInstructions] = useState<CustomInstructions>(
    value || {
      systemPrompt: '',
      role: '',
      background: '',
      outputFormat: '',
    }
  );

  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');

  // 同步外部值
  useEffect(() => {
    if (value) {
      setInstructions(value);
    }
  }, [value]);

  // 更新字段
  const updateField = (field: keyof CustomInstructions, value: string) => {
    const updated = { ...instructions, [field]: value };
    setInstructions(updated);
    onChange?.(updated);
  };

  // 构建完整提示词预览
  const buildFullPrompt = (): string => {
    const parts: string[] = [];

    if (instructions.systemPrompt) {
      parts.push(`# 系统提示词\n${instructions.systemPrompt}`);
    }

    if (instructions.role) {
      parts.push(`# 角色\n${instructions.role}`);
    }

    if (instructions.background) {
      parts.push(`# 背景知识\n${instructions.background}`);
    }

    if (instructions.outputFormat) {
      parts.push(`# 输出格式\n${instructions.outputFormat}`);
    }

    return parts.join('\n\n') || '(未配置自定义指令)';
  };

  const tabClass = (tab: 'edit' | 'preview') =>
    `px-4 py-2 text-sm font-medium transition-colors ${
      activeTab === tab
        ? 'text-primary border-b-2 border-primary'
        : 'text-gray-500 hover:text-gray-700'
    }`;

  return (
    <div className="flex flex-col h-full">
      {/* 标签页切换 */}
      {showPreview && (
        <div className="flex items-center border-b border-gray-200 mb-4">
          <button
            onClick={() => setActiveTab('edit')}
            className={tabClass('edit')}
          >
            编辑
          </button>
          <button
            onClick={() => setActiveTab('preview')}
            className={tabClass('preview')}
          >
            预览
          </button>
        </div>
      )}

      {/* 编辑视图 */}
      {(activeTab === 'edit' || !showPreview) && (
        <div className="flex-1 overflow-y-auto space-y-6">
          {/* 系统提示词 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              系统提示词
              <span className="text-gray-400 ml-2 font-normal">
                定义 AI 的基本行为和约束
              </span>
            </label>
            <textarea
              value={instructions.systemPrompt || ''}
              onChange={(e) => updateField('systemPrompt', e.target.value)}
              disabled={readOnly}
              placeholder="例如：你是一个专业的编程助手，擅长 TypeScript 和 React 开发..."
              className="w-full h-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none disabled:bg-gray-50 disabled:text-gray-500"
              maxLength={10000}
            />
            <div className="flex justify-between mt-1">
              <span className="text-xs text-gray-500">
                用于设定 AI 的基本行为规则
              </span>
              <span className="text-xs text-gray-400">
                {(instructions.systemPrompt || '').length} / 10000
              </span>
            </div>
          </div>

          {/* 角色定义 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              角色定义
              <span className="text-gray-400 ml-2 font-normal">
                AI 扮演的角色身份
              </span>
            </label>
            <input
              type="text"
              value={instructions.role || ''}
              onChange={(e) => updateField('role', e.target.value)}
              disabled={readOnly}
              placeholder="例如：资深前端工程师、技术文档撰写专家..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500"
              maxLength={1000}
            />
            <div className="flex justify-between mt-1">
              <span className="text-xs text-gray-500">
                定义 AI 的专业角色和定位
              </span>
              <span className="text-xs text-gray-400">
                {(instructions.role || '').length} / 1000
              </span>
            </div>
          </div>

          {/* 背景知识 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              背景知识
              <span className="text-gray-400 ml-2 font-normal">
                项目相关的背景信息和上下文
              </span>
            </label>
            <textarea
              value={instructions.background || ''}
              onChange={(e) => updateField('background', e.target.value)}
              disabled={readOnly}
              placeholder="例如：本项目使用 Electron + React + TypeScript 技术栈，采用 Zustand 进行状态管理..."
              className="w-full h-40 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none disabled:bg-gray-50 disabled:text-gray-500"
              maxLength={10000}
            />
            <div className="flex justify-between mt-1">
              <span className="text-xs text-gray-500">
                提供项目背景、技术栈、架构等信息
              </span>
              <span className="text-xs text-gray-400">
                {(instructions.background || '').length} / 10000
              </span>
            </div>
          </div>

          {/* 输出格式 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              输出格式要求
              <span className="text-gray-400 ml-2 font-normal">
                期望的回答格式和风格
              </span>
            </label>
            <textarea
              value={instructions.outputFormat || ''}
              onChange={(e) => updateField('outputFormat', e.target.value)}
              disabled={readOnly}
              placeholder="例如：使用 Markdown 格式，代码示例要包含完整的注释，使用中文回答..."
              className="w-full h-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none disabled:bg-gray-50 disabled:text-gray-500"
              maxLength={1000}
            />
            <div className="flex justify-between mt-1">
              <span className="text-xs text-gray-500">
                定义回答的格式、语言、风格等
              </span>
              <span className="text-xs text-gray-400">
                {(instructions.outputFormat || '').length} / 1000
              </span>
            </div>
          </div>

          {/* 提示信息 */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start space-x-2">
              <svg
                className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="text-sm text-blue-700">
                <p className="font-medium mb-1">💡 使用提示</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>自定义指令会在每次对话时自动应用</li>
                  <li>可以结合项目文档实现更精准的 RAG 检索</li>
                  <li>建议将项目特有的术语和约定写入背景知识</li>
                  <li>输出格式可以指定代码风格、命名规范等</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 预览视图 */}
      {activeTab === 'preview' && showPreview && (
        <div className="flex-1 overflow-y-auto">
          <div className="prose prose-sm max-w-none">
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">
                完整提示词预览
              </h4>
              <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono">
                {buildFullPrompt()}
              </pre>
            </div>
          </div>

          {/* 统计信息 */}
          <div className="mt-4 p-4 bg-white border border-gray-200 rounded-lg">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">
              统计信息
            </h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">总字符数：</span>
                <span className="font-medium">
                  {buildFullPrompt().length}
                </span>
              </div>
              <div>
                <span className="text-gray-600">配置项：</span>
                <span className="font-medium">
                  {[
                    instructions.systemPrompt,
                    instructions.role,
                    instructions.background,
                    instructions.outputFormat,
                  ].filter(Boolean).length} / 4
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * CustomInstructionsDisplay - 只读显示组件
 */
export const CustomInstructionsDisplay: React.FC<{
  instructions?: CustomInstructions;
}> = ({ instructions }) => {
  if (!instructions) {
    return (
      <div className="text-center py-8 text-gray-500">
        <svg
          className="w-16 h-16 mx-auto mb-2 text-gray-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <p>未配置自定义指令</p>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {instructions.systemPrompt && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">系统提示词</h4>
          <p className="text-sm text-gray-600 whitespace-pre-wrap">
            {instructions.systemPrompt}
          </p>
        </div>
      )}

      {instructions.role && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">角色定义</h4>
          <p className="text-sm text-gray-600">{instructions.role}</p>
        </div>
      )}

      {instructions.background && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">背景知识</h4>
          <p className="text-sm text-gray-600 whitespace-pre-wrap">
            {instructions.background}
          </p>
        </div>
      )}

      {instructions.outputFormat && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">输出格式</h4>
          <p className="text-sm text-gray-600 whitespace-pre-wrap">
            {instructions.outputFormat}
          </p>
        </div>
      )}
    </div>
  );
};

