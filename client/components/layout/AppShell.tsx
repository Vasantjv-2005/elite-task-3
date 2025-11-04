import { PropsWithChildren, useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useOnline } from "@/hooks/use-online";
import { getCount } from "@/lib/cart";
import { toast } from "sonner";

export default function AppShell({ children }: PropsWithChildren) {
  const online = useOnline();
  const { pathname } = useLocation();
  const [cartCount, setCartCount] = useState(0);
  const [supportsSW, setSupportsSW] = useState(false);
  const [notifPerm, setNotifPerm] = useState<NotificationPermission>(
    Notification.permission,
  );

  useEffect(() => {
    setCartCount(getCount());
    setSupportsSW("serviceWorker" in navigator);
  }, [pathname]);

  useEffect(() => {
    const onCart = () => setCartCount(getCount());
    window.addEventListener("cart:updated", onCart as EventListener);
    window.addEventListener("storage", onCart);
    document.addEventListener("visibilitychange", onCart);
    return () => {
      window.removeEventListener("cart:updated", onCart as EventListener);
      window.removeEventListener("storage", onCart);
      document.removeEventListener("visibilitychange", onCart);
    };
  }, []);

  const statusChip = useMemo(
    () => (
      <span
        className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs border ${online ? "bg-emerald-600/10 text-emerald-600 border-emerald-600/30" : "bg-rose-600/10 text-rose-500 border-rose-600/30"}`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${online ? "bg-emerald-500" : "bg-rose-500"}`}
        ></span>
        {online ? "Online" : "Offline"}
      </span>
    ),
    [online],
  );

  const enableNotifications = async () => {
    try {
      if (!("Notification" in window)) {
        toast.error("This browser does not support notifications.");
        return;
      }
      // Ensure SW is registered early in case load event hasn't fired yet
      if ("serviceWorker" in navigator) {
        try {
          await navigator.serviceWorker.register("/sw.js");
        } catch {}
      }
      const perm = await Notification.requestPermission();
      setNotifPerm(perm);
      if (perm !== "granted") {
        toast.message("Notifications permission not granted");
        return;
      }
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.ready;
        try {
          // Try page-triggered notification first
          await reg.showNotification("Notifications enabled", {
            body: "You will receive updates when available.",
            icon: "/placeholder.svg",
          });
        } catch {
          // Fallback via SW message
          reg.active?.postMessage({
            type: "LOCAL_NOTIFY",
            payload: {
              title: "Notifications enabled",
              body: "You will receive updates when available.",
            },
          });
        }
        // Optional: subscribe if VAPID key is configured
        try {
          const res = await fetch("/api/push/vapidPublicKey");
          const { key } = await res.json();
          if (key) {
            const sub = await reg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: urlBase64ToUint8Array(key),
            });
            await fetch("/api/push/subscribe", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(sub),
            });
          }
        } catch {}
      }
      toast.success("Notifications enabled");
    } catch (e) {
      toast.error("Failed to enable notifications");
    }
  };

  return (
    <div className="min-h-screen grid grid-rows-[auto,1fr,auto] bg-gradient-to-br from-[hsl(var(--background))] to-[hsl(var(--muted))]">
      <header className="border-b border-border/60 backdrop-blur supports-[backdrop-filter]:bg-background/70 sticky top-0 z-40">
        <div className="container flex items-center justify-between h-16">
          <Link
            to="/"
            className="flex items-center gap-2 font-extrabold text-lg"
          >
            <span className="bg-gradient-to-r from-violet-500 to-indigo-400 bg-clip-text text-transparent">
              NovaShop
            </span>
          </Link>
          <div className="flex items-center gap-3">
            {statusChip}
            {supportsSW && (
              <button
                onClick={enableNotifications}
                className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-primary/5"
              >
                <span>Enable notifications</span>
                <span
                  className={`h-2 w-2 rounded-full ${notifPerm === "granted" ? "bg-emerald-500" : "bg-yellow-500"}`}
                ></span>
              </button>
            )}
            <Link
              to="/cart"
              className="relative inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-primary/5"
            >
              <span>Cart</span>
              <span className="ml-1 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-violet-600 text-white text-xs px-1">
                {cartCount}
              </span>
            </Link>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="border-t border-border/60 py-8 text-center text-sm text-muted-foreground">
        <div className="container flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© {new Date().getFullYear()} NovaShop PWA</p>
          <p className="opacity-80">Offline-first • Cache API • Push capable</p>
        </div>
      </footer>
    </div>
  );
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i)
    outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}
