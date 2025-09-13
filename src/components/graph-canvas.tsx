"use client";

import React, { useRef, useState, useEffect } from 'react';
import type { Node, Edge } from '@/types/graph';
import { cn } from '@/lib/utils';

interface GraphCanvasProps {
  nodes: Node[];
  edges: Edge[];
  onCanvasClick: (pos: { x: number; y: number }) => void;
  onNodeClick: (nodeId: string) => void;
  onNodeDrag: (nodeId: string, pos: { x: number; y: number }) => void;
  selectedNodeId: string | null;
  onEdgeClick: (edgeId: string) => void;
  selectedEdgeId: string | null;
  addEdgeState: { sourceNodeId: string; mousePosition: { x: number; y: number } } | null;
  setAddEdgeState: React.Dispatch<React.SetStateAction<{ sourceNodeId: string; mousePosition: { x: number; y: number } } | null>>;
}

const NODE_RADIUS = 20;

const stateColors = {
  default: {},
  visited: { fill: '#009688', stroke: '#00695C' },
  current: { fill: '#F59E0B', stroke: '#D97706' },
  path: { fill: '#EF4444', stroke: '#DC2626' },
  start: { fill: '#8B5CF6', stroke: '#7C3AED'},
};

const edgeStateColors = {
  default: '#6b7280',
  visited: '#009688',
  current: '#F59E0B',
  path: '#EF4444',
};

export function GraphCanvas({
  nodes,
  edges,
  onCanvasClick,
  onNodeClick,
  onNodeDrag,
  selectedNodeId,
  onEdgeClick,
  selectedEdgeId,
  addEdgeState,
  setAddEdgeState,
}: GraphCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);

  const getSVGPoint = (e: React.MouseEvent) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const pt = svgRef.current.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgP = pt.matrixTransform(svgRef.current.getScreenCTM()?.inverse());
    return { x: svgP.x, y: svgP.y };
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target === svgRef.current) {
        onCanvasClick(getSVGPoint(e));
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const pos = getSVGPoint(e);
    if (draggingNodeId) {
      onNodeDrag(draggingNodeId, pos);
    }
    if (addEdgeState) {
      setAddEdgeState({ ...addEdgeState, mousePosition: pos });
    }
  };

  const handleMouseUp = () => {
    setDraggingNodeId(null);
  };
  
  const handleMouseLeave = () => {
    setDraggingNodeId(null);
    setAddEdgeState(null);
  };

  return (
    <svg
      ref={svgRef}
      className="w-full h-full bg-card cursor-crosshair touch-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      aria-hidden="true"
    >
      <defs>
        <marker id="arrowhead" markerWidth="10" markerHeight="7" refX={NODE_RADIUS + 8} refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="currentColor" />
        </marker>
        <marker id="arrowhead-selected" markerWidth="10" markerHeight="7" refX={NODE_RADIUS + 8} refY="3.5" orient="auto" className="text-primary">
          <polygon points="0 0, 10 3.5, 0 7" fill="currentColor" />
        </marker>
        {Object.entries(edgeStateColors).map(([state, color]) => (
           <marker key={`arrowhead-${state}`} id={`arrowhead-${state}`} markerWidth="10" markerHeight="7" refX={NODE_RADIUS + 8} refY="3.5" orient="auto" fill={color}>
             <polygon points="0 0, 10 3.5, 0 7" />
           </marker>
        ))}
      </defs>

      {edges.map(edge => {
        const sourceNode = nodes.find(n => n.id === edge.source);
        const targetNode = nodes.find(n => n.id === edge.target);
        if (!sourceNode || !targetNode) return null;
        
        const isSelected = edge.id === selectedEdgeId;
        const color = edgeStateColors[edge.state] || edge.color;

        return (
          <g key={edge.id} className="graph-edge" onClick={() => onEdgeClick(edge.id)}>
            <line
              x1={sourceNode.x}
              y1={sourceNode.y}
              x2={targetNode.x}
              y2={targetNode.y}
              stroke={isSelected ? 'hsl(var(--primary))' : color}
              strokeWidth={isSelected ? 3 : 2}
              markerEnd={edge.directed ? `url(#arrowhead-${isSelected ? 'selected' : edge.state})` : undefined}
              className={cn("cursor-pointer", `text-[${color}]`)}
            />
             {edge.weight > 0 && (
                <text
                    x={(sourceNode.x + targetNode.x) / 2}
                    y={(sourceNode.y + targetNode.y) / 2 - 5}
                    textAnchor="middle"
                    fill={isSelected ? 'hsl(var(--primary))' : 'hsl(var(--foreground))'}
                    className="text-xs font-semibold pointer-events-none"
                >
                    {edge.weight}
                </text>
             )}
          </g>
        );
      })}

      {addEdgeState && (
        <line
          x1={nodes.find(n => n.id === addEdgeState.sourceNodeId)?.x}
          y1={nodes.find(n => n.id === addEdgeState.sourceNodeId)?.y}
          x2={addEdgeState.mousePosition.x}
          y2={addEdgeState.mousePosition.y}
          stroke="hsl(var(--primary))"
          strokeWidth="2"
          strokeDasharray="5,5"
        />
      )}

      {nodes.map(node => {
          const isSelected = node.id === selectedNodeId;
          const nodeStateColors = stateColors[node.state] || {};
        return (
          <g
            key={node.id}
            transform={`translate(${node.x}, ${node.y})`}
            onMouseDown={(e) => {
              e.stopPropagation();
              onNodeClick(node.id);
              setDraggingNodeId(node.id);
            }}
            className="cursor-pointer graph-node"
          >
            <circle
              r={NODE_RADIUS}
              fill={nodeStateColors.fill || node.color}
              stroke={isSelected ? 'hsl(var(--accent))' : nodeStateColors.stroke || 'hsl(var(--primary-foreground))'}
              strokeWidth={isSelected ? 3 : 1}
            />
            <text
              textAnchor="middle"
              dy=".3em"
              fill={node.state === 'default' ? 'hsl(var(--primary-foreground))' : '#FFFFFF'}
              className="font-semibold text-sm pointer-events-none select-none"
            >
              {node.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
