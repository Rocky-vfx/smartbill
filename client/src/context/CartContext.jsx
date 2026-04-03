import { createContext, useContext, useState, useCallback } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [customerPhone, setCustomerPhone] = useState('');
  const [discount, setDiscount] = useState(0);
  const [discountCoupon, setDiscountCoupon] = useState('');

  const addItem = useCallback((product) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.productId === product._id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          toast.error(`Maximum stock reached for ${product.name}`);
          return prev;
        }
        toast.success(`Updated ${product.name} quantity`);
        return prev.map((item) =>
          item.productId === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      if (product.stock <= 0) {
        toast.error(`${product.name} is out of stock`);
        return prev;
      }
      toast.success(`Added ${product.name} to cart`);
      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          price: product.price,
          gstPercent: product.gstPercent,
          stock: product.stock,
          quantity: 1,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  }, []);

  const removeItem = useCallback((productId) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
    toast.success('Item removed from cart');
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCustomerName('Walk-in Customer');
    setCustomerPhone('');
    setDiscount(0);
    setDiscountCoupon('');
  }, []);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalTax = items.reduce(
    (sum, item) => sum + (item.price * item.quantity * item.gstPercent) / 100,
    0
  );
  const grandTotal = Math.max(subtotal + totalTax - discount, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        customerName,
        setCustomerName,
        customerPhone,
        setCustomerPhone,
        discount,
        setDiscount,
        discountCoupon,
        setDiscountCoupon,
        subtotal,
        totalTax,
        grandTotal,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
