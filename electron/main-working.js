const { app, BrowserWindow, ipcMain, dialog, shell, Menu, Tray, globalShortcut, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const os = require('os');

// 环境变量
require('dotenv').config();

// 核心服务（JavaScript）
const APIClient = require('./services/api-client');
const BedrockClient = require('./services/bedrock-client');
const MemoryManager = require('./services/memory-manager');
const WebSocketClient = require('./services/websocket-client');

// ⚠️ 注意: TypeScript 服务暂时不在主进程中使用
// 原因: 需要编译或使用 ts-node，会增加复杂度和启动时间
// 解决方案: 这些功能通过前端直接调用 LibreChat API，或者后续编译为 JavaScript

// 全局变量
let mainWindow = null;
let apiClient = null;
let bedrockClient = null;
let memoryManager = null;
let wsClient = null;
let tray = null;

// 开发模式标志
const isDev = process.env.NODE_ENV === 'development';

// ========================================
// 窗口管理
// ========================================

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 800,
    backgroundColor: '#0A0A0B',
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 20, y: 20 },
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// ========================================
// 基础 IPC 处理器
// ========================================

// 窗口控制
ipcMain.handle('window:minimize', () => mainWindow?.minimize());
ipcMain.handle('window:maximize', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow?.maximize();
  }
});
ipcMain.handle('window:close', () => mainWindow?.close());

// 应用信息
ipcMain.handle('app:getVersion', () => app.getVersion());
ipcMain.handle('app:getPath', (event, name) => app.getPath(name));

// 系统操作
ipcMain.handle('system:openExternal', async (event, { url }) => {
  await shell.openExternal(url);
  return { success: true };
});

// 文件选择
ipcMain.handle('file:select', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'Documents', extensions: ['pdf', 'txt', 'md', 'doc', 'docx'] },
      { name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'gif'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });

  if (result.canceled) {
    return { success: false };
  }

  const filePath = result.filePaths[0];
  const buffer = await fs.readFile(filePath);
  
  return {
    success: true,
    data: {
      name: path.basename(filePath),
      path: filePath,
      buffer: Array.from(buffer),
    },
  };
});

// ========================================
// 占位 IPC（返回模拟数据）
// ========================================

// 模型列表
ipcMain.handle('model:list', async () => {
  return {
    success: true,
    data: [
      { id: 'claude-sonnet-4', name: 'Claude Sonnet 4', provider: 'anthropic' },
      { id: 'claude-sonnet-3.5', name: 'Claude Sonnet 3.5', provider: 'anthropic' },
      { id: 'nova-pro', name: 'Nova Pro', provider: 'bedrock' },
    ],
  };
});

// Teams 占位
ipcMain.handle('teams:list', async () => {
  return { success: true, data: [] };
});

ipcMain.handle('teams:create', async (event, data) => {
  console.log('📋 Teams create (占位):', data);
  return { success: true, data: { id: Date.now().toString(), ...data } };
});

// Projects 占位
ipcMain.handle('project:list', async () => {
  return { success: true, data: [] };
});

ipcMain.handle('project:create', async (event, data) => {
  console.log('📋 Project create (占位):', data);
  return { success: true, data: { id: Date.now().toString(), ...data } };
});

// Conversations 占位
ipcMain.handle('conversation:list', async () => {
  return { 
    success: true, 
    data: [
      {
        id: 'demo-1',
        title: '示例对话',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    ] 
  };
});

ipcMain.handle('conversation:create', async (event, { title }) => {
  const id = Date.now().toString();
  console.log('📋 Conversation create (占位):', title);
  return { 
    success: true, 
    data: {
      id,
      title: title || '新对话',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  };
});

ipcMain.handle('conversation:delete', async (event, { conversationId }) => {
  console.log('📋 Conversation delete (占位):', conversationId);
  return { success: true };
});

// Messages 占位
ipcMain.handle('message:send', async (event, { conversationId, content, model }) => {
  console.log('📋 Message send (占位):', { conversationId, content, model });
  return { 
    success: true,
    data: {
      id: Date.now().toString(),
      conversationId,
      role: 'assistant',
      content: '这是一个占位回复。后端功能待实现。',
      createdAt: new Date().toISOString(),
    }
  };
});

// ========================================
// 应用生命周期
// ========================================

app.whenReady().then(() => {
  createWindow();
  
  console.log('✅ iManage Chat 已启动');
  console.log('📍 环境:', isDev ? 'Development' : 'Production');
  console.log('📍 使用简化版主进程（占位IPC）');
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// 错误处理
process.on('uncaughtException', (error) => {
  console.error('❌ 未捕获的异常:', error);
});

process.on('unhandledRejection', (reason) => {
  console.error('❌ 未处理的 Promise 拒绝:', reason);
});

console.log('🚀 Electron 主进程已加载（简化版）');

