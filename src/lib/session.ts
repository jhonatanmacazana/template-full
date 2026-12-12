import { queryOptions, type QueryClient } from "@tanstack/react-query";

import { authClient } from "./auth-client";

/**
 * Single source of truth for the session in the browser. It only drives the UI, the API still checks
 * the session on every request.
 */
export const sessionQueryOptions = queryOptions({
  queryKey: ["session"],
  queryFn: () => authClient.getSession({ fetchOptions: { throw: true } }),
  staleTime: 5 * 60 * 1000,
  gcTime: Infinity,
  // Detects when the user signs in or out from another tab
  refetchOnWindowFocus: "always",
});

/** Resolves from memory, it only hits the network the first time the app needs the session. */
export function getCachedSession(queryClient: QueryClient) {
  return queryClient.query({ ...sessionQueryOptions, staleTime: "static" });
}

/** Asks the server again, e.g. after signing in. */
export function refreshSession(queryClient: QueryClient) {
  return queryClient.query({ ...sessionQueryOptions, staleTime: 0 });
}
