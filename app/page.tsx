import LandingPage from "@/components/landing";
import { AnnouncementBar } from "@/components/ui/announcement-bar";

const announcements = [
  "NEW: GitHub Wrapped 2026",
  "Spotify-like Wrapped for your code",
  "Your Year. Your Code. Your Wrapped.",
  "Generate. Share. Flex.",
];

export default function HomePage() {
  return (
    <>
      <AnnouncementBar announcements={announcements} />
      <LandingPage />
    </>
  );
}

