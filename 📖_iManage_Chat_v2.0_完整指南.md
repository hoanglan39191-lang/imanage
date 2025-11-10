# 📖 iManage Chat v2.0 - 完整使用指南

**版本**: v2.0.0-alpha  
**更新时间**: 2025-11-10  
**状态**: Beta 测试版

---

## 🚀 快速开始

### 安装与启动

```bash
# 1. 进入项目目录
cd "/Users/yalinwang/Desktop/claude新工作盤/iManage-Chat-v2.0"

# 2. 安装依赖 (如果还没安装)
npm install

# 3. 启动开发模式
npm run dev

# 或者启动打包后的应用
npm run build:mac     # macOS
npm run build:win     # Windows
npm run build:linux   # Linux
```

### 首次使用

1. **启动应用** - 双击应用图标或运行 `npm run dev`
2. **选择视图** - 顶部导航切换：对话 | 项目 | 团队 | 记忆
3. **开始对话** - 点击"新对话"开始使用

---

## 💬 基础对话功能

### 创建对话

1. 点击侧边栏的 "**+ 新对话**" 按钮
2. 在聊天框输入消息
3. 选择 AI 模型 (Claude/Nova/Llama)
4. 发送消息，享受流式响应

### 功能特性

- ✅ **多对话管理** - 同时维护多个对话
- ✅ **流式响应** - 实时显示 AI 回复
- ✅ **Markdown 渲染** - 支持丰富的文本格式
- ✅ **代码高亮** - 190+ 编程语言支持
- ✅ **文件上传** - 拖拽上传文档
- ✅ **模型切换** - 灵活选择不同 AI 模型

---

## 📁 Projects 项目管理

### 什么是 Projects？

Projects 让你为不同工作场景创建独立的 AI 助手，每个项目可以：
- 设置专属的 AI 角色和行为
- 上传项目相关文档作为知识库
- 使用 RAG 技术让 AI 了解项目背景

### 创建项目

1. 切换到 **"📁 项目"** 视图
2. 点击 "**+ 创建项目**"
3. 填写项目信息：
   - **名称**: 项目名称
   - **描述**: 项目简介
   - **图标**: 选择 emoji 图标
   - **颜色**: 主题色

### 自定义指令

让 AI 扮演特定角色：

```
系统提示词:
你是一位资深的 React 开发专家，精通 TypeScript 和现代前端架构。

角色定义:
技术导师 - 耐心、专业、善于解释复杂概念

背景知识:
我正在开发一个 iManage Chat 项目，使用 React 19 + TypeScript + Electron...

输出格式:
请提供清晰的代码示例和详细的解释
```

### 项目知识库

上传文档让 AI 了解项目：

1. 在项目详情中点击 "**📚 知识库**"
2. 拖拽上传文档：
   - Markdown (.md)
   - PDF (.pdf)
   - 文本 (.txt)
   - 代码文件 (.js, .ts, .py, 等)
3. 文档自动索引，支持全文搜索
4. AI 对话时自动检索相关内容 (RAG)

---

## 👥 Teams 团队协作

### 创建团队

1. 切换到 "**👥 团队**" 视图
2. 点击 "**+ 创建团队**"
3. 填写团队信息：
   - **团队名称**
   - **团队描述**
   - **Logo** (可选)

### 邀请成员

1. 进入团队详情
2. 点击 "**邀请成员**"
3. 输入邮箱地址
4. 选择角色：
   - **Owner** - 完全控制
   - **Admin** - 管理成员和资源
   - **Member** - 创建和协作
   - **Guest** - 仅查看

### 共享资源

#### 共享项目
1. 打开项目
2. 点击 "**共享**" 按钮
3. 选择目标团队
4. 设置权限 (查看/编辑)

#### 共享对话
1. 在对话中点击 "**⋮**" 菜单
2. 选择 "**共享到团队**"
3. 选择团队

---

## 🧠 Memory 超级记忆系统

### 四层记忆架构

#### 1. 工作记忆 (Working Memory) ⚡
- **作用**: 临时存储当前对话上下文
- **特点**: 短期有效，自动过期
- **示例**: "用户正在讨论 React Hooks"

#### 2. 语义记忆 (Semantic Memory) 🧠
- **作用**: 长期知识存储
- **特点**: 向量检索，语义搜索
- **示例**: "React 是一个用于构建 UI 的库"

#### 3. 关系记忆 (Relational Memory) 🔗
- **作用**: 实体关系和知识图谱
- **特点**: 多跳推理，关联发现
- **示例**: "React → 由 Facebook 开发 → 用于 Instagram"

#### 4. 时序记忆 (Temporal Memory) ⏰
- **作用**: 时间轴上的记忆追踪
- **特点**: 时间旅行查询，演化追踪
- **示例**: "用户一周前对此话题的看法"

### 使用 Memory 面板

