/**
 * CartContext — local-first with Supabase sync when authenticated.
 *
 * Guest users: cart stored in localStorage under "hoog_guest_cart".
 * Authenticated users: cart synced with Supabase cart_items table.
 *   On sign-in, local items are merged via AuthContext → cartService.mergeLocalCart.
 */
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from 'react';
import { cartService } from '../services/cart.service';
import type { CartItemFull, LocalCartItem } from '../types/models';

// ── Unified cart item shape used by UI ───────────────────────────
export interface CartItem {
  id: string;           // DB id (authenticated) or local temp id (guest)
  productId: string;
  name: string;
  shop: string;
  shopId: string;
  shopSlug: string;
  price: number;
  size: string;
  quantity: number;
  image: string;
  stock: number;
}

function toCartItem(raw: CartItemFull): CartItem {
  return {
    id: raw.id,
    productId: raw.product_id,
    name: raw.product.name,
    shop: raw.shop.name,
    shopId: raw.shop_id,
    shopSlug: raw.shop.slug,
    price: raw.product.price,
    size: raw.size,
    quantity: raw.quantity,
    image: raw.product.image_url,
    stock: raw.product.stock,
  };
}

interface AddToCartInput {
  productId: string;
  shopId: string;
  shopSlug: string;
  name: string;
  shop: string;
  price: number;
  size: string;
  image: string;
  stock: number;
}

interface CartContextType {
  items: CartItem[];
  loading: boolean;
  addToCart: (item: AddToCartInput, quantity?: number) => Promise<void>;
  removeFromCart: (id: string) => Promise<void>;
  updateQuantity: (id: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  totalItems: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
}

const CartContext = createContext<CartContextType | null>(null);

const GUEST_CART_KEY = 'hoog_guest_cart';
const DELIVERY_FEE = 4.99;

function loadGuestCart(): LocalCartItem[] {
  try {
    return JSON.parse(localStorage.getItem(GUEST_CART_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function saveGuestCart(items: LocalCartItem[]) {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

export function CartProvider({
  children,
  userId,
}: {
  children: ReactNode;
  userId: string | null;
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const prevUserIdRef = useRef<string | null>(null);

  // ── Load cart ────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    const loadCart = async () => {
      setLoading(true);
      if (userId) {
        try {
          const data = await cartService.getCart(userId);
          if (!cancelled) setItems(data.map(toCartItem));
        } catch {
          if (!cancelled) setItems([]);
        }
      } else {
        // Guest: load from localStorage
        const local = loadGuestCart();
        if (!cancelled) {
          setItems(
            local.map((l) => ({
              id: l.id,
              productId: l.productId,
              shopId: l.shopId,
              shopSlug: '',
              name: l.name,
              shop: l.shopName,
              price: l.price,
              size: l.size,
              quantity: l.quantity,
              image: l.image,
              stock: 99,
            })),
          );
        }
      }
      if (!cancelled) setLoading(false);
    };

    // When user changes (login/logout), reload
    if (prevUserIdRef.current !== userId) {
      prevUserIdRef.current = userId;
      loadCart();
    } else if (userId === null && prevUserIdRef.current === null) {
      loadCart();
    }
  }, [userId]);

  // ── Add to cart ──────────────────────────────────────────────────
  const addToCart = useCallback(
    async (input: AddToCartInput, quantity = 1) => {
      if (userId) {
        const raw = await cartService.addToCart(userId, input.productId, input.shopId, input.size, quantity);
        setItems((prev) => {
          const exists = prev.findIndex((i) => i.id === raw.id);
          const mapped = toCartItem(raw);
          if (exists >= 0) return prev.map((i) => (i.id === raw.id ? mapped : i));
          return [...prev, mapped];
        });
      } else {
        // Guest cart
        setItems((prev) => {
          const existingIndex = prev.findIndex(
            (i) => i.productId === input.productId && i.size === input.size,
          );
          let updated: CartItem[];
          if (existingIndex >= 0) {
            updated = prev.map((item, idx) =>
              idx === existingIndex ? { ...item, quantity: item.quantity + quantity } : item,
            );
          } else {
            const newItem: CartItem = {
              id: `local-${Date.now()}-${Math.random()}`,
              productId: input.productId,
              shopId: input.shopId,
              shopSlug: input.shopSlug,
              name: input.name,
              shop: input.shop,
              price: input.price,
              size: input.size,
              quantity,
              image: input.image,
              stock: input.stock,
            };
            updated = [...prev, newItem];
          }
          // Persist to localStorage
          const local: LocalCartItem[] = updated.map((i) => ({
            id: i.id,
            productId: i.productId,
            shopId: i.shopId,
            name: i.name,
            shopName: i.shop,
            price: i.price,
            image: i.image,
            size: i.size,
            quantity: i.quantity,
          }));
          saveGuestCart(local);
          return updated;
        });
      }
    },
    [userId],
  );

  // ── Remove from cart ─────────────────────────────────────────────
  const removeFromCart = useCallback(
    async (id: string) => {
      if (userId) {
        await cartService.removeFromCart(id);
      } else {
        const updated = items.filter((i) => i.id !== id);
        const local: LocalCartItem[] = updated.map((i) => ({
          id: i.id, productId: i.productId, shopId: i.shopId,
          name: i.name, shopName: i.shop, price: i.price,
          image: i.image, size: i.size, quantity: i.quantity,
        }));
        saveGuestCart(local);
      }
      setItems((prev) => prev.filter((i) => i.id !== id));
    },
    [userId, items],
  );

  // ── Update quantity ──────────────────────────────────────────────
  const updateQuantity = useCallback(
    async (id: string, quantity: number) => {
      if (quantity <= 0) { await removeFromCart(id); return; }
      if (userId) {
        await cartService.updateQuantity(id, quantity);
      } else {
        const updated = items.map((i) => (i.id === id ? { ...i, quantity } : i));
        const local: LocalCartItem[] = updated.map((i) => ({
          id: i.id, productId: i.productId, shopId: i.shopId,
          name: i.name, shopName: i.shop, price: i.price,
          image: i.image, size: i.size, quantity: i.quantity,
        }));
        saveGuestCart(local);
      }
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity } : i)));
    },
    [userId, items, removeFromCart],
  );

  // ── Clear cart ───────────────────────────────────────────────────
  const clearCart = useCallback(async () => {
    if (userId) await cartService.clearCart(userId);
    else saveGuestCart([]);
    setItems([]);
  }, [userId]);

  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryFee = items.length > 0 ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;

  return (
    <CartContext.Provider
      value={{ items, loading, addToCart, removeFromCart, updateQuantity, clearCart, totalItems, subtotal, deliveryFee, total }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be within CartProvider');
  return ctx;
}
