import LandingPage from "@/components/landing";
import { SponsorsSection } from "@/components/landing_ui/SponsorsSection";
import { AnnouncementBar } from "@/components/ui/announcement-bar";

const announcements = [
  "NEW: Github Wrapped 2026 is here",
  "Your year. Your code. Your Wrapped.",
  "Get yours now →",
];

export default function HomePage() {
  return (
    <>
      <AnnouncementBar announcements={announcements} href="/wrap/#wrap-username" />
      <LandingPage sponsors={<SponsorsSection />} />
    </>
  );
}

