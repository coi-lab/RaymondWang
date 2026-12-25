import React, { useEffect, useRef, useState } from 'react';

// Gold PCB traces that run just inside the edges of a project photo. CSS fades them in on hover and keyboard focus.
// Each route turns one corner of the tile: it starts on side `from`, follows the edges, and ends in a via.
const INNER = 12;
const PITCH = 7;
const CHAMFER = 22;

// Keeps neighbouring traces the same distance apart through the 45 degree corner.
const chamferAt = (gap) => CHAMFER - (gap - INNER) * (2 - Math.SQRT2);

// One trace around the top-left corner. `down` and `across` are how far it runs along each edge.
function cornerTrace(gap, down, across, jogAt) {
  const cut = chamferAt(gap);
  const points = [[gap, down], [gap, cut + gap], [cut + gap, gap]];
  if (jogAt) {
    points.push([jogAt, gap], [jogAt + PITCH, gap + PITCH], [across, gap + PITCH]);
  } else {
    points.push([across, gap]);
  }
  return points;
}

function routes(width, height, variant) {
  const flipX = ([x, y]) => [width - x, y];
  const flipY = ([x, y]) => [x, height - y];
  const shift = [0, 0.05, -0.04][variant % 3];
  const w = (part) => width * (part + shift);
  const h = (part) => height * (part - shift);

  const traces = [
    // Main bundle
    cornerTrace(INNER, h(0.5), w(0.5)),
    cornerTrace(INNER + PITCH, h(0.4), w(0.38)),
    cornerTrace(INNER + 2 * PITCH, h(0.32), w(0.3)),
    // Opposite bundle
    ...[
      cornerTrace(INNER, h(0.52), w(0.5)),
      cornerTrace(INNER + PITCH, h(0.42), w(0.36)),
      cornerTrace(INNER + 2 * PITCH, h(0.3), w(0.3)),
    ].map((trace) => trace.map(flipX).map(flipY)),
    // Single traces that close the other two corners
    cornerTrace(INNER, h(0.38), w(0.44), w(0.3)).map(flipX),
    cornerTrace(INNER, h(0.38), w(0.44), w(0.3)).map(flipY),
  ];
  return variant % 2 ? traces.map((trace) => trace.map(flipX)) : traces;
}

const toPath = (points) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;

export default function GoldTraces({ variant = 0 }) {
  const ref = useRef(null);
  const [size, setSize] = useState(null);

  useEffect(() => {
    const tile = ref.current.parentElement;
    const observer = new ResizeObserver(() => setSize([tile.offsetWidth, tile.offsetHeight]));
    observer.observe(tile);
    return () => observer.disconnect();
  }, []);

  const traces = size ? routes(...size, variant) : [];
  const vias = traces.flatMap((points) => [points[0], points[points.length - 1]]);

  return (
    <svg className="gold-traces" ref={ref} aria-hidden="true" focusable="false">
      <path className="trace-glow" d={traces.map(toPath).join('')} />
      <path className="trace-line" d={traces.map(toPath).join('')} />
      {traces.map((points, index) => <path key={index} className="trace-light" pathLength="100" d={toPath(points)} />)}
      {vias.map(([x, y], index) => <circle key={index} className="trace-via" cx={x} cy={y} r="2.6" />)}
    </svg>
  );
}
