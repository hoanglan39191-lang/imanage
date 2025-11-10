const { app, BrowserWindow, ipcMain, dialog, shell, Menu, Tray, globalShortcut, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const os = require('os');

// 环境变量
require('dotenv').config();

// ========================================
// 🔒 AWS Bedrock 配置
// ========================================

// 从系统环境变量读取 AWS 配置（用户已配置）
const AWS_CONFIG = {
  bearerToken: process.env.AWS_BEARER_TOKEN_BEDROCK || '',
  region: process.env.AWS_REGION || 'us-east-1',
  modelId: process.env.AWS_BEDROCK_MODEL_ID || 'us.anthropic.claude-sonnet-4-20250514',
};

// 验证 AWS 配置
if (!AWS_CONFIG.bearerToken) {
  console.warn('⚠️ 警告: AWS_BEARER_TOKEN_BEDROCK 未配置，部分功能不可用');
} else {
  console.log('✅ AWS Bedrock 认证已配置');
}

// 🔧 启用 TypeScript 支持
require('ts-node').register({
  transpileOnly: true,
  compilerOptions: {
    module: 'commonjs',
    moduleResolution: 'node',
    target: 'ES2020',
    esModuleInterop: true,
    skipLibCheck: true,
  },
});

// 🔧 注册路径别名
const tsConfigPaths = require('tsconfig-paths');
tsConfigPaths.register({
  baseUrl: path.join(__dirname, '..'),
  paths: {
    '@/*': ['./src/*'],
  },
});

// 核心服务
const APIClient = require('./services/api-client');
const BedrockClient = require('./services/bedrock-client');
const MemoryManager = require('./services/memory-manager');
const WebSocketClient = require('./services/websocket-client');

// 🆕 Teams 服务
const { TeamService } = require('../src/features/teams/services/TeamService');
const { MemberService } = require('../src/features/teams/services/MemberService');
const { InvitationService } = require('../src/features/teams/services/InvitationService');
const { PermissionService } = require('../src/features/teams/services/PermissionService');
const { SharingService } = require('../src/features/teams/services/SharingService');
const { ActivityService } = require('../src/features/teams/services/ActivityService');

// 🆕 Projects 服务
const { ProjectService } = require('../src/features/projects/ProjectService');
const { DocumentService } = require('../src/features/projects/DocumentService');

// 🆕 Memory 服务
const { WorkingMemoryService } = require('../src/features/memory/WorkingMemoryService');
const { SemanticMemoryService } = require('../src/features/memory/SemanticMemoryService');
const { RelationalMemoryService } = require('../src/features/memory/RelationalMemoryService');
const { TemporalMemoryService } = require('../src/features/memory/TemporalMemoryService');
const { MemoryOrchestrator } = require('../src/features/memory/MemoryOrchestrator');
const { RAGService } = require('../src/features/memory/RAGService');
const { EmbeddingService } = require('../src/features/memory/EmbeddingService');

// 全局变量
let mainWindow = null;
let apiClient = null;
let bedrockClient = null;
let memoryManager = null;
let wsClient = null;

// 🆕 Teams 服务变量
let teamService = null;
let memberService = null;
let invitationService = null;
let permissionService = null;
let sharingService = null;
let activityService = null;
let tray = null;

// 🆕 Projects 服务变量
let projectService = null;
let documentService = null;

// 🆕 Memory 服务变量
let workingMemoryService = null;
let semanticMemoryService = null;
let relationalMemoryService = null;
let temporalMemoryService = null;
let memoryOrchestratorService = null;
let ragService = null;
let embeddingService = null;

// 开发模式标志
const isDev = process.env.NODE_ENV === 'development';

// ========================================
// 窗口管理
// ========================================

/**
 * 创建主窗口
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 800,
    backgroundColor: '#0A0A0B', // Eva 深邃黑
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 20, y: 20 },
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  // 开发模式：加载 Vite 开发服务器
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } 
  // 生产模式：加载构建后的文件
  else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // 窗口关闭时清理
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // 外部链接在浏览器中打开
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

/**
 * 创建应用菜单
 */
function createMenu() {
  const template = [
    {
      label: 'iManage Chat',
      submenu: [
        { role: 'about', label: '关于 iManage Chat' },
        { type: 'separator' },
        { 
          label: '新建对话',
          accelerator: 'CommandOrControl+N',
          click: () => {
            mainWindow?.webContents.send('menu:new-conversation');
          }
        },
        { type: 'separator' },
        { 
          label: '设置',
          accelerator: 'CommandOrControl+,',
          click: () => {
            mainWindow?.webContents.send('menu:open-settings');
          }
        },
        { type: 'separator' },
        { role: 'hide', label: '隐藏' },
        { role: 'hideOthers', label: '隐藏其他' },
        { role: 'unhide', label: '显示全部' },
        { type: 'separator' },
        { role: 'quit', label: '退出' },
      ],
    },
    {
      label: '编辑',
      submenu: [
        { role: 'undo', label: '撤销' },
        { role: 'redo', label: '重做' },
        { type: 'separator' },
        { role: 'cut', label: '剪切' },
        { role: 'copy', label: '复制' },
        { role: 'paste', label: '粘贴' },
        { role: 'selectAll', label: '全选' },
        { type: 'separator' },
        { 
          label: '查找',
          accelerator: 'CommandOrControl+F',
          click: () => {
            mainWindow?.webContents.send('menu:find');
          }
        },
      ],
    },
    {
      label: '查看',
      submenu: [
        { role: 'reload', label: '重新加载' },
        { role: 'forceReload', label: '强制重新加载' },
        { role: 'toggleDevTools', label: '开发者工具' },
        { type: 'separator' },
        { role: 'resetZoom', label: '实际大小' },
        { role: 'zoomIn', label: '放大' },
        { role: 'zoomOut', label: '缩小' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: '全屏' },
        { type: 'separator' },
        { 
          label: '切换侧边栏',
          accelerator: 'CommandOrControl+B',
          click: () => {
            mainWindow?.webContents.send('menu:toggle-sidebar');
          }
        },
      ],
    },
    {
      label: '对话',
      submenu: [
        { 
          label: '上一个对话',
          accelerator: 'CommandOrControl+[',
          click: () => {
            mainWindow?.webContents.send('menu:previous-conversation');
          }
        },
        { 
          label: '下一个对话',
          accelerator: 'CommandOrControl+]',
          click: () => {
            mainWindow?.webContents.send('menu:next-conversation');
          }
        },
        { type: 'separator' },
        { 
          label: '关闭对话',
          accelerator: 'CommandOrControl+W',
          click: () => {
            mainWindow?.webContents.send('menu:close-conversation');
          }
        },
        { type: 'separator' },
        { 
          label: '导出对话',
          accelerator: 'CommandOrControl+E',
          click: () => {
            mainWindow?.webContents.send('menu:export-conversation');
          }
        },
      ],
    },
    {
      label: '窗口',
      submenu: [
        { role: 'minimize', label: '最小化' },
        { role: 'zoom', label: '缩放' },
        { type: 'separator' },
        { role: 'front', label: '前置所有窗口' },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

/**
 * 创建托盘图标
 */
function createTray() {
  try {
    // 创建托盘图标（使用简单的文本作为临时图标）
    const iconPath = createTrayIcon();
    
    let icon;
    if (process.platform === 'darwin') {
      icon = nativeImage.createFromPath(iconPath);
      icon.setTemplateImage(true); // macOS 自动适配浅色/深色模式
    } else {
      icon = iconPath;
    }

    tray = new Tray(icon);
    tray.setToolTip('iManage Chat - 智能项目管理助手');

    // 创建托盘菜单
    const trayMenu = Menu.buildFromTemplate([
      {
        label: '显示窗口',
        click: () => {
          showWindow();
        }
      },
      {
        label: '新建对话',
        accelerator: 'CommandOrControl+N',
        click: () => {
          showWindow();
          mainWindow?.webContents.send('tray:new-conversation');
        }
      },
      { type: 'separator' },
      {
        label: '设置',
        accelerator: 'CommandOrControl+,',
        click: () => {
          showWindow();
          mainWindow?.webContents.send('tray:open-settings');
        }
      },
      { type: 'separator' },
      {
        label: '退出 iManage Chat',
        accelerator: 'CommandOrControl+Q',
        click: () => {
          app.quit();
        }
      }
    ]);

    tray.setContextMenu(trayMenu);

    // 点击托盘图标切换窗口显示
    tray.on('click', () => {
      toggleWindow();
    });

    console.log('✅ 托盘图标已创建');
  } catch (error) {
    console.error('❌ 创建托盘图标失败:', error);
  }
}

/**
 * 创建托盘图标（临时方案：使用简单的 PNG）
 */
function createTrayIcon() {
  const tmpPath = path.join(app.getPath('temp'), 'imanage-tray-icon.png');
  
  // 如果已存在，直接返回
  if (require('fs').existsSync(tmpPath)) {
    return tmpPath;
  }

  try {
    // 尝试使用 canvas 创建图标
    const canvas = require('canvas');
    const size = 16;
    const cvs = canvas.createCanvas(size, size);
    const ctx = cvs.getContext('2d');

    // 透明背景
    ctx.clearRect(0, 0, size, size);

    // 绘制紫色圆形
    ctx.fillStyle = '#7C3AED';
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2);
    ctx.fill();

    // 保存
    const buffer = cvs.toBuffer('image/png');
    require('fs').writeFileSync(tmpPath, buffer);

    console.log('✅ 使用 canvas 生成托盘图标');
    return tmpPath;
  } catch (error) {
    console.warn('⚠️  canvas 模块未安装或加载失败，使用简化方案');
    console.log('提示: 运行 "npm install canvas" 可获得更好的图标');
    
    // 降级方案：使用 nativeImage 创建简单图标
    return createFallbackIcon();
  }
}

/**
 * 降级方案：创建简单的托盘图标
 */
function createFallbackIcon() {
  const tmpPath = path.join(app.getPath('temp'), 'imanage-tray-icon-fallback.png');
  
  // 创建一个简单的 16x16 PNG（纯色圆形）
  // 使用 Buffer 直接写入 PNG 数据
  const size = 16;
  const png = Buffer.from([
    0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
    // ... 这里是简化的 PNG 数据
  ]);
  
  // 实际上，对于降级方案，我们直接返回空字符串
  // Electron 会使用应用的默认图标
  console.log('ℹ️  使用系统默认图标');
  return '';
}

/**
 * 显示主窗口
 */
function showWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) {
    return;
  }

  if (mainWindow.isMinimized()) {
    mainWindow.restore();
  }

  mainWindow.show();
  mainWindow.focus();

  if (process.platform === 'darwin') {
    app.dock.show();
  }
}

/**
 * 隐藏主窗口
 */
function hideWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) {
    return;
  }

  mainWindow.hide();

  if (process.platform === 'darwin') {
    app.dock.hide();
  }
}

