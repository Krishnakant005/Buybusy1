import React from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { signOut } from "firebase/auth";
import { auth } from "../../firebaseinit";
import { FaHome, FaShoppingCart, FaClipboardList, FaUser } from "react-icons/fa";
import styles from "./Navbar.module.css";

const Navbar = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <nav className={styles.navbar}>
      <Link to="/" className={styles.brand}>
        BuyBusy
      </Link>

      <div className={styles.navLinks}>
        <NavLink
          to="/"
          className={({ isActive }) =>
            isActive ? styles.activeLink : styles.link
          }
        >
          <FaHome style={{ marginRight: 6, verticalAlign: "middle" }} />
          Home
        </NavLink>

        <NavLink
          to="/cart"
          className={({ isActive }) =>
            isActive ? styles.activeLink : styles.link
          }
        >
          <FaShoppingCart style={{ marginRight: 6, verticalAlign: "middle" }} />
          Mycart
        </NavLink>

        <NavLink
          to="/order"
          className={({ isActive }) =>
            isActive ? styles.activeLink : styles.link
          }
        >
          <FaClipboardList style={{ marginRight: 6, verticalAlign: "middle" }} />
          Order
        </NavLink>

        {currentUser ? (
          <>
            <span className={styles.userName}>
              👋 {currentUser.name || currentUser.email}
            </span>
            <button onClick={handleLogout} className={styles.logoutBtn}>
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink
              to="/register"
              className={({ isActive }) =>
                isActive ? styles.activeLink : styles.link
              }
            >
              <FaUser style={{ marginRight: 6, verticalAlign: "middle" }} />
              Register
            </NavLink>

            <NavLink
              to="/login"
              className={({ isActive }) =>
                isActive ? styles.activeLink : styles.link
              }
            >
              <FaUser style={{ marginRight: 6, verticalAlign: "middle" }} />
              Login
            </NavLink>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
