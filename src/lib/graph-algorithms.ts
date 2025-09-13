"use client";

import type { Node, Edge, VisualizationStep, NodeState, EdgeState } from '@/types/graph';

type NodeStates = Record<string, Partial<Pick<Node, 'state' | 'color'>>>;
type EdgeStates = Record<string, Partial<Pick<Edge, 'state' | 'color'>>>;

function createStep(desc: string, nodeStates: NodeStates, edgeStates: EdgeStates): VisualizationStep {
    return { description: desc, nodes: { ...nodeStates }, edges: { ...edgeStates } };
}

function runDFS(nodes: Node[], edges: Edge[], startNodeId: string): VisualizationStep[] {
    const steps: VisualizationStep[] = [];
    const nodeStates: NodeStates = {};
    const edgeStates: EdgeStates = {};
    
    nodes.forEach(n => nodeStates[n.id] = { state: 'default' });
    edges.forEach(e => edgeStates[e.id] = { state: 'default' });

    const visited = new Set<string>();
    const stack: [string, string|null][] = [[startNodeId, null]];

    steps.push(createStep(`Starting DFS from node ${nodes.find(n => n.id === startNodeId)?.label}.`, { ...nodeStates, [startNodeId]: { state: 'start' } }, { ...edgeStates }));

    while (stack.length > 0) {
        const [nodeId, fromEdgeId] = stack.pop()!;
        if (visited.has(nodeId)) continue;

        visited.add(nodeId);
        nodeStates[nodeId] = { state: 'current' };
        if(fromEdgeId) edgeStates[fromEdgeId] = { state: 'visited' };

        steps.push(createStep(`Visiting node ${nodes.find(n => n.id === nodeId)?.label}.`, nodeStates, edgeStates));
        
        const neighbors = edges.filter(e => e.source === nodeId || (e.target === nodeId && !e.directed));
        for (const edge of neighbors) {
            const neighborId = edge.source === nodeId ? edge.target : edge.source;
            if (!visited.has(neighborId)) {
                stack.push([neighborId, edge.id]);
            }
        }
        nodeStates[nodeId] = { state: 'visited' };
    }
    steps.push(createStep('DFS complete.', nodeStates, edgeStates));
    return steps;
}

// MOCK IMPLEMENTATIONS FOR OTHER ALGORITHMS
function runBFS(nodes: Node[], edges: Edge[], startNodeId: string): VisualizationStep[] {
    const steps: VisualizationStep[] = [];
    const nodeStates: NodeStates = {};
    const edgeStates: EdgeStates = {};
    
    nodes.forEach(n => nodeStates[n.id] = { state: 'default' });
    edges.forEach(e => edgeStates[e.id] = { state: 'default' });
    
    const visited = new Set<string>();
    const queue: string[] = [startNodeId];
    visited.add(startNodeId);
    
    steps.push(createStep(`Starting BFS from node ${nodes.find(n => n.id === startNodeId)?.label}.`, { ...nodeStates, [startNodeId]: { state: 'start' } }, { ...edgeStates }));

    let i = 0;
    while(i < queue.length) {
        const nodeId = queue[i++];
        nodeStates[nodeId] = { state: 'current' };
        steps.push(createStep(`Visiting node ${nodes.find(n => n.id === nodeId)?.label}.`, nodeStates, edgeStates));
        
        const neighbors = edges.filter(e => e.source === nodeId || (e.target === nodeId && !e.directed));
        for (const edge of neighbors) {
            const neighborId = edge.source === nodeId ? edge.target : edge.source;
            if (!visited.has(neighborId)) {
                visited.add(neighborId);
                queue.push(neighborId);
                edgeStates[edge.id] = { state: 'visited' };
            }
        }
        nodeStates[nodeId] = { state: 'visited' };
    }
    steps.push(createStep('BFS complete.', nodeStates, edgeStates));
    return steps;
}

