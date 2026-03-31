"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export type NavbarUser = {
  name: string;
  profilePicture: string | null;
};

function initials(name: string) {
  const p = name.trim().split(/\s+/).filter(Boolean);
  if (p.length >= 2) return (p[0][0] + p[p.length - 1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase() || "?";
}

const links = [
  { href: "/", label: "Home" },
  { href: "/blog", label: "Blog" },
  { href: "/create", label: "Create" },
  { href: "/privacy", label: "Privacy" },
] as const;

function NavLink({
  href,
  label,
  onNavigate,
  className,
}: {
  href: string;
  label: string;
  onNavigate?: () => void;
  className?: string;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
        className
      )}
    >
      {label}
    </Link>
  );
}

function ProfileLink({
  user,
  onNavigate,
  className,
}: {
  user: NavbarUser;
  onNavigate?: () => void;
  className?: string;
}) {
  return (
    <Link
      href="/profile"
      onClick={onNavigate}
      className={cn(
        "inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
        className
      )}
    >
      <Avatar className="size-8 border border-border">
        {user.profilePicture ? (
          <AvatarImage src={user.profilePicture} alt="" />
        ) : null}
        <AvatarFallback className="text-[0.65rem] font-semibold">
          {initials(user.name)}
        </AvatarFallback>
      </Avatar>
      <span>Profile</span>
    </Link>
  );
}

export function Navbar({ user }: { user: NavbarUser | null }) {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  const isLoggedIn = user !== null;

  const authLinks = isLoggedIn && user ? (
    <ProfileLink
      user={user}
      onNavigate={close}
      className="w-full justify-start rounded-lg px-3 py-2.5 text-foreground hover:bg-muted"
    />
  ) : (
    <>
      <NavLink href="/signin" label="Sign in" onNavigate={close} />
      <Button asChild size="sm" className="w-full sm:w-auto">
        <Link href="/signup" onClick={close}>
          Sign up
        </Link>
      </Button>
    </>
  );

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/"
            className="text-lg font-semibold tracking-tight text-foreground"
            onClick={close}
          >
            TeachVerse
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
            {links.map(({ href, label }) => (
              <NavLink key={href} href={href} label={label} />
            ))}
          </nav>

          <div className="hidden items-center gap-4 md:flex">
            {isLoggedIn && user ? (
              <ProfileLink user={user} />
            ) : (
              <>
                <NavLink href="/signin" label="Sign in" />
                <Button asChild size="sm">
                  <Link href="/signup">Sign up</Link>
                </Button>
              </>
            )}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </header>

      {/* Mobile drawer */}
      {open ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-50 bg-black/50 md:hidden"
            aria-label="Close menu"
            onClick={close}
          />
          <aside
            className="fixed inset-y-0 right-0 z-50 flex w-[min(18rem,88vw)] flex-col border-l border-border bg-background shadow-xl md:hidden"
          >
            <div className="flex h-14 items-center justify-between border-b border-border px-4">
              <span className="font-semibold">TeachVerse</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close menu"
                onClick={close}
              >
                <X className="size-5" />
              </Button>
            </div>
            <nav
              className="flex flex-1 flex-col gap-1 p-4"
              aria-label="Mobile"
            >
              {links.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={close}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted"
                >
                  {label}
                </Link>
              ))}
              <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:items-start">
                {authLinks}
              </div>
            </nav>
          </aside>
        </>
      ) : null}
    </>
  );
}
