"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaExclamationTriangle, FaSnowflake, FaInfoCircle } from "react-icons/fa";
import { useTheme } from "@/app/components/providers/ThemeProvider";

interface ActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
  type?: "danger" | "info";
}

const ActionModal: React.FC<ActionModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  isLoading = false,
  type = "danger",
}) => {
  const { isChristmas } = useTheme();

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  let theme = {
    icon: <FaInfoCircle />,
    glowColor: "bg-electric-violet",
    textColor: "text-electric-violet",
    borderColor: "border-electric-violet/30",
    iconContainer: "bg-electric-violet/10 border-electric-violet/20",
    buttonClass: "bg-electric-violet hover:bg-electric-violet/90",
  };

  if (type === "danger") {
    theme = {
      icon: <FaExclamationTriangle />,
      glowColor: "bg-red-500",
      textColor: "text-red-400",
      borderColor: "border-red-500/30",
      iconContainer: "bg-red-500/10 border-red-500/20",
      buttonClass: "bg-red-600 hover:bg-red-500",
    };
  }

  if (isChristmas) {
    if (type === "danger") {
      theme = {
        icon: <span className="text-2xl">🎅</span>,
        glowColor: "bg-[#D42426]",
        textColor: "text-[#ff8f91]",
        borderColor: "border-[#D42426]/40",
        iconContainer: "bg-[#D42426]/10 border-[#D42426]/25",
        buttonClass: "bg-[#D42426] hover:bg-[#ff3b3e]",
      };
    } else {
      theme = {
        icon: <FaSnowflake className="animate-spin-slow" />,
        glowColor: "bg-[#1e7a44]",
        textColor: "text-[#5ee29a]",
        borderColor: "border-[#1e7a44]/40",
        iconContainer: "bg-[#165B33]/15 border-[#1e7a44]/25",
        buttonClass: "bg-[#165B33] hover:bg-[#1e7a44]",
      };
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={!isLoading ? onClose : undefined}
          className="absolute inset-0 bg-black/60 backdrop-blur-xl"
        />

        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 10 }}
          transition={{ type: "spring", damping: 26, stiffness: 320 }}
          className="relative w-full max-w-sm overflow-hidden rounded-[1.75rem] border border-fg/10 bg-panel shadow-2xl"
        >
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-fg/20 to-transparent" />

          <div className={`absolute -top-10 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full ${theme.glowColor} opacity-10 blur-[60px]`} />

          <div className="relative z-10 flex flex-col items-center p-7 text-center sm:p-8">
            <div
              className={`grid h-16 w-16 place-items-center rounded-2xl border ${theme.iconContainer} ${theme.borderColor} text-2xl`}
            >
              <span className={theme.textColor}>{theme.icon}</span>
            </div>

            <h3 className="mt-5 text-lg font-semibold tracking-tight text-fg">{title}</h3>

            <p className="mt-2 max-w-[92%] text-sm leading-relaxed text-muted">{message}</p>

            <div className="mt-7 flex w-full gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="admin-btn-ghost flex-1 py-3"
              >
                {cancelText}
              </button>

              <button
                type="button"
                onClick={onConfirm}
                disabled={isLoading}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-70 ${theme.buttonClass}`}
              >
                {isLoading ? (
                  <>
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Processando
                  </>
                ) : (
                  confirmText
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
      )}
    </AnimatePresence>
  );
};

export default ActionModal;
