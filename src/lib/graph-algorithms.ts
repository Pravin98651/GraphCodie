"use client";

import type { Node, Edge, VisualizationStep } from '@/types/graph';

type NodeStates = Record<string, Partial<Pick<Node, 'state' | 'color'>>>;
type EdgeStates = Record<string, Partial<Pick<Edge, 'state' | 'color'>>>;

type AlgorithmOutput = {
    steps: VisualizationStep[];
    output: any;
};

function createStep(desc: string, nodeStates: NodeStates, edgeStates: EdgeStates): VisualizationStep {
    return { description: desc, nodes: { ...nodeStates }, edges: { ...edgeStates } };
}

function getNodeLabel(nodes: Node[], id: string): string {
    return nodes.find(n => n.id === id)?.label || id;
}

// 1. DFS
function runDFS(nodes: Node[], edges: Edge[], startNodeId: string): AlgorithmOutput {
    const steps: VisualizationStep[] = [];
    const nodeStates: NodeStates = {};
    const edgeStates: EdgeStates = {};
    
    nodes.forEach(n => nodeStates[n.id] = { state: 'default' });
    edges.forEach(e => edgeStates[e.id] = { state: 'default' });

    const visited = new Set<string>();
    const stack: [string, string|null][] = [[startNodeId, null]];
    const traversalOrder: string[] = [];

    steps.push(createStep(`Starting DFS from node ${getNodeLabel(nodes, startNodeId)}.`, { ...nodeStates, [startNodeId]: { state: 'start' } }, { ...edgeStates }));

    while (stack.length > 0) {
        const [nodeId, fromEdgeId] = stack.pop()!;
        
        if (visited.has(nodeId)) continue;

        visited.add(nodeId);
        traversalOrder.push(getNodeLabel(nodes, nodeId));
        nodeStates[nodeId] = { state: 'current' };
        if(fromEdgeId) edgeStates[fromEdgeId] = { state: 'path' };

        steps.push(createStep(`Visiting node ${getNodeLabel(nodes, nodeId)}.`, { ...nodeStates }, { ...edgeStates }));
        
        const neighbors = edges.filter(e => e.source === nodeId || (e.target === nodeId && !e.directed));
        for (const edge of neighbors) {
            const neighborId = edge.source === nodeId ? edge.target : edge.source;
            if (!visited.has(neighborId)) {
                stack.push([neighborId, edge.id]);
            }
        }
        nodeStates[nodeId] = { state: 'visited' };
    }
    steps.push(createStep('DFS complete. All reachable nodes visited.', {...nodeStates}, {...edgeStates}));
    return { steps, output: { traversalOrder } };
}

// 2. BFS
function runBFS(nodes: Node[], edges: Edge[], startNodeId: string): AlgorithmOutput {
    const steps: VisualizationStep[] = [];
    const nodeStates: NodeStates = {};
    const edgeStates: EdgeStates = {};
    
    nodes.forEach(n => nodeStates[n.id] = { state: 'default' });
    edges.forEach(e => edgeStates[e.id] = { state: 'default' });
    
    const visited = new Set<string>();
    const queue: [string, string|null][] = [[startNodeId, null]];
    visited.add(startNodeId);
    const traversalOrder: string[] = [];
    
    steps.push(createStep(`Starting BFS from node ${getNodeLabel(nodes, startNodeId)}.`, { ...nodeStates, [startNodeId]: { state: 'start' } }, { ...edgeStates }));

    let head = 0;
    while(head < queue.length) {
        const [nodeId, fromEdgeId] = queue[head++];
        traversalOrder.push(getNodeLabel(nodes, nodeId));
        nodeStates[nodeId] = { state: 'current' };
        if(fromEdgeId) edgeStates[fromEdgeId] = { state: 'path' };

        steps.push(createStep(`Visiting node ${getNodeLabel(nodes, nodeId)}.`, { ...nodeStates }, { ...edgeStates }));
        
        const neighbors = edges.filter(e => e.source === nodeId || (e.target === nodeId && !e.directed));
        for (const edge of neighbors) {
            const neighborId = edge.source === nodeId ? edge.target : edge.source;
            if (!visited.has(neighborId)) {
                visited.add(neighborId);
                queue.push([neighborId, edge.id]);
            }
        }
        nodeStates[nodeId] = { state: 'visited' };
    }
    steps.push(createStep('BFS complete. All reachable nodes visited.', {...nodeStates}, {...edgeStates}));
    return { steps, output: { traversalOrder } };
}

