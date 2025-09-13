export type NodeState = 'default' | 'visited' | 'current' | 'path' | 'start';

export interface Node {
  id: string;
  x: number;
  y: number;
  label: string;
  color: string;
  state: NodeState;
}

export type EdgeState = 'default' | 'visited' | 'current' | 'path';

export interface Edge {
  id: string;
  source: string;
  target: string;
  weight: number;
  label: string;
  color: string;
  directed: boolean;
  state: EdgeState;
}

export type VisualizationStep = {
  nodes: Record<string, Partial<Pick<Node, 'state' | 'color'>>>;
  edges: Record<string, Partial<Pick<Edge, 'state' | 'color'>>>;
  description: string;
};
