import type { Metadata } from "next";
import { createServerCaller } from "@/lib/trpc/server";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;

  try {
    const caller = await createServerCaller();
    const user = await caller.user.getPublicProfile({ userId: id });

    if (!user) {
      return { title: "User Not Found | Do Kitu" };
    }

    const headline = user.freelancerProfile?.headline;
    const description = headline
      ? `${user.fullName} — ${headline}`
      : user.bio?.slice(0, 160) ?? `${user.fullName} on Do Kitu`;

    return {
      title: `${user.fullName} | Do Kitu`,
      description,
      openGraph: {
        title: user.fullName,
        description,
        type: "profile",
        siteName: "Do Kitu",
        ...(user.avatarUrl && {
          images: [{ url: user.avatarUrl, width: 200, height: 200 }],
        }),
      },
      twitter: {
        card: "summary",
        title: user.fullName,
        description,
        ...(user.avatarUrl && { images: [user.avatarUrl] }),
      },
    };
  } catch {
    return { title: "Profile | Do Kitu" };
  }
}

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
