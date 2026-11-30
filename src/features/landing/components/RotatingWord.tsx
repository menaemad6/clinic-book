"use client";

import { useEffect, useState } from "react";

import styles from "./RotatingWord.module.css";

type RotatingWordProps = {
  words: string[];
  interval?: number;
  className?: string;
};

export function RotatingWord({ words, interval = 2800, className }: RotatingWordProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (words.length <= 1) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMotion.matches) return;

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % words.length);
    }, interval);

    return () => window.clearInterval(timer);
  }, [interval, words.length]);

  return (
    <span className={`${styles.rotator} ${className ?? ""}`.trim()}>
      {words.map((word, wordIndex) => (
        <span
          key={word}
          className={`${styles.word} ${wordIndex === index ? styles.active : ""}`}
          aria-hidden={wordIndex !== index}
        >
          {word}
        </span>
      ))}
    </span>
  );
}
