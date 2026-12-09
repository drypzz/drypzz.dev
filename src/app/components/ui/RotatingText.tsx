"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface RotatingTextProps {
  words: string[];
  interval?: number;
  className?: string;
}

const RotatingText: React.FC<RotatingTextProps> = ({ words, interval = 2800, className = "" }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % words.length);
    }, interval);

    return () => clearInterval(timer);
  }, [interval, words.length]);

  return (
    <span className={`relative inline-flex overflow-hidden align-bottom ${className}`}>
      <motion.span
        key={words[index]}
        initial={{ y: "100%", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="whitespace-nowrap"
      >
        {words[index]}
      </motion.span>
    </span>
  );
};

export default RotatingText;
