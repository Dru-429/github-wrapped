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
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}


export default async function WrapPage({ params, searchParams }: Props) {
  const [{ username }, { card, summary }] = await Promise.all([params, searchParams])

  return <WrapPageClient username={username} initialCard={typeof card === "string" ? card : "1"} summaryVariant={summary === "minimal" ? "minimal" : "profile"} />
}
