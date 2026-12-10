"use client";

import { useEffect, useState } from "react";

export default function SplashScreen() {
  const [stage, setStage] = useState<"initial" | "enter" | "exit" | "done">("initial");

  useEffect(() => {
    // Начальное состояние
    const initialTimer = setTimeout(() => {
      setStage("enter");
    }, 50);

    // Переход в состояние выхода
    const exitTimer = setTimeout(() => {
      setStage("exit");
    }, 850);

    // Завершение анимации
    const doneTimer = setTimeout(() => {
      setStage("done");
    }, 1700);

    return () => {
      clearTimeout(initialTimer);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (stage === "done") {
    return null;
  }

  // Стили для разных этапов анимации
  const getOverlayStyle = () => {
    if (stage === "initial") {
      return {
        backgroundColor: "rgba(10, 10, 15, 1)",
        backdropFilter: "blur(8px)",
      };
    } else if (stage === "enter") {
      return {
        backgroundColor: "rgba(10, 10, 15, 1)",
        backdropFilter: "blur(8px)",
      };
    } else if (stage === "exit") {
      return {
        backgroundColor: "rgba(10, 10, 15, 0)",
        backdropFilter: "blur(0px)",
      };
    }
    return {
      backgroundColor: "rgba(10, 10, 15, 0)",
      backdropFilter: "blur(0px)",
    };
  };

  const getDropStyle = () => {
    if (stage === "initial") {
      return {
        opacity: 0,
        transform: "scale(0.8)",
        filter: "blur(8px)",
      };
    } else if (stage === "enter") {
      return {
        opacity: 1,
        transform: "scale(1)",
        filter: "blur(0px)",
      };
    } else if (stage === "exit") {
      return {
        opacity: 0,
        transform: "scale(1.25)",
        filter: "blur(12px)",
      };
    }
    return {
      opacity: 0,
      transform: "scale(1.25)",
      filter: "blur(12px)",
    };
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
      style={{
        transition: "all 0.8s cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      {/* Фоновый оверлей */}
      <div 
        className="absolute inset-0"
        style={getOverlayStyle()}
      />
      
      {/* Свечение позади капли */}
      {stage !== "initial" && (
        <div 
          className="absolute inset-0 flex items-center justify-center"
          style={{
            transition: "all 0.8s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <div 
            className="absolute w-64 h-64 rounded-full"
            style={{
              background: "radial-gradient(circle, rgba(251, 146, 60, 0.3) 0%, rgba(124, 58, 237, 0.2) 50%, transparent 100%)",
              filter: "blur(2xl)",
              opacity: stage === "exit" ? 0 : 1,
              transition: "all 0.8s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          />
        </div>
      )}
      
      {/* Капля */}
      <div 
        className="relative z-10"
        style={{
          transition: "all 0.8s cubic-bezier(0.22, 1, 0.36, 1)",
          ...getDropStyle(),
        }}
      >
        <svg 
          width="96"
          height="96"
          xmlns="http://www.w3.org/2000/svg" 
          viewBox="0 0 64 64" 
          fill="none"
        >
          <defs>
            <linearGradient id="dusk-sunset" x1="32" y1="6" x2="32" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="25%" stopColor="#FB923C" />
              <stop offset="55%" stopColor="#F43F5E" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
            <radialGradient id="dusk-highlight" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(23 24) rotate(55) scale(10 14)">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path
            d="M32 5C32 5 11 27.5 11 40.5C11 52.374 20.402 60 32 60C43.598 60 53 52.374 53 40.5C53 27.5 32 5 32 5Z"
            fill="url(#dusk-sunset)"
          />
          <ellipse cx="23.5" cy="26" rx="5" ry="8.5" transform="rotate(-18 23.5 26)" fill="url(#dusk-highlight)" />
        </svg>
      </div>
    </div>
  );
}