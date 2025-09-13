"use client";

import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { FileJson, ArrowRight, Route, Binary,Sigma } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';

interface OutputPanelProps {
  algorithm: string;
  output: any;
}

export function OutputPanel({ algorithm, output }: OutputPanelProps) {
  if (!output) return null;

  const renderContent = () => {
    switch (algorithm) {
      case 'dfs':
      case 'bfs':
        return (
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground flex-wrap">
            <Route className="h-5 w-5 mr-2 text-accent" />
            <p className="font-bold">Traversal Order:</p>
            {output.traversalOrder.map((node: string, index: number) => (
              <span key={index} className="flex items-center gap-2">
                <span className="bg-primary text-primary-foreground rounded-md px-2 py-1">{node}</span>
                {index < output.traversalOrder.length - 1 && <ArrowRight className="h-4 w-4 text-muted-foreground" />}
              </span>
            ))}
          </div>
        );
      case 'dijkstra':
        if (output.path) {
          return (
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground flex-wrap mb-2">
                <Route className="h-5 w-5 mr-2 text-accent" />
                <p className="font-bold">Shortest Path:</p>
                {output.path.map((node: string, index: number) => (
                  <span key={index} className="flex items-center gap-2">
                    <span className="bg-primary text-primary-foreground rounded-md px-2 py-1">{node}</span>
                    {index < output.path.length - 1 && <ArrowRight className="h-4 w-4 text-muted-foreground" />}
                  </span>
                ))}
              </div>
               <div className="mt-4 font-bold text-sm flex items-center justify-end gap-2 text-foreground">
                  <Sigma className="h-4 w-4" />
                  Total Distance:
                  <span className="font-mono bg-secondary text-secondary-foreground rounded px-2 py-1">{output.totalDistance === Infinity ? '∞' : output.totalDistance}</span>
               </div>
            </div>
          );
        }
        return (
          <>
            <p className="font-semibold text-sm mb-2 text-foreground flex items-center gap-2"><Route className="h-5 w-5 text-accent" /> Shortest Distances:</p>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Node</TableHead>
                  <TableHead className="text-right">Distance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Object.entries(output.distances).map(([node, distance]) => (
                  <TableRow key={node}>
                    <TableCell className="font-medium">{node}</TableCell>
                    <TableCell className="text-right font-mono">{distance === Infinity ? '∞' : String(distance)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </>
        );
      case 'kruskal':
      case 'prim':
        return (
          <>
            <p className="font-semibold text-sm mb-2 text-foreground flex items-center gap-2"><Binary className="h-5 w-5 text-accent" /> Minimum Spanning Tree:</p>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>From</TableHead>
                  <TableHead>To</TableHead>
                  <TableHead className="text-right">Weight</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {output.mst.map((edge: { from: string; to: string; weight: number }, index: number) => (
                  <TableRow key={index}>
                    <TableCell>{edge.from}</TableCell>
                    <TableCell>{edge.to}</TableCell>
                    <TableCell className="text-right font-mono">{edge.weight}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="mt-4 font-bold text-sm flex items-center justify-end gap-2 text-foreground">
              <Sigma className="h-4 w-4" />
              Total Weight:
              <span className="font-mono bg-secondary text-secondary-foreground rounded px-2 py-1">{output.totalWeight}</span>
            </div>
          </>
        );
      default:
        return <pre className="text-xs font-mono">{JSON.stringify(output, null, 2)}</pre>;
    }
  };

  return (
    <Card>
      <CardHeader className="p-4">
        <CardTitle className="text-base flex items-center gap-2">
          <FileJson className="h-4 w-4" /> Algorithm Output
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        {renderContent()}
      </CardContent>
    </Card>
  );
}
