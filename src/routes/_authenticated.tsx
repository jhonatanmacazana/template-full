import { createFileRoute, redirect } from "@tanstack/react-router";

import { getCachedSession } from "@/lib/session";

/** Every route inside `_authenticated/` requires a session. */
export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ context, location }) => {
    const session = await getCachedSession(context.queryClient);
    if (!session) {
      throw redirect({ to: "/login", search: { redirect: location.href } });
    }
    return { session };
  },
});
