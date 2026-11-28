import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AuthForm } from "@/components/auth/auth-form";
import { register } from "../actions";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Create an account</CardTitle>
        <CardDescription>Save cars, get alerts and sell your car for free.</CardDescription>
      </CardHeader>
      <CardContent>
        <AuthForm
          action={register}
          submitLabel="Create account"
          fields={[
            { name: "fullName", label: "Full name", autoComplete: "name" },
            { name: "email", label: "Email", type: "email", autoComplete: "email" },
            { name: "password", label: "Password (8+ characters)", type: "password", autoComplete: "new-password" },
          ]}
        />
      </CardContent>
      <CardFooter className="text-sm text-muted-foreground">
        Already have an account?&nbsp;<Link href="/login/" className="text-primary hover:underline">Log in</Link>
      </CardFooter>
    </Card>
  );
}