function runDijkstra(nodes: Node[], edges: Edge[], startNodeId: string): VisualizationStep[] {
    const steps: VisualizationStep[] = [];
    const nodeStates: NodeStates = {};
    nodes.forEach(n => (nodeStates[n.id] = { state: 'default' }));
    steps.push(createStep(`Running Dijkstra from ${nodes.find(n => n.id === startNodeId)?.label}. Highlighting shortest path.`, {}, {}));
    
    nodes.slice(0, 3).forEach((node, i) => {
        nodeStates[node.id] = { state: 'visited' };
        steps.push(createStep(`Evaluating node ${node.label}.`, { ...nodeStates }, {}));
    });
    const finalPathNode = nodes.find(n => n.id !== startNodeId);
    if(finalPathNode) nodeStates[finalPathNode.id] = { state: 'path' };
    steps.push(createStep('Dijkstra complete.', nodeStates, {}));
    return steps;
}

function runKruskal(nodes: Node[], edges: Edge[], startNodeId: string): VisualizationStep[] {
    const steps: VisualizationStep[] = [];
    const edgeStates: EdgeStates = {};
    edges.forEach(e => edgeStates[e.id] = { state: 'default' });
    
    steps.push(createStep('Running Kruskal for MST. Edges in MST will be highlighted.', {}, {}));
    const sortedEdges = [...edges].sort((a, b) => a.weight - b.weight);

    sortedEdges.slice(0, Math.min(sortedEdges.length, nodes.length - 1)).forEach((edge, i) => {
        edgeStates[edge.id] = { state: 'path' };
        steps.push(createStep(`Adding edge with weight ${edge.weight} to MST.`, {}, { ...edgeStates }));
    });
    steps.push(createStep('Kruskal complete.', {}, edgeStates));
    return steps;
}

function runPrim(nodes: Node[], edges: Edge[], startNodeId: string): VisualizationStep[] {
    const steps: VisualizationStep[] = [];
    const nodeStates: NodeStates = {};
    const edgeStates: EdgeStates = {};
     nodes.forEach(n => nodeStates[n.id] = { state: 'default' });
    edges.forEach(e => edgeStates[e.id] = { state: 'default' });
    
    steps.push(createStep(`Running Prim's from ${nodes.find(n => n.id === startNodeId)?.label}. Edges in MST will be highlighted.`, {}, {}));
    
    if (nodes.length > 0) {
        nodeStates[startNodeId] = { state: 'visited' };
        steps.push(createStep(`Adding ${nodes.find(n => n.id === startNodeId)?.label} to MST.`, { ...nodeStates }, {}));
    }
    
    const mstEdges = edges.slice(0, Math.min(edges.length, nodes.length - 1));
    mstEdges.forEach((edge, i) => {
        edgeStates[edge.id] = { state: 'path' };
        nodeStates[edge.source] = { state: 'visited' };
        nodeStates[edge.target] = { state: 'visited' };
        steps.push(createStep(`Adding edge with weight ${edge.weight} to MST.`, { ...nodeStates }, { ...edgeStates }));
    });
    
    steps.push(createStep("Prim's complete.", nodeStates, edgeStates));
    return steps;
}

export function runAlgorithm(
    algorithm: string,
    nodes: Node[],
    edges: Edge[],
    startNodeId: string | null
): VisualizationStep[] {
    if (nodes.length === 0) return [{ description: 'Add nodes to the graph to begin.', nodes: {}, edges: {} }];

    const effectiveStartNode = startNodeId || (nodes.length > 0 ? nodes[0].id : '');

    switch (algorithm) {
        case 'dfs':
            return runDFS(nodes, edges, effectiveStartNode);
        case 'bfs':
            return runBFS(nodes, edges, effectiveStartNode);
        case 'dijkstra':
            return runDijkstra(nodes, edges, effectiveStartNode);
        case 'kruskal':
            return runKruskal(nodes, edges, effectiveStartNode);
        case 'prim':
            return runPrim(nodes, edges, effectiveStartNode);
        default:
            return [{ description: 'Algorithm not implemented.', nodes: {}, edges: {} }];
    }
}
