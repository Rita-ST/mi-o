import type { ReactNode } from "react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

type ComingSoonProps = {
  title: string;
  description: string;
  milestone: string;
  children?: ReactNode;
};

/** Placeholder page used by each app until its milestone is built. */
export function ComingSoon({ title, description, milestone, children }: ComingSoonProps) {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-10 px-5 py-8">
      <header className="flex items-center justify-between gap-4">
        <Logo />
        <ThemeToggle />
      </header>
      <section className="flex flex-col gap-5 rounded-[32px] border border-line bg-hero p-8 sm:p-10">
        <span className="self-start rounded-full bg-acc px-3 py-1 text-sm font-bold text-on">
          {milestone}
        </span>
        <h1 className="font-heading text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          {title}
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-muted">{description}</p>
        {children}
      </section>
    </main>
  );
}
