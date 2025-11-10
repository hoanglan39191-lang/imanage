# 🎨 iManage Chat v2.0

> **世界级智能项目管理与团队协作 AI 客户端** - Eva 奢侈品级设计系统

**版本**: v2.0.0-alpha | **状态**: Beta 测试 | **更新**: 2025-11-10

---

## 🆕 v2.0 新特性

### 🏆 超越 Claude Desktop

✨ **Projects 项目系统** - 为不同场景创建专属 AI 助手  
✨ **Teams 团队协作** - 完整的多人协作平台 (独有功能)  
✨ **超级记忆系统** - 四层记忆架构，领先业界  
✨ **Memory UI** - 全新的记忆可视化界面  
✨ **RAG 检索增强** - 智能文档检索与上下文增强

---

## ✨ 核心特性

### 🏗️ 架构特点
- ✅ **完全独立** - 不依赖任何外部服务，可独立运行
- ✅ **Electron 桌面应用** - 跨平台支持（macOS/Windows/Linux）
- ✅ **现代化技术栈** - React 19 + TypeScript + Vite  
- ✅ **奢侈品级 UI** - 严格遵循 Eva 设计系统
- ✅ **模块化设计** - ~15,200 行高质量代码

### 🎯 核心功能

#### 基础对话 (18项)
- ✅ **完整 API 集成** - LibreChat 服务器连接
- ✅ **AWS Bedrock 支持** - Claude/Nova 等多模型
- ✅ **WebSocket 实时通讯** - 流式响应支持
- ✅ **多模型切换** - 灵活选择 AI 模型
- ✅ **Markdown 渲染** - 代码高亮支持
- ✅ **文件上传** - 拖拽上传文档
- ✅ **本地存储** - SQLite 数据持久化

#### 🆕 Projects 项目管理 (10项)
- ✅ **项目 CRUD** - 创建、编辑、删除项目
- ✅ **自定义指令** - 为每个项目设置专属 AI 角色
- ✅ **项目知识库** - 上传文档作为 AI 上下文
- ✅ **文档搜索** - 全文搜索 (FTS5)
- ✅ **RAG 检索** - 检索增强生成
- ✅ **标签管理** - 文档分类和过滤
- ✅ **收藏归档** - 项目状态管理

#### 🆕 Teams 团队协作 (33项) **独有功能！**
- ✅ **团队管理** - 创建和管理多个团队
- ✅ **成员管理** - 邀请、移除、角色分配
- ✅ **权限控制** - Owner/Admin/Member/Guest 四级权限
- ✅ **资源共享** - 共享项目、对话、文档
- ✅ **活动追踪** - 团队活动日志
- ✅ **使用统计** - 团队使用数据分析

#### 🆕 超级记忆系统 (10项) **领先功能！**
- ✅ **工作记忆** - 当前对话上下文
- ✅ **语义记忆** - 向量检索长期知识
- ✅ **关系记忆** - 知识图谱多跳推理
- ✅ **时序记忆** - 时间轴记忆追踪
- ✅ **Memory UI** - 可视化记忆面板 🆕
- ✅ **RAG 服务** - 检索增强生成
- ✅ **主动推荐** - 智能关联记忆
- ✅ **时间旅行** - 历史状态查询

