import { HomePageClient } from "@/features/landing/components/home-page-client";

/**
 * Home Page (Figma section 611:8382).
 * Renders `[GUEST] Landing` when logged out and `[USER] Home` (Schedule, Lost & Found, Contact, Sponsors) when logged in.
 */
export default function Home() {
  return <HomePageClient />;
}
