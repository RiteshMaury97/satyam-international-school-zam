"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  BriefcaseBusiness,
  CalendarDays,
  Bell,
  ClipboardList,
  BusFront,
  Coins,
  Computer,
  GraduationCap,
  Headphones,
  Link as LinkGlyph,
  Mail,
  Info,
  MessageCircle,
  Megaphone,
  FileText,
  Handshake,
  Image as ImageIcon,
  MapPin,
  Phone,
  School,
  ShieldCheck,
  Shirt,
  UsersRound,
  Wallet,
} from "lucide-react";
import type { NavigationIcon, NavigationMenu } from "@/config/navigation";
import { PromoCard } from "./PromoCard";
import type { NavigationPromotionData } from "../types";

const icons = {
  school: School,
  users: UsersRound,
  calendar: CalendarDays,
  book: BookOpen,
  file: FileText,
  image: ImageIcon,
  briefcase: BriefcaseBusiness,
  phone: Phone,
  bell: FileText,
  wallet: Wallet,
  shield: ShieldCheck,
  map: MapPin,
  mail: Mail,
  message: MessageCircle,
  link: LinkGlyph,
  info: Info,
  computer: Computer,
  shirt: Shirt,
  bus: BusFront,
  home: School,
} satisfies Record<NavigationIcon, typeof School>;

