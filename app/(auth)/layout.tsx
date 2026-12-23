import { LazyScene } from "@/components/landing/lazy-scene";
import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-5 py-5 sm:px-10 sm:py-7">
        <header>
          <Logo />
        </header>
        <div className="relative mt-5 h-40 overflow-hidden rounded-2xl bg-blue sm:h-52 lg:hidden">
          <LazyScene centered />
        </div>
        <main className="mx-auto w-full max-w-[26rem] py-9 lg:my-auto lg:py-12">{children}</main>
      </div>
      <aside className="relative m-3 hidden overflow-hidden rounded-3xl bg-blue text-cream lg:block">
        <LazyScene centered />
        <div className="absolute inset-x-10 bottom-10 xl:inset-x-14 xl:bottom-14">
          <p className="display text-[clamp(1.9rem,2.8vw,2.6rem)]">Stay in the loop.</p>
          <p className="mt-3 max-w-[42ch] leading-relaxed text-cream/85">
            Three suggestions a day, challenges every week, and twelve medals to earn along the way.
          </p>
        </div>
      </aside>
    </div>
  );
}
