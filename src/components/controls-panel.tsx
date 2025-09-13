"use client";

import { MousePointer, Plus, Play, Pause, StepForward, RotateCcw, Trash2, Milestone, Share2, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from './ui/tooltip';
import type { Node, VisualizationStep } from '@/types/graph';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Slider } from './ui/slider';
import { OutputPanel } from './output-panel';
import React from 'react';

interface ControlsPanelProps {
  tool: 'select' | 'addNode' | 'addEdge';
  setTool: (tool: 'select' | 'addNode' | 'addEdge') => void;
  algorithm: string;
  setAlgorithm: (alg: string) => void;
  nodes: Node[];
  startNodeId: string | null;
  setStartNodeId: (id: string | null) => void;
  endNodeId: string | null;
  setEndNodeId: (id: string | null) => void;
  onVisualize: () => void;
  visualization: { steps: VisualizationStep[]; currentStep: number; isPlaying: boolean; speed: number; } | null;
  onControl: (action: 'play' | 'pause' | 'next' | 'reset') => void;
  clearGraph: () => void;
  visualizationOutput: any;
  onImageUpload: (file: File) => void;
  isGeneratingFromImage: boolean;
}

export function ControlsPanel({
  tool, setTool, algorithm, setAlgorithm, nodes, startNodeId, setStartNodeId,
  endNodeId, setEndNodeId,
  onVisualize, visualization, onControl, clearGraph, visualizationOutput,
  onImageUpload, isGeneratingFromImage
}: ControlsPanelProps) {
  
  const currentStepDescription = visualization ? visualization.steps[visualization.currentStep]?.description : 'Ready to visualize.';
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleImageImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
    // Reset file input to allow uploading the same file again
    event.target.value = '';
  };
  
  return (
    <TooltipProvider>
      <div className="w-72 bg-card border-r flex flex-col p-4 space-y-4 overflow-y-auto">
        <h2 className="text-xl font-bold text-center">GraphiCode</h2>
        
        <Card>
          <CardHeader className="p-4">
            <CardTitle className="text-base">Tools</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 flex justify-around">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant={tool === 'select' ? 'secondary' : 'ghost'} size="icon" onClick={() => setTool('select')}>
                  <MousePointer className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Select/Move (V)</TooltipContent>
            </Tooltip>
             <Tooltip>
              <TooltipTrigger asChild>
                <Button variant={tool === 'addNode' ? 'secondary' : 'ghost'} size="icon" onClick={() => setTool('addNode')}>
                  <Plus className="h-4 w-4" /><Milestone className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Add Node (N)</TooltipContent>
            </Tooltip>
             <Tooltip>
              <TooltipTrigger asChild>
                 <Button variant={tool === 'addEdge' ? 'secondary' : 'ghost'} size="icon" onClick={() => setTool('addEdge')}>
                  <Plus className="h-4 w-4" /><Share2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Add Edge (E)</TooltipContent>
            </Tooltip>
          </CardContent>
        </Card>
        
        <Card>
           <CardHeader className="p-4">
            <CardTitle className="text-base">Algorithm</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-4">
              <Select value={algorithm} onValueChange={setAlgorithm} disabled={!!visualization}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Algorithm" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dfs">Depth-First Search (DFS)</SelectItem>
                  <SelectItem value="bfs">Breadth-First Search (BFS)</SelectItem>
                  <SelectItem value="dijkstra">Dijkstra's Algorithm</SelectItem>
                  <SelectItem value="kruskal">Kruskal's Algorithm (MST)</SelectItem>
                  <SelectItem value="prim">Prim's Algorithm (MST)</SelectItem>
                </SelectContent>
              </Select>
              
              {['dfs', 'bfs', 'dijkstra', 'prim'].includes(algorithm) && (
                <div>
                  <Label htmlFor="start-node">Start Node</Label>
                  <Select value={startNodeId || ''} onValueChange={setStartNodeId} disabled={!!visualization}>
                    <SelectTrigger id="start-node">
                      <SelectValue placeholder="Select a start node" />
                    </SelectTrigger>
                    <SelectContent>
                      {nodes.map(node => (
                        <SelectItem key={node.id} value={node.id}>{node.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              {['dijkstra'].includes(algorithm) && (
                <div>
                  <Label htmlFor="end-node">End Node</Label>
                  <Select value={endNodeId || ''} onValueChange={setEndNodeId} disabled={!!visualization}>
                    <SelectTrigger id="end-node">
                      <SelectValue placeholder="Select an end node" />
                    </SelectTrigger>
                    <SelectContent>
                      {nodes.map(node => (
                        <SelectItem key={node.id} value={node.id}>{node.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="p-4">
            <CardTitle className="text-base">Visualization</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-4">
            <div className="text-sm text-muted-foreground min-h-[40px] bg-muted p-2 rounded-md flex items-center justify-center text-center">
              {currentStepDescription}
            </div>
            
            {visualization && (
              <Slider
                value={[visualization.currentStep]}
                max={visualization.steps.length - 1}
                step={1}
                onValueChange={([val]) => {
                   if (visualization) {
                    onControl('pause');
                    // A bit of a hack to seek to a step.
                    // We need a dedicated seek function for this to work better.
                    // For now, this moves one step at a time.
                    if (val > visualization.currentStep) {
                       onControl('next');
                    }
                   }
                }}
              />
            )}
            
            <div className="flex justify-between items-center">
                {!visualization ? (
                    <Button onClick={onVisualize} className="w-full bg-accent hover:bg-accent/90" disabled={isGeneratingFromImage}>
                        {isGeneratingFromImage ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</> : <><Play className="mr-2 h-4 w-4" /> Visualize</>}
                    </Button>
                ) : (
                    <div className="flex justify-around w-full">
                       <Tooltip>
                          <TooltipTrigger asChild>
                             <Button variant="ghost" size="icon" onClick={() => onControl(visualization.isPlaying ? 'pause' : 'play')}>
                                {visualization.isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                             </Button>
                          </TooltipTrigger>
                          <TooltipContent>{visualization.isPlaying ? 'Pause' : 'Play'}</TooltipContent>
                       </Tooltip>
                       <Tooltip>
                          <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon" onClick={() => onControl('next')} disabled={visualization.currentStep >= visualization.steps.length - 1}>
                                <StepForward className="h-4 w-4" />
                              </Button>
                          </TooltipTrigger>
                          <TooltipContent>Next Step</TooltipContent>
                       </Tooltip>
                       <Tooltip>
                          <TooltipTrigger asChild>
                              <Button variant="ghost" size="icon" onClick={() => onControl('reset')}>
                                <RotateCcw className="h-4 w-4" />
                              </Button>
                          </TooltipTrigger>
                          <TooltipContent>Reset</TooltipContent>
                       </Tooltip>
                    </div>
                )}
            </div>
          </CardContent>
        </Card>

        {visualizationOutput && (
          <OutputPanel algorithm={algorithm} output={visualizationOutput} />
        )}
        
        <div className="flex-grow"></div>

        <div className="space-y-2">
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
            <Button variant="outline" onClick={handleImageImportClick} className="w-full" disabled={isGeneratingFromImage}>
                <ImageIcon className="mr-2 h-4 w-4" /> Import from Image
            </Button>
            <Button variant="destructive" onClick={clearGraph} className="w-full" disabled={isGeneratingFromImage}>
                <Trash2 className="mr-2 h-4 w-4" /> Clear Graph
            </Button>
        </div>
      </div>
    </TooltipProvider>
  );
}
