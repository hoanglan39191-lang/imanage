/**
 * 数据库模块
 * 
 * 使用 better-sqlite3 实现本地 SQLite 数据库
 * 用于存储对话历史、消息、记忆等数据
 */

const Database = require('better-sqlite3');
const path = require('path');

class DatabaseManager {
  constructor(dbPath) {
    this.db = null;
    this.dbPath = dbPath;
    this.initialize();
  }

  /**
   * 初始化数据库
   */
  initialize() {
    try {
      // 确保数据库目录存在
      const dir = path.dirname(this.dbPath);
      const fs = require('fs');
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      // 打开数据库连接
      this.db = new Database(this.dbPath, { verbose: console.log });
      
      // 启用 WAL 模式（更好的并发性能）
      this.db.pragma('journal_mode = WAL');
      
      // 创建表
      this.createTables();
      
      console.log('✅ 数据库初始化成功:', this.dbPath);
    } catch (error) {
      console.error('❌ 数据库初始化失败:', error);
      throw error;
    }
  }

  /**
   * 创建数据表
   */
  createTables() {
    // 对话表
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS conversations (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        model TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `);

    // 消息表
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        conversation_id TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        model TEXT,
        created_at TEXT NOT NULL,
        FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
      )
    `);

    // 记忆表（键值存储）
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS memory (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `);

    // 创建索引
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_messages_conversation 
      ON messages(conversation_id);
      
      CREATE INDEX IF NOT EXISTS idx_conversations_updated 
      ON conversations(updated_at DESC);
    `);
  }

  // ==================== 对话操作 ====================

  /**
   * 保存对话
   */
  saveConversation(conversation) {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO conversations (id, title, model, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    
    return stmt.run(
      conversation.id,
      conversation.title,
      conversation.model || null,
      conversation.createdAt,
      conversation.updatedAt || conversation.createdAt
    );
  }

  /**
   * 获取所有对话
   */
  getConversations(limit = 100) {
    const stmt = this.db.prepare(`
      SELECT * FROM conversations
      ORDER BY updated_at DESC
      LIMIT ?
    `);
    
    return stmt.all(limit);
  }

  /**
   * 获取单个对话
   */
  getConversation(id) {
    const stmt = this.db.prepare('SELECT * FROM conversations WHERE id = ?');
    return stmt.get(id);
  }

  /**
   * 更新对话
   */
  updateConversation(id, updates) {
    const fields = [];
    const values = [];
    
    Object.entries(updates).forEach(([key, value]) => {
      fields.push(`${key} = ?`);
      values.push(value);
    });
    
    fields.push('updated_at = ?');
    values.push(new Date().toISOString());
    values.push(id);
    
    const stmt = this.db.prepare(`
      UPDATE conversations 
      SET ${fields.join(', ')}
      WHERE id = ?
    `);
    
    return stmt.run(...values);
  }

  /**
   * 删除对话
   */
  deleteConversation(id) {
    const stmt = this.db.prepare('DELETE FROM conversations WHERE id = ?');
    return stmt.run(id);
  }

  // ==================== 消息操作 ====================

  /**
   * 保存消息
   */
  saveMessage(message) {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO messages (id, conversation_id, role, content, model, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    return stmt.run(
      message.id,
      message.conversationId,
      message.role,
      message.content,
      message.model || null,
      message.createdAt
    );
  }

  /**
   * 获取对话的所有消息
   */
  getMessages(conversationId, limit = 100) {
    const stmt = this.db.prepare(`
      SELECT * FROM messages
      WHERE conversation_id = ?
      ORDER BY created_at ASC
      LIMIT ?
    `);
    
    return stmt.all(conversationId, limit);
  }

  /**
   * 删除消息
   */
  deleteMessage(id) {
    const stmt = this.db.prepare('DELETE FROM messages WHERE id = ?');
    return stmt.run(id);
  }

  /**
   * 删除对话的所有消息
   */
  deleteConversationMessages(conversationId) {
    const stmt = this.db.prepare('DELETE FROM messages WHERE conversation_id = ?');
    return stmt.run(conversationId);
  }

  // ==================== 记忆操作 ====================

  /**
   * 保存记忆
   */
  saveMemory(key, value) {
    const now = new Date().toISOString();
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO memory (key, value, created_at, updated_at)
      VALUES (?, ?, COALESCE((SELECT created_at FROM memory WHERE key = ?), ?), ?)
    `);
    
    const valueStr = typeof value === 'string' ? value : JSON.stringify(value);
    return stmt.run(key, valueStr, key, now, now);
  }

  /**
   * 获取记忆
   */
  getMemory(key) {
    const stmt = this.db.prepare('SELECT value FROM memory WHERE key = ?');
    const row = stmt.get(key);
    
    if (!row) return null;
    
    try {
      return JSON.parse(row.value);
    } catch {
      return row.value;
    }
  }

  /**
   * 删除记忆
   */
  deleteMemory(key) {
    const stmt = this.db.prepare('DELETE FROM memory WHERE key = ?');
    return stmt.run(key);
  }

  /**
   * 搜索记忆（模糊匹配）
   */
  searchMemory(query, limit = 10) {
    const stmt = this.db.prepare(`
      SELECT * FROM memory
      WHERE key LIKE ? OR value LIKE ?
      ORDER BY updated_at DESC
      LIMIT ?
    `);
    
    const pattern = `%${query}%`;
    return stmt.all(pattern, pattern, limit);
  }

  // ==================== 统计信息 ====================

  /**
   * 获取对话统计
   */
  getConversationStats(conversationId) {
    const stmt = this.db.prepare(`
      SELECT 
        COUNT(*) as message_count,
        SUM(LENGTH(content)) as total_chars
      FROM messages
      WHERE conversation_id = ?
    `);
    
    return stmt.get(conversationId);
  }

  /**
   * 获取总体统计
   */
  getTotalStats() {
    const stmt = this.db.prepare(`
      SELECT 
        (SELECT COUNT(*) FROM conversations) as conversation_count,
        (SELECT COUNT(*) FROM messages) as message_count,
        (SELECT COUNT(*) FROM memory) as memory_count
    `);
    
    return stmt.get();
  }

  // ==================== 清理和关闭 ====================

  /**
   * 清空所有数据
   */
  clearAll() {
    this.db.exec(`
      DELETE FROM messages;
      DELETE FROM conversations;
      DELETE FROM memory;
    `);
  }

  /**
   * 优化数据库
   */
  optimize() {
    this.db.exec('VACUUM');
    this.db.exec('ANALYZE');
  }

  /**
   * 关闭数据库连接
   */
  close() {
    if (this.db) {
      this.db.close();
      console.log('✅ 数据库连接已关闭');
    }
  }
}

module.exports = DatabaseManager;

