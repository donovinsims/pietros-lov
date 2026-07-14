import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";


function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--ios-bg)] px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-[var(--ios-label)]">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-[var(--ios-label)]">Page not found</h2>
        <p className="mt-2 text-sm text-[var(--ios-label-secondary)]">
          This screen doesn't exist.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-[var(--ios-accent)] px-5 py-2.5 text-[15px] font-semibold text-white"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--ios-bg)] px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--ios-label)]">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-[var(--ios-label-secondary)]">
          Something went wrong. Try again.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-full bg-[var(--ios-accent)] px-5 py-2.5 text-[15px] font-semibold text-white"
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0, viewport-fit=cover, maximum-scale=1.0, user-scalable=no" },
      { name: "theme-color", content: "#F2F2F7", media: "(prefers-color-scheme: light)" },
      { name: "theme-color", content: "#000000", media: "(prefers-color-scheme: dark)" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { title: "Pietro's Pizzeria — Order Online" },
      { name: "description", content: "Pizza, Broaster chicken, Italian dinners, sandwiches and more from Pietro's Pizzeria in Roscoe, IL." },
      { name: "author", content: "Pietro's Pizzeria" },
      { property: "og:title", content: "Pietro's Pizzeria — Order Online" },
      { property: "og:description", content: "Pizza, Broaster chicken, Italian dinners, sandwiches and more from Pietro's Pizzeria in Roscoe, IL." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Pietro's Pizzeria — Order Online" },
      { name: "twitter:description", content: "Pizza, Broaster chicken, Italian dinners, sandwiches and more from Pietro's Pizzeria in Roscoe, IL." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/3e1bf53f-6fed-4563-93ed-6a3acb05c7b9/id-preview-1c2641ac--3e919828-abf9-4672-92b3-f284021c9a9c.lovable.app-1783991475899.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/3e1bf53f-6fed-4563-93ed-6a3acb05c7b9/id-preview-1c2641ac--3e919828-abf9-4672-92b3-f284021c9a9c.lovable.app-1783991475899.png" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/icon-192.png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="bg-[var(--ios-bg-elevated)] text-[var(--ios-label)] antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <QueryClientProvider client={queryClient}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pathname}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
        >
          <Outlet />
        </motion.div>
      </AnimatePresence>
    </QueryClientProvider>
  );
}
