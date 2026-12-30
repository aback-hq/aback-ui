"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface SignInValues {
  email: string;
  password: string;
  remember: boolean;
}

export interface SignInBlockProps {
  /**
   * Call your auth client. Return a message to show it as an error, such as
   * "That email and password do not match."
   */
  onSubmit?: (values: SignInValues) => void | string | Promise<void | string>;
  signUpHref?: string;
  forgotHref?: string;
  title?: string;
  description?: string;
}

/**
 * A complete sign-in card. It owns no authentication: pass `onSubmit` to call
 * your auth client, and swap the anchors for your router's link component.
 */
export function SignInBlock({
  onSubmit,
  signUpHref = "#",
  forgotHref = "#",
  title = "Sign in",
  description = "Use the email you signed up with to continue to your workspace.",
}: SignInBlockProps) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    // Read from the form, not from state: a password manager can fill it in
    // before the page is interactive, and state would never hear about it.
    const data = new FormData(event.currentTarget);
    setError(null);
    setPending(true);
    try {
      const message = await onSubmit?.({
        email: String(data.get("email") ?? "").trim(),
        password: String(data.get("password") ?? ""),
        remember: data.has("remember"),
      });
      if (message) setError(message);
    } catch {
      setError("Sign-in did not work. Try again in a moment.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section aria-labelledby="sign-in-title" className="mx-auto w-full max-w-sm">
      <div
        aria-hidden="true"
        className="mb-6 flex size-9 items-center justify-center bg-primary text-sm font-bold text-primary-foreground"
      >
        A
      </div>

      <Card>
        <CardHeader>
          <CardTitle as="h2" id="sign-in-title" className="text-xl">
            {title}
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Field htmlFor="sign-in-email" label="Email" required>
              <Input
                id="sign-in-email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="you@company.com"
                required
              />
            </Field>

            <Field htmlFor="sign-in-password" label="Password" required>
              <Input
                id="sign-in-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </Field>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="sign-in-remember"
                  name="remember"
                  defaultChecked
                />
                <Label htmlFor="sign-in-remember" className="font-normal">
                  Remember me
                </Label>
              </div>
              <a
                href={forgotHref}
                className="text-xs font-medium text-link underline-offset-4 hover:underline"
              >
                Forgot password?
              </a>
            </div>

            {error ? (
              <Alert variant="destructive" role="alert" icon>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}

            <Button type="submit" className="w-full" loading={pending} loadingText="Signing in">
              Sign in
            </Button>
          </form>
        </CardContent>

        <CardFooter className="justify-center border-t border-border pt-4 text-sm text-muted-foreground">
          New to Aback?{" "}
          <a
            href={signUpHref}
            className="ml-1 font-medium text-link underline-offset-4 hover:underline"
          >
            Create an account
          </a>
        </CardFooter>
      </Card>
    </section>
  );
}
