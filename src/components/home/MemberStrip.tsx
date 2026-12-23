import { ArrowRight, BellRing, CalendarClock, Ticket } from "lucide-react";
import Link from "next/link";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import type { MemberNotice } from "@/content/member";
import { T } from "@/components/T";

/** Functional strip under the member hero (PRD Changes v1.1, F8). */
export function MemberStrip({ notices: memberNotices, next: nextActivity }: { notices: MemberNotice[]; next?: MemberNotice }) {
  return (
    <section aria-label="Your club" className="gutter pb-10 pt-6">
      <Stagger className="grid gap-4 md:grid-cols-3">
        <StaggerItem>
          <Card icon={<BellRing size={18} />} title="Announcements">
            {memberNotices.length ? (
              <ul className="space-y-3">
                {memberNotices.map((n) => (
                  <li key={n.id} data-edit={`notice/${n.id}`}>
                    <Link href={n.href ?? "#"} className="group block">
                      <p className="font-semibold group-hover:text-gold">{n.title}</p>
                      <p className="text-sm text-ink-400">{n.detail}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty><T>No announcements right now.</T></Empty>
            )}
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card icon={<CalendarClock size={18} />} title="Next club activity">
            {nextActivity ? (
              <div data-edit={`notice/${nextActivity.id}`}>
                <p className="font-semibold">{nextActivity.title}</p>
                <p className="text-sm text-ink-400">{nextActivity.detail}</p>
              </div>
            ) : (
              <Empty><T>Nothing scheduled yet. GBMs and meetings show up here.</T></Empty>
            )}
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card icon={<Ticket size={18} />} title="My registrations">
            <Empty><T>You haven’t registered for an event yet.</T></Empty>
            <Link href="/events" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-gold">
              <T>See all events</T> <ArrowRight size={15} className="nudge" />
            </Link>
          </Card>
        </StaggerItem>
      </Stagger>
    </section>
  );
}

function Card({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="h-full rounded-2xl border border-white/8 bg-ink-850/90 p-6 backdrop-blur-xl">
      <p className="eyebrow mb-4 flex items-center gap-2 text-gold">
        {icon} <T>{title}</T>
      </p>
      {children}
    </div>
  );
}

const Empty = ({ children }: { children: React.ReactNode }) => <p className="text-sm text-ink-400">{children}</p>;
