import { ArrowLeft, Clock, Languages, Tag, Users } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EventCard } from "@/components/events/EventCard";
import { RegisterPanel } from "@/components/events/RegisterPanel";
import { PosterCard } from "@/components/films/PosterCard";
import { ScrollRow } from "@/components/ui/ScrollRow";
import { Reveal } from "@/components/motion/Reveal";
import { isExpired } from "@/content/events";
import { getFilm } from "@/content/films";
import { getEvent, getEvents, getFilms } from "@/lib/cms";
import { cn } from "@/lib/cn";
import { T } from "@/components/T";

export async function generateStaticParams() {
  return (await getEvents()).map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const e = await getEvent((await params).slug);
  if (!e) return {};
  return { title: e.title, description: e.summary, openGraph: { images: [e.image] } };
}

export default function EventPage({ params }: PageProps<"/events/[slug]">) {
  return (
    <Suspense fallback={<div className="gutter mt-10"><div className="aspect-[16/7] animate-pulse rounded-2xl bg-ink-850" /></div>}>
      <EventDetail params={params} />
    </Suspense>
  );
}

async function EventDetail({ params }: { params: PageProps<"/events/[slug]">["params"] }) {
  const e = await getEvent((await params).slug);
  if (!e) notFound();
  const [events, allFilms] = await Promise.all([getEvents(), getFilms()]);
  const expired = isExpired(e);
  const films = (e.films ?? []).map((s) => getFilm(s, allFilms)).filter((f): f is NonNullable<typeof f> => !!f);
  const more = events.filter((x) => x.slug !== e.slug).slice(0, 4);
  const tags = [
    { Icon: Tag, v: e.category },
    e.language && { Icon: Languages, v: e.language },
    e.duration && { Icon: Clock, v: e.duration },
    e.eligibility && { Icon: Users, v: e.eligibility },
  ].filter(Boolean) as { Icon: typeof Tag; v: string }[];

  return (
    <main data-edit={`event/${e.slug}`} className="gutter pb-44 pt-6 lg:pb-28">
      <Link href="/events" className="group mb-6 inline-flex items-center gap-2 text-sm font-semibold text-ink-300 hover:text-paper">
        <ArrowLeft size={16} className="nudge nudge-back" /> <T>All events</T>
      </Link>

      <h1 className="type-wide text-[clamp(1.9rem,1.2rem+2.6vw,3.2rem)] font-black leading-[1.05] tracking-tight">{e.title}</h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-12">
          <Reveal>
            <div className="relative aspect-[16/9] overflow-hidden rounded-2xl ring-1 ring-white/10">
              <Image src={e.image} alt="" fill priority sizes="(max-width:1024px) 100vw, 65vw" className={cn("object-cover", expired && "grayscale")} />
              {expired && (
                <span className="absolute left-4 top-4 rounded-md bg-alert-ink px-3 py-1.5 text-xs font-black uppercase tracking-wider text-white"><T>Expired</T></span>
              )}
            </div>
          </Reveal>

          <ul className="flex flex-wrap gap-2">
            {tags.map(({ Icon, v }) => (
              <li key={v} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-ink-850 px-3 py-1.5 text-sm text-ink-300">
                <Icon size={15} className="text-ink-400" /> {v}
              </li>
            ))}
          </ul>

          <Reveal>
            <h2 className="mb-4 text-2xl font-extrabold"><T>About the event</T></h2>
            <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-ink-300">
              <p className="text-paper">{e.summary}</p>
              {e.about.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </Reveal>

          {e.highlights && (
            <Reveal>
              <h2 className="mb-4 text-2xl font-extrabold"><T>Highlights</T></h2>
              <ul className="grid gap-3 sm:grid-cols-3">
                {e.highlights.map((h) => (
                  <li key={h.title} className="rounded-2xl bg-ink-850 p-5 ring-1 ring-white/8">
                    <p className="text-lg font-black text-gold">{h.title}</p>
                    <p className="mt-1 text-sm text-ink-400">{h.detail}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          {e.thingsToKnow && (
            <Reveal>
              <h2 className="mb-4 text-2xl font-extrabold"><T>Things to know</T></h2>
              <ul className="max-w-2xl list-disc space-y-2 pl-5 text-ink-300 marker:text-gold">
                {e.thingsToKnow.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </Reveal>
          )}

          {films.length > 0 && (
            <Reveal>
              <h2 className="mb-4 text-2xl font-extrabold"><T>{expired ? "Films from this event" : "Films from the last edition"}</T></h2>
              <ScrollRow>
                {films.map((f) => (
                  <PosterCard key={f.slug} film={f} />
                ))}
              </ScrollRow>
            </Reveal>
          )}

          {e.faq && (
            <Reveal>
              <h2 className="mb-4 text-2xl font-extrabold"><T>FAQs</T></h2>
              <div className="max-w-2xl divide-y divide-white/8 rounded-2xl border border-white/8">
                {e.faq.map((f) => (
                  <details key={f.q} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
                    <summary className="flex cursor-pointer items-center justify-between gap-4 font-bold">
                      {f.q}
                      <span className="text-gold transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-3 text-ink-300">{f.a}</p>
                  </details>
                ))}
              </div>
            </Reveal>
          )}
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <RegisterPanel event={e} />
        </aside>
      </div>

      {more.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-6 text-2xl font-extrabold"><T>More events</T></h2>
          <div className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 xl:grid-cols-5">
            {more.map((x) => (
              <EventCard key={x.slug} event={x} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
