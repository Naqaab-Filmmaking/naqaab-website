/**
 * Each page fades in, also when it comes back on screen with Back. A CSS animation of opacity alone:
 * it needs no script, and a transform or filter here would move the fixed bars inside the page.
 */
export function PageFlow({ children }: { children: React.ReactNode }) {
  return <div className="fade-in">{children}</div>;
}