/**
 * 切换窗口显示/隐藏
 */
function toggleWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) {
    return;
  }

  if (mainWindow.isVisible()) {
    hideWindow();
  } else {
    showWindow();
  }
}

/**
 * 注册全局快捷键
 */
function registerGlobalShortcuts() {
  try {
    // 全局唤醒应用：Cmd/Ctrl+Shift+Space
    const activateShortcut = 'CommandOrControl+Shift+Space';
    const registered = globalShortcut.register(activateShortcut, () => {
      console.log('⚡ 触发全局快捷键: 激活应用');
      showWindow();
    });

    if (registered) {
      console.log(`✅ 已注册全局快捷键: ${activateShortcut}`);
    } else {
      console.warn(`⚠️  全局快捷键已被占用: ${activateShortcut}`);
    }

    // 打开命令面板：Cmd/Ctrl+K
    globalShortcut.register('CommandOrControl+K', () => {
      console.log('⚡ 触发快捷键: 命令面板');
      if (mainWindow && mainWindow.isFocused()) {
        mainWindow.webContents.send('shortcut:command-palette');
      }
    });

  } catch (error) {
    console.error('❌ 注册全局快捷键失败:', error);
  }
}

/**
 * 注销所有全局快捷键
 */
function unregisterGlobalShortcuts() {
  globalShortcut.unregisterAll();
  console.log('🔓 已注销所有全局快捷键');
}

