import type { Metadata, Viewport } from "next"
import { WrapPageClient } from "./wrap-page-client"

type Props = {
  params: Promise<{ username: string }>
  searchParams: Promise<{ card?: string | string[]; summary?: string | string[] }>
}

export const viewport: Viewport = { viewportFit: "cover" }

const baseUrl = "https://githubrapped.vercel.app";

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { username } = await params;

  const decodedUsername = decodeURIComponent(username);

  const title = `${decodedUsername}'s GitHub Wrapped — Year in Review`;

  const description = `Explore ${decodedUsername}'s GitHub Wrapped, including contributions, repositories, commits, programming languages, and developer activity.`;

  const pageUrl = `${baseUrl}/wrap/${encodeURIComponent(decodedUsername)}`;
  const imageAlt = `${decodedUsername}'s GitHub Wrapped with yearly commits, Git Money, and coding highlights`;

  return {
    title,
    description,

    alternates: {
      canonical: pageUrl,
    },

    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: "GitHub Wrapped",
      type: "profile",
      username: decodedUsername,
      images: [{ url: `${pageUrl}/opengraph-image?v=2`, width: 1200, height: 630, type: "image/png", alt: imageAlt }],
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: `${pageUrl}/twitter-image?v=2`, width: 1200, height: 600, type: "image/png", alt: imageAlt }],
    },
  };
}


export default async function WrapPage({ params, searchParams }: Props) {
  const [{ username }, { card, summary }] = await Promise.all([params, searchParams])

  return <WrapPageClient username={username} initialCard={typeof card === "string" ? card : "1"} summaryVariant={summary === "minimal" ? "minimal" : "profile"} />
}
