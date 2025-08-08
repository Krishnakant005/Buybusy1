import React, { useEffect, useState, useCallback } from "react";
import { collection, getDocs, query, orderBy, limit, startAfter } from "firebase/firestore";
import { db } from "../../firebaseinit";
import ProductCard from "../../components/product/ProductCard";
import SidebarFilters from "../../components/sidebarFilter/SidebarFilter";
import styles from "./Home.module.css";
import RollingCube from "../../components/rolling/RollingCube";


const PAGE_SIZE = 8;

const Home = () => {
  const [products, setProducts] = useState([]);
  const [lastVisible, setLastVisible] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [priceRange, setPriceRange] = useState(10000);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch first page on mount
  useEffect(() => {
    setLoading(true);
    const fetchProducts = async () => {
      try {
        const q = query(collection(db, "products"), orderBy("name"), limit(PAGE_SIZE));
        const snap = await getDocs(q);
        const prods = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setProducts(prods);

        const lastVisibleDoc = snap.docs[snap.docs.length - 1];
        setLastVisible(lastVisibleDoc);
        setHasMore(snap.docs.length === PAGE_SIZE);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Load more function
  const loadMore = useCallback(async () => {
    if (!lastVisible || loadingMore) return;
    setLoadingMore(true);
    try {
      const q = query(
        collection(db, "products"),
        orderBy("name"),
        startAfter(lastVisible),
        limit(PAGE_SIZE)
      );
      const snap = await getDocs(q);
      const moreProds = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

      setProducts((prev) => [...prev, ...moreProds]);

      const lastVisibleDoc = snap.docs[snap.docs.length - 1];
      setLastVisible(lastVisibleDoc);

      setHasMore(snap.docs.length === PAGE_SIZE);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMore(false);
    }
  }, [lastVisible, loadingMore]);

  // Infinite scroll effect
  useEffect(() => {
    const handleScroll = () => {
      if (loadingMore || loading || !hasMore) return;
      // Check if user is near bottom (e.g. 100px from bottom)
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 100
      ) {
        loadMore();
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loadMore, loadingMore, loading, hasMore]);

  // Filters and search
  const filteredProducts = products
    .filter((p) => selectedCategory === "all" || p.category === selectedCategory)
    .filter((p) => p.price <= priceRange)
    .filter((p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const categories = ["all", ...new Set(products.map((p) => p.category).filter(Boolean))];
     if (loading) return <RollingCube />;
  return (
    <div className={styles.pageContainer}>
      <SidebarFilters
        categories={categories}
        selectedCategory={selectedCategory}
        priceRange={priceRange}
        onCategoryChange={(e) => setSelectedCategory(e.target.value)}
        onPriceChange={(e) => setPriceRange(Number(e.target.value))}
      />

      <div className={styles.mainContent}>
        <input
          type="text"
          placeholder="Search products..."
          className={styles.searchBar}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {loading && <p className={styles.loading}>Loading...</p>}

        <div className={styles.productsGrid}>
          {filteredProducts.length ? (
            filteredProducts.map((p) => <ProductCard key={p.id} product={p} />)
          ) : (
            !loading && <p>No products found.</p>
          )}
        </div>

        {loadingMore && <p className={styles.loading}>Loading more products...</p>}
        {!hasMore && <p style={{ textAlign: "center", marginTop: 20 }}>No more products.</p>}
      </div>
    </div>
  );
};

export default Home;
