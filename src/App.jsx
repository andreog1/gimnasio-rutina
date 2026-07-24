import React, { useState, useEffect, useCallback } from "react";
import {
  Flame, Timer, Check, ChevronLeft, ChevronRight, Ruler, Activity,
  Target, ListChecks, X, Trophy, Footprints, Zap, Anchor, Dumbbell,
  Layers, RotateCcw, Play, Pause, Sparkles
} from "lucide-react";

/* ═══════════════  TOKENS  ═══════════════ */
const C = {
  bg: "#080A09",
  glass: "rgba(255,255,255,0.045)",
  line: "rgba(255,255,255,0.09)",
  lime: "#C8FF44",
  ember: "#FF6A2B",
  text: "#E9F0E9",
  mute: "#78877D",
};
const DISPLAY = "'Bricolage Grotesque','Segoe UI',system-ui,sans-serif";
const BODY = "'Inter Tight','Segoe UI',system-ui,sans-serif";
const MONO = "'JetBrains Mono',ui-monospace,'Courier New',monospace";

/* ═══════════════  PLAN (extraído del PDF)  ═══════════════ */
const block = (w) => (w <= 2 ? 0 : w <= 4 ? 1 : 2);

const LADDER = [
  { tag: "Semanas 1 y 2 · agarre y posición", name: "Colgarse activo", reps: "3 × 20-30 s", sets: 3, rest: 120,
    detail: "Brazos estirados, sin doblar codos: hundes los hombros alejando las orejas. Ese movimiento de escápula es literalmente el primer centímetro de una dominada, y es el que casi nadie entrena." },
  { tag: "Semanas 3 y 4 · negativas", name: "Negativas de 5 segundos", reps: "3 × 3", sets: 3, rest: 120,
    detail: "Subes con un salto desde un banco hasta tener la barbilla sobre la barra, y bajas contando 5 segundos hasta estirar del todo los brazos. La bajada te hace más fuerte que la subida." },
  { tag: "Semanas 5 y 6 · dominada asistida", name: "Dominadas con banda elástica", reps: "3 × 5", sets: 3, rest: 120,
    detail: "La banda te empuja justo en la parte baja, que es donde más cuesta. Ve usando bandas cada vez más finas. Cierra con 2 negativas de 8 segundos." },
];

const MOTOR = [
  { tag: "Semanas 1 y 2 · construir la base", items: [
    { name: "Caminata en pendiente", meta: "25-30 min · pendiente 8-12 %", sets: 1, rest: 0, note: "Ritmo en el que puedas hablar con la respiración claramente elevada. Sin agarrarte de las barras: eso anula la mitad del trabajo." },
    { name: "Empuje de trineo", meta: "6 × 20 metros", sets: 6, rest: 90, note: "Si no hay trineo: caminadora en pendiente máxima empujando la barra frontal." },
    { name: "Movilidad", meta: "10 min", sets: 1, rest: 0, note: "Cadera, tobillo y espalda alta." },
  ]},
  { tag: "Semanas 3 y 4 · entra el trote", items: [
    { name: "Intervalos caminata / trote", meta: "8 rondas · 1 min trote + 2 min caminata", sets: 8, rest: 0, note: "24 minutos en total. Si el trote se siente pesado, acórtalo a 45 segundos antes que reducir las rondas." },
    { name: "Empuje de trineo", meta: "6 × 20 metros", sets: 6, rest: 90 },
    { name: "Step-up rápido a banco bajo", meta: "4 × 10 por pierna", sets: 4, rest: 60, note: "Subiendo con ritmo vivo. Tu introducción a la potencia sin impacto de aterrizaje." },
  ]},
  { tag: "Semanas 5 y 6 · asoma la velocidad", items: [
    { name: "Intervalos", meta: "10 rondas · 1 min trote + 1 min caminata", sets: 10, rest: 0 },
    { name: "Aceleraciones progresivas", meta: "4-6 × 20 m al 70-80 %", sets: 5, rest: 120, note: "Con 2 minutos de descanso completo entre cada una. No al máximo. Todavía no." },
    { name: "Pogo hops muy bajos", meta: "3 × 10", sets: 3, rest: 60, note: "Apenas despegando del suelo. Es la puerta de entrada a la pliometría." },
  ]},
];

