import { activeAnnouncement, staticAnnouncement, type Announcement } from "@/content/announcements";
import { getMember } from "@/lib/auth";
import { getAnnouncements, getHomeSections } from "@/lib/cms";
import type { Role } from "@/lib/sections";
import { AnnouncementBar } from "./AnnouncementBar";
import { MobileTabBar } from "./MobileTabBar";
import { SideRail } from "./SideRail";
import { TopBar, type TopBarMember } from "./TopBar";

async function ChromeView({ role, member, announcement }: { role: Role; member: TopBarMember; announcement?: Announcement }) {
  return (
    <>
      <AnnouncementBar announcement={announcement} />
      <TopBar member={member} />
      <SideRail sections={await getHomeSections(role)} />
      <MobileTabBar role={role} />
    </>
  );
}

/** Static guest chrome: ships in the prerendered shell. */
export async function GuestChrome() {
  return <ChromeView role="guest" member={null} announcement={staticAnnouncement("guest", await getAnnouncements())} />;
}

/** Reads the session at request time and swaps in the member chrome. */
export async function SessionChrome() {
  const member = await getMember(); // request-time (cookies + connection), so dates below are safe
  const role: Role = member ? "member" : "guest";
  return (
    <ChromeView
      role={role}
      member={member ? { name: member.name, role: member.role } : null}
      announcement={activeAnnouncement(role, new Date(), await getAnnouncements())}
    />
  );
}
