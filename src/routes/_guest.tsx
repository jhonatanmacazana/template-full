import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { z } from "zod";

import { getCachedSession } from "@/lib/session";

const searchSchema = z.object({
  // Only paths of this app, `//host` and `/\host` would leave the site
  redirect: z
    .string()
    .regex(/^\/(?![/\\\s])/)
    .optional()
    .catch(undefined),
});

/** Routes inside `_guest/` are only for signed out users. Signing in leaves through this guard. */
export const Route = createFileRoute("/_guest")({
  validateSearch: searchSchema,
  beforeLoad: async ({ context, search }) => {
    const session = await getCachedSession(context.queryClient);
    if (session) {
      throw redirect({ href: search.redirect ?? "/dashboard" });
    }
  },
  component: GuestLayout,
});

function GuestLayout() {
  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <Outlet />
    </div>
  );
}