const DAYS = [
  { id: 1, name: "Empuje", sub: "Pecho, hombros y tríceps", mins: "60 min", icon: Dumbbell, accent: C.lime,
    key: "La altura de las manos es tu marcador. Cuando llegues al suelo con 12 repeticiones limpias, probablemente esa misma semana te salga la primera dominada. Los dos progresos van juntos.",
    ex: [
      { name: "Press de banca con mancuernas", meta: "3 × 8-12", sets: 3, rest: 120, note: "Mancuernas y no barra: permiten un recorrido más natural para el hombro y no te dejan cargar más de lo que puedes controlar." },
      { name: "Press militar sentado con mancuernas", meta: "3 × 8-12", sets: 3, rest: 90, note: "Sentado y con respaldo, para que la espalda baja no tenga que estabilizar nada todavía. De pie vuelve en la Fase 1." },
      { name: "Flexiones con las manos elevadas", meta: "3 × 8-12", sets: 3, rest: 90, tracker: true, note: "Apoyas las manos en una barra del rack o un banco. Empieza a la altura que te permita 10 repeticiones limpias con el pecho llegando abajo, y baja la altura cada dos semanas." },
      { name: "Elevaciones laterales", meta: "3 × 12-15", sets: 3, rest: 60, note: "Ligeras y controladas. Los hombros anchos se construyen con repeticiones acumuladas durante meses, no con peso." },
      { name: "Extensión de tríceps en polea", meta: "3 × 12-15", sets: 3, rest: 60 },
      { name: "Face pull", meta: "3 × 15", sets: 3, rest: 45, note: "No lo saltes nunca. Es lo que compensa el trabajo de empuje y mantiene el hombro sano cuando vuelvas a cargar de verdad." },
    ],
    core: [ { name: "Plancha", meta: "3 × 20-30 s", sets: 3, rest: 45 }, { name: "Dead bug", meta: "3 × 8 por lado", sets: 3, rest: 45 } ] },

  { id: 2, name: "Piernas", sub: "Fuerza y cadena posterior, sin impacto", mins: "65 min", icon: Footprints, accent: C.lime,
    warm: "5 minutos de caminata en pendiente. El mejor calentamiento de piernas que existe, y suma trabajo aeróbico gratis.",
    key: "Profundidad antes que peso. Tu progreso no se mide en kilos sino en cuánto bajas con la espalda recta y los talones pegados al suelo. Si no llegas al paralelo, pon un banco detrás y siéntate en él en cada repetición.",
    ex: [
      { name: "Sentadilla goblet (o prensa)", meta: "3 × 10-12", sets: 3, rest: 120, note: "Mancuerna vertical pegada al pecho: esa posición te obliga sola a mantener el torso vertical y a bajar profundo." },
      { name: "Peso muerto rumano con mancuernas", meta: "3 × 10-12", sets: 3, rest: 90, note: "Bajada de 3 segundos, cadera hacia atrás, la espalda no se redondea nunca." },
      { name: "Step-up a banco", meta: "3 × 10 por pierna", sets: 3, rest: 75, note: "Banco a la altura de la rodilla o un poco menos. Empieza sin peso; las mancuernas entran en la semana 3." },
      { name: "Curl femoral en máquina", meta: "3 × 12", sets: 3, rest: 60 },
      { name: "Puente de glúteo o hip thrust", meta: "3 × 12-15 · pausa 2 s", sets: 3, rest: 60, note: "Empieza con el puente en el suelo y pasa al hip thrust con banco cuando saques 20 repeticiones fáciles." },
      { name: "Gemelo de pie", meta: "3 × 12-15", sets: 3, rest: 45, note: "Este bloque no se negocia. Es lo que va a permitir que en unas semanas corras sin que la canilla o el Aquiles protesten." },
      { name: "Tibial raises", meta: "3 × 15", sets: 3, rest: 45 },
    ],
    core: [ { name: "Pallof press", meta: "3 × 10 por lado", sets: 3, rest: 45 }, { name: "Plancha lateral", meta: "3 × 20 s por lado", sets: 3, rest: 45 } ] },

  { id: 3, name: "Tracción", sub: "Espalda, bíceps y el camino a la dominada", mins: "60 min", icon: Anchor, accent: C.lime,
    key: "El remo invertido es tu atajo real. Suena menos glamoroso que colgarte de la barra a pelear, pero es lo que de verdad construye la fuerza de tracción cuando aún no llegas. Baja la barra un poco cada dos semanas.",
    ex: [
      { name: "Remo invertido", meta: "3 × 8-12", sets: 3, rest: 90, star: true, note: "La dominada horizontal: cuanto más baja la barra y más horizontal quedes, más duro. El ejercicio más importante de tu Fase 0." },
      { name: "Jalón al pecho", meta: "3 × 10-12", sets: 3, rest: 90, note: "Cuando logres jalar tu propio peso corporal por 6 repeticiones, la dominada está a la vuelta de la esquina." },
      { name: "Remo con mancuerna a una mano", meta: "3 × 10-12 por lado", sets: 3, rest: 75 },
      { name: "__LADDER__", meta: "", sets: 3, rest: 120 },
      { name: "Curl martillo", meta: "3 × 10-12", sets: 3, rest: 60 },
      { name: "Face pull", meta: "3 × 15", sets: 3, rest: 45 },
    ], core: [] },

  { id: 4, name: "Motor", sub: "Reconstruir el corazón y los tendones", mins: "45-55 min", icon: Flame, accent: C.ember, progressive: true,
    key: "El impacto se gana. Cada zancada manda entre dos y tres veces tu peso corporal a la rodilla y al tobillo. Tu corazón va a estar listo para correr bastante antes que tus tendones, y ese desfase es exactamente donde se lesiona el que vuelve.",
    rule: "No subas más de un 10 % el volumen de carrera de una semana a la siguiente. Si una semana te sientes mal, repítela tal cual en vez de avanzar. Nadie lleva la cuenta.",
    ex: [],
    core: [ { name: "Dead bug", meta: "3 × 8 por lado", sets: 3, rest: 45 }, { name: "Plancha", meta: "3 × 30 s", sets: 3, rest: 45 }, { name: "Pallof press", meta: "3 × 10 por lado", sets: 3, rest: 45 } ] },

  { id: 5, name: "Cuerpo completo", sub: "Volumen ligero, core y motor aeróbico", mins: "60 min", icon: Layers, accent: C.lime,
    key: "Si terminas la semana con ganas de entrenar el lunes, la fase está bien calibrada. Si llegas al viernes arrastrándote, quita una serie de cada ejercicio en todos los días.",
    ex: [
      { name: "Press inclinado con mancuernas", meta: "3 × 10-12", sets: 3, rest: 75 },
      { name: "Remo en máquina con pecho apoyado", meta: "3 × 10-12", sets: 3, rest: 75 },
      { name: "Sentadilla goblet o prensa", meta: "3 × 12-15", sets: 3, rest: 90 },
      { name: "Peso muerto a una pierna", meta: "3 × 8 por lado", sets: 3, rest: 60, note: "Ligero. Aquí lo que entrenas es el equilibrio y la estabilidad de cadera, no la fuerza." },
      { name: "Superserie de brazos", meta: "3 rondas × 12 + 12", sets: 3, rest: 60, note: "Curl con mancuernas seguido de extensión de tríceps en polea, sin descanso entre los dos." },
    ],
    core: [
      { name: "Circuito de core", meta: "3 vueltas", sets: 3, rest: 45, note: "Plancha 30 s · Dead bug 8 por lado · Puente de glúteo 15 · Equilibrio en una pierna con ojos cerrados 30 s por lado." },
      { name: "Cierre aeróbico", meta: "15 min suaves", sets: 1, rest: 0, note: "Bicicleta o caminata en pendiente a ritmo conversado. La idea es terminar la semana recuperando, no vaciándote." },
    ] },
];

