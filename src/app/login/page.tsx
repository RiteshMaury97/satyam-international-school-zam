import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Buildings,
  Files,
  Globe,
  SignIn,
} from "@phosphor-icons/react/dist/ssr";

export const metadata: Metadata = {
  title: "Choose a sign-in | Satyam International School",
  description:
    "Choose the Satyam International School service you want to access.",
  alternates: { canonical: "/login" },
};

const loginOptions = [
  {
    title: "TC Login",
    description: "Open the transfer certificate service.",
    href: process.env.NEXT_PUBLIC_TC_LOGIN_URL,
    icon: Files,
  },
  {
    title: "Main Website",
    description: "Return to the Satyam International School website.",
    href: "/",
    icon: Globe,
  },
  {
    title: "CRM Login",
    description: "Open the school CRM service.",
    href: process.env.NEXT_PUBLIC_CRM_LOGIN_URL,
    icon: Buildings,
  },
  {
    title: "Staff Login",
    description: "Sign in to the school website administration area.",
    href: "/admin/login",
    icon: SignIn,
  },
] as const;

export default function LoginHubPage() {
  return (
    <main
      id="main-content"
      className="min-h-[calc(100vh-5rem)] bg-background-secondary px-4 py-16 sm:py-24"
    >
      <section className="mx-auto max-w-5xl">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-action">
          Satyam International School
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-text-primary sm:text-5xl">
          Choose a destination
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-text-muted">
          Select the school service you want to continue to.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {loginOptions.map(({ title, description, href, icon: Icon }) => {
            const content = (
              <>
                <span className="grid size-12 place-items-center rounded-2xl bg-brand-cyan text-brand-action">
                  <Icon size={24} aria-hidden="true" />
                </span>
                <span className="mt-6 flex items-center justify-between gap-3 text-xl font-semibold text-text-primary">
                  {title}
                  <ArrowUpRight
                    size={19}
                    aria-hidden="true"
                    className="shrink-0 text-brand-action"
                  />
                </span>
                <span className="mt-2 block text-sm leading-6 text-text-muted">
                  {description}
                </span>
              </>
            );

            return href ? (
              <a
                key={title}
                href={href}
                className="group min-h-52 rounded-3xl border border-border bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-brand-sky hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-sky"
              >
                {content}
              </a>
            ) : (
              <div
                key={title}
                aria-disabled="true"
                className="min-h-52 rounded-3xl border border-border bg-white p-6 opacity-70"
              >
                {content}
                <span className="mt-4 inline-block rounded-full bg-background-secondary px-3 py-1 text-xs font-medium text-text-muted">
                  Destination to be configured
                </span>
              </div>
            );
          })}
        </div>

        <p className="mt-8 text-sm text-text-muted">
          <Link
            href="/"
            className="font-semibold text-brand-action underline underline-offset-4"
          >
            Return to the school website
          </Link>
        </p>
      </section>
    </main>
  );
}
