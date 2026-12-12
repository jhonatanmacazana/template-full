import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { FormInput } from "@/components/form-inputs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { authClient } from "@/lib/auth-client";
import { refreshSession } from "@/lib/session";

export const Route = createFileRoute("/_guest/signup")({
  component: SignUpPage,
});

const schema = z.object({
  names: z.string().trim().min(1, "Enter your name"),
  email: z.email("Enter a valid email"),
  password: z.string().min(8, "Use at least 8 characters"),
});

function SignUpPage() {
  const { queryClient } = Route.useRouteContext();
  const { redirect } = Route.useSearch();

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { names: "", email: "", password: "" },
  });
  const { errors, isSubmitting, isSubmitSuccessful } = form.formState;

  const handleSubmit = form.handleSubmit(async (values) => {
    const { error } = await authClient.signUp.email({ ...values, name: values.names });
    if (error) {
      form.setError("root", { message: error.message ?? "Could not create the account" });
      return;
    }
    await refreshSession(queryClient);
  });

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Create account</CardTitle>
      </CardHeader>

      <CardContent>
        <Form {...form}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormInput control={form.control} name="names" label="Name" autoComplete="name" />
            <FormInput
              control={form.control}
              name="email"
              label="Email"
              type="email"
              autoComplete="email"
            />
            <FormInput
              control={form.control}
              name="password"
              label="Password"
              type="password"
              autoComplete="new-password"
            />

            {errors.root && <p className="text-sm text-destructive">{errors.root.message}</p>}

            <Button type="submit" className="w-full" disabled={isSubmitting || isSubmitSuccessful}>
              {isSubmitting || isSubmitSuccessful ? "Creating…" : "Create account"}
            </Button>
          </form>
        </Form>
      </CardContent>

      <CardFooter className="gap-1 text-sm text-muted-foreground">
        Already have an account?
        <Link
          to="/login"
          search={{ redirect }}
          className="text-primary underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </CardFooter>
    </Card>
  );
}
