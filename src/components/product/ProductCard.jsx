import React, { useState } from "react";
import styles from "./Product.module.css"
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, increment } from "firebase/firestore";
import { toast } from "react-toastify";
import { db } from "../../firebaseinit";
import { useAuth } from "../../context/AuthContext";

const ProductCard = ({ product }) => {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleAddToCart = async () => {
    if (!currentUser) {
      toast.info("Please login to add to cart");
      return;
    }
    setLoading(true);
    try {
      const itemRef = doc(db, "users", currentUser.uid, "cart", product.id);
      const snap = await getDoc(itemRef);
      if (snap.exists()) {
        await updateDoc(itemRef, { quantity: increment(1), updatedAt: serverTimestamp() });
      } else {
        await setDoc(itemRef, {
          productId: product.id,
          name: product.name,
          image: product.imageUrl || product.image || "",
          price: product.price || 0,
          quantity: 1,
          addedAt: serverTimestamp()
        });
      }
      toast.success("Added to cart");
    } catch (err) {
      console.error(err);
      toast.error("Add to cart failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.imageWrapper}>
        <img src={product.imageUrl || product.image} alt={product.name} className={styles.image} />
      </div>
      <div className={styles.title}>{product.name}</div>
      <div className={styles.price}>₹{product.price}</div>
      <div className={styles.actions}>
        <button className={styles.button} onClick={handleAddToCart} disabled={loading}>
          {loading ? "Adding..." : "Add to Cart"}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
