import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { refreshSession } from "@/lib/session";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: DashboardPage,
});

function DashboardPage() {
  const { session, queryClient } = Route.useRouteContext();

  const signOutMutation = useMutation({
    mutationFn: () => authClient.signOut({ fetchOptions: { throw: true } }),
    onSuccess: () => refreshSession(queryClient),
    onError: () => toast.error("Could not sign out, try again"),
  });

  return (
    <div className="mx-auto max-w-2xl space-y-8 p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Hi, {session.user.name}</h1>
          <p className="text-sm text-muted-foreground">{session.user.email}</p>
        </div>
        <Button
          variant="outline"
          onClick={() => signOutMutation.mutate()}
          disabled={signOutMutation.isPending}
        >
          {signOutMutation.isPending ? "Signing out…" : "Sign out"}
        </Button>
      </div>

      <Link to="/demo" className="text-sm text-primary underline-offset-4 hover:underline">
        View tRPC demo →
      </Link>
    </div>
  );
}