// ========================================
// 应用生命周期
// ========================================

app.whenReady().then(() => {
  createWindow();
  createMenu();
  createTray();
  registerGlobalShortcuts();
  initializeServices();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  // macOS 上即使关闭所有窗口，应用也应继续运行（托盘图标）
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  // 清理资源
  if (wsClient) wsClient.disconnect();
  if (memoryManager) memoryManager.close();
  
  // 注销全局快捷键
  unregisterGlobalShortcuts();
  
  // 销毁托盘图标
  if (tray) {
    tray.destroy();
    tray = null;
  }
});

// ========================================
// 服务初始化
// ========================================

function initializeServices() {
  // 初始化 API 客户端
  const baseURL = process.env.LIBRECHAT_URL || 'http://54.198.95.211:3080';
  apiClient = new APIClient(baseURL);

  // 初始化 WebSocket 客户端
  const wsURL = process.env.LIBRECHAT_WS_URL || 'ws://54.198.95.211:3080';
  wsClient = new WebSocketClient(wsURL);

  // 初始化记忆管理器
  const dbPath = path.join(app.getPath('userData'), 'memory.db');
  memoryManager = new MemoryManager(dbPath);

  // 初始化 AWS Bedrock 客户端（使用用户查询的 bearer token）
  if (AWS_CONFIG.bearerToken) {
    try {
      bedrockClient = new BedrockClient({
        region: AWS_CONFIG.region,
        bearerToken: AWS_CONFIG.bearerToken,
        modelId: AWS_CONFIG.modelId,
      });
      console.log(`✅ AWS Bedrock 客户端已初始化 (${AWS_CONFIG.region}, ${AWS_CONFIG.modelId})`);
    } catch (error) {
      console.error('❌意竨: AWS Bedrock 客户端初始化失败:', error.message);
    }
  } else {
    console.warn('⚠️ AWS Bedrock 未配置，不会使用 Bedrock AI');
  }

  // 🆕 初始化 Teams 服务
  const teamsDbPath = path.join(app.getPath('userData'), 'teams.db');
  teamService = new TeamService(teamsDbPath);
  const teamsDb = teamService.db;
  memberService = new MemberService(teamsDb);
  invitationService = new InvitationService(teamsDb, memberService);
  permissionService = new PermissionService(teamsDb, memberService);
  sharingService = new SharingService(teamsDb, permissionService);
  activityService = new ActivityService(teamsDb);

  // 🆕 初始化 Projects 服务
  const projectsDbPath = path.join(app.getPath('userData'), 'projects.db');
  projectService = new ProjectService(projectsDbPath);
  const projectsDb = projectService.db;
  documentService = new DocumentService(projectsDb);

  // 🆕 初始化 Memory 服务
  const memoryDbPath = path.join(app.getPath('userData'), 'memory-v2.db');
  const memoryConfig = {
    dbPath: memoryDbPath,
    awsRegion: process.env.AWS_REGION || 'us-east-1',
  };
  
  workingMemoryService = new WorkingMemoryService(memoryConfig);
  semanticMemoryService = new SemanticMemoryService(memoryConfig);
  relationalMemoryService = new RelationalMemoryService(memoryConfig);
  temporalMemoryService = new TemporalMemoryService(memoryConfig);
  embeddingService = new EmbeddingService(memoryConfig);
  ragService = new RAGService(memoryConfig, semanticMemoryService, embeddingService);
  memoryOrchestratorService = new MemoryOrchestrator(memoryConfig, {
    working: workingMemoryService,
    semantic: semanticMemoryService,
    relational: relationalMemoryService,
    temporal: temporalMemoryService,
  });

  console.log('✅ 所有服务初始化完成（Teams + Projects + Memory）');
}

