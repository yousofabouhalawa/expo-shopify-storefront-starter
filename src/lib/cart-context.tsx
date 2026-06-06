import { createContext, PropsWithChildren, useContext, useMemo, useState } from 'react';

import { formatMoney, type ShopifyProduct } from './shopify';

export type CartLine = {
  merchandiseId: string;
  title: string;
  imageUrl: string;
  price: string;
  currencyCode: string;
  quantity: number;
};

type CartContextValue = {
  lines: CartLine[];
  itemCount: number;
  subtotal: string;
  addProduct: (product: ShopifyProduct) => void;
  removeLine: (merchandiseId: string) => void;
  updateQuantity: (merchandiseId: string, quantity: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: PropsWithChildren) {
  const [lines, setLines] = useState<CartLine[]>([]);

  const value = useMemo<CartContextValue>(() => {
    const itemCount = lines.reduce((total, line) => total + line.quantity, 0);
    const currencyCode = lines[0]?.currencyCode ?? 'USD';
    const subtotalAmount = lines.reduce(
      (total, line) => total + Number(line.price) * line.quantity,
      0,
    );

    return {
      lines,
      itemCount,
      subtotal: formatMoney(String(subtotalAmount), currencyCode),
      addProduct: (product) => {
        setLines((currentLines) => {
          const existingLine = currentLines.find((line) => line.merchandiseId === product.variantId);

          if (existingLine) {
            return currentLines.map((line) =>
              line.merchandiseId === product.variantId
                ? { ...line, quantity: line.quantity + 1 }
                : line,
            );
          }

          return [
            ...currentLines,
            {
              merchandiseId: product.variantId,
              title: product.title,
              imageUrl: product.imageUrl,
              price: product.price,
              currencyCode: product.currencyCode,
              quantity: 1,
            },
          ];
        });
      },
      removeLine: (merchandiseId) => {
        setLines((currentLines) =>
          currentLines.filter((line) => line.merchandiseId !== merchandiseId),
        );
      },
      updateQuantity: (merchandiseId, quantity) => {
        if (quantity <= 0) {
          setLines((currentLines) =>
            currentLines.filter((line) => line.merchandiseId !== merchandiseId),
          );
          return;
        }

        setLines((currentLines) =>
          currentLines.map((line) =>
            line.merchandiseId === merchandiseId ? { ...line, quantity } : line,
          ),
        );
      },
      clearCart: () => {
        setLines([]);
      },
    };
  }, [lines]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const cart = useContext(CartContext);

  if (!cart) {
    throw new Error('useCart must be used inside CartProvider.');
  }

  return cart;
}