1. 切换到 "**🧠 记忆**" 视图
2. 浏览不同层级的记忆
3. 搜索特定内容
4. 查看重要性评分

---

## ⚙️ 设置与配置

### 模型选择

支持的模型：
- **Claude Sonnet 4** - 最强能力
- **Claude 3.5 Sonnet** - 平衡性能
- **Amazon Nova Pro** - 企业级
- **Amazon Nova Lite** - 快速响应
- **Amazon Nova Micro** - 轻量级

### 快捷键 (计划中)

```
Cmd+N        新建对话
Cmd+K        命令面板
Cmd+F        全局搜索
Cmd+,        设置
Cmd+[/]      切换对话
Cmd+W        关闭对话
```

---

## 🎨 UI 设计

### Eva 奢侈品级设计系统

#### 色彩系统
- **深邃黑** (#0A0A0B) - 主背景
- **香槟金** (#D4AF37) - 强调色
- **纯白** (#FAFAF9) - 主文本
- **灰调** (#B8B8B0, #78787A) - 次要文本

#### 字体系统
- **Didot/Bodoni** - 襯線字體 (标题)
- **Futura/Helvetica** - 无襯線 (正文)
- **JetBrains Mono** - 等宽字体 (代码)

#### 设计原则
- **极度克制** - 边框 8% 透明度
- **黄金比例** - 字号 1.618 倍数
- **8px 网格** - 所有间距
- **优雅动画** - cubic-bezier(0.23, 1, 0.32, 1)

---

## 🐛 故障排除

### 应用无法启动

```bash
# 清理缓存
rm -rf node_modules
npm install

# 重新构建
npm run build
```

### WebSocket 连接失败

1. 检查 LibreChat 服务器状态
2. 验证 WebSocket URL 配置
3. 查看控制台错误信息

### 样式未显示

```bash
# 重新构建样式
npm run build
```

### 数据库错误

```bash
# 检查数据库文件
ls -la ~/Library/Application\ Support/iManage-Chat/

# 删除并重建 (警告: 会丢失数据)
rm -rf ~/Library/Application\ Support/iManage-Chat/
```

---

## 📊 技术架构

### 技术栈

```
Frontend:  React 19 + TypeScript 5.6 + Vite 4.5
Desktop:   Electron 39
Styling:   Tailwind CSS 4.1 + Eva Design System
State:     Zustand 5.0
Database:  Better-SQLite3 9.6
AI API:    AWS Bedrock + LibreChat
Search:    SQLite FTS5
```

### 项目结构

```
iManage-Chat-v2.0/
├── electron/              # Electron 主进程
│   ├── main.js           # 入口
│   ├── preload.js        # 预加载脚本
│   ├── services/         # 核心服务
│   └── database/         # 数据库 schema
├── src/                  # React 前端
│   ├── components/       # UI 组件
│   ├── features/         # 功能模块
│   │   ├── teams/       # Teams 协作
│   │   ├── projects/    # Projects 管理
│   │   ├── memory/      # Memory 系统
│   │   └── enhancement/ # UI 增强
│   ├── store/           # 状态管理
│   ├── hooks/           # 自定义 Hooks
│   ├── utils/           # 工具函数
│   └── types/           # TypeScript 类型
└── docs/                # 文档
```

---

## 🔒 隐私与安全

- ✅ **本地优先** - 所有数据存储在本地
- ✅ **加密通信** - HTTPS/WSS 加密
- ✅ **Context Isolation** - Electron 安全隔离
- ✅ **XSS 防护** - DOMPurify 清理
- ✅ **权限控制** - 细粒度访问管理

---

## 📚 更多资源

### 官方文档
- [README.md](./README.md) - 项目介绍
- [CHANGELOG.md](./CHANGELOG.md) - 更新日志

### 开发文档
- [完整文件树与冲突分析](./📊_完整文件树与冲突分析_2025-11-10.md)
- [代码质量检查报告](./🔍_代码质量检查报告_2025-11-10.md)
- [功能测试清单](./📋_功能测试清单_2025-11-10.md)

---

## ❓ 常见问题

### Q: 支持哪些操作系统？
**A**: macOS、Windows、Linux 全平台支持

### Q: 需要联网吗？
**A**: 需要连接到 LibreChat 服务器和 AWS Bedrock API

### Q: 数据会上传到云端吗？
**A**: 对话和文档存储在本地，仅 API 请求发送到服务器

### Q: 如何备份数据？
**A**: 数据库位于 `~/Library/Application Support/iManage-Chat/`，复制整个文件夹即可

### Q: 可以离线使用吗？
**A**: 可以查看历史对话，但无法发送新消息

---

## 🆘 获取帮助

- **GitHub Issues**: 报告 Bug 和功能请求
- **文档**: 查看项目文档
- **社区**: 加入用户社区

---

**享受 iManage Chat 带来的 AI 对话体验！** ✨

*最后更新: 2025-11-10*  
*版本: v2.0.0-alpha*

