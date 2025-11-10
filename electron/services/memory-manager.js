const Database = require('better-sqlite3');
const path = require('path');

/**
 * 记忆管理器
 * 
 * 使用 SQLite 存储对话历史和用户数据
 * 支持全文搜索和语义检索
 */
class MemoryManager {
  constructor(dbPath) {
    this.dbPath = dbPath;
    this.db = null;
    this.initialize();
  }

  /**
   * 初始化数据库
   */
  initialize() {
    try {
      this.db = new Database(this.dbPath);
      this.db.pragma('journal_mode = WAL');
      this.createTables();
      console.log('✅ Memory database initialized');
    } catch (error) {
      console.error('Failed to initialize memory database:', error);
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
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        metadata TEXT
      )
    `);

    // 消息表
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        conversation_id TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        metadata TEXT,
        FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
      )
    `);

    // 创建全文搜索索引
    this.db.exec(`
      CREATE VIRTUAL TABLE IF NOT EXISTS messages_fts 
      USING fts5(conversation_id, content, content='messages', content_rowid='id')
    `);

    // 创建触发器以保持 FTS 索引同步
    this.db.exec(`
      CREATE TRIGGER IF NOT EXISTS messages_ai AFTER INSERT ON messages BEGIN
        INSERT INTO messages_fts(rowid, conversation_id, content)
        VALUES (new.id, new.conversation_id, new.content);
      END
    `);

    this.db.exec(`
      CREATE TRIGGER IF NOT EXISTS messages_ad AFTER DELETE ON messages BEGIN
        DELETE FROM messages_fts WHERE rowid = old.id;
      END
    `);

    // 键值存储表（用于通用数据）
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS kv_store (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      )
    `);

    // 创建索引
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_messages_conversation 
      ON messages(conversation_id)
    `);

    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_messages_created 
      ON messages(created_at DESC)
    `);
  }

  // ==================== 对话管理 ====================

  /**
   * 保存对话
   */
  saveConversation(conversation) {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO conversations (id, title, created_at, updated_at, metadata)
      VALUES (?, ?, ?, ?, ?)
    `);

    const now = Date.now();
    stmt.run(
      conversation.id || this.generateId(),
      conversation.title,
      conversation.created_at || now,
      now,
      JSON.stringify(conversation.metadata || {})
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

    const rows = stmt.all(limit);
    return rows.map(row => ({
      ...row,
      metadata: JSON.parse(row.metadata || '{}'),
    }));
  }

  /**
   * 获取单个对话
   */
  getConversation(conversationId) {
    const stmt = this.db.prepare(`
      SELECT * FROM conversations WHERE id = ?
    `);

    const row = stmt.get(conversationId);
    if (!row) return null;

    return {
      ...row,
      metadata: JSON.parse(row.metadata || '{}'),
    };
  }

  /**
   * 删除对话
   */
  deleteConversation(conversationId) {
    const stmt = this.db.prepare(`
      DELETE FROM conversations WHERE id = ?
    `);

    stmt.run(conversationId);
  }

  // ==================== 消息管理 ====================

  /**
   * 保存消息
   */
  saveMessage(message) {
    const stmt = this.db.prepare(`
      INSERT INTO messages (conversation_id, role, content, created_at, metadata)
      VALUES (?, ?, ?, ?, ?)
    `);

    stmt.run(
      message.conversationId,
      message.role,
      message.content,
      message.created_at || Date.now(),
      JSON.stringify(message.metadata || {})
    );

    // 更新对话的 updated_at
    const updateStmt = this.db.prepare(`
      UPDATE conversations SET updated_at = ? WHERE id = ?
    `);
    updateStmt.run(Date.now(), message.conversationId);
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

    const rows = stmt.all(conversationId, limit);
    return rows.map(row => ({
      ...row,
      metadata: JSON.parse(row.metadata || '{}'),
    }));
  }

  /**
   * 删除消息
   */
  deleteMessage(messageId) {
    const stmt = this.db.prepare(`
      DELETE FROM messages WHERE id = ?
    `);

    stmt.run(messageId);
  }

  // ==================== 搜索功能 ====================

  /**
   * 全文搜索消息
   */
  search(query, limit = 10) {
    const stmt = this.db.prepare(`
      SELECT m.*, c.title as conversation_title
      FROM messages_fts fts
      JOIN messages m ON fts.rowid = m.id
      JOIN conversations c ON m.conversation_id = c.id
      WHERE messages_fts MATCH ?
      ORDER BY rank
      LIMIT ?
    `);

    const rows = stmt.all(query, limit);
    return rows.map(row => ({
      ...row,
      metadata: JSON.parse(row.metadata || '{}'),
    }));
  }

  /**
   * 获取最近的消息
   */
  getRecentMessages(limit = 50) {
    const stmt = this.db.prepare(`
      SELECT m.*, c.title as conversation_title
      FROM messages m
      JOIN conversations c ON m.conversation_id = c.id
      ORDER BY m.created_at DESC
      LIMIT ?
    `);

    const rows = stmt.all(limit);
    return rows.map(row => ({
      ...row,
      metadata: JSON.parse(row.metadata || '{}'),
    }));
  }

  // ==================== 键值存储 ====================

  /**
   * 保存键值对
   */
  save(key, value) {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO kv_store (key, value, updated_at)
      VALUES (?, ?, ?)
    `);

    stmt.run(key, JSON.stringify(value), Date.now());
  }

  /**
   * 获取值
   */
  get(key) {
    const stmt = this.db.prepare(`
      SELECT value FROM kv_store WHERE key = ?
    `);

    const row = stmt.get(key);
    return row ? JSON.parse(row.value) : null;
  }

  /**
   * 删除键值对
   */
  delete(key) {
    const stmt = this.db.prepare(`
      DELETE FROM kv_store WHERE key = ?
    `);

    stmt.run(key);
  }

  // ==================== 统计和维护 ====================

  /**
   * 获取统计信息
   */
  getStats() {
    const conversationCount = this.db.prepare('SELECT COUNT(*) as count FROM conversations').get();
    const messageCount = this.db.prepare('SELECT COUNT(*) as count FROM messages').get();
    const dbSize = this.db.prepare("SELECT page_count * page_size as size FROM pragma_page_count(), pragma_page_size()").get();

    return {
      conversations: conversationCount.count,
      messages: messageCount.count,
      databaseSize: dbSize.size,
    };
  }

  /**
   * 清理旧数据
   */
  cleanup(daysToKeep = 90) {
    const cutoffTime = Date.now() - (daysToKeep * 24 * 60 * 60 * 1000);
    
    const stmt = this.db.prepare(`
      DELETE FROM conversations WHERE updated_at < ?
    `);

    const result = stmt.run(cutoffTime);
    console.log(`Cleaned up ${result.changes} old conversations`);
    
    // 优化数据库
    this.db.exec('VACUUM');
  }

  /**
   * 工具方法：生成 ID
   */
  generateId() {
    return `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 关闭数据库
   */
  close() {
    if (this.db) {
      this.db.close();
      console.log('Memory database closed');
    }
  }
}

module.exports = MemoryManager;

