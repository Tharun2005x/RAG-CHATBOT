import React, { useEffect, useRef } from "react";

export function Crane({ size = 38 }) {
  return (
    <svg width={size} viewBox="0 0 88 72" aria-hidden="true">
      <path
        fill="#3868d9"
        d="M2 29 18 18 39 29 82 4 57 45 82 40 35 63 17 24Z"
      />
      <path fill="#84b7ff" d="M17 24 35 63 39 29 18 18 2 29Z" />
      <path fill="#173f9a" d="M17 24 35 63 30 38Z M35 63 57 45 82 40Z" />
      <path fill="#598ff4" d="M35 63 39 29 82 4Z" />
      <path fill="#a4cdff" d="M39 29 53 3 52 21Z" />
    </svg>
  );
}

function paint(canvas, dark) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  const d = Math.min(devicePixelRatio, 2);
  canvas.width = w * d;
  canvas.height = h * d;
  const c = canvas.getContext("2d");
  c.scale(d, d);
  let seed = 82;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function gradient(y, b, colors) {
    const g = c.createLinearGradient(0, y, 0, b);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  c.fillStyle = gradient(
    0,
    h,
    dark
      ? ["#10192c", "#1c3359", "#5b6386", "#d59688"]
      : ["#f6f9ff", "#e1eeff", "#fff2e1", "#b8daff"],
  );
  c.fillRect(0, 0, w, h);
  if (dark)
    for (let i = 0; i < 160; i++) {
      c.fillStyle = "rgba(255,255,255," + rand() * 0.7 + ")";
      c.fillRect(rand() * w, rand() * h * 0.62, 1.4, 1.4);
    }
  const x = w * (w > 900 ? 0.88 : 0.834),
    y = h * 0.696,
    r = Math.min(w * 0.053, h * 0.064);
  const glow = c.createRadialGradient(x, y, r, x, y, r * 4);
  glow.addColorStop(0, dark ? "#ffffff44" : "#ffca8ba1");
  glow.addColorStop(1, dark ? "#ffffff00" : "#ffca8b00");
  c.fillStyle = glow;
  c.fillRect(0, 0, w, h);
  c.fillStyle = dark
    ? "#fff9db"
    : gradient(y - r, y + r, ["#ffda9b", "#ff965e"]);
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  for (const [u, v, s] of [
    [0.13, 0.554, 9],
    [0.165, 0.53, 6],
    [0.19, 0.57, 5],
    [0.102, 0.58, 4],
    [0.76, 0.637, 5],
    [0.78, 0.62, 4],
  ]) {
    c.save();
    c.translate(w * u, h * v);
    c.scale(s, s);
    c.fillStyle = dark ? "#cfdbf0" : "#426083";
    c.fill(
      new Path2D(
        "M-1 -.4 Q-.4 -.42 0 0 Q.4 -.6 1 -.58 Q.3 -.38 0 .24 Q-.4 -.23 -1 -.4",
      ),
    );
    c.restore();
  }
  const layers = [
    [
      [0.62, 0.68, 0.655, 0.735, 0.705, 0.77, 0.707, 0.73, 0.76, 0.706, 0.65],
      "#c1d4ea",
      "#f1f3fc",
    ],
    [
      [0.71, 0.66, 0.745, 0.76, 0.814, 0.77, 0.8, 0.758, 0.79, 0.726, 0.68],
      "#96b6df",
      "#e4efff",
    ],
    [
      [0.68, 0.743, 0.765, 0.82, 0.79, 0.85, 0.83, 0.81, 0.78, 0.81, 0.755],
      "#6997cd",
      "#cedff7",
    ],
    [
      [0.77, 0.81, 0.84, 0.875, 0.895, 0.88, 0.853, 0.855, 0.828, 0.78, 0.727],
      "#4777b4",
      "#a6c6ef",
    ],
    [
      [0.82, 0.86, 0.89, 0.892, 0.935, 0.958, 0.92, 0.88, 0.886, 0.855, 0.83],
      "#305c98",
      "#739ad1",
    ],
    [
      [0.838, 0.888, 0.93, 0.96, 1.02, 1.01, 0.985, 0.943, 0.918, 0.88, 0.862],
      "#183c72",
      "#3a639e",
    ],
  ];
  layers.forEach(([pts, a, b], i) => {
    const ridge = [];
    function segment(l, t, right, end) {
      if (right - l < 2) {
        ridge.push([l, t]);
        return;
      }
      const mid = (l + right) / 2,
        base =
          (t + end) / 2 + (rand() - 0.5) * Math.pow(right - l, 0.78) * 0.56;
      segment(l, t, mid, base);
      segment(mid, base, right, end);
    }
    pts
      .slice(1)
      .forEach((p, k) =>
        segment((k * w) / 10, pts[k] * h, ((k + 1) * w) / 10, p * h),
      );
    if (dark) {
      a = ["#536584", "#40577d", "#31486e", "#22395e", "#152b50", "#091c38"][i];
      b = ["#8392af", "#6b80a7", "#596f95", "#3b567e", "#294469", "#1a3051"][i];
    }
    c.fillStyle = gradient((0.63 + i * 0.05) * h, h, [a, b]);
    c.beginPath();
    c.moveTo(0, h);
    ridge.forEach(([x, y]) => c.lineTo(x, y));
    c.lineTo(w, pts.at(-1) * h);
    c.lineTo(w, h);
    c.fill();
    if (i >= 3) {
      c.fillStyle = a;
      for (const [x, y] of ridge) {
        const height =
          (0.22 + rand() ** 2) *
          (i === 5 ? 56 : i === 4 ? 19 : 8) *
          (0.35 + Math.abs(x / w - 0.5) * 1.8) *
          Math.min(h / 800, 1);
        c.beginPath();
        c.moveTo(x, y - height);
        for (let j = 1; j < 9; j++) {
          const dy = y - height + (j * height) / 8,
            dx = height * j * 0.017;
          c.lineTo(x + dx, dy);
          c.lineTo(x + dx * 0.38, dy - 1);
        }
        c.lineTo(x, y + 4);
        c.lineTo(x - height * 0.12, y);
        c.fill();
      }
    }
  });
  const pix = c.getImageData(0, 0, canvas.width, canvas.height);
  for (let k = 0; k < pix.data.length; k += 4) {
    const noise = (rand() - 0.5) * 12;
    for (let j = 0; j < 3; j++) pix.data[k + j] += noise;
  }
  c.putImageData(pix, 0, 0);
}
export function Landscape({ dark }) {
  const canvas = useRef();
  useEffect(() => {
    const el = canvas.current;
    const observer = new ResizeObserver(() => paint(el, dark));
    observer.observe(el);
    return () => observer.disconnect();
  }, [dark]);
  return (
    <canvas
      aria-hidden="true"
      ref={canvas}
      className="absolute inset-0 w-full h-full -z-10"
    />
  );
}
