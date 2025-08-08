import { useEffect } from "react";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { auth } from "../firebase"; 
import styles from "./Logout.module.css"; 
const Logout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const doLogOut = async () => {
      try {
        await signOut(auth);
        toast.success("✅ Logged out successfully");
        navigate("/");
      } catch (error) {
        toast.error("❌ Logout failed");
      }
    };
    doLogOut();
  }, [navigate]);

  return (
    <div className={styles.logoutContainer}>
      <p className={styles.logoutMessage}>Logging out...</p>
    </div>
  );
};

export default Logout;
