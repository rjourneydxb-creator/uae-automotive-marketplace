import { requireUser } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { signOut } from "@/app/(auth)/actions";

export default async function DashboardPage() {
  const user = await requireUser();
  const name = user.profile?.full_name || user.email;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Welcome, {name}</h1>
        <form action={signOut}>
          <Button variant="outline" size="sm" type="submit">Log out</Button>
        </form>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Your account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-sm text-muted-foreground">
          <p>Email: {user.email}</p>
          <p>Account type: {user.profile?.role ?? "user"}</p>
          <p>My listings, enquiries and saved cars arrive in phase 3.</p>
        </CardContent>
      </Card>
    </div>
  );
}
