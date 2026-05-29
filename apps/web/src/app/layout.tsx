import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "@do-kitu/ui/globals.css";
import { TRPCProvider } from "@/lib/trpc/client";
import { ServiceWorkerRegistration } from "@/components/service-worker-registration";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Do Kitu — Kenya's Freelance Marketplace",
    template: "%s | Do Kitu",
  },
  description:
    "Find and hire talented freelancers in Kenya. Post jobs, offer services, and grow your business with M-Pesa payments.",
  manifest: "/manifest.json",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://dokitu.co.ke"),
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Do Kitu",
  },
  openGraph: {
    type: "website",
    locale: "en_KE",
    siteName: "Do Kitu",
    title: "Do Kitu — Kenya's Freelance Marketplace",
    description:
      "Find and hire talented freelancers in Kenya. Post jobs, offer services, and grow your business with M-Pesa payments.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Do Kitu — Kenya's Freelance Marketplace",
    description:
      "Find and hire talented freelancers in Kenya. Post jobs, offer services, and grow your business with M-Pesa payments.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#16a34a",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
      </head>
      <body className={inter.className}>
        <TRPCProvider>
          <div className="flex min-h-dvh flex-col">{children}</div>
        </TRPCProvider>
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
