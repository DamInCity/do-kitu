import type { Metadata } from "next";
import { createServerCaller } from "@/lib/trpc/server";
import { formatKES } from "@do-kitu/ui/lib/utils";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;

  try {
    const caller = await createServerCaller();
    const listing = await caller.listing.getById({ id });

    if (!listing) {
      return { title: "Service Not Found | Do Kitu" };
    }

    const price = formatKES(listing.price);
    const description = listing.description?.slice(0, 160) ?? "";

    return {
      title: `${listing.title} | Do Kitu`,
      description: `${price} — ${description}`,
      openGraph: {
        title: listing.title,
        description: `${price} — ${description}`,
        type: "website",
        siteName: "Do Kitu",
        ...(listing.images?.[0] && {
          images: [{ url: listing.images[0], width: 1200, height: 630 }],
        }),
      },
      twitter: {
        card: "summary_large_image",
        title: listing.title,
        description: `${price} — ${description}`,
        ...(listing.images?.[0] && { images: [listing.images[0]] }),
      },
    };
  } catch {
    return { title: "Service | Do Kitu" };
  }
}

export default function ServiceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
