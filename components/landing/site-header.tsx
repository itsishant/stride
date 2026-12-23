"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { cn } from "cn";
import { FloatingBar } from "@/components/floating-bar";
import { Logo } from "@/components/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SECTIONS } from "./sections";

export function SiteHeader() {
  return (
    <FloatingBar compactWidth="max-w-[920px]">
      <Logo />
      <nav aria-label="Sections" className="hidden lg:flex">
        {SECTIONS.map(({ href, label }) => (
          <a key={href} href={href} className="rounded-md px-3.5 py-2 text-sm font-medium transition-colors hover:bg-sand">
            {label}
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-1">
        <Link href="/login" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "rounded-md max-[359px]:hidden")}>
          Log in
        </Link>
        <Link href="/register" className={cn(buttonVariants({ size: "sm" }), "rounded-md")}>
          Sign up
        </Link>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" className="rounded-md lg:hidden" aria-label="Menu" />}>
            <Menu className="size-5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={12} className="w-52 p-2">
            {SECTIONS.map(({ href, label }) => (
              <DropdownMenuItem key={href} render={<a href={href} />} className="min-h-11 px-3 text-base">
                {label}
              </DropdownMenuItem>
            ))}
            <DropdownMenuItem render={<Link href="/login" />} className="min-h-11 px-3 text-base min-[360px]:hidden">
              Log in
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </FloatingBar>
  );
}
