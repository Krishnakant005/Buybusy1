import React from "react";
import styles from "./RollingCube.module.css";

const RollingCube = () => {
  return (
    <div className={styles.scene}>
      <div className={styles.cube}>
        <div className={`${styles.face} ${styles.front}`}></div>
        <div className={`${styles.face} ${styles.back}`}></div>
        <div className={`${styles.face} ${styles.right}`}></div>
        <div className={`${styles.face} ${styles.left}`}></div>
        <div className={`${styles.face} ${styles.top}`}></div>
        <div className={`${styles.face} ${styles.bottom}`}></div>
      </div>
    </div>
  );
};

export default RollingCube;
