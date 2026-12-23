import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { YouTubePlayer } from "@/components/films/YouTubePlayer";
import { Reveal } from "@/components/motion/Reveal";
import { getPages } from "@/lib/cms";

export const instant = false; // which pages exist is only known from the Studio

type Props = PageProps<"/p/[slug]">;
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return (await getPages()).find((p) => p.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await find(params);
  if (!page) return { title: "Page not found" };
  return { title: page.title, description: page.intro };
}

/** A page built in the Studio from blocks. */
export default async function ExtraPage({ params }: Props) {
  const page = await find(params);
  if (!page) notFound();
  return (
    <main data-edit={`page/${page.slug}`} className="gutter pb-28 pt-10 md:pt-16">
      <Reveal>
        <h1 className="headline">{page.title}</h1>
        {page.intro && <p className="mt-6 max-w-2xl text-xl leading-relaxed text-ink-300">{page.intro}</p>}
      </Reveal>
      <div className="mt-14 max-w-3xl space-y-14">
        {page.blocks?.map((b, i) => (
          <Reveal key={i} className="space-y-5">
            {b.heading && <h2 className="text-3xl font-extrabold tracking-tight">{b.heading}</h2>}
            {b.text && <p className="whitespace-pre-line text-lg leading-relaxed text-paper/85">{b.text}</p>}
            {b.image && (
              <div className="relative aspect-video overflow-hidden rounded-2xl">
                <Image src={b.image} alt={b.alt ?? ""} fill sizes="(max-width: 768px) 100vw, 768px" className="object-cover" />
              </div>
            )}
            {b.youtubeId && <YouTubePlayer youtubeId={b.youtubeId} title={b.heading ?? page.title} />}
            {b.button && b.href && (
              <Link href={b.href} className="press inline-flex rounded-xl bg-paper px-6 py-3.5 font-bold text-ink-950 hover:bg-white">
                {b.button}
              </Link>
            )}
          </Reveal>
        ))}
      </div>
    </main>
  );
}
