"use client";

import React, { useState } from "react";
import Image from "next/image";
import { FiImage } from "react-icons/fi";

interface ProjectImageProps {
  src?: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

const ProjectImage: React.FC<ProjectImageProps> = ({
  src,
  alt,
  sizes,
  priority = false,
  className = "",
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="dot-grid grid h-full w-full place-items-center bg-fg/[0.02]">
        <div className="flex flex-col items-center gap-2 text-fg/30">
          <FiImage size={22} />
          <span className="font-mono text-[9px] uppercase tracking-[0.2em]">
            Sem prévia
          </span>
        </div>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      quality={80}
      unoptimized={src.endsWith(".svg")}
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export default ProjectImage;