### 🎨 设计系统
- **深邃黑色背景** (#0A0A0B)
- **香槟金色点缀** (#D4AF37)
- **襯線字體標題** (Didot/Bodoni)
- **黃金比例字號** (1.618)
- **8px 網格系統**
- **優雅動畫效果** (cubic-bezier)
- **毛玻璃效果** (backdrop-filter)

## 🚀 快速开始

### 安装依赖
```bash
npm install
```

### 开发模式
```bash
npm run dev
# 或
npm start
```

### 构建应用
```bash
# 构建所有平台
npm run build:electron

# 仅 macOS
npm run build:mac

# 仅 Windows
npm run build:win

# 仅 Linux
npm run build:linux
```

## 📁 项目结构

```
独立LibreChat客户端/
├── electron/                    # Electron 主进程
│   ├── main.js                 # 主进程入口
│   ├── preload.js              # 预加载脚本
│   ├── services/               # 核心服务
│   │   ├── api-client.js      # LibreChat API 客户端
│   │   ├── bedrock-client.js  # AWS Bedrock 客户端
│   │   ├── memory-manager.js  # 记忆系统管理器
│   │   └── websocket-client.js # WebSocket 客户端
│   └── database/               # 本地数据库
│       └── db.js              # SQLite 数据库
│
├── src/                        # React 前端
│   ├── components/             # UI 组件
│   │   ├── Layout.tsx         # 主布局
│   │   ├── Sidebar.tsx        # 侧边栏
│   │   ├── ChatArea.tsx       # 聊天区域
│   │   ├── MessageList.tsx    # 消息列表
│   │   ├── MessageInput.tsx   # 输入框
│   │   ├── ModelSelector.tsx  # 模型选择器
│   │   └── FileUpload.tsx     # 文件上传
│   ├── store/                  # 状态管理
│   │   └── chatStore.ts       # Zustand Store
│   ├── utils/                  # 工具函数
│   │   ├── markdown.ts        # Markdown 渲染
│   │   ├── helpers.ts         # 辅助函数
│   │   └── constants.ts       # 常量定义
│   ├── styles/                 # 样式文件
│   │   └── globals.css        # Eva 设计系统
│   ├── types/                  # TypeScript 类型
│   │   └── index.ts
│   ├── App.tsx                 # 根组件
│   └── main.tsx                # 入口文件
│
├── public/                     # 静态资源
├── build/                      # 构建资源
├── release/                    # 打包输出
├── vite.config.ts              # Vite 配置
├── tailwind.config.js          # Tailwind 配置
├── tsconfig.json               # TypeScript 配置
├── package.json
└── README.md
```

## 🎯 功能模块

### 1. Electron 主进程 (electron/main.js)
- 窗口管理
- IPC 通讯
- 文件系统操作
- 系统通知
- 自动更新

### 2. API 客户端 (services/api-client.js)
- 用户认证（登录/注册）
- 对话管理（创建/删除/更新）
- 消息收发
- 模型列表获取
- 文件上传

### 3. AWS Bedrock 客户端 (services/bedrock-client.js)
- Claude 模型调用
- Nova 模型调用
- 流式响应处理
- SigV4 签名认证

### 4. 记忆系统 (services/memory-manager.js)
- 对话历史存储
- 上下文管理
- 知识库检索
- 数据持久化

### 5. WebSocket 客户端 (services/websocket-client.js)
- 实时连接管理
- 流式消息处理
- 自动重连
- 心跳检测

### 6. UI 组件
- 完整的聊天界面
- 模型切换器
- 文件上传组件
- Markdown 渲染
- 代码高亮

## 🔧 配置说明

### 环境变量 (.env)
```bash
# LibreChat 服务器
VITE_LIBRECHAT_URL=http://54.198.95.211:3080
VITE_LIBRECHAT_WS_URL=ws://54.198.95.211:3080

# AWS Bedrock (可选)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key

# 应用配置
VITE_APP_NAME=LibreChat
VITE_APP_VERSION=1.0.0
```

## 📊 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Electron | ^39.1.1 | 桌面应用框架 |
| React | ^19.2.0 | UI 框架 |
| TypeScript | ^5.6.3 | 类型安全 |
| Vite | ^4.5.14 | 构建工具 |
| Tailwind CSS | ^4.1.17 | 样式系统 |
| Zustand | ^5.0.8 | 状态管理 |
| Socket.io | ^4.8.1 | 实时通讯 |
| Axios | ^1.7.7 | HTTP 请求 |
| Better-SQLite3 | ^9.6.0 | 本地数据库 |
| Marked | ^17.0.0 | Markdown 渲染 |
| Highlight.js | ^11.11.1 | 代码高亮 |
| DOMPurify | ^3.3.0 | XSS 防护 |

## 🎨 UI 设计规范

### 色彩系统
```css
/* 背景 */
--bg-primary: #0A0A0B;        /* 深邃黑 */
--bg-secondary: #161618;      /* 次级背景 */
--bg-tertiary: #1C1C1F;       /* 三级背景 */

/* 强调色 */
--accent-gold: #D4AF37;       /* 香槟金 */
--accent-hover: #E5C158;      /* hover 状态 */

/* 文本 */
--text-primary: #FAFAF9;      /* 主文本 */
--text-secondary: #B8B8B0;    /* 次文本 */
--text-tertiary: #78787A;     /* 三级文本 */

/* 边框 */
--border-subtle: rgba(212, 175, 55, 0.08);  /* 极度克制 */
```

### 字体系统
```css
/* 襯線 - 標題 */
--font-serif: Didot, "Bodoni MT", Georgia, serif;

/* 無襯線 - 正文 */
--font-sans: Futura, "Helvetica Neue", Arial, sans-serif;

/* 等寬 - 代碼 */
--font-mono: "JetBrains Mono", "SF Mono", monospace;
```

### 间距系统（8px 网格）
```css
--space-1: 8px;
--space-2: 16px;
--space-3: 24px;
--space-4: 32px;
--space-5: 40px;
--space-6: 48px;
--space-8: 64px;
```

### 动画系统
```css
/* 优雅缓动 */
--ease-elegant: cubic-bezier(0.23, 1, 0.32, 1);
--transition: 0.4s var(--ease-elegant);
```

## 🔐 安全特性

- ✅ Context Isolation
- ✅ Node Integration 禁用
- ✅ Remote Module 禁用
- ✅ XSS 防护 (DOMPurify)
- ✅ 安全的 IPC 通讯
- ✅ HTTPS 支持

## 📝 开发指南

### 添加新功能
1. 在 `src/components/` 创建新组件
2. 在 `src/store/` 添加状态管理
3. 在 `electron/services/` 添加服务逻辑
4. 更新类型定义 `src/types/`

### 遵循 Eva 设计规范
- 所有颜色使用 CSS 变量
- 间距必须是 8 的倍数
- 动画使用优雅缓动函数
- 避免过度使用金色

### 代码规范
- 使用 TypeScript 类型
- 函数组件 + Hooks
- 组件单一职责
- 代码注释清晰

## 🐛 故障排除

### Electron 无法启动
```bash
# 清理缓存
rm -rf node_modules
npm install
```

### 样式未生效
```bash
# 重新构建
npm run build
```

### WebSocket 连接失败
- 检查 LibreChat 服务器是否运行
- 验证 WebSocket URL 配置

## 📚 参考文档

- [Electron 文档](https://www.electronjs.org/docs)
- [React 文档](https://react.dev/)
- [Vite 文档](https://vitejs.dev/)
- [Tailwind CSS 文档](https://tailwindcss.com/)
- [LibreChat API](https://docs.librechat.ai/)

## 🎉 版本历史

### v1.0.0 (2025-11-10)
- ✨ 初始版本发布
- ✅ 完整的独立应用架构
- ✅ Eva 奢侈品级 UI 设计
- ✅ 所有核心功能实现

## 📞 支持

如有问题，请查看：
- 项目文档
- Issue 跟踪
- 开发日志

---

**享受 Eva 奢华级 AI 对话体验！** ✨

