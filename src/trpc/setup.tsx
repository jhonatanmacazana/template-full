import {
  defaultShouldDehydrateQuery,
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import {
  createTRPCClient,
  httpBatchLink,
  httpLink,
  loggerLink,
  routerType,
  splitLink,
  TRPCClientError,
} from "@trpc/client";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";
import SuperJSON from "superjson";

import { env } from "@/env";
import { sessionQueryOptions } from "@/lib/session";
import type { AppRouter } from "@/server/api/root";

import { TRPCProvider } from "./react";

function isUnauthorized(error: Error) {
  if (error instanceof TRPCClientError) return error.data?.httpStatus === 401;
  // Errors thrown by `authClient`
  return "status" in error && error.status === 401;
}

function createQueryClient() {
  function handleError(error: Error) {
    // The session expired or was revoked. Checking it again signs the user out of the UI
    if (isUnauthorized(error)) {
      void queryClient.invalidateQueries({ queryKey: sessionQueryOptions.queryKey });
    }
  }

  const queryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        // Re-checking the session because the session check failed would loop
        if (query.queryKey[0] !== sessionQueryOptions.queryKey[0]) handleError(error);
      },
    }),
    mutationCache: new MutationCache({ onError: handleError }),
    defaultOptions: {
      queries: {
        // With SSR, we usually want to set some default staleTime
        // above 0 to avoid refetching immediately on the client
        staleTime: 30 * 1000,
        retry: (failureCount, error) => !isUnauthorized(error) && failureCount < 3,
      },
      dehydrate: {
        serializeData: SuperJSON.serialize,
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) || query.state.status === "pending",
      },
      hydrate: {
        deserializeData: SuperJSON.deserialize,
      },
    },
  });

  return queryClient;
}

function getBaseUrl() {
  if (typeof window !== "undefined") return "";
  return `http://localhost:${process.env.PORT ?? 3000}`;
}

export const trpcClient = createTRPCClient({
  router: routerType<AppRouter>(),
  links: [
    loggerLink({
      enabled: (opts) =>
        env.VITE_ENV !== "production" ||
        (opts.direction === "down" && opts.result instanceof Error),
    }),
    splitLink({
      condition(op) {
        // check for context property `skipBatch`
        return op.context["skipBatch"] === true;
      },
      // when condition is true, use normal request
      true: httpLink({
        transformer: SuperJSON,
        url: `${getBaseUrl()}/api/trpc`,
      }),
      // when condition is false, use batching
      false: httpBatchLink({
        transformer: SuperJSON,
        url: `${getBaseUrl()}/api/trpc`,
      }),
    }),
  ],
});

/** Creates the data layer of one router, so nothing is shared between requests on the server. */
export function getContext() {
  const queryClient = createQueryClient();

  return {
    queryClient,
    trpc: createTRPCOptionsProxy({ client: trpcClient, queryClient }),
  };
}

export function Provider(props: { children: React.ReactNode; queryClient: QueryClient }) {
  return (
    <QueryClientProvider client={props.queryClient}>
      <TRPCProvider trpcClient={trpcClient} queryClient={props.queryClient}>
        {props.children}
      </TRPCProvider>
    </QueryClientProvider>
  );
}
