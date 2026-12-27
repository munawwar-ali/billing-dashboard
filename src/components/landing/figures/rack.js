// Generated from figures/rack.js. Edit that file, not this one.
import HL from "../hairline";
/**
 * Rack: six trays, one per API route. The tray under the pointer slides out of
 * the rack. The hit test uses each tray's resting front face, so a tray that has
 * slid away cannot flip the choice. The slider is how far a tray comes out.
 */
const { Cam, clamp, facing, fit, proj, rings, prism, solid, put, mk, flatDot, place, register, pointer, disposer, tween, tset, tval, tdone, seg } = HL;

const N = 6, W = 130, D = 74, H = 15, STEP = 23, REST = 3;
const ROUTES = ["invoices list", "raise invoice", "usage history", "usage", "login", "register"];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let out = value;
  const C = Cam(45, 0.5, 1.45);
  fit(C, [[0, 0, 0], [W, D + 44, 0], [W, 0, 0], [0, D + 44, 0], [0, 0, N * STEP], [W, D, N * STEP]], 200, 164);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const trays = [];
  for (let i = 0; i < N; i++) {
    const s = solid(g);
    const slot = mk("path", { class: "nf" }, s.g);
    const lamps = [0, 1, 2].map((k) => flatDot(s.g, C, 2.2, k === 0 ? "dot m" : "dot off"));
    trays.push({ s, slot, lamps, y: tween(i === 3 ? REST + 8 : REST) });
  }

  function draw(i, dy) {
    const t = trays[i], z = i * STEP;
    const [ring, inner] = rings(0, dy, W, D + dy, 8, 1.8);
    put(t.s, prism(P, front, ring, inner, z, z + H));
    t.slot.setAttribute("d", seg(P(W * 0.34, D + dy, z + H / 2), P(W * 0.66, D + dy, z + H / 2)));
    t.lamps.forEach((el, k) => place(el, P(W - 16 - k * 9, D + dy - 10, z + H)));
  }

  const board = register(stage, (_dt, now) => {
    let moving = false;
    trays.forEach((t, i) => { draw(i, tval(t.y, now)); if (!tdone(t.y, now)) moving = true; });
    return moving;
  });
  bag.add(board.unregister);

  let act = -1;
  function show(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    trays.forEach((t, i) => {
      tset(t.y, a < 0 ? (i === 3 ? REST + 8 : REST) : i === a ? out : REST, now, Math.abs(i - from) * 40);
      const on = i === (a < 0 ? 3 : a);
      t.s.sil.classList.toggle("hi", on);
      t.lamps[0].classList.toggle("m", !on);
    });
    read.textContent = a < 0 ? "rest" : ROUTES[a];
    board.wake();
  }
  trays[3].s.sil.classList.add("hi");
  read.textContent = "rest";

  const centres = trays.map((_, i) => P(W / 2, D + REST, i * STEP + H / 2));
  const hit = ([x, y]) => {
    const d = centres.map(([cx, cy]) => Math.abs(y - cy - (x - cx) * 0.5));
    const i = d.indexOf(Math.min(...d));
    return d[i] < 18 && Math.abs(x - centres[i][0]) < 110 ? i : -1;
  };
  bag.add(pointer(stage, { move: (p) => show(hit(p)), leave: () => show(-1) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { out = clamp(v, 10, 44); }, show, destroy: bag.dispose };
}

export default ({
  name: "rack",
  means: "Six trays, one per API route: the one under the pointer slides out of the rack.",
  rules: [1, 2, 3, 8],
  range: [30, 40, 44],
  tour: [[150, 210], [160, 165], [150, 120], null],
  mount,
});
