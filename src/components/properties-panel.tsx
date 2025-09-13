"use client";

import type { Node, Edge } from '@/types/graph';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';

interface PropertiesPanelProps {
  selectedElement: Node | Edge | undefined;
  onUpdateNode: (props: Partial<Node>) => void;
  onUpdateEdge: (props: Partial<Edge>) => void;
  onDelete: () => void;
}

const isNode = (element: Node | Edge): element is Node => 'x' in element && 'y' in element;

export function PropertiesPanel({ selectedElement, onUpdateNode, onUpdateEdge, onDelete }: PropertiesPanelProps) {
  if (!selectedElement) {
    return (
      <div className="w-72 bg-card border-l p-4">
        <div className="text-center text-muted-foreground mt-8">
            <p>Select a node or edge to see its properties.</p>
        </div>
      </div>
    );
  }

  const isElementNode = isNode(selectedElement);

  return (
    <div className="w-72 bg-card border-l p-4">
        <Card>
            <CardHeader>
                <CardTitle>Properties</CardTitle>
                <CardDescription>Editing {isElementNode ? `Node: ${selectedElement.label}` : 'Edge'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="label">Label</Label>
                    <Input id="label" value={selectedElement.label} onChange={e => isElementNode ? onUpdateNode({ label: e.target.value }) : onUpdateEdge({ label: e.target.value })} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="color">Color</Label>
                    <Input id="color" type="color" value={selectedElement.color} onChange={e => isElementNode ? onUpdateNode({ color: e.target.value }) : onUpdateEdge({ color: e.target.value })} />
                </div>
                
                {!isElementNode && (
                    <>
                        <div className="space-y-2">
                            <Label htmlFor="weight">Weight</Label>
                            <Input id="weight" type="number" value={(selectedElement as Edge).weight} onChange={e => onUpdateEdge({ weight: parseInt(e.target.value) || 0 })} />
                        </div>
                        <div className="flex items-center justify-between">
                            <Label htmlFor="directed">Directed</Label>
                            <Switch id="directed" checked={(selectedElement as Edge).directed} onCheckedChange={checked => onUpdateEdge({ directed: checked })} />
                        </div>
                    </>
                )}
            </CardContent>
            <CardFooter>
                 <Button variant="outline" onClick={onDelete} className="w-full">
                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                </Button>
            </CardFooter>
        </Card>
    </div>
  );
}