// ========================================
// IPC 事件处理
// ========================================

// -------------------- 窗口控制 --------------------
ipcMain.handle('window:minimize', () => {
  mainWindow?.minimize();
});

ipcMain.handle('window:maximize', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow?.maximize();
  }
});

ipcMain.handle('window:close', () => {
  mainWindow?.close();
});

// -------------------- 认证相关 --------------------
ipcMain.handle('auth:login', async (event, { email, password }) => {
  try {
    const response = await apiClient.login(email, password);
    return { success: true, data: response };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('auth:register', async (event, { name, email, password }) => {
  try {
    const response = await apiClient.register(name, email, password);
    return { success: true, data: response };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('auth:logout', async () => {
  try {
    await apiClient.logout();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// -------------------- 对话管理 --------------------
ipcMain.handle('conversation:list', async () => {
  try {
    const conversations = await apiClient.getConversations();
    return { success: true, data: conversations };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('conversation:create', async (event, { title }) => {
  try {
    const conversation = await apiClient.createConversation(title);
    
    // 保存到本地记忆
    await memoryManager.saveConversation(conversation);
    
    return { success: true, data: conversation };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('conversation:delete', async (event, { conversationId }) => {
  try {
    await apiClient.deleteConversation(conversationId);
    
    // 从本地记忆删除
    await memoryManager.deleteConversation(conversationId);
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// -------------------- 消息处理 --------------------
ipcMain.handle('message:send', async (event, { conversationId, content, model }) => {
  try {
    let response;
    
    // 如果指定使用 Bedrock
    if (model && model.startsWith('bedrock:') && bedrockClient) {
      const modelId = model.replace('bedrock:', '');
      response = await bedrockClient.sendMessage(content, modelId);
    } 
    // 使用 LibreChat API
    else {
      response = await apiClient.sendMessage(conversationId, content, model);
    }
    
    // 保存到本地记忆
    await memoryManager.saveMessage({
      conversationId,
      role: 'user',
      content,
    });
    
    await memoryManager.saveMessage({
      conversationId,
      role: 'assistant',
      content: response.content,
    });
    
    return { success: true, data: response };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('message:stream', async (event, { conversationId, content, model }) => {
  try {
    // WebSocket 流式响应
    wsClient.on('stream:chunk', (chunk) => {
      mainWindow?.webContents.send('message:stream:chunk', chunk);
    });

    wsClient.on('stream:complete', (message) => {
      mainWindow?.webContents.send('message:stream:complete', message);
      
      // 保存完整消息到记忆
      memoryManager.saveMessage({
        conversationId,
        role: 'assistant',
        content: message.content,
      });
    });

    // 发送流式请求
    await wsClient.sendStreamMessage(conversationId, content, model);
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// -------------------- 模型管理 --------------------
ipcMain.handle('model:list', async () => {
  try {
    const models = await apiClient.getModels();
    
    // 如果配置了 Bedrock，添加 Bedrock 模型
    if (bedrockClient) {
      const bedrockModels = bedrockClient.getAvailableModels();
      models.push(...bedrockModels);
    }
    
    return { success: true, data: models };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// -------------------- 文件操作 --------------------
ipcMain.handle('file:upload', async (event, { file }) => {
  try {
    const response = await apiClient.uploadFile(file);
    return { success: true, data: response };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('file:select', async () => {
  try {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile'],
      filters: [
        { name: 'Documents', extensions: ['pdf', 'txt', 'doc', 'docx'] },
        { name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'gif'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });
    
    if (!result.canceled && result.filePaths.length > 0) {
      const filePath = result.filePaths[0];
      const fileName = path.basename(filePath);
      const fileBuffer = await fs.readFile(filePath);
      
      return {
        success: true,
        data: {
          name: fileName,
          path: filePath,
          buffer: Array.from(fileBuffer),
        },
      };
    }
    
    return { success: false, error: 'No file selected' };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// -------------------- 记忆系统 --------------------
ipcMain.handle('memory:search', async (event, { query, limit = 10 }) => {
  try {
    const results = await memoryManager.search(query, limit);
    return { success: true, data: results };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('memory:save', async (event, { key, value }) => {
  try {
    await memoryManager.save(key, value);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('memory:get', async (event, { key }) => {
  try {
    const value = await memoryManager.get(key);
    return { success: true, data: value };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// -------------------- 系统操作 --------------------
ipcMain.handle('system:openExternal', async (event, { url }) => {
  try {
    await shell.openExternal(url);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('app:getVersion', () => {
  return app.getVersion();
});

ipcMain.handle('app:getPath', (event, name) => {
  return app.getPath(name);
});

// ==================== 🆕 Teams 功能 ====================

// -------------------- Teams CRUD --------------------
ipcMain.handle('teams:create', async (event, data, userId) => {
  try {
    const team = await teamService.createTeam(data, userId);
    return { success: true, data: team };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:list', async (event, userId) => {
  try {
    const teams = await teamService.getTeams(userId);
    return { success: true, data: teams };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:get', async (event, id) => {
  try {
    const team = await teamService.getTeam(id);
    return { success: true, data: team };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:update', async (event, id, data, userId) => {
  try {
    const team = await teamService.updateTeam(id, data, userId);
    return { success: true, data: team };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:delete', async (event, id, userId) => {
  try {
    await teamService.deleteTeam(id, userId);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:stats', async (event, teamId) => {
  try {
    const stats = await teamService.getTeamStats(teamId);
    return { success: true, data: stats };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// -------------------- Members --------------------
ipcMain.handle('teams:members:list', async (event, teamId) => {
  try {
    const members = await memberService.getMembers(teamId);
    return { success: true, data: members };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:members:invite', async (event, teamId, email, role, message, invitedBy) => {
  try {
    const invitation = await invitationService.createInvitation({
      teamId,
      email,
      role,
      message,
      invitedBy,
    });
    return { success: true, data: invitation };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:members:updateRole', async (event, teamId, userId, role, requesterId) => {
  try {
    const member = await memberService.updateMemberRole(
      { teamId, userId, role },
      requesterId
    );
    return { success: true, data: member };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:members:remove', async (event, teamId, userId, requesterId) => {
  try {
    await memberService.removeMember(teamId, userId, requesterId);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// -------------------- Invitations --------------------
ipcMain.handle('teams:invitations:accept', async (event, token, userId) => {
  try {
    const member = await invitationService.acceptInvitation({ token, userId });
    return { success: true, data: member };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:invitations:list', async (event, teamId, status) => {
  try {
    const invitations = await invitationService.getTeamInvitations(teamId, status);
    return { success: true, data: invitations };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// -------------------- Sharing --------------------
ipcMain.handle('teams:sharing:share', async (event, data) => {
  try {
    const resource = await sharingService.shareResource(data);
    return { success: true, data: resource };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:sharing:unshare', async (event, resourceType, resourceId, teamId, userId) => {
  try {
    await sharingService.unshareResource(resourceType, resourceId, teamId, userId);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('teams:sharing:list', async (event, teamId, resourceType) => {
  try {
    const resources = await sharingService.getSharedResources(teamId, resourceType);
    return { success: true, data: resources };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// -------------------- Activities --------------------
ipcMain.handle('teams:activities:list', async (event, teamId, options) => {
  try {
    const activities = await activityService.getTeamActivities(teamId, options);
    return { success: true, data: activities };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// ==================== 🆕 Projects 功能 ====================

// -------------------- Projects CRUD --------------------
ipcMain.handle('project:list', async (event, userId = 'default-user') => {
  try {
    const projects = await projectService.getProjects(userId);
    return { success: true, data: projects };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('project:get', async (event, id) => {
  try {
    const project = await projectService.getProject(id);
    return { success: true, data: project };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('project:create', async (event, data, userId = 'default-user') => {
  try {
    const project = await projectService.createProject(data, userId);
    return { success: true, data: project };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('project:update', async (event, id, data) => {
  try {
    const project = await projectService.updateProject(id, data);
    return { success: true, data: project };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('project:delete', async (event, id) => {
  try {
    await projectService.deleteProject(id);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// -------------------- Documents --------------------
ipcMain.handle('document:upload', async (event, projectId, file) => {
  try {
    const document = await documentService.uploadDocument(projectId, file);
    return { success: true, data: document };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('document:list', async (event, projectId) => {
  try {
    const documents = await documentService.getDocuments(projectId);
    return { success: true, data: documents };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('document:search', async (event, projectId, query) => {
  try {
    const documents = await documentService.searchDocuments(projectId, query);
    return { success: true, data: documents };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('document:delete', async (event, documentId) => {
  try {
    await documentService.deleteDocument(documentId);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// ==================== 🆕 Memory 功能 ====================

// -------------------- Memory Operations --------------------
ipcMain.handle('memory:store', async (event, content, context) => {
  try {
    const result = await memoryOrchestratorService.storeMemory(content, context);
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('memory:retrieve', async (event, query, context) => {
  try {
    const memories = await memoryOrchestratorService.retrieveMemories(query, context);
    return { success: true, data: memories };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('memory:suggest', async (event, topic, userId) => {
  try {
    const suggestions = await memoryOrchestratorService.suggestRelatedMemories(topic, userId);
    return { success: true, data: suggestions };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('memory:timeTravel', async (event, entity, daysAgo, userId) => {
  try {
    const result = await memoryOrchestratorService.timeTravelQuery(entity, daysAgo, userId);
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// -------------------- RAG Operations --------------------
ipcMain.handle('rag:enhance', async (event, query, projectId, customInstructions) => {
  try {
    const result = await ragService.enhanceWithRAG(query, projectId, customInstructions);
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// ========================================
// 错误处理
// ========================================

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (error) => {
  console.error('Unhandled Rejection:', error);
});

console.log('🚀 iManage Chat 客户端已启动');
console.log(`📍 环境: ${isDev ? 'Development' : 'Production'}`);
console.log(`📍 用户数据目录: ${app.getPath('userData')}`);

