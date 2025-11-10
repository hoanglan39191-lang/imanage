# 🎨 UI Enhancement Module - 用户界面增强模块

## 📖 简介

这是 iManage Chat 的 UI/UX 增强模块，旨在提供超越 Claude 桌面版的用户体验。

### 核心特性

- ✅ **全局快捷键** - 10+ 个快捷键，支持全局唤醒
- ✅ **系统托盘** - macOS/Windows/Linux 托盘图标和菜单
- ⏳ **命令面板** - Cmd+K 快速命令（待实现）
- ⏳ **搜索功能** - 全局搜索对话内容（待实现）
- ⏳ **代码块增强** - 语法高亮、复制、主题（待实现）
- ⏳ **导出功能** - Markdown/PDF/文本导出（待实现）
- ⏳ **设置面板** - 完整的设置界面（待实现）

---

## 🚀 快速开始

### 1. 启动应用

```bash
npm run dev
```

### 2. 测试快捷键

按 `Cmd+Shift+Space`（Mac）或 `Ctrl+Shift+Space`（Windows/Linux）在任何地方唤醒应用。

### 3. 查看托盘图标

- **macOS**: 右上角菜单栏
- **Windows**: 右下角系统托盘
- **Linux**: 系统托盘区域

---

## ⌨️ 快捷键列表

### 全局快捷键

| 快捷键 | macOS | Windows/Linux | 功能 | 状态 |
|--------|-------|---------------|------|------|
| 全局唤醒 | `⌘⇧Space` | `Ctrl+Shift+Space` | 在任何地方唤醒应用 | ✅ |

### 应用内快捷键

| 快捷键 | macOS | Windows/Linux | 功能 | 状态 |
|--------|-------|---------------|------|------|
| 新建对话 | `⌘N` | `Ctrl+N` | 创建新对话 | ✅ |
| 命令面板 | `⌘K` | `Ctrl+K` | 打开命令面板 | ⏳ |
| 全局搜索 | `⌘F` | `Ctrl+F` | 搜索对话内容 | ⏳ |
| 设置 | `⌘,` | `Ctrl+,` | 打开设置面板 | ⏳ |
| 上一个对话 | `⌘[` | `Ctrl+[` | 切换到上一个对话 | ✅ |
| 下一个对话 | `⌘]` | `Ctrl+]` | 切换到下一个对话 | ✅ |
| 关闭对话 | `⌘W` | `Ctrl+W` | 关闭当前对话 | ✅ |
| 切换侧边栏 | `⌘B` | `Ctrl+B` | 显示/隐藏侧边栏 | ✅ |
| 导出对话 | `⌘E` | `Ctrl+E` | 导出当前对话 | ⏳ |

---

## 🎯 托盘菜单

### 菜单项

- **显示窗口** - 显示主窗口
- **新建对话** (`⌘N`) - 创建新对话
- **设置** (`⌘,`) - 打开设置
- **退出 iManage Chat** (`⌘Q`) - 完全退出应用

### 交互

- **左键点击** - 切换窗口显示/隐藏
- **右键点击** - 显示菜单（Windows/Linux）

---

## 📁 文件结构

```
modules/03-ui-enhancement/
├── README.md                       # 模块说明（英文）
├── README_CN.md                    # 模块说明（中文）✅
├── CHECKLIST.md                    # 实施清单 ✅
├── DAY1_COMPLETION.md             # Day 1 完成报告 ✅
├── TEST_GUIDE.md                   # 测试指南 ✅
├── types/
│   └── index.ts                    # 类型定义 ✅
├── features/
│   ├── global-shortcuts/
│   │   ├── shortcuts-config.ts     # 快捷键配置 ✅
│   │   └── index.ts                # 快捷键管理器 ✅
│   ├── tray/
│   │   ├── tray-manager.ts         # Tray 管理器 ✅
│   │   └── index.ts                # Tray 导出 ✅
│   ├── command-palette/            # 命令面板 ⏳
│   ├── search/                     # 搜索功能 ⏳
│   └── export/                     # 导出功能 ⏳
├── components/
│   ├── GlobalShortcuts.tsx         # 全局快捷键组件 ✅
│   ├── CommandPalette.tsx          # 命令面板 ⏳
│   ├── SearchPanel.tsx             # 搜索面板 ⏳
│   └── SettingsPanel.tsx           # 设置面板 ⏳
└── styles/                         # 样式文件 ⏳
```

---

## 🛠️ 技术架构

### Electron 主进程 (main.js)

```javascript
// 全局快捷键注册
registerGlobalShortcuts();

// 托盘图标创建
createTray();

// 窗口管理
showWindow() / hideWindow() / toggleWindow();
```

