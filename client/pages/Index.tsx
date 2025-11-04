import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { addToCart } from "@/lib/cart";
import type { ProductsResponse } from "@shared/api";

export default function Index() {
  const { data, refetch, isFetching } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const res = await fetch("/api/products?v=2", { cache: "no-store" });
      const json = (await res.json()) as ProductsResponse;
      return json.products;
    },
  });

  useEffect(() => {
    const onOnline = () => refetch();
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [refetch]);

  return (
    <div>
      <section className="relative overflow-hidden border-b">
        <div className="container grid md:grid-cols-2 items-center gap-10 py-16">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs mb-4 bg-primary/5">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
              <span>
                BUILD A PWA FOR AN E-COMMERCE PLATFORM THAT WORKS OFFLINE AND
                SUPPORTS PUSH NOTIFICATIONS.
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
              Shop anywhere. Even offline.
            </h1>
            <p className="mt-4 text-muted-foreground max-w-prose">
              NovaShop is a fast, installable Progressive Web App. Browse
              products, add to cart, and keep shopping even without internet.
              Push notifications keep you in the loop.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href="#catalog"
                className="px-5 py-2.5 rounded-md bg-violet-600 text-white hover:bg-violet-700"
              >
                Browse catalog
              </a>
              <button
                onClick={() => {
                  navigator.serviceWorker?.ready.then((r) =>
                    r.active?.postMessage({
                      type: "LOCAL_NOTIFY",
                      payload: {
                        title: "NovaShop",
                        body: "Welcome! Enjoy fast, offline shopping.",
                      },
                    }),
                  );
                }}
                className="px-5 py-2.5 rounded-md border hover:bg-primary/5"
              >
                Test notification
              </button>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              FOCUS AREAS: SERVICE WORKERS, CACHE API, AND RESPONSIVE DESIGN.
            </p>
          </div>
          <div className="relative">
            <div className="aspect-[4/3] w-full rounded-2xl border bg-gradient-to-br from-violet-600/30 via-indigo-500/20 to-transparent grid place-items-center">
              <div className="text-center p-8">
                <p className="text-6xl">🛍️</p>
                <p className="mt-2 font-medium">
                  Installable PWA • Offline-first • Push capable
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="catalog" className="container py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Trending products</h2>
          {isFetching && (
            <span className="text-xs text-muted-foreground">Refreshing…</span>
          )}
        </div>
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {(data || []).map((p) => (
            <article
              key={p.id}
              className="group border rounded-xl overflow-hidden bg-card"
            >
              <img
                src={p.image}
                alt={p.name}
                className="h-52 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                loading="lazy"
                onError={(e) => {
                  const t = e.currentTarget as HTMLImageElement;
                  if ((t as any).dataset.fallback !== "1") {
                    t.src = "/placeholder.svg";
                    (t as any).dataset.fallback = "1";
                  }
                }}
              />
              <div className="p-4">
                <h3 className="font-semibold">{p.name}</h3>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-violet-600 font-semibold">
                    ${p.price.toFixed(2)}
                  </span>
                  <button
                    onClick={() => {
                      addToCart(p);
                      window.dispatchEvent(new Event("cart:updated"));
                    }}
                    className="px-3 py-1.5 rounded-md border hover:bg-primary/5"
                  >
                    Add to cart
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