// 3. Dijkstra's Algorithm
function runDijkstra(nodes: Node[], edges: Edge[], startNodeId: string, endNodeId: string | null): AlgorithmOutput {
    const steps: VisualizationStep[] = [];
    const nodeStates: NodeStates = {};
    const edgeStates: EdgeStates = {};
    
    const distances: Record<string, number> = {};
    const prev: Record<string, string | null> = {};
    const pq: {id: string, dist: number}[] = [];

    nodes.forEach(n => {
        distances[n.id] = Infinity;
        prev[n.id] = null;
        nodeStates[n.id] = { state: 'default' };
    });
    edges.forEach(e => edgeStates[e.id] = { state: 'default' });
    
    distances[startNodeId] = 0;
    nodeStates[startNodeId] = { state: 'start' };
    if(endNodeId) nodeStates[endNodeId] = { state: 'path', color: '#EF4444' }; // Mark end node visually
    pq.push({ id: startNodeId, dist: 0 });

    steps.push(createStep(`Starting Dijkstra's from ${getNodeLabel(nodes, startNodeId)}.`, {...nodeStates}, {...edgeStates}));

    let foundEnd = false;
    while (pq.length > 0) {
        pq.sort((a, b) => a.dist - b.dist);
        const { id: u } = pq.shift()!;

        if (u === endNodeId) {
            steps.push(createStep(`Reached end node ${getNodeLabel(nodes, u)}.`, {...nodeStates}, {...edgeStates}));
            foundEnd = true;
            break;
        }
        
        if (nodeStates[u]?.state === 'visited') continue;

        nodeStates[u] = { state: 'current' };
        if (u !== startNodeId) nodeStates[u] = { state: 'current' };
        steps.push(createStep(`Visiting node ${getNodeLabel(nodes, u)}. Distance: ${distances[u]}.`, {...nodeStates}, {...edgeStates}));
        
        const neighbors = edges.filter(e => e.source === u || (e.target === u && !e.directed));
        for (const edge of neighbors) {
            const v = edge.source === u ? edge.target : edge.source;
            const weight = edge.weight;
            const newDist = distances[u] + weight;

            if (newDist < distances[v]) {
                distances[v] = newDist;
                prev[v] = u;
                pq.push({ id: v, dist: newDist });
                edgeStates[edge.id] = { state: 'current' };
                steps.push(createStep(`Updating distance to ${getNodeLabel(nodes, v)} to ${newDist}.`, {...nodeStates}, {...edgeStates}));
                edgeStates[edge.id] = { state: 'default' };
            }
        }
        if (u !== startNodeId) nodeStates[u] = { state: 'visited' };
    }
    
    if (endNodeId) {
      if (!foundEnd || distances[endNodeId] === Infinity) {
          steps.push(createStep(`End node ${getNodeLabel(nodes, endNodeId)} is not reachable.`, {...nodeStates}, {...edgeStates}));
          return { steps, output: { path: [], totalDistance: Infinity } };
      }

      // Highlight shortest path to end node
      const path: string[] = [];
      let current = endNodeId;
      while(current) {
          path.unshift(getNodeLabel(nodes, current));
          const p = prev[current];
          if(p) {
              const edge = edges.find(e => (e.source === p && e.target === current) || (e.target === p && e.source === current));
              if(edge) edgeStates[edge.id] = { state: 'path' };
              nodeStates[current] = { state: 'path' };
          }
          current = p!;
      }
      nodeStates[startNodeId] = { state: 'start' };
      steps.push(createStep("Shortest path found.", {...nodeStates}, {...edgeStates}));
      return { steps, output: { path, totalDistance: distances[endNodeId] }};
    } else {
        // Highlight all calculated shortest paths
        Object.keys(prev).forEach(nodeId => {
            if (prev[nodeId]) {
                const p = prev[nodeId]!;
                const edge = edges.find(e => (e.source === p && e.target === nodeId) || (e.target === p && e.source === nodeId));
                if(edge) edgeStates[edge.id] = { state: 'path' };
            }
        });
        nodes.forEach(n => {
            if (distances[n.id] !== Infinity && n.id !== startNodeId) {
                nodeStates[n.id] = { state: 'visited' };
            }
        });

        steps.push(createStep("Dijkstra's complete. Shortest paths from start node calculated.", {...nodeStates}, {...edgeStates}));
        
        const outputDistances: Record<string, number | string> = {};
        Object.keys(distances).forEach(id => {
            outputDistances[getNodeLabel(nodes, id)] = distances[id] === Infinity ? '∞' : distances[id];
        });
        return { steps, output: { distances: outputDistances } };
    }
}

