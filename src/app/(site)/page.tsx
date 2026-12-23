import { Suspense } from "react";
import { HomeForSession, HomeView } from "@/components/home/HomeView";

/** Guests get the prerendered guest flow instantly; members' flow streams in after the session check. */
export default function HomePage() {
  return (
    <Suspense fallback={<HomeView role="guest" />}>
      <HomeForSession />
    </Suspense>
  );
}
