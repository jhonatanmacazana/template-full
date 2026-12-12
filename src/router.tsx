import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";

import { DefaultCatchBoundary } from "./components/default-catch-boundary";
import { NotFound } from "./components/not-found";
import { Pending } from "./components/pending";
import { routeTree } from "./routeTree.gen";
import * as TRPCOptions from "./trpc/setup";

export function getRouter() {
  const context = TRPCOptions.getContext();

  const router = createTanStackRouter({
    routeTree,
    context,
    defaultPreload: "intent",
    // React Query decides when the data is stale
    defaultPreloadStaleTime: 0,
    defaultPendingComponent: Pending,
    // Default is 500ms, which delays every refresh. With 0, pages can replace the shell's spinner
    // before React hydrates it.
    defaultPendingMinMs: 100,
    defaultErrorComponent: DefaultCatchBoundary,
    defaultNotFoundComponent: () => <NotFound />,
    scrollRestoration: true,
    Wrap: (props: { children: React.ReactNode }) => {
      return (
        <TRPCOptions.Provider queryClient={context.queryClient}>
          {props.children}
        </TRPCOptions.Provider>
      );
    },
  });

  setupRouterSsrQueryIntegration({
    router,
    queryClient: context.queryClient,
  });

  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
