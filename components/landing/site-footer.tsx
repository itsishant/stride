import Link from "next/link";
import { SECTIONS } from "./sections";

const COLUMNS = [
  { title: "Explore", links: SECTIONS },
  {
    title: "Inside the app",
    links: [
      { href: "#suggestions", label: "Suggestions" },
      { href: "#levels", label: "Levels" },
      { href: "#medals", label: "Medals" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/login", label: "Log in" },
      { href: "/register", label: "Sign up" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="overflow-hidden rounded-t-3xl bg-orange text-ink [&_:focus-visible]:[--ring:var(--ink)]">
      <div className="mx-auto max-w-[1200px] px-5 pt-14 sm:px-8 sm:pt-18">
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <p className="max-w-[18ch] text-2xl leading-snug font-semibold max-sm:col-span-2 sm:col-span-3 lg:col-span-1">Every streak starts with one stride.</p>
          {COLUMNS.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h2 className="font-semibold">{title}</h2>
              <ul className="mt-3 grid gap-1">
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className="inline-block py-1 underline-offset-4 hover:underline">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p aria-hidden className="display mt-14 -mb-[0.4em] text-center whitespace-nowrap text-[clamp(3.6rem,20.5vw,17.5rem)] leading-[0.85] tracking-[-0.05em]">
          stride
        </p>
      </div>
    </footer>
  );
}
