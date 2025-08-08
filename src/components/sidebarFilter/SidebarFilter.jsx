import React from "react";
import styles from "./SidebarFilter.module.css";

function SidebarFilters({
  categories,
  selectedCategory,
  priceRange,
  onCategoryChange,
  onPriceChange,
}) {
  return (
    <aside className={styles.sidebar}>
      <h3>Filter By</h3>

      <div className={styles.filterSection}>
        <h4>Category</h4>
        {categories.map((cat) => (
          <label key={cat} className={styles.label}>
            <input
              type="radio"
              name="category"
              value={cat}
              checked={selectedCategory === cat}
              onChange={onCategoryChange}
            />
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </label>
        ))}
      </div>

      <div className={styles.filterSection}>
        <h4>Price</h4>
        <input
          type="range"
          min="50"
          max="99991"
          step="50"
          value={priceRange}
          onChange={onPriceChange}
        />
        <p>Up to ₹{priceRange}</p>
      </div>
    </aside>
  );
}

export default SidebarFilters;