// 4. Kruskal's Algorithm
function runKruskal(nodes: Node[], edges: Edge[], startNodeId: string | null): AlgorithmOutput {
    const steps: VisualizationStep[] = [];
    const nodeStates: NodeStates = {};
    const edgeStates: EdgeStates = {};
    
    edges.forEach(e => edgeStates[e.id] = { state: 'default' });
    nodes.forEach(n => nodeStates[n.id] = { state: 'default' });

    const sortedEdges = [...edges].sort((a, b) => a.weight - b.weight);
    const mst: Edge[] = [];
    const parent: Record<string, string> = {};

    const find = (i: string) => {
        if (parent[i] === i) return i;
        parent[i] = find(parent[i]);
        return parent[i];
    };
    const union = (i: string, j: string) => {
        const rootI = find(i);
        const rootJ = find(j);
        if (rootI !== rootJ) {
            parent[rootJ] = rootI;
        }
    };
    nodes.forEach(n => parent[n.id] = n.id);
    
    steps.push(createStep(`Starting Kruskal's algorithm.`, {...nodeStates}, {...edgeStates}));

    for (const edge of sortedEdges) {
        edgeStates[edge.id] = { state: 'current' };
        steps.push(createStep(`Considering edge ${getNodeLabel(nodes, edge.source)}-${getNodeLabel(nodes, edge.target)} with weight ${edge.weight}.`, {...nodeStates}, {...edgeStates}));

        if (find(edge.source) !== find(edge.target)) {
            union(edge.source, edge.target);
            mst.push(edge);
            edgeStates[edge.id] = { state: 'path' };
            nodeStates[edge.source] = { state: 'visited' };
            nodeStates[edge.target] = { state: 'visited' };
            steps.push(createStep(`Adding edge to MST.`, {...nodeStates}, {...edgeStates}));
        } else {
            edgeStates[edge.id] = { state: 'default' };
            steps.push(createStep(`Edge creates a cycle. Skipping.`, {...nodeStates}, {...edgeStates}));
        }
    }
    steps.push(createStep('Kruskal\'s complete.', {...nodeStates}, {...edgeStates}));

    const outputMst = mst.map(e => ({ from: getNodeLabel(nodes, e.source), to: getNodeLabel(nodes, e.target), weight: e.weight }));
    return { steps, output: { mst: outputMst, totalWeight: mst.reduce((sum, e) => sum + e.weight, 0) } };
}