### React 前端组件

```typescript
// 全局快捷键监听
<GlobalShortcuts />

// 监听来自主进程的事件
window.electronAPI.on('shortcut:triggered', handler);
window.electronAPI.on('menu:new-conversation', handler);
```

### 事件流

```
用户按快捷键
    ↓
Electron 主进程捕获
    ↓
触发处理函数
    ↓
发送 IPC 事件到渲染进程
    ↓
React 组件接收并处理
    ↓
更新 UI 状态
```

---

## 🎨 设计理念

### 1. 快捷键设计

- **全局可用** - 关键快捷键（如全局唤醒）在应用外也能使用
- **符合习惯** - 遵循 macOS/Windows 平台习惯
- **可视化提示** - 菜单中显示快捷键
- **可自定义** - 未来支持用户自定义

### 2. 托盘图标设计

- **简洁明了** - 使用简单的图形
- **自适应** - macOS 自动适配浅色/深色模式
- **功能直达** - 快捷菜单访问常用功能

### 3. 用户体验

- **即时响应** - 快捷键响应 < 100ms
- **视觉反馈** - 操作有明确的视觉反馈
- **容错性** - 降级方案保证基本功能

---

## 🔧 配置和自定义

### 修改快捷键

编辑 `features/global-shortcuts/shortcuts-config.ts`:

```typescript
export const DEFAULT_SHORTCUTS = {
  GLOBAL_ACTIVATE: {
    id: 'global-activate',
    accelerator: 'CommandOrControl+Shift+Space', // 修改这里
    description: '全局唤醒应用',
    global: true,
  },
  // ... 其他快捷键
};
```

### 修改托盘菜单

编辑 `electron/main.js` 中的 `createTray()` 函数：

```javascript
const trayMenu = Menu.buildFromTemplate([
  // 添加你的菜单项
  {
    label: '我的功能',
    click: () => { /* 处理函数 */ }
  },
]);
```

### 添加新快捷键

1. **定义快捷键** (`shortcuts-config.ts`)
2. **注册快捷键** (`main.js`)
3. **处理事件** (`GlobalShortcuts.tsx`)

---

## 🐛 故障排除

### 快捷键不工作

**问题**: 按快捷键没反应

**解决方案**:
1. 检查控制台是否有冲突警告
2. 尝试更换快捷键组合
3. 确认 `electronAPI` 已正确暴露

```javascript
// 在浏览器控制台测试
window.electronAPI.on('shortcut:triggered', console.log);
```

### 托盘图标不显示

**问题**: 托盘区域没有图标

**解决方案**:
1. 安装 canvas: `npm install canvas`
2. 检查控制台日志
3. 重启应用

### canvas 安装失败

**问题**: npm install canvas 报错

**解决方案**:
- **macOS**: `brew install pkg-config cairo pango libpng jpeg giflib librsvg`
- **Windows**: 从官网下载预编译版本
- **Linux**: `sudo apt-get install build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev`

或者不安装 canvas，应用会使用降级方案（系统默认图标）。

---

## 📊 开发进度

### ✅ 已完成 (Day 1)

- [x] 全局快捷键系统
- [x] 系统托盘图标和菜单
- [x] 窗口管理功能
- [x] React 组件集成
- [x] 跨平台支持

### ⏳ 进行中

- [ ] 命令面板 UI
- [ ] 搜索功能
- [ ] 设置面板

### 📅 计划中

- [ ] 代码块增强
- [ ] 导出功能
- [ ] 主题系统
- [ ] 性能优化

---

## 🤝 贡献指南

### 添加新功能

1. 在 `features/` 下创建新目录
2. 实现功能逻辑
3. 创建 React 组件（如需要）
4. 更新类型定义
5. 添加测试
6. 更新文档

### 代码规范

- TypeScript 类型定义完整
- 函数添加 JSDoc 注释
- 遵循现有代码风格
- 控制台日志使用 emoji 前缀

---

## 📚 相关文档

- [完整测试指南](./TEST_GUIDE.md)
- [Day 1 完成报告](./DAY1_COMPLETION.md)
- [实施清单](./CHECKLIST.md)
- [主 README](../../README.md)

---

## 📞 支持

如有问题，请查看：
1. [TEST_GUIDE.md](./TEST_GUIDE.md) - 测试和调试
2. [CHECKLIST.md](./CHECKLIST.md) - 已知问题
3. 项目 Issues

---

**模块版本**: 1.0.0 (Day 1)  
**最后更新**: 2025-11-10  
**状态**: 🟢 活跃开发中

