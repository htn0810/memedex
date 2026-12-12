import { notFound } from "next/navigation";

/**
 * Static state galleries for UI built with the meme-ui-design skill.
 * Dev only: every route in this group is a 404 in production builds.
 */
export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  return children;
}