// 5. Prim's Algorithm
function runPrim(nodes: Node[], edges: Edge[], startNodeId: string): AlgorithmOutput {
    const steps: VisualizationStep[] = [];
    const nodeStates: NodeStates = {};
    const edgeStates: EdgeStates = {};

    nodes.forEach(n => nodeStates[n.id] = { state: 'default' });
    edges.forEach(e => edgeStates[e.id] = { state: 'default' });

    if (nodes.length === 0) return { steps: [], output: {} };
    
    const mst: Edge[] = [];
    const visited = new Set<string>();
    const pq: Edge[] = [];
    
    visited.add(startNodeId);
    nodeStates[startNodeId] = { state: 'start' };
    steps.push(createStep(`Starting Prim's from ${getNodeLabel(nodes, startNodeId)}.`, {...nodeStates}, {...edgeStates}));

    const addEdges = (nodeId: string) => {
        edges
            .filter(e => e.source === nodeId || e.target === nodeId)
            .forEach(edge => {
                const otherNode = edge.source === nodeId ? edge.target : edge.source;
                if (!visited.has(otherNode)) {
                    pq.push(edge);
                }
            });
    };

    addEdges(startNodeId);

    while(pq.length > 0 && visited.size < nodes.length) {
        pq.sort((a,b) => a.weight - b.weight);
        const edge = pq.shift()!;

        edgeStates[edge.id] = { state: 'current' };
        steps.push(createStep(`Considering edge ${getNodeLabel(nodes, edge.source)}-${getNodeLabel(nodes, edge.target)} with weight ${edge.weight}.`, {...nodeStates}, {...edgeStates}));

        const isSourceVisited = visited.has(edge.source);
        const isTargetVisited = visited.has(edge.target);

        if (isSourceVisited && isTargetVisited) {
             edgeStates[edge.id] = { state: 'default' };
            steps.push(createStep('Both nodes already in MST. Skipping.', {...nodeStates}, {...edgeStates}));
            continue;
        }

        mst.push(edge);
        edgeStates[edge.id] = { state: 'path' };

        const newNodeId = isSourceVisited ? edge.target : edge.source;
        visited.add(newNodeId);
        nodeStates[newNodeId] = { state: 'visited' };
        steps.push(createStep(`Adding edge to MST and visiting ${getNodeLabel(nodes, newNodeId)}.`, {...nodeStates}, {...edgeStates}));
        addEdges(newNodeId);
    }

    steps.push(createStep("Prim's complete.", {...nodeStates}, {...edgeStates}));
    
    const outputMst = mst.map(e => ({ from: getNodeLabel(nodes, e.source), to: getNodeLabel(nodes, e.target), weight: e.weight }));
    return { steps, output: { mst: outputMst, totalWeight: mst.reduce((sum, e) => sum + e.weight, 0) } };
}

export function runAlgorithm(
    algorithm: string,
    nodes: Node[],
    edges: Edge[],
    startNodeId: string | null,
    endNodeId: string | null,
): AlgorithmOutput {
    if (nodes.length === 0) return { steps: [{ description: 'Add nodes to the graph to begin.', nodes: {}, edges: {} }], output: {} };

    const effectiveStartNode = startNodeId || (nodes.length > 0 ? nodes[0].id : '');
    if (!effectiveStartNode && ['dfs', 'bfs', 'dijkstra', 'prim'].includes(algorithm)) {
       return { steps: [{ description: 'A start node is required for this algorithm.', nodes: {}, edges: {} }], output: {} };
    }

    switch (algorithm) {
        case 'dfs':
            return runDFS(nodes, edges, effectiveStartNode);
        case 'bfs':
            return runBFS(nodes, edges, effectiveStartNode);
        case 'dijkstra':
            return runDijkstra(nodes, edges, effectiveStartNode, endNodeId);
        case 'kruskal':
            return runKruskal(nodes, edges, effectiveStartNode);
        case 'prim':
            return runPrim(nodes, edges, effectiveStartNode);
        default:
            return { steps: [{ description: 'Algorithm not implemented.', nodes: {}, edges: {} }], output: { error: 'Algorithm not implemented.' } };
    }
}
