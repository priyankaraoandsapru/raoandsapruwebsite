// Squarified treemap: boxes in percent of the frame, each with an area proportional to its value (largest first).
export type Box = { x: number; y: number; w: number; h: number };

export function squarify(values: number[], aspect: number): Box[] {
  const total = values.reduce((a, b) => a + b, 0);
  const boxes: Box[] = [];
  // the free rectangle, in a frame `aspect` wide and 1 high
  let [x, y, w, h] = [0, 0, aspect, 1];
  const areas = values.map((v) => (v / total) * aspect);
  // how far from square the worst box of a row along a side is
  const worst = (row: number[], side: number) => {
    const depth = row.reduce((a, b) => a + b, 0) / side;
    return Math.max(...row.map((a) => Math.max(a / depth / depth, (depth * depth) / a)));
  };
  while (areas.length) {
    const side = Math.min(w, h);
    const row = [areas.shift()!];
    while (areas.length && worst([...row, areas[0]], side) <= worst(row, side)) row.push(areas.shift()!);
    const depth = row.reduce((a, b) => a + b, 0) / side;
    let offset = 0;
    for (const a of row) {
      const length = a / depth;
      const box = w >= h ? { x, y: y + offset, w: depth, h: length } : { x: x + offset, y, w: length, h: depth };
      boxes.push({ x: (box.x / aspect) * 100, y: box.y * 100, w: (box.w / aspect) * 100, h: box.h * 100 });
      offset += length;
    }
    if (w >= h) [x, w] = [x + depth, w - depth];
    else [y, h] = [y + depth, h - depth];
  }
  return boxes;
}