function isActivePath(pathname: string, href: string) {
  return href === "/"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

export function MegaMenu({
  menu,
  open,
  pathname,
  promotionData,
  onNavigate,
}: {
  menu: NavigationMenu;
  open: boolean;
  pathname: string;
  promotionData: NavigationPromotionData;
  onNavigate: () => void;
}) {
  return (
    <section
      id={`${menu.id}-panel`}
      role="region"
      aria-labelledby={`${menu.id}-trigger`}
      aria-hidden={!open}
      inert={!open}
      className={`absolute left-0 right-0 top-full z-50 mx-auto max-h-[calc(100dvh-8rem)] w-full overflow-y-auto border-y border-orange-200 bg-white/95 px-3 py-3 shadow-[0_22px_50px_-30px_rgba(20,36,86,.55)] backdrop-blur-xl transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none sm:px-5 ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"}`}
    >
      {menu.id === "admissions" ? (
        <div className="relative mx-auto grid max-w-[1520px] gap-5 overflow-hidden rounded-2xl border border-orange-300 bg-white px-5 py-6 shadow-[0_16px_35px_-28px_rgba(20,36,86,.5)] sm:px-7 lg:grid-cols-[1fr_1fr_1.05fr] lg:gap-0 lg:px-8 lg:py-7">
          {menu.columns.map((column, index) => (
            <section
              key={column.title}
              className="relative z-10 min-w-0 border-b border-orange-100 pb-4 lg:border-b-0 lg:border-r lg:px-5 lg:pb-0"
            >
              <h3 className="mb-3 flex items-center gap-3 border-b border-orange-100 pb-3 text-sm font-extrabold uppercase tracking-wide text-orange-700">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50">
                  {index === 0 ? (
                    <GraduationCap size={25} aria-hidden="true" />
                  ) : (
                    <Coins size={25} aria-hidden="true" />
                  )}
                </span>
                {column.title}
              </h3>
              <ul className="m-0 grid list-none gap-1 p-0">
                {column.links.map((item) => {
                  const active = isActivePath(pathname, item.href);
                  const Icon = item.icon ? icons[item.icon] : FileText;
                  return (
                    <li
                      key={item.href}
                      className="border-b border-slate-100 last:border-0"
                    >
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={`group flex min-h-[72px] items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600 ${active ? "bg-orange-50 text-orange-800" : "text-[#142456]"}`}
                      >
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#e85a00]">
                          <Icon size={24} aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-bold leading-5">
                            {item.label}
                          </span>
                          <span className="block text-xs leading-5 text-slate-600">
                            {item.description}
                          </span>
                        </span>
                        {active && (
                          <span className="sr-only">Current page</span>
                        )}
                        <ArrowRight
                          size={19}
                          aria-hidden="true"
                          className="shrink-0 text-[#e85a00] transition group-hover:translate-x-1"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          <div className="relative z-10 flex min-w-0 items-center lg:pl-6">
            {open && <PromoCard kind={menu.promotion} data={promotionData} />}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-14 -left-8 h-28 w-64 rotate-[-8deg] rounded-[50%] bg-orange-200/55"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 right-[-2%] h-32 w-[38%] rounded-[50%] bg-orange-100/75"
          />
        </div>
      ) : menu.id === "contact" ? (
        <div className="relative mx-auto grid max-w-[1520px] gap-5 overflow-hidden rounded-2xl border border-orange-300 bg-white px-5 py-6 shadow-[0_16px_35px_-28px_rgba(20,36,86,.5)] sm:px-7 lg:grid-cols-[1fr_1fr_1.2fr] lg:gap-0 lg:px-8 lg:py-7">
          {menu.columns.map((column) => (
            <section
              key={column.title}
              className="relative z-10 min-w-0 border-b border-orange-100 pb-4 lg:border-b-0 lg:border-r lg:px-5 lg:pb-0"
            >
              <h3 className="mb-3 flex items-center gap-3 border-b border-orange-100 pb-3 text-sm font-extrabold uppercase tracking-wide text-orange-700">
                <Mail size={24} aria-hidden="true" />
                {column.title}
              </h3>
              <ul className="m-0 grid list-none gap-1 p-0">
                {column.links.map((item) => {
                  const active = isActivePath(pathname, item.href);
                  const Icon = item.icon ? icons[item.icon] : MessageCircle;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={`group flex min-h-[72px] items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600 ${active ? "bg-orange-50 text-orange-800" : "text-[#142456]"}`}
                      >
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#e85a00]">
                          <Icon size={24} aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-bold leading-5">
                            {item.label}
                          </span>
                          <span className="block text-xs leading-5 text-slate-600">
                            {item.description}
                          </span>
                        </span>
                        {active && (
                          <span className="sr-only">Current page</span>
                        )}
                        <ArrowRight
                          size={19}
                          aria-hidden="true"
                          className="shrink-0 text-[#e85a00] transition group-hover:translate-x-1"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          <div className="relative z-10 flex min-w-0 items-center lg:pl-6">
            {open && <PromoCard kind="contact" data={promotionData} />}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-14 -left-8 h-28 w-64 rotate-[-8deg] rounded-[50%] bg-orange-200/55"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 right-[-2%] h-32 w-[38%] rounded-[50%] bg-orange-100/75"
          />
        </div>
      ) : menu.id === "campus-life" ? (
        <div className="mx-auto grid max-w-[1520px] gap-5 rounded-2xl border border-orange-300 bg-white px-5 py-6 shadow-[0_16px_35px_-28px_rgba(20,36,86,.45)] sm:px-7 lg:grid-cols-[1.05fr_1fr] lg:gap-7 lg:px-8 lg:py-7">
          <div className="min-w-0 lg:border-r lg:border-orange-100 lg:pr-7">
            {menu.columns.map((column) => (
              <section key={column.title} className="min-w-0">
                <h3 className="mb-3 flex items-center gap-3 border-b border-orange-100 pb-3 text-base font-extrabold uppercase tracking-wide text-orange-700">
                  <UsersRound size={25} aria-hidden="true" />
                  {column.title}
                </h3>
                <ul className="m-0 grid list-none gap-2 p-0">
                  {column.links.map((item) => {
                    const active = isActivePath(pathname, item.href);
                    const Icon = item.icon ? icons[item.icon] : ImageIcon;
                    return (
                      <li
                        key={item.href}
                        className="border-b border-slate-100 last:border-0"
                      >
                        <Link
                          href={item.href}
                          onClick={onNavigate}
                          aria-current={active ? "page" : undefined}
                          className={`group flex min-h-[82px] items-center gap-4 rounded-xl px-3 py-3 transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600 ${active ? "bg-orange-50 text-orange-800" : "text-[#142456]"}`}
                        >
                          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-[#e85a00]">
                            <Icon size={31} aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-base font-extrabold leading-6">
                              {item.label}
                            </span>
                            <span className="block text-sm leading-5 text-slate-600">
                              {item.description}
                            </span>
                          </span>
                          {active && (
                            <span className="sr-only">Current page</span>
                          )}
                          <ArrowRight
                            size={23}
                            aria-hidden="true"
                            className="shrink-0 text-[#e85a00] transition group-hover:translate-x-1"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
          <div className="flex min-w-0 items-stretch">
            {open && (
              <PromoCard
                kind={menu.promotion}
                data={promotionData}
                layout="feature"
              />
            )}
          </div>
        </div>
      ) : menu.id === "about" ? (
        <div className="mx-auto grid max-w-[1520px] gap-4 rounded-2xl border border-orange-300 bg-white px-4 py-5 shadow-[0_16px_35px_-28px_rgba(20,36,86,.45)] sm:px-6 lg:grid-cols-[1fr_1fr_1fr_minmax(280px,1.05fr)] lg:gap-0 lg:px-5 lg:py-6">
          {menu.columns.map((column, index) => {
            const HeadingIcon = [School, UsersRound, Handshake][index];
            return (
              <section
                key={column.title}
                className="min-w-0 border-b border-orange-100 pb-4 lg:border-b-0 lg:border-r lg:px-4 lg:pb-0"
              >
                <h3 className="mb-3 flex items-center gap-2 border-b border-orange-100 pb-3 text-sm font-extrabold uppercase tracking-wide text-orange-700">
                  {HeadingIcon && <HeadingIcon size={23} aria-hidden="true" />}
                  {column.title}
                </h3>
                <ul className="m-0 grid list-none gap-1 p-0">
                  {column.links.map((item) => {
                    const active = isActivePath(pathname, item.href);
                    const Icon = item.icon ? icons[item.icon] : Building2;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onNavigate}
                          aria-current={active ? "page" : undefined}
                          className={`group flex min-h-[68px] items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600 ${active ? "bg-orange-50 text-orange-800" : "text-[#142456]"}`}
                        >
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#e85a00]">
                            <Icon size={22} aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-bold leading-5">
                              {item.label}
                            </span>
                            <span className="block text-xs leading-4 text-slate-600">
                              {item.description}
                            </span>
                          </span>
                          {active && (
                            <span className="sr-only">Current page</span>
                          )}
                          <ArrowRight
                            size={17}
                            aria-hidden="true"
                            className="shrink-0 text-[#e85a00] transition group-hover:translate-x-1"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
          <div className="flex min-w-0 items-center lg:px-4">
            {open && <PromoCard kind={menu.promotion} data={promotionData} />}
          </div>
        </div>
      ) : menu.promotion === "academics" ? (
        <div className="relative mx-auto grid max-w-[1520px] gap-4 overflow-hidden rounded-2xl border border-orange-300 bg-white px-4 py-6 shadow-[0_16px_35px_-28px_rgba(20,36,86,.55)] sm:px-6 lg:grid-cols-4 lg:gap-0 lg:px-5 lg:py-7">
          {menu.columns.map((column, index) => {
            const HeadingIcon = [BookOpen, CalendarDays, UsersRound][index];
            return (
              <section
                key={column.title}
                className="relative z-10 min-w-0 border-b border-orange-100 pb-4 lg:border-b-0 lg:border-r lg:px-4 lg:pb-0"
              >
                <h3 className="mb-3 flex items-center gap-2 border-b border-orange-100 pb-3 text-xs font-extrabold uppercase tracking-wide text-orange-700 sm:text-sm">
                  {HeadingIcon && <HeadingIcon size={22} aria-hidden="true" />}
                  {column.title}
                </h3>
                <ul className="m-0 grid list-none gap-1 p-0">
                  {column.links.map((item) => {
                    const active = isActivePath(pathname, item.href);
                    const Icon = item.icon ? icons[item.icon] : BookOpen;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onNavigate}
                          aria-current={active ? "page" : undefined}
                          className={`group flex min-h-[66px] items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600 ${active ? "bg-orange-50 text-orange-800" : "text-[#142456]"}`}
                        >
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#e85a00]">
                            <Icon size={22} aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-bold leading-5">
                              {item.label}
                            </span>
                            <span className="block text-xs leading-4 text-slate-600">
                              {item.description}
                            </span>
                          </span>
                          {active && (
                            <span className="sr-only">Current page</span>
                          )}
                          <ArrowRight
                            size={17}
                            aria-hidden="true"
                            className="shrink-0 text-[#e85a00] transition group-hover:translate-x-1"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
          <div className="relative z-10 flex min-w-0 items-center lg:px-4">
            {open && <PromoCard kind={menu.promotion} data={promotionData} />}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-14 -left-5 h-24 w-64 rotate-[-8deg] rounded-[50%] bg-orange-200/60"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 right-0 h-32 w-[40%] rounded-[50%] bg-orange-100/80"
          />
        </div>
      ) : menu.promotion === "notice" ? (
        <div className="relative mx-auto grid max-w-[1520px] gap-5 overflow-hidden rounded-2xl border border-orange-300 bg-white px-5 py-6 shadow-[0_16px_35px_-28px_rgba(20,36,86,.55)] sm:px-7 lg:grid-cols-[.78fr_2fr_1.12fr] lg:gap-7 lg:px-8 lg:py-7">
          <aside className="relative z-10 flex flex-col items-start justify-center border-b border-orange-100 pb-5 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-7">
            <div className="relative mb-4 flex h-24 w-28 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
              <ClipboardList size={68} strokeWidth={1.6} aria-hidden="true" />
              <span className="absolute right-1 top-1 flex h-10 w-10 items-center justify-center rounded-full bg-[#ed570b] text-white shadow-md">
                <Bell size={21} aria-hidden="true" />
              </span>
            </div>
            <h3 className="m-0 max-w-[250px] text-2xl font-extrabold leading-tight text-[#142456] sm:text-3xl">
              Notices &amp; Resources
            </h3>
            <span
              aria-hidden="true"
              className="my-3 h-1.5 w-16 rounded-full bg-[#ed570b]"
            />
            <p className="m-0 max-w-[270px] text-sm leading-6 text-slate-600 sm:text-base">
              Stay updated with the latest notices, circulars and important
              resources from the school.
            </p>
          </aside>
          <div className="relative z-10 min-w-0 lg:border-r lg:border-orange-100 lg:pr-7">
            {menu.columns.map((column) => (
              <section key={column.title} className="min-w-0">
                <h3 className="mb-3 border-b border-orange-200 pb-2 text-sm font-extrabold uppercase tracking-[.1em] text-orange-700">
                  {column.title}
                </h3>
                <ul className="m-0 grid list-none gap-1 p-0">
                  {column.links.map((item) => {
                    const active = isActivePath(pathname, item.href);
                    const Icon = item.icon ? icons[item.icon] : FileText;
                    return (
                      <li
                        key={item.href}
                        className="border-b border-slate-100 last:border-0"
                      >
                        <Link
                          href={item.href}
                          onClick={onNavigate}
                          aria-current={active ? "page" : undefined}
                          className={`group flex min-h-[68px] items-center gap-4 rounded-xl px-2 py-2 transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600 ${active ? "bg-orange-50 text-orange-800" : "text-[#142456]"}`}
                        >
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#e85a00]">
                            <Icon size={23} aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-bold leading-5 sm:text-base">
                              {item.label}
                            </span>
                            <span className="block text-xs leading-5 text-slate-600 sm:text-sm">
                              {item.description}
                            </span>
                          </span>
                          {active && (
                            <span className="sr-only">Current page</span>
                          )}
                          <ArrowRight
                            size={19}
                            aria-hidden="true"
                            className="shrink-0 text-[#e85a00] transition group-hover:translate-x-1"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
          <div className="relative z-10 flex items-center">
            {open && <PromoCard kind={menu.promotion} data={promotionData} />}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 -left-8 h-24 w-64 rotate-[-8deg] rounded-[50%] bg-orange-200/60"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 right-[-2%] h-32 w-[40%] rounded-[50%] bg-orange-100/80"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 right-[14%] h-28 w-[24%] rounded-[50%] bg-orange-200/45"
          />
        </div>
      ) : (
        <div className="mx-auto grid max-w-[1520px] gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(250px,320px)] lg:gap-7 lg:px-8 lg:py-6">
          <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {menu.columns.map((column) => (
              <section key={column.title} className="min-w-0">
                <h3 className="mb-2 border-b border-orange-100 pb-2 text-xs font-extrabold uppercase tracking-[.14em] text-orange-700">
                  {column.title}
                </h3>
                <ul className="m-0 grid list-none gap-1 p-0">
                  {column.links.map((item) => {
                    const active = isActivePath(pathname, item.href);
                    const Icon = item.icon ? icons[item.icon] : null;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onNavigate}
                          aria-current={active ? "page" : undefined}
                          className={`group flex min-h-12 items-start gap-3 rounded-xl px-3 py-2.5 transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-orange-600 ${active ? "bg-orange-50 text-orange-800" : "text-[#142456]"}`}
                        >
                          {Icon && (
                            <Icon
                              size={17}
                              aria-hidden="true"
                              className="mt-0.5 shrink-0 text-orange-600"
                            />
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-bold leading-5">
                              {item.label}
                            </span>
                            <span className="block truncate text-xs leading-4 text-slate-500">
                              {item.description}
                            </span>
                          </span>
                          {active && (
                            <span className="sr-only">Current page</span>
                          )}
                          <ArrowRight
                            size={14}
                            aria-hidden="true"
                            className="mt-1 shrink-0 text-orange-400 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
          {open && <PromoCard kind={menu.promotion} data={promotionData} />}
        </div>
      )}
    </section>
  );
}
