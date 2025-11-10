/**
 * ProjectService 基础使用示例
 * 
 * 演示如何使用 ProjectService 进行项目管理
 */

import { ProjectService } from '../services/ProjectService';
import * as path from 'path';

async function main() {
  console.log('🚀 ProjectService 使用示例\n');

  // 1. 初始化服务
  const dbPath = path.join(__dirname, '../database/example.db');
  const projectService = new ProjectService(dbPath);
  const userId = 'demo-user';

  try {
    // 2. 创建项目
    console.log('📝 创建项目...');
    const createResult = await projectService.createProject({
      name: '我的第一个项目',
      description: '这是一个示例项目',
      icon: '🎯',
      color: '#4ECDC4',
      customInstructions: {
        systemPrompt: '你是一个专业的编程助手',
        role: '高级开发者',
        background: '精通 TypeScript 和 React',
        outputFormat: '使用 Markdown 格式，包含代码示例',
      },
    }, userId);

    if (!createResult.success) {
      throw new Error(createResult.error);
    }

    const project = createResult.data!;
    console.log(`✅ 项目创建成功: ${project.id}`);
    console.log(`   名称: ${project.name}`);
    console.log(`   图标: ${project.icon}`);
    console.log(`   颜色: ${project.color}`);
    console.log();

    // 3. 创建更多项目
    console.log('📝 创建更多项目...');
    await projectService.createProject({
      name: 'React 项目',
      description: '前端开发项目',
      icon: '⚛️',
      color: '#61DAFB',
    }, userId);

    await projectService.createProject({
      name: 'Node.js API',
      description: '后端 API 开发',
      icon: '🟢',
      color: '#339933',
    }, userId);

    console.log('✅ 3 个项目创建完成\n');

    // 4. 获取所有项目
    console.log('📋 获取所有项目...');
    const getResult = await projectService.getProjects(userId);
    
    if (getResult.success) {
      console.log(`✅ 找到 ${getResult.data!.total} 个项目:\n`);
      getResult.data!.items.forEach((p, index) => {
        console.log(`${index + 1}. ${p.icon} ${p.name}`);
        console.log(`   ID: ${p.id}`);
        console.log(`   状态: ${p.status}`);
        console.log(`   创建时间: ${new Date(p.createdAt).toLocaleString('zh-CN')}`);
        console.log();
      });
    }

    // 5. 更新项目
    console.log('✏️  更新项目...');
    const updateResult = await projectService.updateProject(project.id, {
      description: '更新后的描述',
      isFavorite: true,
    });

    if (updateResult.success) {
      console.log(`✅ 项目已更新: ${updateResult.data!.name}`);
      console.log(`   收藏状态: ${updateResult.data!.isFavorite ? '已收藏' : '未收藏'}`);
      console.log();
    }

    // 6. 搜索项目
    console.log('🔍 搜索项目...');
    const searchResult = await projectService.searchProjects('React', userId);
    
    if (searchResult.success) {
      console.log(`✅ 搜索 "React" 找到 ${searchResult.data!.length} 个结果:`);
      searchResult.data!.forEach(p => {
        console.log(`   - ${p.icon} ${p.name}`);
      });
      console.log();
    }

    // 7. 获取项目统计
    console.log('📊 获取项目统计...');
    const statsResult = await projectService.getProjectStats(project.id);
    
    if (statsResult.success) {
      const stats = statsResult.data!;
      console.log(`✅ 项目统计信息:`);
      console.log(`   项目: ${stats.name}`);
      console.log(`   文档数: ${stats.documentCount}`);
      console.log(`   记忆数: ${stats.memoryCount}`);
      console.log();
    }

    // 8. 获取概览统计
    const overviewResult = await projectService.getAllProjectsStats(userId);
    
    if (overviewResult.success) {
      const overview = overviewResult.data!;
      console.log(`📈 项目概览:`);
      console.log(`   总数: ${overview.total}`);
      console.log(`   活跃: ${overview.active}`);
      console.log(`   已归档: ${overview.archived}`);
      console.log(`   已收藏: ${overview.favorite}`);
      console.log();
    }

    // 9. 归档项目
    console.log('📦 归档项目...');
    const projects = await projectService.getProjects(userId);
    if (projects.success && projects.data!.items.length > 1) {
      const toArchive = projects.data!.items[1];
      await projectService.archiveProject(toArchive.id);
      console.log(`✅ 已归档: ${toArchive.name}\n`);
    }

    // 10. 获取活跃项目
    console.log('📋 获取活跃项目...');
    const activeResult = await projectService.getActiveProjects(userId);
    
    if (activeResult.success) {
      console.log(`✅ 活跃项目 (${activeResult.data!.length} 个):`);
      activeResult.data!.forEach(p => {
        console.log(`   - ${p.icon} ${p.name}`);
      });
      console.log();
    }

    // 11. 获取收藏项目
    console.log('⭐ 获取收藏项目...');
    const favoriteResult = await projectService.getFavoriteProjects(userId);
    
    if (favoriteResult.success) {
      console.log(`✅ 收藏项目 (${favoriteResult.data!.length} 个):`);
      favoriteResult.data!.forEach(p => {
        console.log(`   - ${p.icon} ${p.name}`);
      });
      console.log();
    }

    console.log('🎉 所有操作完成！\n');

  } catch (error) {
    console.error('❌ 错误:', error);
  } finally {
    // 12. 关闭数据库连接
    projectService.close();
    console.log('👋 数据库连接已关闭');
  }
}

// 运行示例
main().catch(console.error);

