import { redirect } from "next/navigation";
import Link from "next/link";
import { getUserIdSafe, getUserProfile, logout } from "@/actions/authActions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

function initials(name: string) {
  const p = name.trim().split(/\s+/).filter(Boolean);
  if (p.length >= 2) return (p[0][0] + p[p.length - 1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase() || "?";
}

export default async function ProfilePage() {
  const userId = await getUserIdSafe();
  if (!userId) {
    redirect("/signin");
  }

  const user = await getUserProfile(userId);
  if (!user) {
    redirect("/signin");
  }

  const name = user.name ?? "Member";
  const email = user.email ?? "";
  const bio = (user as { bio?: string }).bio?.trim() ?? "";
  const profilePicture = (user as { profilePicture?: string }).profilePicture?.trim();

  return (
    <div className="mx-auto mb-16 max-w-lg px-4 py-10 sm:px-6">
      <Card className="border-border/60">
        <CardHeader className="text-center sm:text-left">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <Avatar className="size-20 border border-border">
              {profilePicture ? (
                <AvatarImage src={profilePicture} alt={name} />
              ) : null}
              <AvatarFallback className="text-lg font-semibold">
                {initials(name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1 space-y-1">
              <CardTitle className="text-2xl">{name}</CardTitle>
              <CardDescription className="truncate">{email}</CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div>
            <p className="mb-0.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Bio
            </p>
            <p className="min-h-[3rem] rounded-md border border-border/60 bg-muted/30 px-3 py-2.5 text-sm leading-relaxed text-foreground/90">
              {bio || (
                <span className="text-muted-foreground italic">
                  No bio yet — you&apos;ll be able to add one when you edit your
                  profile.
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Button asChild variant="default" className="w-full sm:w-auto">
              <Link href="/profile/edit">Edit profile</Link>
            </Button>
            <form action={logout} className="w-full sm:w-auto">
              <Button
                type="submit"
                variant="outline"
                className="w-full bg-transparent sm:w-auto"
              >
                Log out
              </Button>
            </form>
          </div>
        </CardContent>

      </Card>
    </div>
  );
}
