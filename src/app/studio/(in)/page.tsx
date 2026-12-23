import { PageEditor } from "@/components/studio/PageEditor";
import { requireStudio } from "@/lib/studio/auth";

export const instant = false;

export default async function StudioHome() {
  await requireStudio();
  return <PageEditor />;
}