const CRITERIA = [
  "Una dominada estricta, sin impulso, desde brazos estirados.",
  "Doce flexiones con las manos en el suelo, pecho llegando abajo, cuerpo recto.",
  "Sentadilla goblet, 3 series de 12 con los muslos por debajo del paralelo y sin dolor.",
  "Veinte minutos de trote continuo sin molestias en canillas ni rodillas al día siguiente.",
  "Plancha de 60 segundos sin que la cadera se hunda ni baile.",
  "Peso muerto rumano, 3 series de 12 manteniendo la espalda recta en todas las repeticiones.",
];

const WEEKPLAN = [
  { d: "LUN", label: "Empuje", on: true }, { d: "MAR", label: "Piernas", on: true },
  { d: "MIÉ", label: "Caminata", on: false }, { d: "JUE", label: "Tracción", on: true },
  { d: "VIE", label: "Motor", on: true }, { d: "SÁB", label: "Completo", on: true },
  { d: "DOM", label: "Descanso", on: false },
];

const getEx = (day, week) =>
  day.id === 4
    ? MOTOR[block(week)].items
    : day.ex.map((e) => (e.name === "__LADDER__"
        ? { ...LADDER[block(week)], meta: LADDER[block(week)].reps, note: LADDER[block(week)].detail, ladder: true }
        : e));
const allBlocks = (day, week) => [...getEx(day, week), ...day.core];

/* ═══════════════  ÁTOMOS  ═══════════════ */
const glassBox = (extra = {}) => ({
  background: C.glass,
  border: `1px solid ${C.line}`,
  borderRadius: 22,
  backdropFilter: "blur(18px)",
  WebkitBackdropFilter: "blur(18px)",
  ...extra,
});
const col = (gap) => ({ display: "flex", flexDirection: "column", gap });
const row = (gap, align = "center") => ({ display: "flex", flexDirection: "row", alignItems: align, gap });
const label = (color = C.mute, size = 10) => ({ fontFamily: MONO, fontSize: size, letterSpacing: "0.22em", color, margin: 0 });

function Ring({ pct, size = 92, stroke = 7, color = C.lime, children }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)", display: "block" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={circ - (circ * pct) / 100}
          style={{ transition: "stroke-dashoffset 900ms cubic-bezier(.22,1,.36,1)", filter: `drop-shadow(0 0 6px ${color}66)` }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", lineHeight: 1.1 }}>{children}</div>
    </div>
  );
}

/* ═══════════════  APP  ═══════════════ */
export default function App() {
  const [view, setView] = useState("dash");
  const [dayId, setDayId] = useState(1);
  const [st, setSt] = useState({ week: 1, sets: {}, hands: [], criteria: [false, false, false, false, false, false] });
  const [loaded, setLoaded] = useState(false);
  const [rest, setRest] = useState(null);
  const [celebrate, setCelebrate] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get("fase0:v2");
        if (r?.value) setSt(JSON.parse(r.value));
      } catch { /* primer arranque */ }
      setLoaded(true);
    })();
  }, []);

  const save = useCallback((next) => {
    setSt(next);
    try { window.storage.set("fase0:v2", JSON.stringify(next)); } catch { /* seguimos en memoria */ }
  }, []);

  useEffect(() => {
    if (!rest || rest.paused || rest.left <= 0) return;
    const t = setTimeout(() => setRest((r) => (r ? { ...r, left: r.left - 1 } : r)), 1000);
    return () => clearTimeout(t);
  }, [rest]);

  const key = (w, d, i) => `w${w}d${d}e${i}`;
  const doneSets = (w, d, i) => st.sets[key(w, d, i)] || 0;

  const tapSet = (day, i, n) => {
    const k = key(st.week, day.id, i);
    const cur = st.sets[k] || 0;
    const next = { ...st, sets: { ...st.sets, [k]: cur === n ? n - 1 : n } };
    save(next);
    if (n > cur) {
      const ex = allBlocks(day, st.week);
      if (ex[i]?.rest) setRest({ left: ex[i].rest, total: ex[i].rest, label: ex[i].name, paused: false });
      const full = ex.every((e, j) => (j === i ? n : next.sets[key(st.week, day.id, j)] || 0) >= e.sets);
      if (full) { setCelebrate(true); setTimeout(() => setCelebrate(false), 3400); }
    }
  };

  const sessionPct = (w, d) => {
    const day = DAYS.find((x) => x.id === d);
    const ex = allBlocks(day, w);
    const tot = ex.reduce((a, e) => a + e.sets, 0);
    const got = ex.reduce((a, e, i) => a + Math.min(doneSets(w, d, i), e.sets), 0);
    return tot ? Math.round((got / tot) * 100) : 0;
  };
  const sessionsDone = (w) => DAYS.filter((d) => sessionPct(w, d.id) === 100).length;
  const totalPct = Math.round(([1, 2, 3, 4, 5, 6].reduce((a, w) => a + sessionsDone(w), 0) / 30) * 100);
  const day = DAYS.find((d) => d.id === dayId);

  return (
    <div style={{ background: C.bg, color: C.text, fontFamily: BODY, minHeight: "100vh", position: "relative" }}>
      <style>{`
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,700;12..96,800&family=Inter+Tight:wght@400;500;600&family=JetBrains+Mono:wght@400;700&display=swap');
.f0 *, .f0 *::before, .f0 *::after { box-sizing: border-box; }
.f0 button { font-family: inherit; cursor: pointer; border: none; background: none; padding: 0; color: inherit; -webkit-tap-highlight-color: transparent; }
.f0 h1,.f0 h2,.f0 h3,.f0 p { margin: 0; }
.f0 .wrap { max-width: 720px; margin: 0 auto; padding: 22px 16px 130px; }
.f0 .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.f0 .grid7 { display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; }
.f0 .scrollx { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px; scrollbar-width: none; }
.f0 .scrollx::-webkit-scrollbar { display: none; }
@keyframes f0rise { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
.f0 .rise > * { animation: f0rise .5s cubic-bezier(.22,1,.36,1) both; }
.f0 .rise > *:nth-child(2){animation-delay:.04s} .f0 .rise > *:nth-child(3){animation-delay:.08s}
.f0 .rise > *:nth-child(4){animation-delay:.12s} .f0 .rise > *:nth-child(5){animation-delay:.16s}
.f0 .rise > *:nth-child(6){animation-delay:.20s} .f0 .rise > *:nth-child(7){animation-delay:.24s}
.f0 .rise > *:nth-child(8){animation-delay:.28s} .f0 .rise > *:nth-child(9){animation-delay:.32s}
@keyframes f0pop { 0%{transform:scale(.55)} 60%{transform:scale(1.2)} 100%{transform:scale(1)} }
.f0 .pop { animation: f0pop .34s cubic-bezier(.34,1.56,.64,1); }
@keyframes f0glow { 0%,100%{opacity:.3} 50%{opacity:.85} }
.f0 .glow { animation: f0glow 2.6s ease-in-out infinite; }
@keyframes f0spark { 0%{transform:translateY(0) scale(1);opacity:1} 100%{transform:translateY(-170px) scale(.3);opacity:0} }
.f0 .spark { animation: f0spark 1.6s ease-out forwards; }
@keyframes f0slide { from{transform:translateY(130%)} to{transform:none} }
.f0 .slideup { animation: f0slide .38s cubic-bezier(.22,1,.36,1); }
@keyframes f0grow { from { transform: scaleY(.05) } to { transform: scaleY(1) } }
.f0 .grow { animation: f0grow .85s cubic-bezier(.22,1,.36,1) both; transform-origin: bottom; }
.f0 input::placeholder { color: rgba(255,255,255,.25); }
@media (max-width: 380px) { .f0 .grid2 { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: reduce) { .f0 *, .f0 .rise > * { animation: none !important; transition: none !important } }
      `}</style>

      <div className="f0">
        <div style={{ position: "fixed", inset: 0, pointerEvents: "none",
          background: `radial-gradient(60rem 30rem at 78% -10%, ${C.lime}14, transparent 60%), radial-gradient(40rem 26rem at 0% 100%, ${C.ember}12, transparent 60%)` }} />

        <div className="wrap" style={{ position: "relative" }}>
          <Header week={st.week} setWeek={(w) => save({ ...st, week: w })} />

          {!loaded ? (
            <p style={{ padding: "80px 0", textAlign: "center", fontSize: 14, color: C.mute }}>Cargando tu registro…</p>
          ) : view === "dash" ? (
            <Dashboard st={st} totalPct={totalPct} sessionsDone={sessionsDone} sessionPct={sessionPct}
              go={(d) => { setDayId(d); setView("day"); }} setView={setView} />
          ) : view === "day" ? (
            <DayView day={day} week={st.week} doneSets={doneSets} tapSet={tapSet}
              pct={sessionPct(st.week, day.id)} setDayId={setDayId} hands={st.hands}
              addHand={(v) => save({ ...st, hands: [...st.hands, { week: st.week, v }] })} />
          ) : view === "ladder" ? (
            <LadderView week={st.week} />
          ) : (
            <Graduation criteria={st.criteria}
              toggle={(i) => { const c = [...st.criteria]; c[i] = !c[i]; save({ ...st, criteria: c }); }} />
          )}
        </div>

        <Nav view={view} setView={setView} />
        {rest && <RestPanel rest={rest} setRest={setRest} />}
        {celebrate && <Celebration />}
      </div>
    </div>
  );
}

