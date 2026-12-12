import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useEffect, useRef } from "react";

import { sessionQueryOptions } from "@/lib/session";

/**
 * Keeps the session fresh in the background. When the user changes (sign in, sign out, expired
 * session), it re-runs the route guards and drops the data cached for the previous user.
 */
export function useSessionSync() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useQuery(sessionQueryOptions);

  // `undefined` while loading, `null` when signed out
  const userId = session === undefined ? undefined : (session?.user.id ?? null);
  const previousUserId = useRef(userId);

  useEffect(() => {
    const previous = previousUserId.current;
    previousUserId.current = userId;
    if (previous === undefined || previous === userId) return;

    void router.invalidate().then(() =>
      queryClient.resetQueries({
        predicate: (query) => query.queryKey[0] !== sessionQueryOptions.queryKey[0],
      }),
    );
  }, [userId, router, queryClient]);
}
