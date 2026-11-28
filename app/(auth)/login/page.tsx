import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AuthForm } from "@/components/auth/auth-form";
import { safeNextPath } from "@/lib/validation/auth";
import { login } from "../actions";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Log in</CardTitle>
        <CardDescription>Manage your listings, saved cars and enquiries.</CardDescription>
      </CardHeader>
      <CardContent>
        <AuthForm
          action={login}
          submitLabel="Log in"
          hidden={{ next: safeNextPath(typeof next === "string" ? next : null) }}
          fields={[
            { name: "email", label: "Email", type: "email", autoComplete: "email" },
            { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
          ]}
        />
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <Link href="/reset-password/" className="text-primary hover:underline">Forgot your password?</Link>
        <p className="text-muted-foreground">
          New here? <Link href="/register/" className="text-primary hover:underline">Create an account</Link>
        </p>
      </CardFooter>
    </Card>
  );
}
