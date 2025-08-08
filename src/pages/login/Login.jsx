import React, { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import styles from "./Login.module.css";
import { auth } from "../../firebaseinit";

const Login = () => {
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [loading,setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success("Logged in");
      navigate("/");
    } catch (err) {
      console.error(err);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.loginContainer}>
      <form onSubmit={handleLogin} className={styles.loginBox}>
        <h2>Login</h2>
        <input className={styles.input} type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" required />
        <input className={styles.input} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" required />
        <button className={styles.button} type="submit" disabled={loading}>{loading ? "Logging..." : "Login"}</button>
      </form>
    </div>
  );
};

export default Login;
