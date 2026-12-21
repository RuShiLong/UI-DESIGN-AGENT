import React, { useEffect, useRef } from "react";
export default function Waves() {
  const ref = useRef();
  useEffect(() => {
    const draw = () => {
      const c = ref.current,
        w = c.offsetWidth,
        h = c.offsetHeight,
        d = Math.min(2, devicePixelRatio);
      c.width = w * d;
      c.height = h * d;
      const a = c.getContext("2d");
      a.scale((d * w) / 1440, (d * h) / 520);
      let seed = 7;
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      a.globalCompositeOperation = "lighter";
      for (let side = 0; side < 2; side++) {
        a.save();
        if (side) {
          a.translate(1440, 0);
          a.scale(-1, 1);
        }
        const g = a.createLinearGradient(0, 0, 620, 0);
        g.addColorStop(0, side ? "#8246ff" : "#394dff");
        g.addColorStop(0.28, side ? "#6244fc" : "#4266ff");
        g.addColorStop(0.56, "#512deb");
        g.addColorStop(1, "#18085b00");
        a.strokeStyle = g;
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 270; i++) {
            const t = i / 270;
            a.beginPath();
            a.moveTo(
              -50,
              side ? 125 + t * 240 + j * 23 : 135 + 220 * t + j * 32,
            );
            a.bezierCurveTo(
              105,
              side ? 104 + t * 340 : 139 + t * 350,
              205,
              side ? 386 - t * 80 + j * 92 : 400 - t * 130 + j * 83,
              365,
              side ? 330 + t * 102 : 345 + t * 94,
            );
            a.bezierCurveTo(490, 320 + t * 160, 580, 240 + t * 120, 730, 340);
            a.lineWidth = 0.5 + rand() * 0.9;
            a.globalAlpha =
              (0.02 + Math.pow(1 - t, 5) * 0.27 + rand() * 0.045) *
              (j === 0 ? 1 : 0.43);
            a.stroke();
          }
        a.restore();
      }
      for (let i = 0; i < 780; i++) {
        a.globalAlpha = rand() * 0.7;
        a.fillStyle = "#b1bfff";
        let r = rand() ** 4 * 1.7 + 0.3;
        a.fillRect(rand() * 1440, rand() * 480, r, r);
      }
    };
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, []);
  return <canvas ref={ref} className="waves" />;
}
