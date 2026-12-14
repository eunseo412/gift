import { useSyncExternalStore } from "react";
import { FRUITS, shippingFor, type Fruit } from "./fruits";

/**
 * Market cart and practice orders, kept in memory for this visit only (cleared on reload).
 * No payment is taken: checkout just records an order marked as a practice order.
 */
export type CartLine = { fruitId: string; option: number; qty: number };
export type Order = {
  id: string;
  created_at: string;
  lines: (CartLine & { name: string; optionLabel: string; price: number })[];
  subtotal: number;
  shipping: number;
  total: number;
  receiver: string;
  pay: string;
};

type State = { cart: CartLine[]; orders: Order[] };
let state: State = { cart: [], orders: [] };
const EMPTY: State = { cart: [], orders: [] };
const subs = new Set<() => void>();
const set = (next: State) => {
  state = next;
  subs.forEach((s) => s());
};

export function useMarket() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => state,
    () => EMPTY,
  );
}

export const fruitById = (id: string): Fruit | undefined => FRUITS.find((f) => f.id === id);
export const linePrice = (l: CartLine) => (fruitById(l.fruitId)?.options[l.option]?.price ?? 0) * l.qty;

export function totals(cart: CartLine[]) {
  const subtotal = cart.reduce((s, l) => s + linePrice(l), 0);
  const shipping = shippingFor(subtotal);
  return { subtotal, shipping, total: subtotal + shipping, count: cart.reduce((s, l) => s + l.qty, 0) };
}

export function addToCart(fruitId: string, option: number, qty: number) {
  const cart = [...state.cart];
  const i = cart.findIndex((l) => l.fruitId === fruitId && l.option === option);
  if (i >= 0) cart[i] = { ...cart[i]!, qty: Math.min(cart[i]!.qty + qty, 20) };
  else cart.push({ fruitId, option, qty });
  set({ ...state, cart });
}

export function setQty(index: number, qty: number) {
  const cart = state.cart.map((l, i) => (i === index ? { ...l, qty } : l)).filter((l) => l.qty > 0);
  set({ ...state, cart });
}

export function placeOrder(receiver: string, pay: string): Order {
  const t = totals(state.cart);
  const now = new Date();
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const order: Order = {
    id: `GFT-${ymd}-${String(Math.floor(Math.random() * 10000)).padStart(4, "0")}`,
    created_at: now.toISOString(),
    lines: state.cart.map((l) => {
      const f = fruitById(l.fruitId)!;
      const o = f.options[l.option]!;
      return { ...l, name: f.name, optionLabel: o.label, price: o.price };
    }),
    subtotal: t.subtotal,
    shipping: t.shipping,
    total: t.total,
    receiver,
    pay,
  };
  set({ cart: [], orders: [order, ...state.orders] });
  return order;
}
