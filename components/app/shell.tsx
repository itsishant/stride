"use client";

import { Camera, ChartNoAxesColumn, ChevronDown, House, ListChecks, LogOut, Medal, Plus, Settings, Swords, Target } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { toast } from "sonner";
import { cn } from "cn";
import { FloatingBar } from "@/components/floating-bar";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { api, messageOf, openFresh } from "@/lib/api";
import type { User } from "@/lib/types";
import { Avatar } from "./avatar";
import { useApi } from "./load";
import { LogProvider, useLog } from "./log-dialog";

const LINKS = [
  { href: "/today", label: "Today", icon: House },
  { href: "/activity", label: "Activity", icon: ListChecks },
  { href: "/challenges", label: "Challenges", icon: Swords },
  { href: "/badges", label: "Badges", icon: Medal },
  { href: "/coach", label: "Coach", icon: Camera },
  { href: "/report", label: "Report", icon: ChartNoAxesColumn },
];

const logOut = async () => {
  try {
    await api("/auth/logout", "POST");
    openFresh("/");
  } catch (error) {
    toast.error(messageOf(error));
  }
};

function AccountMenu({ user }: { user: User }) {
  const router = useRouter();
  const item = "min-h-11 gap-3 px-3 text-base";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="Account menu" className="flex items-center gap-1 rounded-full py-0.5 pr-1.5 pl-0.5 transition-colors hover:bg-sand">
        <Avatar id={user.avatar} className="size-9" />
        <ChevronDown className="size-4" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} data-lenis-prevent className="w-64 p-2">
        <div className="px-3 pt-2 pb-3">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem className={item} onClick={() => router.push("/goals")}>
          <Target /> Goals
        </DropdownMenuItem>
        <DropdownMenuItem className={item} onClick={() => router.push("/settings")}>
          <Settings /> Settings
        </DropdownMenuItem>
        <DropdownMenuItem className={item} onClick={logOut}>
          <LogOut /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Frame({ user, children }: { user: User; children: ReactNode }) {
  const pathname = usePathname();
  const log = useLog();
  const mobile = [...LINKS.slice(0, 2), null, ...LINKS.slice(2, 4)];

  return (
    <>
      <a href="#content" className="sr-only z-50 rounded-full bg-ink px-5 py-3 text-cream focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <FloatingBar compactWidth="max-w-[1000px]">
          <Logo href="/today" />
          <nav aria-label="Main" className="hidden gap-0.5 lg:flex">
            {LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="rounded-md px-3.5 py-2 text-sm font-semibold transition-colors hover:bg-sand aria-[current=page]:bg-ink aria-[current=page]:text-cream"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {LINKS.slice(4).map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} aria-label={label} className="grid size-10 place-items-center rounded-md aria-[current=page]:bg-ink aria-[current=page]:text-cream lg:hidden">
                <Icon className="size-5.5" />
              </Link>
            ))}
            <Button size="sm" className="hidden rounded-md lg:inline-flex" onClick={() => log()}>
              <Plus /> Log activity
            </Button>
            <AccountMenu user={user} />
          </div>
      </FloatingBar>
      <main id="content" tabIndex={-1} className="outline-none mx-auto max-w-[1200px] px-5 pt-26 pb-32 sm:px-8 sm:pt-30 lg:pb-24">
        {children}
      </main>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
        <div className="mx-auto grid h-18 max-w-lg grid-cols-5 items-center">
          {mobile.map((link) =>
            link ? (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className="grid justify-items-center gap-1 py-2 text-[11px] font-semibold text-muted-foreground aria-[current=page]:text-ink"
              >
                <link.icon className={cn("size-6", pathname === link.href && "text-rust")} aria-hidden />
                {link.label}
              </Link>
            ) : (
              <Button key="log" size="icon-lg" className="mx-auto -mt-8 ring-6 ring-cream" onClick={() => log()} aria-label="Log activity">
                <Plus className="size-7" />
              </Button>
            ),
          )}
        </div>
      </nav>
    </>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data, error, mutate } = useApi<{ user: User }>("/me");
  const user = data?.user;

  useEffect(() => {
    const recheck = (event: PageTransitionEvent) => event.persisted && window.location.reload();
    window.addEventListener("pageshow", recheck);
    return () => window.removeEventListener("pageshow", recheck);
  }, []);

  useEffect(() => {
    if (user && !user.onboarded) router.replace("/welcome");
  }, [user, router]);

  if (user?.onboarded) {
    return (
      <LogProvider>
        <Frame user={user}>{children}</Frame>
      </LogProvider>
    );
  }
  return (
    <main className="grid min-h-svh place-content-center justify-items-center gap-6 p-6 text-center">
      <Logo />
      {error ? (
        <>
          <p>{messageOf(error)}</p>
          <Button onClick={() => mutate()}>Try again</Button>
        </>
      ) : (
        <p role="status" className="text-muted-foreground">
          Lacing up
        </p>
      )}
    </main>
  );
}
