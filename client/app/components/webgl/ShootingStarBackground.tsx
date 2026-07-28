"use client";

import { useEffect, useRef } from "react";
import {
  createShootingStarScene,
  type ShootingStarSceneQuality,
} from "./createShootingStarScene";

const getSceneQuality = (width: number): ShootingStarSceneQuality => {
  if (width < 640) {
    return "mobile";
  }

  if (width < 1024) {
    return "tablet";
  }

  return "desktop";
};

const getPixelRatio = (quality: ShootingStarSceneQuality) => {
  const maxRatio =
    quality === "desktop" ? 1.5 : quality === "tablet" ? 1.35 : 1.2;
  return Math.min(window.devicePixelRatio || 1, maxRatio);
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export default function ShootingStarBackground() {
  const rootRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const stickyLayer = stickyRef.current;
    const canvas = canvasRef.current;

    if (!root || !stickyLayer || !canvas) {
      return;
    }

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const scrollProgressRef = { current: 0 };
    let currentQuality = getSceneQuality(stickyLayer.clientWidth);
    let shootingStarScene: ReturnType<typeof createShootingStarScene> | null =
      null;
    let hasWebGLFailed = false;
    let hasContextLost = false;
    let isInViewport =
      root.getBoundingClientRect().bottom > 0 &&
      root.getBoundingClientRect().top < window.innerHeight;
    let scrollFrame = 0;

    const readScrollProgress = () => {
      const rect = root.getBoundingClientRect();
      const travelDistance = Math.max(1, rect.height - window.innerHeight);
      scrollProgressRef.current = clamp(-rect.top / travelDistance, 0, 1);
    };

    const shouldRunScene = () =>
      Boolean(shootingStarScene) &&
      isInViewport &&
      document.visibilityState === "visible" &&
      !reducedMotionQuery.matches &&
      !hasContextLost;

    const syncSceneLoop = () => {
      if (!shootingStarScene) {
        return;
      }

      if (shouldRunScene()) {
        shootingStarScene.start(() => scrollProgressRef.current);
      } else {
        shootingStarScene.stop();
      }
    };

    const disposeScene = () => {
      shootingStarScene?.dispose();
      shootingStarScene = null;
    };

    const createScene = () => {
      if (
        shootingStarScene ||
        hasWebGLFailed ||
        hasContextLost ||
        reducedMotionQuery.matches ||
        !("WebGLRenderingContext" in window)
      ) {
        return;
      }

      const { width, height } = stickyLayer.getBoundingClientRect();

      try {
        shootingStarScene = createShootingStarScene({
          canvas,
          height,
          pixelRatio: getPixelRatio(currentQuality),
          quality: currentQuality,
          width,
        });
        readScrollProgress();
        syncSceneLoop();
      } catch {
        hasWebGLFailed = true;
        disposeScene();
      }
    };

    const resizeScene = () => {
      const { width, height } = stickyLayer.getBoundingClientRect();
      const nextQuality = getSceneQuality(width);

      if (nextQuality !== currentQuality) {
        disposeScene();
        currentQuality = nextQuality;
        createScene();
        return;
      }

      shootingStarScene?.resize(
        width,
        height,
        getPixelRatio(currentQuality),
      );
    };

    const queueScrollRead = () => {
      if (scrollFrame) {
        return;
      }

      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0;
        readScrollProgress();
      });
    };

    const handleMotionPreferenceChange = () => {
      if (reducedMotionQuery.matches) {
        disposeScene();
      } else {
        createScene();
      }
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      hasContextLost = true;
      disposeScene();
    };

    readScrollProgress();
    createScene();

    const resizeObserver = new ResizeObserver(() => {
      resizeScene();
      queueScrollRead();
    });
    resizeObserver.observe(stickyLayer);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isInViewport = Boolean(entry?.isIntersecting);
        syncSceneLoop();
      },
      { threshold: 0.01 },
    );
    intersectionObserver.observe(root);

    window.addEventListener("scroll", queueScrollRead, { passive: true });
    window.addEventListener("resize", queueScrollRead);
    document.addEventListener("visibilitychange", syncSceneLoop);
    canvas.addEventListener("webglcontextlost", handleContextLost);
    reducedMotionQuery.addEventListener("change", handleMotionPreferenceChange);

    return () => {
      if (scrollFrame) {
        window.cancelAnimationFrame(scrollFrame);
      }

      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("scroll", queueScrollRead);
      window.removeEventListener("resize", queueScrollRead);
      document.removeEventListener("visibilitychange", syncSceneLoop);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      reducedMotionQuery.removeEventListener(
        "change",
        handleMotionPreferenceChange,
      );
      disposeScene();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-clip"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_58%_42%,rgba(14,165,233,0.2),transparent_35%),radial-gradient(ellipse_at_72%_18%,rgba(37,99,235,0.18),transparent_36%),radial-gradient(circle_at_18%_56%,rgba(6,182,212,0.1),transparent_34%),linear-gradient(180deg,#010713_0%,#06152d_48%,#020a18_100%)]" />
      <div ref={stickyRef} className="sticky top-0 h-screen overflow-clip">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_54%_48%,rgba(125,211,252,0.055)_0%,transparent_46%),radial-gradient(ellipse_at_55%_48%,transparent_34%,rgba(2,8,23,0.08)_72%,rgba(1,6,17,0.44)_100%),linear-gradient(90deg,rgba(2,8,23,0.5)_0%,rgba(2,8,23,0.16)_38%,transparent_68%,rgba(2,8,23,0.08)_100%)]" />
      </div>
    </div>
  );
}
