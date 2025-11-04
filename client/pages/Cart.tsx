import { clearCart, loadCart } from "@/lib/cart";
import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export default function Cart() {
  const [items, setItems] = useState(loadCart());
  const [openPay, setOpenPay] = useState(false);
  const [method, setMethod] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    const onStorage = () => setItems(loadCart());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const total = useMemo(() => items.reduce((n, i) => n + i.qty * i.price, 0), [items]);

  const proceed = () => {
    if (!method) return;
    setPaying(true);
    setTimeout(() => {
      setPaying(false);
      const id = `NS-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,7).toUpperCase()}`;
      setOrderId(id);
      setOpenPay(false);
      setConfirmOpen(true);
      clearCart();
      setItems([]);
      window.dispatchEvent(new Event('cart:updated'));
    }, 900);
  };

  return (
    <div className="container py-10">
      <h1 className="text-2xl font-bold mb-6">Your Cart</h1>
      {items.length === 0 ? (
        <p className="text-muted-foreground">Your cart is empty.</p>
      ) : (
        <div className="space-y-4">
          {items.map((i) => (
            <div key={i.id} className="flex items-center justify-between border rounded-lg p-4">
              <div className="flex items-center gap-4">
                <img src={i.image} alt={i.name} className="h-16 w-16 rounded object-cover border" onError={(e)=>{const t=e.currentTarget as HTMLImageElement; if((t as any).dataset.fallback!=="1"){t.src='/placeholder.svg'; (t as any).dataset.fallback="1";}}} />
                <div>
                  <p className="font-medium">{i.name}</p>
                  <p className="text-sm text-muted-foreground">Qty {i.qty}</p>
                </div>
              </div>
              <div className="font-semibold">${(i.price * i.qty).toFixed(2)}</div>
            </div>
          ))}
          <div className="flex items-center justify-between pt-4 border-t">
            <span className="text-lg font-semibold">Total</span>
            <span className="text-lg font-semibold">${total.toFixed(2)}</span>
          </div>
          <div className="flex gap-3 pt-2">
            <a href="/" className="px-4 py-2 rounded-md border hover:bg-primary/5">Continue Shopping</a>
            <button onClick={()=>setOpenPay(true)} className="px-4 py-2 rounded-md bg-violet-600 text-white hover:bg-violet-700">Checkout</button>
            <button onClick={() => { clearCart(); setItems([]); window.dispatchEvent(new Event('cart:updated')); }} className="ml-auto px-4 py-2 rounded-md border hover:bg-primary/5">Clear Cart</button>
          </div>
        </div>
      )}

      {/* Payment dialog */}
      <Dialog open={openPay} onOpenChange={setOpenPay}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Payment methods</DialogTitle>
            <DialogDescription>Select your preferred method to continue.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            {['Gpay','paytm','phone pe','fampy'].map((m) => (
              <button
                key={m}
                onClick={()=>setMethod(m)}
                className={`flex items-center justify-between rounded-lg border px-4 py-3 text-left ${method===m ? 'border-violet-600 bg-violet-600/5' : 'hover:bg-primary/5'}`}
              >
                <span className="capitalize">{m}</span>
                <span className={`h-3 w-3 rounded-full border ${method===m ? 'bg-violet-600 border-violet-600' : 'border-muted-foreground/40'}`}></span>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-end gap-3 pt-4">
            <button onClick={()=>setOpenPay(false)} className="px-4 py-2 rounded-md border hover:bg-primary/5">Cancel</button>
            <button disabled={!method || paying} onClick={proceed} className="px-4 py-2 rounded-md bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-50">
              {paying ? 'Processing…' : 'Proceed to payment'}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Your order has been confirmed</DialogTitle>
            <DialogDescription>Please track your order below.</DialogDescription>
          </DialogHeader>
          <div className="rounded-md border bg-secondary/30 p-4">
            <div className="text-xs text-muted-foreground">Order ID</div>
            <div className="mt-1 font-mono font-semibold">{orderId}</div>
          </div>
          <div className="flex justify-end">
            <button onClick={()=>setConfirmOpen(false)} className="px-4 py-2 rounded-md bg-violet-600 text-white hover:bg-violet-700">Close</button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
