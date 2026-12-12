import { createCsrfMiddleware, createStart } from "@tanstack/react-start";

export const startInstance = createStart(() => ({
  // Routes render in the browser only. Opt in with `ssr: true`, like the root and landing routes.
  defaultSsr: false,
  // Defining this file replaces Start's default CSRF protection, so it has to be set explicitly.
  requestMiddleware: [createCsrfMiddleware({ filter: (ctx) => ctx.handlerType === "serverFn" })],
}));
