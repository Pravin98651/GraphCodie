import { GraphVisualizer } from '@/components/graph-visualizer';

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <h1 className="sr-only">GraphiCode - Graph Algorithm Visualizer</h1>
      <GraphVisualizer />
    </main>
  );
}
