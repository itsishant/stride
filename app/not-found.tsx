import Link from "next/link";
import { Logo } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-svh max-w-[1320px] flex-col items-start justify-between gap-10 p-6 sm:p-10">
      <Logo />
      <div>
        <h1 className="display text-[clamp(2.4rem,6vw,4.6rem)]">Off the track.</h1>
        <p className="mt-6 text-xl">This page does not exist.</p>
      </div>
      <Link href="/" className={buttonVariants({ size: "lg" })}>
        Back to the start
      </Link>
    </main>
  );
}
