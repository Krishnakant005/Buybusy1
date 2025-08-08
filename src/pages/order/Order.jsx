import React, { useEffect, useState } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import styles from "./Order.module.css";
import { db } from "../../firebaseinit";
import { useAuth } from "../../context/AuthContext";

const Order = () => {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!currentUser) return;
    const fetch = async () => {
      try {
        const q = query(collection(db, "users", currentUser.uid, "orders"), orderBy("createdAt", "desc"));
        const snap = await getDocs(q);
        setOrders(snap.docs.map(d=>({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error(err);
      }
    };
    fetch();
  }, [currentUser]);

  if (!currentUser) return <p style={{textAlign:"center",marginTop:40}}>Please login to view orders</p>;
  if (!orders.length) return <p style={{textAlign:"center",marginTop:40}}>No orders yet</p>;

  return (
    <div className={styles.orderContainer}>
      <h2 className={styles.orderTitle}>My Orders</h2>
      <div className={styles.orderList}>
        {orders.map(o => (
          <div key={o.id} className={styles.orderCard}>
            <p><strong>Order ID:</strong> {o.id}</p>
            <p><strong>Date:</strong> {o.createdAt?.toDate ? o.createdAt.toDate().toLocaleString() : new Date(o.createdAt).toLocaleString()}</p>
            <p><strong>Total:</strong> ₹{o.total}</p>
            <div className={styles.orderItems}>
              {o.items.map((it,idx)=>(
                <div className={styles.orderItem} key={idx}>
                  <img src={it.image} alt={it.name} />
                  <div>
                    <p>{it.name}</p>
                    <p>Qty: {it.quantity}</p>
                    <p>₹{it.price}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Order;
