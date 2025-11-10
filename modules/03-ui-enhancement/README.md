# 🎨 Module 3: UI/UX Enhancement

## 界面和用户体验增强

**负责**: Cursor #3  
**优先级**: ⭐⭐⭐⭐⭐  
**预计时间**: 5天  
**当前状态**: 📝 准备开始

---

## 🎯 模块目标

全面提升 iManage Chat 的用户体验，超越 Claude 桌面版。

---

## 📋 功能清单

### A. 全局快捷键
- [ ] Cmd/Ctrl+Shift+Space - 全局唤醒应用
- [ ] Cmd/Ctrl+N - 新建对话
- [ ] Cmd/Ctrl+K - 打开命令面板
- [ ] Cmd/Ctrl+F - 全局搜索
- [ ] Cmd/Ctrl+, - 打开设置
- [ ] Cmd/Ctrl+[/] - 切换对话
- [ ] Cmd/Ctrl+W - 关闭当前对话

### B. 命令面板（Cmd+K）
- [ ] 快速搜索所有功能
- [ ] 快速创建项目/对话
- [ ] 快速切换项目/团队
- [ ] 最近使用记录
- [ ] 模糊搜索

### C. 代码块增强
- [ ] 一键复制代码按钮
- [ ] 显示代码语言标签
- [ ] 代码行号
- [ ] 代码折叠
- [ ] 多主题支持（VS Code Dark, GitHub Dark等）

### D. 搜索功能
- [ ] 全局搜索（所有对话）
- [ ] 当前对话内搜索
- [ ] 项目内搜索
- [ ] 高亮搜索结果
- [ ] 快速跳转

### E. 导出功能
- [ ] 导出为 Markdown
- [ ] 导出为 PDF
- [ ] 导出为纯文本
- [ ] 批量导出
- [ ] 导出设置（包含图片等）

### F. 设置面板
- [ ] 外观设置（主题、字体、字号）
- [ ] 快捷键自定义
- [ ] API 配置
- [ ] 数据管理（清理、导出）
- [ ] 关于页面

### G. 系统集成
- [ ] macOS Tray 菜单栏图标
- [ ] 系统通知
- [ ] 开机自启动（可选）
- [ ] 窗口状态记忆

---

## 📁 文件结构

```
modules/03-ui-enhancement/
├── README.md                       ✅ 本文件
├── CHECKLIST.md                    ⏳
├── components/
│   ├── GlobalShortcuts.tsx         ⏳ 快捷键管理
│   ├── CommandPalette.tsx          ⏳ 命令面板
│   ├── SearchPanel.tsx             ⏳ 搜索面板
│   ├── CodeBlockEnhanced.tsx       ⏳ 增强代码块
│   ├── ExportDialog.tsx            ⏳ 导出对话框
│   ├── SettingsPanel.tsx           ⏳ 设置面板
│   ├── TrayMenu.tsx                ⏳ 托盘菜单
│   └── ThemeSelector.tsx           ⏳ 主题选择
├── features/
│   ├── global-shortcuts/
│   │   ├── index.ts
│   │   └── shortcuts-config.ts
│   ├── command-palette/
│   │   ├── index.ts
│   │   ├── commands.ts
│   │   └── fuzzy-search.ts
│   ├── search/
│   │   ├── index.ts
│   │   ├── search-engine.ts
│   │   └── search-indexer.ts
│   ├── export/
│   │   ├── index.ts
│   │   ├── markdown-exporter.ts
│   │   ├── pdf-exporter.ts
│   │   └── text-exporter.ts
│   └── tray/
│       ├── index.ts
│       └── tray-manager.ts
├── styles/
│   ├── command-palette.css
│   ├── code-block-themes.css
│   ├── search-panel.css
│   └── settings-panel.css
├── utils/
│   ├── shortcut-utils.ts
│   └── export-utils.ts
├── types/
│   └── index.ts
└── COMPLETION.md
```

---

## 🔌 API 接口定义

```typescript
export interface UIEnhancementModule {
  // 快捷键
  shortcuts: {
    register(shortcut: Shortcut): void;
    unregister(key: string): void;
    list(): Shortcut[];
  };
  
  // 命令面板
  commandPalette: {
    show(): void;
    hide(): void;
    toggle(): void;
    registerCommand(command: Command): void;
    executeCommand(commandId: string): void;
  };
  
  // 搜索
  search: {
    searchGlobal(query: string): Promise<SearchResult[]>;
    searchInConversation(id: string, query: string): Promise<SearchResult[]>;
    searchInProject(id: string, query: string): Promise<SearchResult[]>;
  };
  
  // 导出
  export: {
    toMarkdown(conversationId: string): Promise<string>;
    toPDF(conversationId: string): Promise<Blob>;
    toText(conversationId: string): Promise<string>;
  };
  
  // 设置
  settings: {
    get<T>(key: string): T;
    set(key: string, value: any): void;
    reset(): void;
  };
  
  // 托盘
  tray: {
    show(): void;
    hide(): void;
    updateMenu(items: MenuItem[]): void;
  };
}
```

---

## 🎨 UI 设计规范

### 命令面板设计
```
┌─────────────────────────────────────┐
│  🔍  搜索命令或功能...              │
├─────────────────────────────────────┤
│  📁  创建新项目                      │
│  💬  创建新对话                      │
│  👥  切换团队                        │
│  ⚙️  打开设置                        │
│  📤  导出对话                        │
├─────────────────────────────────────┤
│  最近使用                            │
│  📁  AWS 部署项目                    │
│  💬  今天的讨论                      │
└─────────────────────────────────────┘
```

### 代码块增强设计
```
┌─────────────────────────────────────┐
│ javascript          📋 复制  ▼ 主题 │
├─────────────────────────────────────┤
│ 1  function hello() {               │
│ 2    console.log('Hello');          │
│ 3  }                                │
└─────────────────────────────────────┘
```

### 搜索面板设计
```
┌─────────────────────────────────────┐
│  🔍  在所有对话中搜索...             │
├─────────────────────────────────────┤
│  过滤: [全部] [对话] [项目] [文档]  │
├─────────────────────────────────────┤
│  找到 23 个结果                      │
│  ──────────────────────────────────│
│  📄 AWS 部署讨论                     │
│  ...关于 AWS Lambda 的配置...        │
│  2天前 · 在 AWS项目 中               │
│  ──────────────────────────────────│
│  📄 Docker 配置                      │
│  ...Docker compose 的设置...         │
│  1周前 · 在 部署项目 中              │
└─────────────────────────────────────┘
```

---

## 🧪 测试要求

### 快捷键测试
```typescript
test('global shortcut should trigger command', () => {
  // 模拟按下 Cmd+K
  simulateKeyPress('Cmd+K');
  
  // 命令面板应该打开
  expect(commandPalette.isOpen()).toBe(true);
});
```

### 搜索测试
```typescript
test('search should return relevant results', async () => {
  const results = await searchEngine.searchGlobal('AWS');
  
  expect(results.length).toBeGreaterThan(0);
  expect(results[0].content).toContain('AWS');
});
```

---

## ✅ 验收标准

### 功能
- [ ] 所有快捷键正常工作
- [ ] 命令面板流畅
- [ ] 搜索结果准确
- [ ] 代码块功能完整
- [ ] 导出格式正确
- [ ] 托盘菜单可用

### 体验
- [ ] 响应速度 < 100ms
- [ ] UI 遵循 Eva 设计
- [ ] 动画流畅
- [ ] 键盘导航完善

---

**准备好了吗？开始编码吧！** 💻

