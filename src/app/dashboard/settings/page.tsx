"use client";

import { toast } from "sonner";
import { useAuth } from "@/context/auth-context";
import { ROLE_LABELS } from "@/lib/permissions";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/dashboard/page-header";
import { ThemeToggle } from "@/components/dashboard/theme-toggle";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function SettingsPage() {
  const { user } = useAuth();
  if (!user) return null;

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");

  function handleReset() {
    if (!window.confirm("Reset all demo data back to the original seed? This clears every change made in this session.")) {
      return;
    }
    db.reset();
    toast.success("Demo data reset.");
    window.location.reload();
  }

  return (
    <div className="max-w-2xl space-y-4">
      <PageHeader title="Settings" description="Your profile and workspace preferences." />

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-4">
          <Avatar className="size-12">
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium">{user.name}</div>
            <div className="text-sm text-muted-foreground">{user.email}</div>
            <div className="text-xs text-muted-foreground">{ROLE_LABELS[user.role]}</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Switch between light and dark mode.</CardDescription>
        </CardHeader>
        <CardContent>
          <ThemeToggle />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Demo data</CardTitle>
          <CardDescription>
            This is a demo backed by an in-memory store persisted to your browser. Reset it to the original
            seed data at any time.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={handleReset}>
            Reset demo data
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
