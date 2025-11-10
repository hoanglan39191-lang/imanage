/**
 * Graph Utils - 图遍历和关系分析工具
 * 
 * 提供知识图谱相关的算法
 */

import type { EntityRelation, KnowledgeGraph, GraphNode, GraphEdge } from '../types';

/**
 * 构建邻接表
 */
export function buildAdjacencyList(relations: EntityRelation[]): Map<string, string[]> {
  const adjList = new Map<string, string[]>();

  relations.forEach(relation => {
    if (!adjList.has(relation.sourceEntity)) {
      adjList.set(relation.sourceEntity, []);
    }
    adjList.get(relation.sourceEntity)!.push(relation.targetEntity);
  });

  return adjList;
}

/**
 * 广度优先搜索(BFS)
 */
export function bfs(
  graph: Map<string, string[]>,
  startNode: string,
  maxDepth: number = 3
): Set<string> {
  const visited = new Set<string>();
  const queue: Array<{ node: string; depth: number }> = [{ node: startNode, depth: 0 }];

  while (queue.length > 0) {
    const { node, depth } = queue.shift()!;

    if (visited.has(node) || depth > maxDepth) {
      continue;
    }

    visited.add(node);

    const neighbors = graph.get(node) || [];
    neighbors.forEach(neighbor => {
      if (!visited.has(neighbor)) {
        queue.push({ node: neighbor, depth: depth + 1 });
      }
    });
  }

  return visited;
}

/**
 * 深度优先搜索(DFS)
 */
export function dfs(
  graph: Map<string, string[]>,
  startNode: string,
  maxDepth: number = 3
): Set<string> {
  const visited = new Set<string>();

  function dfsRecursive(node: string, depth: number) {
    if (visited.has(node) || depth > maxDepth) {
      return;
    }

    visited.add(node);

    const neighbors = graph.get(node) || [];
    neighbors.forEach(neighbor => {
      dfsRecursive(neighbor, depth + 1);
    });
  }

  dfsRecursive(startNode, 0);
  return visited;
}

/**
 * 查找两个节点之间的最短路径
 */
export function findShortestPath(
  graph: Map<string, string[]>,
  start: string,
  end: string
): string[] | null {
  const queue: Array<{ node: string; path: string[] }> = [{ node: start, path: [start] }];
  const visited = new Set<string>();

  while (queue.length > 0) {
    const { node, path } = queue.shift()!;

    if (node === end) {
      return path;
    }

    if (visited.has(node)) {
      continue;
    }

    visited.add(node);

    const neighbors = graph.get(node) || [];
    neighbors.forEach(neighbor => {
      queue.push({
        node: neighbor,
        path: [...path, neighbor],
      });
    });
  }

  return null; // 无路径
}

/**
 * 多跳推理(N-hop reasoning)
 */
export function nHopReasoning(
  relations: EntityRelation[],
  startEntity: string,
  hops: number = 2
): Array<{ entity: string; path: string[]; strength: number }> {
  const graph = buildAdjacencyList(relations);
  const results: Array<{ entity: string; path: string[]; strength: number }> = [];

  function explore(
    current: string,
    path: string[],
    strength: number,
    depth: number
  ) {
    if (depth >= hops) {
      if (current !== startEntity) {
        results.push({ entity: current, path: [...path], strength });
      }
      return;
    }

    const neighbors = graph.get(current) || [];
    neighbors.forEach(neighbor => {
      const relation = relations.find(
        r => r.sourceEntity === current && r.targetEntity === neighbor
      );
      const newStrength = strength * (relation?.strength || 0.5);

      explore(neighbor, [...path, neighbor], newStrength, depth + 1);
    });
  }

  explore(startEntity, [startEntity], 1.0, 0);

  // 按强度排序
  return results.sort((a, b) => b.strength - a.strength);
}

/**
 * 构建知识图谱
 */
export function buildKnowledgeGraph(relations: EntityRelation[]): KnowledgeGraph {
  const nodesMap = new Map<string, GraphNode>();
  const edges: GraphEdge[] = [];

  relations.forEach(relation => {
    // 添加节点
    if (!nodesMap.has(relation.sourceEntity)) {
      nodesMap.set(relation.sourceEntity, {
        id: relation.sourceEntity,
        label: relation.sourceEntity,
        type: 'entity',
      });
    }

    if (!nodesMap.has(relation.targetEntity)) {
      nodesMap.set(relation.targetEntity, {
        id: relation.targetEntity,
        label: relation.targetEntity,
        type: 'entity',
      });
    }

    // 添加边
    edges.push({
      source: relation.sourceEntity,
      target: relation.targetEntity,
      relationType: relation.relationType,
      strength: relation.strength,
    });
  });

  return {
    nodes: Array.from(nodesMap.values()),
    edges,
  };
}

/**
 * 计算节点的中心性(度中心性)
 */
export function calculateCentrality(relations: EntityRelation[]): Map<string, number> {
  const centrality = new Map<string, number>();

  relations.forEach(relation => {
    // 出度
    centrality.set(
      relation.sourceEntity,
      (centrality.get(relation.sourceEntity) || 0) + 1
    );
    // 入度
    centrality.set(
      relation.targetEntity,
      (centrality.get(relation.targetEntity) || 0) + 1
    );
  });

  return centrality;
}

/**
 * 查找社区(简单聚类)
 */
export function findCommunities(
  relations: EntityRelation[],
  minSize: number = 2
): string[][] {
  const graph = buildAdjacencyList(relations);
  const visited = new Set<string>();
  const communities: string[][] = [];

  graph.forEach((_, node) => {
    if (visited.has(node)) return;

    const community = Array.from(bfs(graph, node, 2));
    community.forEach(n => visited.add(n));

    if (community.length >= minSize) {
      communities.push(community);
    }
  });

  return communities;
}