/* ═══════════════  HEADER  ═══════════════ */
function Header({ week, setWeek }) {
  return (
    <header style={{ ...row(12, "flex-end"), justifyContent: "space-between", marginBottom: 22 }}>
      <div>
        <p style={{ ...label(C.mute, 10), marginBottom: 6 }}>LA RAMPA DE ENTRADA</p>
        <h1 style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 34, lineHeight: 0.95, letterSpacing: "-0.03em" }}>Fase 0</h1>
      </div>
      <div style={{ ...row(2), padding: 4, borderRadius: 999, background: C.glass, border: `1px solid ${C.line}` }}>
        <button onClick={() => setWeek(Math.max(1, week - 1))} style={{ padding: 8, color: C.mute, display: "flex" }} aria-label="Semana anterior">
          <ChevronLeft size={16} />
        </button>
        <div style={{ minWidth: 66, textAlign: "center" }}>
          <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.18em", color: C.mute }}>SEMANA</div>
          <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 20, lineHeight: 1.1, color: C.lime }}>
            {week}<span style={{ color: C.mute, fontSize: 12 }}>/6</span>
          </div>
        </div>
        <button onClick={() => setWeek(Math.min(6, week + 1))} style={{ padding: 8, color: C.mute, display: "flex" }} aria-label="Semana siguiente">
          <ChevronRight size={16} />
        </button>
      </div>
    </header>
  );
}

