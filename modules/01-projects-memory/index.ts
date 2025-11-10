/**
 * Module 1: Projects + Memory System
 * 
 * 主入口文件 - 导出所有公共 API
 */

// ==================== Types ====================
export * from './types';

// ==================== Models ====================
export * from './models/Project';
export * from './models/ProjectDocument';
export * from './models/Memory';

// ==================== Services ====================
export { ProjectService } from './services/ProjectService';
export { DocumentService } from './services/DocumentService';
export { WorkingMemoryService } from './services/WorkingMemoryService';
export { SemanticMemoryService } from './services/SemanticMemoryService';
export { RelationalMemoryService } from './services/RelationalMemoryService';
export { TemporalMemoryService } from './services/TemporalMemoryService';
export { EmbeddingService } from './services/EmbeddingService';
export { RAGService } from './services/RAGService';
export { MemoryOrchestrator } from './services/MemoryOrchestrator';

// ==================== Components ====================
export * from './components';

// ==================== Store ====================
export {
  useProjectMemoryStore,
  useProjects,
  useCurrentProject,
  useProjectActions,
  selectActiveProjects,
  selectArchivedProjects,
  selectCompletedProjects,
  selectProjectsByName,
} from './store/projectMemoryStore';

// ==================== Electron ====================
export {
  registerProjectIPCHandlers,
  unregisterProjectIPCHandlers,
  type ProjectElectronAPI,
} from './electron/ipc-handlers';

export {
  registerDocumentIPCHandlers,
  unregisterDocumentIPCHandlers,
  type DocumentElectronAPI,
} from './electron/document-ipc-handlers';

