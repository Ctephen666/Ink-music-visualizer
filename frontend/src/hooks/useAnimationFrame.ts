import { useEffect, useRef } from "react";

// 【通用 Hook】封装 requestAnimationFrame，向调用方提供帧间隔和累计时间。
export function useAnimationFrame(
  callback: (deltaTime: number, elapsedTime: number) => void,
  enabled = true,
) {
  const requestRef = useRef<number | null>(null);
  const previousTimeRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    const animate = (time: number) => {
      if (startTimeRef.current === null) {
        startTimeRef.current = time;
      }
      const previousTime = previousTimeRef.current ?? time;
      const deltaTime = time - previousTime;
      previousTimeRef.current = time;

      callbackRef.current(deltaTime, time - startTimeRef.current);
      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current !== null) {
        cancelAnimationFrame(requestRef.current);
      }
      previousTimeRef.current = null;
      startTimeRef.current = null;
    };
  }, [enabled]);
}
