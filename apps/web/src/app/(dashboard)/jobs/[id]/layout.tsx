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
    const job = await caller.job.getById({ id });

    if (!job) {
      return { title: "Job Not Found | Do Kitu" };
    }

    const budget = `${formatKES(job.budgetMin)} – ${formatKES(job.budgetMax)}`;
    const description = job.description?.slice(0, 160) ?? "";

    return {
      title: `${job.title} | Do Kitu`,
      description: `Budget: ${budget} — ${description}`,
      openGraph: {
        title: job.title,
        description: `Budget: ${budget} — ${description}`,
        type: "website",
        siteName: "Do Kitu",
      },
      twitter: {
        card: "summary",
        title: job.title,
        description: `Budget: ${budget} — ${description}`,
      },
    };
  } catch {
    return { title: "Job | Do Kitu" };
  }
}

export default function JobLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
