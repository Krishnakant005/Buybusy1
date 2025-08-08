import React, { useEffect, useState } from "react";
import styles from "./Cart.module.css";
import { collection, onSnapshot, doc, updateDoc, deleteDoc, addDoc, getDocs } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import { db } from "../../firebaseinit";

const Cart = () => {
  const { currentUser } = useAuth();
  const [items, setItems] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      setItems([]);
      return;
    }
    const q = collection(db, "users", currentUser.uid, "cart");
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setItems(data);
    }, (err) => console.error(err));
    return () => unsub();
  }, [currentUser]);

  const increase = async (it) => {
    await updateDoc(doc(db, "users", currentUser.uid, "cart", it.id), { quantity: it.quantity + 1 });
  };
  const decrease = async (it) => {
    const newQ = it.quantity - 1;
    if (newQ < 1) {
      await deleteDoc(doc(db, "users", currentUser.uid, "cart", it.id));
    } else {
      await updateDoc(doc(db, "users", currentUser.uid, "cart", it.id), { quantity: newQ });
    }
  };
  const remove = async (it) => {
    await deleteDoc(doc(db, "users", currentUser.uid, "cart", it.id));
    toast.success("Removed");
  };

  const total = items.reduce((s, it) => s + (it.price || 0) * (it.quantity || 0), 0);

  const placeOrder = async () => {
    if (!items.length) {
      toast.info("Cart is empty");
      return;
    }
    try {
      // create order doc
      const ordersCol = collection(db, "users", currentUser.uid, "orders");
      await addDoc(ordersCol, {
        items,
        total,
        createdAt: new Date()
      });

      // clear cart: fetch cart docs and delete
      const cartRef = collection(db, "users", currentUser.uid, "cart");
      const snap = await getDocs(cartRef);
      const promises = snap.docs.map(d => deleteDoc(doc(db, "users", currentUser.uid, "cart", d.id)));
      await Promise.all(promises);

      toast.success("Order placed");
      navigate("/order");
    } catch (err) {
      console.error(err);
      toast.error("Place order failed");
    }
  };

  if (!currentUser) return <p style={{textAlign:"center",marginTop:40}}>Please login to view cart</p>;

  if (!items.length) return <p className={styles.emptyCart}>Your cart is empty 🛒</p>;

  return (
    <div className={styles.cartContainer}>
      <h2 className={styles.cartTitle}>Your Cart</h2>
      <div className={styles.cartItems}>
        {items.map(it => (
          <div key={it.id} className={styles.cartItem}>
            <div className={styles.itemDetails}>
              <img className={styles.itemImage} src={it.image} alt={it.name} />
              <div className={styles.itemInfo}>
                <div className={styles.itemName}>{it.name}</div>
                <div className={styles.itemPrice}>₹{it.price}</div>
              </div>
            </div>

            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div className={styles.quantityControls}>
                <button className={styles.quantityButton} onClick={()=>decrease(it)}>-</button>
                <div>{it.quantity}</div>
                <button className={styles.quantityButton} onClick={()=>increase(it)}>+</button>
              </div>

              <button className={styles.removeButton} onClick={()=>remove(it)}>Remove</button>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.cartSummary}>
        <div className={styles.totalAmount}>Total: ₹{total.toFixed(2)}</div>
        <button className={styles.placeOrderBtn} onClick={placeOrder}>Place Order</button>
      </div>
    </div>
  );
};

export default Cart;
