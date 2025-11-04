export type CartItem = { id: string; name: string; price: number; image: string; qty: number };
const KEY = "novashop-cart-v1";

export function loadCart(): CartItem[] {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}
export function saveCart(items: CartItem[]) { localStorage.setItem(KEY, JSON.stringify(items)); }
export function addToCart(item: Omit<CartItem, 'qty'>) {
  const items = loadCart();
  const idx = items.findIndex((i) => i.id === item.id);
  if (idx >= 0) items[idx].qty += 1; else items.push({ ...item, qty: 1 });
  saveCart(items);
  return items;
}
export function getCount() { return loadCart().reduce((n, i) => n + i.qty, 0); }
export function clearCart() { saveCart([]); }
