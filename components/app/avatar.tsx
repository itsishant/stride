import Image from "next/image";
import { cn } from "cn";
import type { AvatarId } from "@/lib/catalog";

export function Avatar({ id, className }: { id: AvatarId; className?: string }) {
  return <Image src={`/avatars/${id}.svg`} alt="" width={96} height={96} unoptimized className={cn("size-10 shrink-0 rounded-full", className)} />;
}
