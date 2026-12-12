import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  // Prerendered to static HTML at build time, see `pages` in vite.config.ts
  ssr: true,
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="flex h-dvh flex-col items-center justify-center gap-4">
      <p className="text-sm text-muted-foreground">template-full</p>
      <Link to="/demo" className="text-sm text-primary underline-offset-4 hover:underline">
        View tRPC demo →
      </Link>
      <Link to="/dashboard" className="text-sm text-primary underline-offset-4 hover:underline">
        Dashboard →
      </Link>
    </div>
  );
}
