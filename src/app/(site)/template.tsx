import { PageFlow } from "@/components/motion/PageFlow";

/** Re-mounts on every navigation, so each page gets its entrance (v1.8). */
export default function Template({ children }: { children: React.ReactNode }) {
  return <PageFlow>{children}</PageFlow>;
}