/* ═══════════════  DASHBOARD  ═══════════════ */
function Dashboard({ st, totalPct, sessionsDone, sessionPct, go, setView }) {
  const wk = st.week;
  const hechas = sessionsDone(wk);
  return (
    <div className="rise" style={col(14)}>
      {/* LA RAMPA */}
      <div style={glassBox({ padding: 20 })}>
        <div style={{ ...row(14, "flex-start"), justifyContent: "space-between", marginBottom: 18 }}>
          <div style={{ minWidth: 0 }}>
            <p style={label()}>LA RAMPA</p>
            <p style={{ marginTop: 6, fontSize: 14, color: C.mute, lineHeight: 1.45 }}>
              Seis semanas. Cada barra sube porque la carga sube contigo.
            </p>
          </div>
          <Ring pct={totalPct} size={76} stroke={6}>
            <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 18 }}>{totalPct}%</span>
            <span style={{ fontFamily: MONO, fontSize: 8, letterSpacing: ".12em", color: C.mute }}>FASE</span>
          </Ring>
        </div>

        <div style={{ ...row(8, "flex-end"), height: 132 }}>
          {[1, 2, 3, 4, 5, 6].map((w) => {
            const h = 44 + w * 13;
            const fill = (sessionsDone(w) / 5) * 100;
            const now = w === wk;
            return (
              <div key={w} style={{ flex: 1, ...col(8), alignItems: "center", justifyContent: "flex-end" }}>
                <div className="grow" style={{
                  position: "relative", width: "100%", height: h, borderRadius: 12, overflow: "hidden",
                  background: "rgba(255,255,255,0.05)", border: `1px solid ${now ? C.lime : C.line}`,
                  animationDelay: `${w * 60}ms`, boxShadow: now ? `0 0 22px ${C.lime}33` : "none",
                }}>
                  <div style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: `${fill}%`,
                    background: `linear-gradient(180deg, ${C.lime}, ${C.lime}66)`,
                    transition: "height 900ms cubic-bezier(.22,1,.36,1)" }} />
                  {now && <div className="glow" style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, transparent, ${C.lime}26)` }} />}
                </div>
                <span style={{ fontFamily: MONO, fontSize: 10, color: now ? C.lime : C.mute }}>S{w}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* CIFRAS */}
      <div className="grid2">
        <div style={glassBox({ padding: 16 })}>
          <p style={label(C.mute, 9)}>ESTA SEMANA</p>
          <p style={{ marginTop: 10, fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, lineHeight: 1 }}>
            {hechas}<span style={{ color: C.mute, fontSize: 18 }}>/5</span>
          </p>
          <p style={{ marginTop: 6, fontSize: 13, color: C.mute }}>sesiones cerradas</p>
        </div>
        <div style={glassBox({ padding: 16 })}>
          <p style={label(C.mute, 9)}>BLOQUE</p>
          <p style={{ marginTop: 10, fontFamily: DISPLAY, fontWeight: 800, fontSize: 21, lineHeight: 1.1, color: C.ember }}>
            {["Base", "Entra el trote", "Asoma la velocidad"][block(wk)]}
          </p>
          <p style={{ marginTop: 8, fontSize: 13, color: C.mute }}>{LADDER[block(wk)].name}</p>
        </div>
      </div>

      {/* SESIONES */}
      <div style={col(10)}>
        <p style={{ ...label(), paddingLeft: 4 }}>SESIONES</p>
        {DAYS.map((d) => {
          const p = sessionPct(wk, d.id);
          const Icon = d.icon;
          return (
            <button key={d.id} onClick={() => go(d.id)} style={{ width: "100%", textAlign: "left", display: "block" }}>
              <div style={glassBox({ padding: 14, ...row(14), borderColor: p === 100 ? `${d.accent}55` : C.line })}>
                <div style={{ width: 46, height: 46, flexShrink: 0, borderRadius: 15, background: `${d.accent}1a`,
                  color: d.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon size={20} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ ...row(8, "baseline") }}>
                    <span style={{ fontFamily: MONO, fontSize: 10, color: C.mute }}>DÍA {d.id}</span>
                    <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 17, whiteSpace: "nowrap",
                      overflow: "hidden", textOverflow: "ellipsis" }}>{d.name}</span>
                  </div>
                  <div style={{ marginTop: 9, height: 4, width: "100%", borderRadius: 999, overflow: "hidden", background: "rgba(255,255,255,.08)" }}>
                    <div style={{ width: `${p}%`, height: "100%", background: d.accent, transition: "width .7s cubic-bezier(.22,1,.36,1)" }} />
                  </div>
                </div>
                <span style={{ fontFamily: MONO, fontSize: 12, color: p === 100 ? d.accent : C.mute, display: "flex", flexShrink: 0 }}>
                  {p === 100 ? <Check size={18} /> : `${p}%`}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* SEMANA TIPO */}
      <div style={glassBox({ padding: 16 })}>
        <p style={{ ...label(C.mute, 9), marginBottom: 12 }}>SEMANA TIPO</p>
        <div className="grid7">
          {WEEKPLAN.map((w) => (
            <div key={w.d} style={{ borderRadius: 12, padding: "8px 3px", textAlign: "center",
              background: w.on ? "rgba(255,255,255,.05)" : "transparent",
              border: `1px solid ${w.on ? C.line : "transparent"}` }}>
              <div style={{ fontFamily: MONO, fontSize: 8, color: C.mute }}>{w.d}</div>
              <div style={{ marginTop: 4, fontSize: 9, lineHeight: 1.25, color: w.on ? C.text : C.mute }}>{w.label}</div>
            </div>
          ))}
        </div>
      </div>

      <button onClick={() => setView("grad")} style={{ width: "100%", textAlign: "left", display: "block" }}>
        <div style={glassBox({ padding: 16, ...row(12), borderColor: `${C.ember}44` })}>
          <Trophy size={18} style={{ color: C.ember, flexShrink: 0 }} />
          <span style={{ flex: 1, fontFamily: DISPLAY, fontWeight: 700, fontSize: 15 }}>Los seis criterios para pasar a la Fase 1</span>
          <span style={{ fontFamily: MONO, fontSize: 12, color: C.ember }}>{st.criteria.filter(Boolean).length}/6</span>
        </div>
      </button>
    </div>
  );
}

/* ═══════════════  DÍA  ═══════════════ */
function DayView({ day, week, doneSets, tapSet, pct, setDayId, hands, addHand }) {
  const ex = getEx(day, week);
  const Icon = day.icon;
  return (
    <div className="rise" style={col(14)}>
      <div className="scrollx">
        {DAYS.map((d) => {
          const on = d.id === day.id;
          return (
            <button key={d.id} onClick={() => setDayId(d.id)} style={{
              flexShrink: 0, borderRadius: 999, padding: "9px 16px", fontFamily: MONO, fontSize: 11,
              background: on ? d.accent : C.glass, color: on ? "#0A0C0A" : C.mute,
              border: `1px solid ${on ? d.accent : C.line}`, fontWeight: on ? 700 : 400,
            }}>DÍA {d.id}</button>
          );
        })}
      </div>

      <div style={glassBox({ padding: 20 })}>
        <div style={{ ...row(14, "flex-start"), justifyContent: "space-between" }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ ...row(7), color: day.accent, marginBottom: 6 }}>
              <Icon size={15} />
              <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: ".18em" }}>DÍA {day.id} · {day.mins.toUpperCase()}</span>
            </div>
            <h2 style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 29, lineHeight: 1.02, letterSpacing: "-0.02em" }}>{day.name}</h2>
            <p style={{ marginTop: 6, fontSize: 14, color: C.mute, lineHeight: 1.4 }}>{day.sub}</p>
          </div>
          <Ring pct={pct} size={72} stroke={6} color={day.accent}>
            <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 17 }}>{pct}%</span>
          </Ring>
        </div>
        {day.progressive && (
          <div style={{ marginTop: 16, borderRadius: 14, padding: "9px 12px", background: `${C.ember}14`, border: `1px solid ${C.ember}33` }}>
            <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: ".12em", color: C.ember }}>{MOTOR[block(week)].tag.toUpperCase()}</span>
          </div>
        )}
      </div>

      {day.warm && (
        <div style={glassBox({ padding: 16, ...row(11, "flex-start"), background: "rgba(255,255,255,.03)" })}>
          <Activity size={16} style={{ color: C.mute, flexShrink: 0, marginTop: 2 }} />
          <p style={{ fontSize: 14, color: C.mute, lineHeight: 1.5 }}>
            <b style={{ color: C.text }}>Antes de empezar. </b>{day.warm}
          </p>
        </div>
      )}

      {ex.map((e, i) => (
        <ExerciseCard key={i} e={e} i={i} accent={day.accent} done={doneSets(week, day.id, i)}
          onTap={(n) => tapSet(day, i, n)} hands={hands} addHand={addHand} />
      ))}

      {day.core.length > 0 && (
        <>
          <p style={{ ...label(), paddingLeft: 4, marginTop: 6 }}>CORE</p>
          {day.core.map((e, i) => (
            <ExerciseCard key={`c${i}`} e={e} i={ex.length + i} accent={day.accent}
              done={doneSets(week, day.id, ex.length + i)} onTap={(n) => tapSet(day, ex.length + i, n)} />
          ))}
        </>
      )}

      <div style={glassBox({ padding: 20, background: `linear-gradient(135deg, ${day.accent}12, transparent)`, borderColor: `${day.accent}33` })}>
        <p style={label(day.accent, 9)}>CLAVE DEL DÍA</p>
        <p style={{ marginTop: 10, fontSize: 15, lineHeight: 1.6 }}>{day.key}</p>
        {day.rule && (
          <p style={{ marginTop: 14, fontSize: 13, color: C.mute, lineHeight: 1.6 }}>
            <b style={{ color: C.text }}>Regla de progresión. </b>{day.rule}
          </p>
        )}
      </div>
    </div>
  );
}

function ExerciseCard({ e, i, accent, done, onTap, hands, addHand }) {
  const [open, setOpen] = useState(false);
  const complete = done >= e.sets;
  return (
    <div style={glassBox({ padding: 16, borderColor: complete ? `${accent}44` : C.line })}>
      <div style={{ ...row(12, "flex-start") }}>
        <span style={{ fontFamily: MONO, fontSize: 11, color: C.mute, marginTop: 3, flexShrink: 0 }}>
          {String(i + 1).padStart(2, "0")}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ ...row(7), flexWrap: "wrap" }}>
            <h3 style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 17, lineHeight: 1.2, color: complete ? accent : C.text }}>
              {e.name}
            </h3>
            {e.star && <Zap size={13} style={{ color: accent }} />}
            {e.ladder && <Target size={13} style={{ color: accent }} />}
          </div>
          <div style={{ ...row(12), flexWrap: "wrap", marginTop: 6, fontFamily: MONO, fontSize: 11, color: C.mute }}>
            <span>{e.meta}</span>
            {e.rest > 0 && (
              <span style={{ ...row(4) }}>
                <Timer size={11} /> {e.rest >= 60 ? `${e.rest / 60} min` : `${e.rest} s`}
              </span>
            )}
          </div>
        </div>
      </div>

      <div style={{ ...row(8), marginTop: 16 }}>
        {Array.from({ length: e.sets }).map((_, n) => {
          const on = done > n;
          return (
            <button key={n} onClick={() => onTap(n + 1)} className={on ? "pop" : ""}
              style={{
                flex: 1, height: 42, borderRadius: 13, display: "flex", alignItems: "center", justifyContent: "center",
                background: on ? accent : "rgba(255,255,255,.05)", border: `1px solid ${on ? accent : C.line}`,
                color: on ? "#0A0C0A" : C.mute, fontFamily: MONO, fontSize: 12, fontWeight: 700,
                transition: "background .22s ease, border-color .22s ease",
                boxShadow: on ? `0 0 16px ${accent}44` : "none",
              }} aria-label={`Serie ${n + 1}`}>
              {on ? <Check size={16} /> : n + 1}
            </button>
          );
        })}
      </div>

      {e.note && (
        <button onClick={() => setOpen(!open)} style={{ ...row(5), marginTop: 12, fontFamily: MONO, fontSize: 10, letterSpacing: ".14em", color: C.mute }}>
          {open ? "OCULTAR" : "CÓMO SE HACE"}
          <ChevronRight size={12} style={{ transform: open ? "rotate(90deg)" : "none", transition: "transform .2s" }} />
        </button>
      )}
      {open && e.note && <p style={{ marginTop: 8, fontSize: 13.5, color: C.mute, lineHeight: 1.6 }}>{e.note}</p>}

      {e.tracker && <HandHeight hands={hands} addHand={addHand} accent={accent} />}
    </div>
  );
}

function HandHeight({ hands = [], addHand, accent }) {
  const [v, setV] = useState("");
  return (
    <div style={{ marginTop: 14, borderRadius: 16, padding: 13, background: "rgba(255,255,255,.04)", border: `1px solid ${C.line}` }}>
      <div style={{ ...row(7), marginBottom: 8 }}>
        <Ruler size={13} style={{ color: accent }} />
        <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: ".14em", color: accent }}>ALTURA DE LAS MANOS</span>
      </div>
      <p style={{ marginBottom: 12, fontSize: 13, color: C.mute, lineHeight: 1.5 }}>
        Tu marcador más honesto. Anota dónde apoyaste las manos esta semana.
      </p>
      <div style={{ ...row(8) }}>
        <input value={v} onChange={(ev) => setV(ev.target.value)} placeholder="Barra del rack, agujero 9…"
          style={{ flex: 1, minWidth: 0, borderRadius: 12, padding: "10px 12px", outline: "none",
            background: "rgba(0,0,0,.3)", border: `1px solid ${C.line}`, color: C.text, fontSize: 14, fontFamily: BODY }} />
        <button onClick={() => { if (v.trim()) { addHand(v.trim()); setV(""); } }}
          style={{ borderRadius: 12, padding: "10px 16px", background: accent, color: "#0A0C0A", fontFamily: MONO, fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
          Guardar
        </button>
      </div>
      {hands.length > 0 && (
        <div style={{ ...col(5), marginTop: 12 }}>
          {hands.slice(-4).reverse().map((h, i) => (
            <div key={i} style={{ ...row(12), justifyContent: "space-between", fontFamily: MONO, fontSize: 11, color: i === 0 ? C.text : C.mute }}>
              <span>S{h.week}</span>
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.v}</span>
            </div>
          ))}
        </div>
      )}
      <p style={{ marginTop: 12, fontSize: 11.5, color: C.mute }}>Meta: 12 repeticiones con las manos en el suelo.</p>
    </div>
  );
}

/* ═══════════════  ESCALERA  ═══════════════ */
function LadderView({ week }) {
  const cur = block(week);
  return (
    <div className="rise" style={col(14)}>
      <div style={glassBox({ padding: 20 })}>
        <p style={label(C.ember, 10)}>OBJETIVO</p>
        <h2 style={{ marginTop: 8, fontFamily: DISPLAY, fontWeight: 800, fontSize: 28, lineHeight: 1.05, letterSpacing: "-.02em" }}>
          El camino a tu primera dominada
        </h2>
        <p style={{ marginTop: 10, fontSize: 14, color: C.mute, lineHeight: 1.55 }}>
          Va en el Día 3, después del remo con mancuerna: con la espalda ya caliente pero todavía no agotada.
        </p>
      </div>

      {LADDER.map((l, i) => {
        const state = i < cur ? "past" : i === cur ? "now" : "next";
        return (
          <div key={i} style={glassBox({
            padding: 20,
            borderColor: state === "now" ? `${C.ember}55` : C.line,
            opacity: state === "next" ? 0.55 : 1,
            boxShadow: state === "now" ? `0 0 30px ${C.ember}1a` : "none",
          })}>
            <div style={{ ...row(14, "flex-start") }}>
              <div style={{ width: 42, height: 42, flexShrink: 0, borderRadius: 14, display: "flex", alignItems: "center",
                justifyContent: "center", background: state === "now" ? C.ember : "rgba(255,255,255,.06)",
                color: state === "now" ? "#0A0C0A" : C.mute, fontFamily: DISPLAY, fontWeight: 800 }}>
                {state === "past" ? <Check size={18} /> : i + 1}
              </div>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontFamily: MONO, fontSize: 10, letterSpacing: ".14em", color: state === "now" ? C.ember : C.mute }}>
                  {l.tag.toUpperCase()}
                </p>
                <h3 style={{ marginTop: 6, fontFamily: DISPLAY, fontWeight: 700, fontSize: 19 }}>{l.name} · {l.reps}</h3>
                <p style={{ marginTop: 8, fontSize: 13.5, color: C.mute, lineHeight: 1.6 }}>{l.detail}</p>
              </div>
            </div>
          </div>
        );
      })}

      <div style={glassBox({ padding: 20, background: `linear-gradient(135deg, ${C.ember}14, transparent)`, borderColor: `${C.ember}33` })}>
        <div style={{ ...row(7), color: C.ember, marginBottom: 10 }}>
          <Sparkles size={15} />
          <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: ".2em" }}>Y UN DÍA SIMPLEMENTE SALE</span>
        </div>
        <p style={{ fontSize: 15, lineHeight: 1.6 }}>
          No suele haber aviso: es un día cualquiera en el que te cuelgas, jalas, y la barbilla pasa. Cuando ocurra, no te quedes ahí:
          pásate a 5 series de 1 o 2 repeticiones limpias con 2 minutos de descanso. Acumular repeticiones frescas es lo que convierte una dominada en cinco.
        </p>
      </div>
    </div>
  );
}

/* ═══════════════  GRADUACIÓN  ═══════════════ */
function Graduation({ criteria, toggle }) {
  const n = criteria.filter(Boolean).length;
  const listo = n === 6;
  return (
    <div className="rise" style={col(12)}>
      <div style={glassBox({ padding: 24, textAlign: "center", borderColor: listo ? C.lime : C.line })}>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <Ring pct={(n / 6) * 100} size={130} stroke={9} color={listo ? C.lime : C.ember}>
            <span style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, lineHeight: 1 }}>{n}</span>
            <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: ".16em", color: C.mute }}>DE 6</span>
          </Ring>
        </div>
        <h2 style={{ marginTop: 18, fontFamily: DISPLAY, fontWeight: 800, fontSize: 25, lineHeight: 1.1, letterSpacing: "-.02em" }}>
          {listo ? "Estás listo para la Fase 1" : "Cuándo pasar a la Fase 1"}
        </h2>
        <p style={{ margin: "10px auto 0", maxWidth: 420, fontSize: 13.5, color: C.mute, lineHeight: 1.6 }}>
          {listo
            ? "Los seis marcados. El plan completo se te va a hacer natural en vez de imposible, y ahí sí vas a poder exprimirlo."
            : "No por calendario. Por estos seis criterios. Puede que llegues en cinco semanas o que te tome nueve. Da exactamente igual."}
        </p>
      </div>

      {CRITERIA.map((c, i) => {
        const on = criteria[i];
        return (
          <button key={i} onClick={() => toggle(i)} style={{ width: "100%", textAlign: "left", display: "block" }}>
            <div style={glassBox({ padding: 16, ...row(14), borderColor: on ? `${C.lime}55` : C.line, background: on ? `${C.lime}0d` : C.glass })}>
              <div className={on ? "pop" : ""} style={{
                width: 30, height: 30, flexShrink: 0, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center",
                background: on ? C.lime : "transparent", border: `1.5px solid ${on ? C.lime : C.line}`, color: "#0A0C0A",
                boxShadow: on ? `0 0 18px ${C.lime}55` : "none", transition: "background .25s ease",
              }}>
                {on && <Check size={17} strokeWidth={3} />}
              </div>
              <p style={{ fontSize: 13.5, lineHeight: 1.45, color: on ? C.text : C.mute }}>{c}</p>
            </div>
          </button>
        );
      })}

      <div style={glassBox({ padding: 20 })}>
        <p style={label(C.mute, 9)}>SOBRE EL PESO</p>
        <p style={{ marginTop: 10, fontSize: 13.5, color: C.mute, lineHeight: 1.65 }}>
          Lo que más va a mover la aguja no es entrenar más duro: es dormir bien, comer suficiente proteína y moverte mucho fuera del gimnasio.
          Y ahora mismo no te conviene comer demasiado poco, porque estás intentando despertar músculo que ya tuviste y para eso hace falta material.
          Persigue las seis casillas y el espejo va a ir detrás.
        </p>
      </div>

      <div style={glassBox({ padding: 20, borderColor: `${C.ember}33` })}>
        <p style={{ fontSize: 13.5, color: C.mute, lineHeight: 1.65 }}>
          Si aparece dolor articular —puntual, dentro de la articulación, durante el movimiento— para ese ejercicio y cámbialo.
          Y si arrastras alguna lesión de tu etapa anterior de deporte, vale mucho la pena una revisión con un fisioterapeuta antes de subir la intensidad.
        </p>
      </div>
    </div>
  );
}

/* ═══════════════  DESCANSO  ═══════════════ */
function RestPanel({ rest, setRest }) {
  const pct = (rest.left / rest.total) * 100;
  const m = Math.floor(rest.left / 60), s = rest.left % 60;
  const fin = rest.left <= 0;
  return (
    <div className="slideup" style={{ position: "fixed", left: 0, right: 0, bottom: 92, zIndex: 30, padding: "0 16px" }}>
      <div style={{
        maxWidth: 720, margin: "0 auto", ...row(12), borderRadius: 22, padding: 12,
        background: "rgba(14,18,16,.92)", border: `1px solid ${fin ? C.lime : C.line}`,
        backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
        boxShadow: fin ? `0 0 40px ${C.lime}33` : "0 12px 40px rgba(0,0,0,.6)",
      }}>
        <Ring pct={pct} size={54} stroke={5} color={fin ? C.lime : C.ember}>
          <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 700 }}>
            {fin ? "¡Ya!" : `${m}:${String(s).padStart(2, "0")}`}
          </span>
        </Ring>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontFamily: MONO, fontSize: 9, letterSpacing: ".18em", color: fin ? C.lime : C.mute }}>
            {fin ? "A LA SIGUIENTE SERIE" : "DESCANSO"}
          </p>
          <p style={{ marginTop: 3, fontFamily: DISPLAY, fontWeight: 700, fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {rest.label}
          </p>
        </div>
        <button onClick={() => setRest({ ...rest, paused: !rest.paused })} style={{ padding: 8, color: C.mute, display: "flex" }} aria-label="Pausar">
          {rest.paused ? <Play size={17} /> : <Pause size={17} />}
        </button>
        <button onClick={() => setRest({ ...rest, left: rest.total, paused: false })} style={{ padding: 8, color: C.mute, display: "flex" }} aria-label="Reiniciar">
          <RotateCcw size={16} />
        </button>
        <button onClick={() => setRest(null)} style={{ padding: 8, color: C.mute, display: "flex" }} aria-label="Cerrar">
          <X size={17} />
        </button>
      </div>
    </div>
  );
}

/* ═══════════════  CELEBRACIÓN  ═══════════════ */
function Celebration() {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 40, pointerEvents: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 60%, rgba(200,255,68,.13), transparent 60%)" }} />
      {Array.from({ length: 22 }).map((_, i) => (
        <span key={i} className="spark" style={{
          position: "absolute", width: 6, height: 6, borderRadius: 999,
          background: i % 3 === 0 ? C.ember : C.lime,
          left: `${8 + (i * 4) % 84}%`, bottom: "34%", animationDelay: `${(i % 8) * 90}ms`,
        }} />
      ))}
      <div className="pop" style={{
        borderRadius: 22, padding: "20px 28px", textAlign: "center",
        background: "rgba(14,18,16,.93)", border: `1px solid ${C.lime}55`,
        backdropFilter: "blur(20px)", boxShadow: `0 0 60px ${C.lime}2e`,
      }}>
        <p style={{ fontFamily: MONO, fontSize: 9, letterSpacing: ".22em", color: C.lime }}>SESIÓN CERRADA</p>
        <p style={{ marginTop: 6, fontFamily: DISPLAY, fontWeight: 800, fontSize: 25, letterSpacing: "-.02em" }}>Un peldaño más</p>
        <p style={{ marginTop: 6, fontSize: 13, color: C.mute }}>La constancia gana a la intensidad.</p>
      </div>
    </div>
  );
}

/* ═══════════════  NAV  ═══════════════ */
function Nav({ view, setView }) {
  const items = [
    { id: "dash", label: "INICIO", icon: Activity },
    { id: "day", label: "HOY", icon: Dumbbell },
    { id: "ladder", label: "DOMINADA", icon: Target },
    { id: "grad", label: "FASE 1", icon: ListChecks },
  ];
  return (
    <nav style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 20, padding: "8px 16px 16px" }}>
      <div style={{
        maxWidth: 720, margin: "0 auto", display: "flex", alignItems: "center", borderRadius: 22, padding: 5,
        background: "rgba(13,17,15,.9)", border: `1px solid ${C.line}`,
        backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
      }}>
        {items.map((it) => {
          const on = view === it.id;
          const Icon = it.icon;
          return (
            <button key={it.id} onClick={() => setView(it.id)} style={{
              flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
              borderRadius: 17, padding: "9px 2px",
              background: on ? "rgba(255,255,255,.06)" : "transparent",
              color: on ? C.lime : C.mute, transition: "color .2s, background .2s",
            }}>
              <Icon size={18} />
              <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: ".08em" }}>{it.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
