import {
  collection,
  doc,
  setDoc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  query,
  orderBy,
  increment,
} from "firebase/firestore";
import { db } from "../firebaseinit";

export async function placeOrder(uid, items) {
  if (!uid) throw new Error("User not authenticated");
  // creteaing catr here
  const orderRef = collection(db, "orders", uid, "orders");
  const orderData = {
    items: items.map(i => ({
      productId: i.productId || i.id,
      name: i.name,
      price: i.price,
      imageUrl: i.imageUrl,
      quantity: i.quantity,
    })),
    total: items.reduce((s, it) => s + (it.price * it.quantity || 0), 0),
    createdAt: serverTimestamp(),
  };
  const orderDoc = await addDoc(orderRef, orderData);

  const deletes = items.map(i => deleteDoc(doc(db, "carts", uid, "items", i.id)));
  await Promise.all(deletes);

  return { orderId: orderDoc.id };
}

// add product in cart
export async function addToCartFirestore(uid, product) {
  if (!uid) throw new Error("User not authenticated");
  const itemRef = doc(db, "carts", uid, "items", product.id);
  const itemSnap = await getDoc(itemRef);

  if (itemSnap.exists()) {
    // increase quantity by 1
    await updateDoc(itemRef, {
      quantity: increment(1),
      updatedAt: serverTimestamp(),
    });
    return { updated: true };
  } else {
    await setDoc(itemRef, {
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl || product.imageUrl || "",
      quantity: 1,
      addedAt: serverTimestamp(),
    });
    return { created: true };
  }
}

// set quantity direct
export async function setCartItemQuantity(uid, productId, quantity) {
  const itemRef = doc(db, "carts", uid, "items", productId);
  if (quantity <= 0) {
    await deleteDoc(itemRef);
    return { deleted: true };
  } else {
    await updateDoc(itemRef, {
      quantity,
      updatedAt: serverTimestamp(),
    });
    return { updated: true };
  }
}

// remove item
export async function removeCartItem(uid, productId) {
  const itemRef = doc(db, "carts", uid, "items", productId);
  await deleteDoc(itemRef);
  return { deleted: true };
}

// fetch all cart items once
export async function fetchCartItemsOnce(uid) {
  const items = [];
  const q = query(collection(db, "carts", uid, "items"), orderBy("addedAt", "desc"));
  const snap = await getDocs(q);
  snap.forEach(d => items.push({ id: d.id, ...d.data() }));
  return items;
}

export function subscribeToCart(uid, onChange) {
  const q = query(collection(db, "carts", uid, "items"), orderBy("addedAt", "desc"));
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const items = [];
    snapshot.forEach(d => items.push({ id: d.id, ...d.data() }));
    onChange(items);
  });
  return unsubscribe;
}
