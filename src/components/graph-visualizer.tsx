"use client";

import React, { useState, useCallback, useEffect, useRef } from 'react';
import type { Node, Edge, VisualizationStep } from '@/types/graph';
import { GraphCanvas } from './graph-canvas';
import { ControlsPanel } from './controls-panel';
import { PropertiesPanel } from './properties-panel';
import { runAlgorithm } from '@/lib/graph-algorithms';
import { useToast } from "@/hooks/use-toast";

const DEFAULT_NODE_COLOR = '#3F51B5';
const DEFAULT_EDGE_COLOR = '#6b7280';

export function GraphVisualizer() {
  const { toast } = useToast();
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);

  const [tool, setTool] = useState<'select' | 'addNode' | 'addEdge'>('select');
  const [addEdgeState, setAddEdgeState] = useState<{ sourceNodeId: string; mousePosition: { x: number; y: number } } | null>(null);

  const [algorithm, setAlgorithm] = useState<string>('dfs');
  const [startNodeId, setStartNodeId] = useState<string | null>(null);
  const [endNodeId, setEndNodeId] = useState<string | null>(null);

  const [visualization, setVisualization] = useState<{ steps: VisualizationStep[]; currentStep: number; isPlaying: boolean; speed: number; } | null>(null);
  const [visualizationOutput, setVisualizationOutput] = useState<any>(null);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const clearSelection = () => {
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  };
  
  const resetGraphState = useCallback(() => {
    setNodes(prevNodes => prevNodes.map(n => ({ ...n, state: 'default', color: DEFAULT_NODE_COLOR })));
    setEdges(prevEdges => prevEdges.map(e => ({ ...e, state: 'default', color: DEFAULT_EDGE_COLOR })));
  }, []);

  useEffect(() => {
    if (visualization?.isPlaying && visualization.currentStep < visualization.steps.length - 1) {
      intervalRef.current = setInterval(() => {
        setVisualization(v => {
          if (!v || v.currentStep >= v.steps.length - 1) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            return {...v, isPlaying: false} as any;
          }
          return { ...v, currentStep: v.currentStep + 1 };
        });
      }, 1000 / (visualization.speed || 1));
    } else if (visualization?.isPlaying === false && intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [visualization?.isPlaying, visualization?.currentStep]);

  useEffect(() => {
    if (visualization) {
      const step = visualization.steps[visualization.currentStep];
      if (step) {
        setNodes(currentNodes => {
            const newNodes = [...currentNodes];
            Object.entries(step.nodes).forEach(([id, props]) => {
              const nodeIndex = newNodes.findIndex(n => n.id === id);
              if(nodeIndex !== -1) newNodes[nodeIndex] = { ...newNodes[nodeIndex], ...props };
            });
            return newNodes;
        });

        setEdges(currentEdges => {
            const newEdges = [...currentEdges];
            Object.entries(step.edges).forEach(([id, props]) => {
              const edgeIndex = newEdges.findIndex(e => e.id === id);
              if(edgeIndex !== -1) newEdges[edgeIndex] = { ...newEdges[edgeIndex], ...props };
            });
            return newEdges;
        });
      }
    }
  }, [visualization?.currentStep, visualization?.steps]);


  const handleCanvasClick = (pos: { x: number, y: number }) => {
    if (tool === 'addNode') {
      const newNode: Node = {
        id: crypto.randomUUID(),
        x: pos.x,
        y: pos.y,
        label: `N${nodes.length + 1}`,
        color: DEFAULT_NODE_COLOR,
        state: 'default'
      };
      setNodes([...nodes, newNode]);
    }
    clearSelection();
    setAddEdgeState(null);
  };

  const handleNodeClick = (nodeId: string) => {
    if (tool === 'addEdge') {
      if (!addEdgeState) {
        setAddEdgeState({ sourceNodeId: nodeId, mousePosition: {x: nodes.find(n=>n.id === nodeId)!.x, y: nodes.find(n=>n.id === nodeId)!.y} });
      } else {
        if(addEdgeState.sourceNodeId !== nodeId && !edges.some(e => (e.source === addEdgeState.sourceNodeId && e.target === nodeId) || (e.source === nodeId && e.target === addEdgeState.sourceNodeId))) {
            const newEdge: Edge = {
            id: crypto.randomUUID(),
            source: addEdgeState.sourceNodeId,
            target: nodeId,
            weight: 1,
            label: '',
            color: DEFAULT_EDGE_COLOR,
            directed: false,
            state: 'default'
          };
          setEdges([...edges, newEdge]);
        }
        setAddEdgeState(null);
      }
    } else {
      setSelectedNodeId(nodeId);
      setSelectedEdgeId(null);
      setAddEdgeState(null);
    }
  };

  const handleNodeDrag = (nodeId: string, pos: { x: number; y: number }) => {
    setNodes(nodes.map(n => n.id === nodeId ? { ...n, x: pos.x, y: pos.y } : n));
  };
  
  const updateSelectedNode = (props: Partial<Node>) => {
    if (!selectedNodeId) return;
    setNodes(nodes.map(n => n.id === selectedNodeId ? { ...n, ...props } : n));
  };

  const updateSelectedEdge = (props: Partial<Edge>) => {
    if (!selectedEdgeId) return;
    setEdges(edges.map(e => e.id === selectedEdgeId ? { ...e, ...props } : e));
  };
  
  const deleteSelected = () => {
    if (selectedNodeId) {
      setNodes(nodes.filter(n => n.id !== selectedNodeId));
      setEdges(edges.filter(e => e.source !== selectedNodeId && e.target !== selectedNodeId));
      clearSelection();
    }
    if (selectedEdgeId) {
      setEdges(edges.filter(e => e.id !== selectedEdgeId));
      clearSelection();
    }
  };

  const handleVisualizationStart = () => {
    if (!startNodeId && ['dfs', 'bfs', 'dijkstra', 'prim'].includes(algorithm)) {
       toast({ title: "Start Node Required", description: "Please select a starting node for this algorithm.", variant: "destructive" });
       return;
    }
    if (algorithm === 'dijkstra' && !endNodeId) {
       toast({ title: "End Node Required", description: "Please select an end node for Dijkstra's algorithm.", variant: "destructive" });
       return;
    }
    resetGraphState();
    const { steps, output } = runAlgorithm(algorithm, nodes, edges, startNodeId, endNodeId);
    setVisualization({ steps, currentStep: 0, isPlaying: true, speed: 1 });
    setVisualizationOutput(output);
    clearSelection();
  };
  
  const handleVisualizationControl = (action: 'play' | 'pause' | 'next' | 'reset') => {
    if (!visualization) return;

    if (action === 'play') setVisualization({ ...visualization, isPlaying: true });
    if (action === 'pause') setVisualization({ ...visualization, isPlaying: false });
    if (action === 'next' && visualization.currentStep < visualization.steps.length - 1) {
      setVisualization({ ...visualization, isPlaying: false, currentStep: visualization.currentStep + 1 });
    }
    if (action === 'reset') {
      setVisualization(null);
      setVisualizationOutput(null);
      resetGraphState();
    }
  };

  const clearGraph = () => {
    setNodes([]);
    setEdges([]);
    clearSelection();
    setVisualization(null);
    setVisualizationOutput(null);
    setStartNodeId(null);
    setEndNodeId(null);
  };

  const selectedElement = selectedNodeId ? nodes.find(n => n.id === selectedNodeId) : edges.find(e => e.id === selectedEdgeId);

  return (
    <div className="flex h-screen w-full">
      <ControlsPanel
        tool={tool}
        setTool={setTool}
        algorithm={algorithm}
        setAlgorithm={setAlgorithm}
        nodes={nodes}
        startNodeId={startNodeId}
        setStartNodeId={setStartNodeId}
        endNodeId={endNodeId}
        setEndNodeId={setEndNodeId}
        onVisualize={handleVisualizationStart}
        visualization={visualization}
        onControl={handleVisualizationControl}
        clearGraph={clearGraph}
        visualizationOutput={visualizationOutput}
      />
      <div className="flex-1 relative" aria-label="Graph Canvas Area">
        <GraphCanvas
          nodes={nodes}
          edges={edges}
          onCanvasClick={handleCanvasClick}
          onNodeClick={handleNodeClick}
          onNodeDrag={handleNodeDrag}
          selectedNodeId={selectedNodeId}
          onEdgeClick={(edgeId) => { setSelectedEdgeId(edgeId); setSelectedNodeId(null); setAddEdgeState(null); setTool('select'); }}
          selectedEdgeId={selectedEdgeId}
          addEdgeState={addEdgeState}
          setAddEdgeState={setAddEdgeState}
        />
      </div>
      {selectedElement && (
        <PropertiesPanel
          selectedElement={selectedElement}
          onUpdateNode={updateSelectedNode}
          onUpdateEdge={updateSelectedEdge}
          onDelete={deleteSelected}
        />
      )}
    </div>
  );
}
