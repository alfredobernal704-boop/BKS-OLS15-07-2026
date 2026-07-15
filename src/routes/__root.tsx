import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  Link,
  ClientOnly,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { BottomNav } from "@/components/shell/BottomNav";
import { BottomSheet } from "@/components/shell/BottomSheet";
import { Tutorial, shouldShowTutorial } from "@/components/tutorial/Tutorial";
import { CommandPalette, useCommandPalette } from "@/components/cmdk/CommandPalette";
import { AlertBanner } from "@/components/ui/AlertBanner";
import { Toaster } from "@/components/ui/sonner";
import { useAuth } from "@/lib/bk/auth";
import { loadSoundPrefs } from "@/lib/bk/sound";
import { startQuakeWatcher } from "@/lib/bk/quake-watcher";
import lion from "@/assets/bastion-kern-lion.jpg.asset.json";
import "@/lib/bk/i18n";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Signal lost</h2>
        <p className="mt-2 text-sm text-white/60">
          The intelligence stream you're looking for isn't reachable.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-bk-gold px-4 py-2 text-sm font-medium text-black transition-colors hover:opacity-90"
          >
            Return to Mission Control
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight">
          This surface didn't load
        </h1>
        <p className="mt-2 text-sm text-white/60">
          Something interrupted the intelligence feed. Try again or return home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-full bg-bk-gold px-4 py-2 text-sm font-medium text-black transition-colors hover:opacity-90"
          >
            Retry
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium"
          >
            Home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    head: () => ({
      meta: [
        { charSet: "utf-8" },
        {
          name: "viewport",
          content:
            "width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=1",
        },
        { title: "BASTION-KERN™ — Global Intelligence Platform" },
        {
          name: "description",
          content:
            "Real-time global situational awareness. Live earthquakes, storms, satellites, verified news and local intelligence — one dashboard, total awareness.",
        },
        { name: "author", content: "OFFENTLOGSPOT™" },
        { name: "theme-color", content: "#05080f" },
        {
          property: "og:title",
          content: "BASTION-KERN™ — Global Intelligence Platform",
        },
        {
          property: "og:description",
          content:
            "One planet. One dashboard. Total awareness.",
        },
        { property: "og:type", content: "website" },
        { property: "og:image", content: lion.url },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:image", content: lion.url },
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "icon", href: lion.url, type: "image/jpeg" },
        { rel: "apple-touch-icon", href: lion.url },
        {
          rel: "preconnect",
          href: "https://basemaps.cartocdn.com",
          crossOrigin: "anonymous",
        },
        {
          rel: "preconnect",
          href: "https://earthquake.usgs.gov",
          crossOrigin: "anonymous",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap",
        },
      ],
    }),
    shellComponent: RootShell,
    component: RootComponent,
    notFoundComponent: NotFoundComponent,
    errorComponent: ErrorComponent,
  }
);

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const initAuth = useAuth((s) => s.init);
  const [tutOpen, setTutOpen] = useState(false);
  const cmd = useCommandPalette();

  const hideChrome =
    pathname.startsWith("/auth/") ||
    pathname.startsWith("/membership_/checkout");
  const showSheet = !hideChrome && pathname !== "/offline" && pathname !== "/sos";

  useEffect(() => {
    initAuth();
    loadSoundPrefs();
    startQuakeWatcher();
    if (shouldShowTutorial()) {
      const t = setTimeout(() => setTutOpen(true), 700);
      return () => clearTimeout(t);
    }
    const on = () => setTutOpen(true);
    window.addEventListener("bk:tutorial-open", on);
    return () => window.removeEventListener("bk:tutorial-open", on);
  }, [initAuth]);

  return (
    <QueryClientProvider client={queryClient}>
      <div className={`min-h-screen relative ${hideChrome ? "" : "pb-[110px]"}`}>
        <Outlet />
      </div>
      <ClientOnly fallback={null}>
        <AlertBanner />
        {showSheet && <BottomSheet />}
      </ClientOnly>
      {!hideChrome && <BottomNav />}
      <ClientOnly fallback={null}>
        <Tutorial open={tutOpen} onClose={() => setTutOpen(false)} />
        <CommandPalette open={cmd.open} onClose={() => cmd.setOpen(false)} />
        <Toaster position="top-center" theme="dark" richColors closeButton />
      </ClientOnly>
    </QueryClientProvider>
  );
}
