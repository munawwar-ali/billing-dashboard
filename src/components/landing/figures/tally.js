// Generated from figures/tally.js. Edit that file, not this one.
import HL from "../hairline";
/**
 * Tally: the BillFlow mark as solids. Four posts and the bar across them, one
 * for each step from request to invoice. The part under the pointer lifts; the
 * page can also choose a part as the reader scrolls.
 */
const { Cam, clamp, facing, fit, hull, poly, proj, rings, prism, solid, put, mk, register, pointer, disposer, tween, tset, tval, tdone } = HL;

const STEPS = ["a call arrives", "token checked", "quota checked", "call counted", "invoice raised"];
const T = 16, GAP = 34, H = 108, Y = 20, X = [0, GAP, GAP * 2, GAP * 3], END = GAP * 3 + T;
const BAR = [[-20, -8], [END + 20, 126]], BT = 15, BY = Y + T + 8, BD = 9;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let lift = value;
  const C = Cam(45, 0.5, 1.5);
  fit(C, [[-20, 0, 0], [END + 20, BY + BD, 0], [-20, BY + BD, 0], [END + 20, 0, 0], [-20, BY, -8], [END + 20, BY, 126 + BT + 26], [0, Y, H + 26], [END, Y, H + 26]], 200, 162);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const posts = X.map((x) => ({ s: solid(g), x, z: tween(0) }));
  const barG = mk("g", {}, g);
  const bar = { sil: mk("path", { class: "sil" }, barG), face: mk("path", { class: "nf" }, barG), z: tween(0) };

  const drawPost = (i, z) => {
    const p = posts[i];
    const [ring, inner] = rings(p.x, Y, p.x + T, Y + T, 5, 1.6);
    put(p.s, prism(P, front, ring, inner, z, z + H));
  };
  const drawBar = (z) => {
    const at = (y) => [P(BAR[0][0], y, BAR[0][1] + z), P(BAR[1][0], y, BAR[1][1] + z), P(BAR[1][0], y, BAR[1][1] + BT + z), P(BAR[0][0], y, BAR[0][1] + BT + z)];
    bar.sil.setAttribute("d", poly(hull(at(BY).concat(at(BY + BD)))));
    bar.face.setAttribute("d", poly(at(BY + BD)));
  };

  const board = register(stage, (_dt, now) => {
    let moving = false;
    posts.forEach((p, i) => { drawPost(i, tval(p.z, now)); if (!tdone(p.z, now)) moving = true; });
    drawBar(tval(bar.z, now));
    return moving || !tdone(bar.z, now);
  });
  bag.add(board.unregister);

  let act = -2;
  function show(a) {
    if (a === act) return;
    const now = performance.now();
    act = a;
    const on = a < 0 ? 4 : a;
    posts.forEach((p, i) => { tset(p.z, a === i ? lift : 0, now, Math.abs(i - on) * 40); p.s.sil.classList.toggle("hi", i === on); });
    tset(bar.z, a === 4 ? lift : 0, now, 0);
    bar.sil.classList.toggle("hi", on === 4);
    read.textContent = a < 0 ? "rest" : STEPS[a];
    board.wake();
  }
  show(-1);

  const centres = posts.map((p) => P(p.x + T / 2, Y + T / 2, H * 0.75)).concat([P(END + 14, BY + BD, BAR[1][1])]);
  const hit = ([x, y]) => {
    const d = centres.map(([cx, cy], i) => Math.hypot(x - cx, (y - cy) * (i < 4 ? 0.35 : 1)));
    const i = d.indexOf(Math.min(...d));
    return d[i] < 30 ? i : -1;
  };
  bag.add(pointer(stage, { move: (p) => show(hit(p)), leave: () => show(-1) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { lift = clamp(v, 6, 26); }, show, destroy: bag.dispose };
}

export default ({
  name: "tally",
  means: "Five strokes of a tally: the one under the pointer lifts, one for each step to an invoice.",
  rules: [1, 2, 4, 8],
  range: [14, 24, 26],
  tour: [[140, 150], [200, 170], [290, 120], null],
  mount,
});
