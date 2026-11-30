import Image from "next/image";

import styles from "./KlinicLogo.module.css";

export type KlinicLogoProps = {
  href?: string;
  label?: string;
  className?: string;
};

export function KlinicLogo({ href = "/", label = "Klinic", className }: KlinicLogoProps) {
  return (
    <a
      href={href}
      className={`${styles.lockup} ${className ?? ""} cb-focus`}
      aria-label={`${label} home`}
    >
      <Image
        src="/brand/klinic-mark.svg"
        alt=""
        width={32}
        height={32}
        className={styles.mark}
        priority
        unoptimized
      />
      <span className={styles.wordmark}>{label}</span>
    </a>
  );
}
