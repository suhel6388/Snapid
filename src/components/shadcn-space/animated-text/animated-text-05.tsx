"use client";

import { useSyncExternalStore } from "react";
import { motion, type Transition, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type TextShimmerWaveProps = {
  children: string;
  as?: "p" | "span" | "h1" | "h2" | "div";
  className?: string;
  charClassName?: string;
  baseColor?: string;
  gradientColor?: string;
  lightBaseColor?: string;
  lightGradientColor?: string;
  duration?: number;
  zDistance?: number;
  xDistance?: number;
  yDistance?: number;
  spread?: number;
  scaleDistance?: number;
  rotateYDistance?: number;
  transition?: Transition;
};

const MOTION_ELEMENTS = {
  p: motion.p,
  span: motion.span,
  h1: motion.h1,
  h2: motion.h2,
  div: motion.div,
} as const;

function subscribeDarkClass(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getIsDarkSnapshot() {
  return document.documentElement.classList.contains("dark");
}

function getIsDarkServerSnapshot() {
  return false;
}

export function TextShimmerWave({
  children,
  as: Component = "p",
  className,
  charClassName,
  baseColor: customBaseColor,
  gradientColor: customGradientColor,
  lightBaseColor,
  lightGradientColor,
  duration = 1,
  zDistance = 10,
  xDistance = 2,
  yDistance = -2,
  spread = 1,
  scaleDistance = 1.1,
  rotateYDistance = 10,
  transition,
}: TextShimmerWaveProps) {
  const MotionComponent = MOTION_ELEMENTS[Component];
  const prefersReducedMotion = useReducedMotion();

  const isDark = useSyncExternalStore(
    subscribeDarkClass,
    getIsDarkSnapshot,
    getIsDarkServerSnapshot,
  );

  const baseColor = isDark
    ? (customBaseColor ?? "#71717a")
    : (lightBaseColor ?? "#334155");
  const gradientColor = isDark
    ? (customGradientColor ?? "#ffffff")
    : (lightGradientColor ?? "#0f172a");

  if (prefersReducedMotion) {
    const StaticComponent = Component;
    return (
      <StaticComponent
        className={cn("relative inline-block", className)}
        style={{ color: gradientColor }}
      >
        {children}
      </StaticComponent>
    );
  }

  return (
    <MotionComponent
      className={cn("relative inline-block [perspective:500px]", className)}
      style={{ color: baseColor }}
    >
      {children.split("").map((char, i) => {
        const delay = (i * duration * (1 / spread)) / children.length;

        return (
          <motion.span
            key={`${char}-${i}-${isDark}`}
            className={cn(
              "inline-block whitespace-pre [transform-style:preserve-3d]",
              charClassName,
            )}
            initial={{
              translateZ: 0,
              scale: 1,
              rotateY: 0,
              color: baseColor,
            }}
            animate={{
              translateZ: [0, zDistance, 0],
              translateX: [0, xDistance, 0],
              translateY: [0, yDistance, 0],
              scale: [1, scaleDistance, 1],
              rotateY: [0, rotateYDistance, 0],
              color: [baseColor, gradientColor, baseColor],
            }}
            transition={{
              duration,
              repeat: Infinity,
              repeatDelay: (children.length * 0.05) / spread,
              delay,
              ease: "easeInOut",
              ...transition,
            }}
          >
            {char}
          </motion.span>
        );
      })}
    </MotionComponent>
  );
}

export default function TextShimmerMotion() {
  return (
    <TextShimmerWave
      duration={1}
      spread={1}
      zDistance={1}
      scaleDistance={1.1}
      rotateYDistance={20}
      charClassName="text-xl sm:text-2xl"
    >
      Shadcnspace generating your table...
    </TextShimmerWave>
  );
}
