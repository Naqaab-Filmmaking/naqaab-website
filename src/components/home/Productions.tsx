import { ArrowRight } from "lucide-react";
import { FilmRow } from "@/components/films/FilmRow";
import { SplashLink } from "@/components/motion/Splash";
import { bestOfNaqaab, type Film } from "@/content/films";
import { Section, SectionHeading, type Tone } from "./Section";
import { T } from "@/components/T";

/** Our Productions: proof first, right after the hero. Mannpasand now lives in the hero carousel (v1.7). */
export function Productions({ tone, films }: { tone: Tone; films: Film[]; compact?: boolean }) {
  return (
    <Section id="productions" tone={tone}>
      <div className="gutter">
        <SectionHeading
          tone={tone}
          eyebrow="Our productions"
          title="Made by Naqaab."
          sub="Short films from our crews, free to watch, start to finish."
          aside={
            <SplashLink href="/movies" className="group inline-flex items-center gap-2 font-semibold text-gold">
              <T>See all films</T> <ArrowRight size={18} className="nudge" />
            </SplashLink>
          }
        />
      </div>
      <div className="gutter-left">
        <FilmRow title="Best of Naqaab" films={bestOfNaqaab(films)} size="lg" />
      </div>
    </Section>
  );
}
