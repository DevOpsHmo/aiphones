"use client";

import { useEffect, useRef } from "react";

type SignaturePadProps = {
  onChange: (empty: boolean) => void;
};

export default function SignaturePad({ onChange }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const empty = useRef(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    function resize() {
      const node = canvasRef.current;
      if (!node || !ctx) {
        return;
      }
      const ratio = window.devicePixelRatio || 1;
      const width = node.clientWidth;
      const height = node.clientHeight;
      node.width = Math.floor(width * ratio);
      node.height = Math.floor(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.strokeStyle = "#171a20";
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      empty.current = true;
      onChange(true);
    }

    function pos(event: PointerEvent) {
      const node = canvasRef.current;
      if (!node) {
        return { x: 0, y: 0 };
      }
      const box = node.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    }

    function start(event: PointerEvent) {
      const node = canvasRef.current;
      if (!node || !ctx) {
        return;
      }
      drawing.current = true;
      node.setPointerCapture(event.pointerId);
      const { x, y } = pos(event);
      ctx.beginPath();
      ctx.moveTo(x, y);
    }

    function move(event: PointerEvent) {
      if (!drawing.current || !ctx) {
        return;
      }
      const { x, y } = pos(event);
      ctx.lineTo(x, y);
      ctx.stroke();
      if (empty.current) {
        empty.current = false;
        onChange(false);
      }
    }

    function end(event: PointerEvent) {
      drawing.current = false;
      canvasRef.current?.releasePointerCapture(event.pointerId);
    }

    resize();
    window.addEventListener("resize", resize);
    canvas.addEventListener("pointerdown", start);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);

    return () => {
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", start);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", end);
      canvas.removeEventListener("pointercancel", end);
    };
  }, [onChange]);

  function clear() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) {
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    empty.current = true;
    onChange(true);
  }

  return (
    <div className="lp-sign">
      <canvas
        ref={canvasRef}
        className="lp-sign-canvas"
        aria-label="Firma del contrato"
      />
      <button type="button" className="lp-sign-clear" onClick={clear}>
        Borrar firma
      </button>
    </div>
  );
}
