// Search algorithms used by the home-page demo and the Search Explorer.
// grid: array of rows; 0 = road (cost 1), 1 = wall, 5 = mud (cost 5)
function runSearch(grid, start, goal, algo) {
  const R = grid.length, C = grid[0].length, id = (r, c) => r * C + c;
  const h = n => Math.abs(Math.floor(n / C) - goal[0]) + Math.abs(n % C - goal[1]);
  const S = id(...start), G = id(...goal), g = { [S]: 0 }, parent = {}, done = new Set(), steps = [];
  let frontier = [S], order = { [S]: 0 }, tick = 1;
  const score = n => algo === "ucs" ? g[n] : algo === "greedy" ? h(n) : g[n] + h(n);
  const take = () => {
    if (algo === "bfs") return frontier.shift();
    if (algo === "dfs") return frontier.pop();
    let b = 0;
    for (let i = 1; i < frontier.length; i++) {
      const d = score(frontier[i]) - score(frontier[b]);
      if (d < 0 || (d === 0 && h(frontier[i]) < h(frontier[b])) ) b = i;
    }
    return frontier.splice(b, 1)[0];
  };
  while (frontier.length) {
    const n = take();
    if (done.has(n)) continue;
    done.add(n);
    steps.push({ node: n, g: g[n], h: h(n), frontier: [...new Set(frontier)].filter(x => !done.has(x)) });
    if (n === G) break;
    const r = Math.floor(n / C), c = n % C;
    for (const [dr, dc] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) {
      const a = r + dr, b = c + dc;
      if (a < 0 || b < 0 || a >= R || b >= C || grid[a][b] === 1) continue;
      const m = id(a, b), cost = g[n] + (grid[a][b] === 5 ? 5 : 1);
      if (done.has(m)) continue;
      if (algo === "bfs") { if (m in g) continue; g[m] = cost; parent[m] = n; frontier.push(m); }
      else if (algo === "dfs") { g[m] = cost; parent[m] = n; frontier.push(m); }
      else if (!(m in g) || cost < g[m]) { const isNew = !(m in g); g[m] = cost; parent[m] = n; if (isNew) frontier.push(m); }
    }
  }
  const found = done.has(G), path = [];
  if (found) for (let n = G; n !== undefined; n = n === S ? undefined : parent[n]) path.unshift(n);
  return { found, steps, path, expanded: done.size, length: found ? path.length - 1 : null, cost: found ? g[G] : null };
}
function drawGrid(ctx, W, grid, start, goal, res, upto, cursor) {
  const R = grid.length, C = grid[0].length, s = W / C, col = { 0: "#fff", 1: "#33425f", 5: "#c9b28f" };
  ctx.clearRect(0, 0, W, s * R);
  const seen = new Set(), fr = new Set();
  if (res) { res.steps.slice(0, upto).forEach(x => seen.add(x.node)); (res.steps[upto - 1]?.frontier || []).forEach(x => fr.add(x)); }
  const end = res && upto >= res.steps.length, path = new Set(end ? res.path : []);
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const n = r * C + c, x = c * s, y = r * s;
    ctx.fillStyle = col[grid[r][c]]; ctx.fillRect(x, y, s, s);
    if (seen.has(n) || fr.has(n)) { ctx.fillStyle = seen.has(n) ? "#9fd3d6" : "#ffc24b"; const p = grid[r][c] === 5 ? s * .2 : 1; ctx.fillRect(x + p, y + p, s - 2 * p, s - 2 * p); }
    if (path.has(n)) { ctx.fillStyle = "#d1355b"; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s * .2, 0, 7); ctx.fill(); }
    ctx.strokeStyle = "#d3dcea"; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, s, s);
  }
  ctx.font = `700 ${s * .6}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (const [p, t] of [[start, "S"], [goal, "G"]]) { ctx.fillStyle = "#14233f"; ctx.fillRect(p[1] * s + 2, p[0] * s + 2, s - 3, s - 3); ctx.fillStyle = "#fff"; ctx.fillText(t, (p[1] + .5) * s, (p[0] + .54) * s); }
  if (cursor) { ctx.strokeStyle = "#d1355b"; ctx.lineWidth = 3; ctx.strokeRect(cursor[1] * s + 2, cursor[0] * s + 2, s - 4, s - 4); }
}
function parseMap(rows) { return rows.map(r => [...r].map(ch => ch === "#" ? 1 : ch === "~" ? 5 : 0)); }
function heroDemo(canvas) {
  const grid = parseMap(["..............", "...####..~~~..", "......#..~~~..", "..###.#..~~~..", "....#.#.......", "....#.####.#..", "..........#...", "..........#..."]);
  const st = [4, 1], go = [6, 12], res = runSearch(grid, st, go, "astar"), ctx = canvas.getContext("2d");
  const paint = i => drawGrid(ctx, canvas.width, grid, st, go, res, i);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return paint(res.steps.length);
  let i = 0; paint(0);
  const t = setInterval(() => { paint(++i); if (i >= res.steps.length) clearInterval(t); }, 90);
}
if (typeof module !== "undefined") module.exports = { runSearch, parseMap };
