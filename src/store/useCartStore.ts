import { create } from 'zustand';
import { Product, ProductVariant, CartItem } from '@/types';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  serviceModalProduct: Product | null; // Producto tipo 'service' esperando selección de fecha
  
  // Acciones
  addItem: (product: Product, variant?: ProductVariant | null, appointment?: { datetime_start: string; datetime_end: string }) => void;
  removeItem: (cartId: string) => void;
  updateQuantity: (cartId: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  setServiceModalProduct: (product: Product | null) => void;
  
  getTotalAmount: () => number;
  getTotalItems: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  isOpen: false,
  serviceModalProduct: null,

  addItem: (product, variant = null, appointment = null) => {
    // Si es un servicio y no trae fecha aún, abrimos el modal de agenda primero
    if (product.type === 'service' && !appointment) {
      set({ serviceModalProduct: product });
      return;
    }

    const cartId = `${product.id}-${variant ? variant.id : 'default'}-${appointment ? appointment.datetime_start : ''}`;
    const currentItems = get().items;
    const existingIndex = currentItems.findIndex((i) => i.cart_id === cartId);

    if (existingIndex > -1) {
      const updated = [...currentItems];
      updated[existingIndex].quantity += 1;
      set({ items: updated, isOpen: true });
    } else {
      set({
        items: [
          ...currentItems,
          {
            cart_id: cartId,
            product,
            selected_variant: variant,
            quantity: 1,
            appointment,
          },
        ],
        isOpen: true,
      });
    }
  },

  removeItem: (cartId) => {
    set({ items: get().items.filter((i) => i.cart_id !== cartId) });
  },

  updateQuantity: (cartId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(cartId);
      return;
    }
    set({
      items: get().items.map((i) => (i.cart_id === cartId ? { ...i, quantity } : i)),
    });
  },

  clearCart: () => set({ items: [] }),
  toggleCart: () => set({ isOpen: !get().isOpen }),
  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),
  setServiceModalProduct: (product) => set({ serviceModalProduct: product }),

  getTotalAmount: () => {
    return get().items.reduce((total, item) => {
      const basePrice = item.product.sale_price || item.product.regular_price;
      const modifier = item.selected_variant ? item.selected_variant.price_modifier : 0;
      return total + (basePrice + modifier) * item.quantity;
    }, 0);
  },

  getTotalItems: () => {
    return get().items.reduce((acc, item) => acc + item.quantity, 0);
  },
}));
