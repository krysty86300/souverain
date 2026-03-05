"use client";

import { motion } from "framer-motion";

interface C5RadarProps {
  data: {
    clarity: number;
    control: number;
    coverage: number;
    compliance: number;
    confidence: number;
  };
}

const labels = [
  { key: "clarity", label: "Clarte", angle: -90 },
  { key: "control", label: "Controle", angle: -18 },
  { key: "coverage", label: "Couverture", angle: 54 },
  { key: "compliance", label: "Conformite", angle: 126 },
  { key: "confidence", label: "Confiance", angle: 198 },
];

export default function C5Radar({ data }: C5RadarProps) {
  const size = 220;
  const center = size / 2;
  const maxRadius = 80;

  const getPoint = (angle: number, value: number) => {
    const rad = (angle * Math.PI) / 180;
    const r = (value / 100) * maxRadius;
    return {
      x: center + r * Math.cos(rad),
      y: center + r * Math.sin(rad),
    };
  };

  const dataPoints = labels.map((l) => {
    const value = data[l.key as keyof typeof data];
    return getPoint(l.angle, value);
  });

  const pathData =
    dataPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ") + " Z";

  const gridLevels = [25, 50, 75, 100];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center"
    >
      <p className="text-sm tracking-[0.15em] uppercase text-text-muted mb-3">
        Note de Confort C5
      </p>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {gridLevels.map((level) => (
          <polygon
            key={level}
            points={labels
              .map((l) => {
                const p = getPoint(l.angle, level);
                return `${p.x},${p.y}`;
              })
              .join(" ")}
            fill="none"
            stroke="#2A2A2A"
            strokeWidth="1"
          />
        ))}
        {labels.map((l) => {
          const p = getPoint(l.angle, 100);
          return (
            <line
              key={l.key}
              x1={center}
              y1={center}
              x2={p.x}
              y2={p.y}
              stroke="#2A2A2A"
              strokeWidth="1"
            />
          );
        })}
        <motion.path
          d={pathData}
          fill="rgba(212, 175, 55, 0.15)"
          stroke="#D4AF37"
          strokeWidth="2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
        />
        {dataPoints.map((p, i) => (
          <motion.circle
            key={labels[i].key}
            cx={p.x}
            cy={p.y}
            r="4"
            fill="#D4AF37"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.8 + i * 0.1 }}
          />
        ))}
        {labels.map((l) => {
          const value = data[l.key as keyof typeof data];
          const p = getPoint(l.angle, 120);
          return (
            <text
              key={l.key}
              x={p.x}
              y={p.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-text-muted"
              style={{ fontSize: "10px" }}
            >
              {l.label} ({value})
            </text>
          );
        })}
      </svg>
    </motion.div>
  );
}
