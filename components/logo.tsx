import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 rounded-md" aria-label="Stride home">
      <svg viewBox="0 0 48 26" className="h-5 w-9" aria-hidden>
        <path
          d="M12 4C7 4 4 8 4 13s3 9 8 9c9 0 15-18 24-18 5 0 8 4 8 9s-3 9-8 9C27 22 21 4 12 4Z"
          fill="none"
          stroke="var(--orange)"
          strokeWidth="6"
        />
      </svg>
      <span className="display text-lg leading-none">stride</span>
    </Link>
  );
}
