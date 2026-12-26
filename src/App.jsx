import { useState, useEffect, useRef } from "react";
import { accountPageUrl, HUB_URL, sharedAccountEmail } from "./mcAccount.js";
import { inLang, useAddress } from "./address.js";
import { FICTION_NOTE, floorPath, talePath } from "./pages.js";
import { FLOORS_DATA } from "./floors.js";
import { TALES_DATA } from "./tales.js";

const ORANGE = "#F7931A";
const DARK = "#0A0A0A";
const BTC_ADDRESS = "bc1qpxpfpg7nmkc7l9ha76azjr9zhw2dwlhx3dh0kr";

const BOOKS = [
  { id: "every-floor-between-us", title: "Every Floor Between Us", genre: "Romance / Thriller", tagline: "6,195 floors apart. One truth between them.", description: "A seamstress from Floor 2 takes a job on a wealthy family's estate on Floor 6,200. The warmth is intoxicating. So is the heir. But the family that employs her bought her mother's floor during the Great Check-In — and her mother's story about a stolen key is a lie.", chapters: 15, words: "41,400", themes: ["Class divide", "Family secrets", "Inherited guilt", "Found independence"], floor: "Floors 2 → 6,200", heat: "9°C → 24°C", bible: "v3", file: "Every-Floor-Between-Us-Complete.docx" },
  { id: "dead-key", title: "Dead Key", genre: "Action / Espionage Thriller", tagline: "Every key opens a door. Some doors should stay closed.", description: "A smuggler who moves through the Hotel's maintenance shafts is hired by El Salvador's intelligence service to recover the key to the Missing Floor — the one everyone thinks is on Mars. The Mars story is a lie. The floor is worth 1.2 billion satoshis. Three factions want the key. One Runner has it.", chapters: 15, words: "13,400", themes: ["Espionage", "Hotel infrastructure", "Broken myths", "Moral gray zones"], floor: "Floors 2 → 8,999,999", heat: "9°C → 28°C", bible: "v2", file: "Dead-Key.docx" },
  { id: "the-meridian", title: "The Meridian", genre: "Romantic Suspense / Mystery", tagline: "Seven days. One locked floor. Everyone has a secret.", description: "A woman from Floor 8 discovers she's inherited a floor from the mother she never knew — and is summoned to a locked-floor summit of powerful families who've been waiting 24 years for that key to resurface. When the patriarch dies on the third night, the floor goes into lockdown. Everyone is a suspect.", chapters: 15, words: "10,600", themes: ["Dual timelines", "Locked-floor mystery", "Inherited enemies", "Forbidden romance"], floor: "Floors 8 → 10,500", heat: "11°C → 25°C", bible: "v2", file: "The-Meridian.docx" },
  { id: "the-last-warm-thing", title: "The Last Warm Thing", genre: "Literary Romance / Poetry", tagline: "He arrived at warmth too late for it to save him. But never too late for it to matter.", description: "A poet on the El Salvador Floors falls in love with a carpenter from Floor 6 whose lungs are already scarred from decades of cold. He builds her a reading room, a writing desk with her poems carved into its legs, and a rocking chair wide enough for two. The warmth doesn't save him. But it holds him.", chapters: 15, words: "9,600", themes: ["Love across class", "Poetry as survival", "The cost of cold", "El Salvador Floors"], floor: "Floors 6 → 74,200", heat: "12°C → 26°C", bible: "v2", file: "The-Last-Warm-Thing.docx" },
  { id: "the-halving", title: "The Halving", genre: "Political Epic / Multi-POV", tagline: "The cold is stolen warmth.", description: "Five protagonists. Five floor clusters. One discovery that could shatter the Hotel's moral order. A Nigerian engineer finds that the cold at the bottom was never natural — it was a setting, chosen by the first generation. Not everyone survives.", chapters: 15, words: "9,200", themes: ["Political intrigue", "Moral complexity", "Multi-POV", "Systemic injustice"], floor: "The Ice → Floor 135,000", heat: "-67°C → 27°C", bible: "v3", file: "The-Halving.docx" },
  { id: "the-ascent", title: "The Ascent", genre: "Epic / Odyssey", tagline: "From the ice to the Fire. Every floor between.", description: "A man born in a dying settlement on the ice walks into the Hotel for the first time, carrying a key to Floor 19,500,000. He climbs through every civilization in the building until he reaches a warm room where the sky is blue and the sun comes through the window. Then he walks home.", chapters: 15, words: "11,500", themes: ["Vertical odyssey", "Every floor", "Freedom vs. shelter", "The full Hotel"], floor: "The Ice → Floor 19,500,000", heat: "-67°C → 34°C", bible: "v3", file: "The-Ascent.docx" },
];

const MEDIA = [
  { id: "tales", label: "TALES & SHORT STORIES", icon: "✍️", desc: "Stories from the Floors", count: TALES_DATA.length, active: true },
  { id: "books", label: "BOOKS", icon: "📖", desc: "Novels & Novellas", count: 0, active: false },
  { id: "manga", label: "MANGA", icon: "🎨", desc: "Graphic Stories", count: 0, active: false },
  { id: "tv", label: "TV SHOWS", icon: "📺", desc: "Episodic Series", count: 0, active: false },
  { id: "movies", label: "MOVIES", icon: "🎬", desc: "Feature Films", count: 0, active: false },
  { id: "audio", label: "AUDIO", icon: "🎧", desc: "Podcasts & Dramas", count: 0, active: false },
  { id: "games", label: "GAMES", icon: "🎮", desc: "Interactive Worlds", count: 0, active: false },
];

const GLOSSARY_DATA = [
  {
    term: "The Great Check-In",
    aka: "The Great Stampede",
    definition: "The Hotel was built slowly, over decades. Early arrivals checked in when floors were plentiful and cheap. They understood what they were buying. They stacked. They rose. Then — thirty years after the Hotel was already built — the rest of the world showed up at once. The Great Check-In was the day the majority of humanity tried to check in at the same time. The queues stretched for miles across the ice. People were crushed. Families were separated. Children were lost. In the panic, millions accepted whatever floor they could get — the lowest, the coldest, the most cramped. Some sold their keys for almost nothing to people who understood what the keys were worth. The Great Check-In is why 95% of humanity lives on Floors 1 through 3. They didn't choose the bottom. They arrived too late and got stuck there.",
  },
  {
    term: "Satoshis (Sats)",
    definition: "The Hotel's fundamental unit — not just of currency, but of space itself. A sat represents a unit of floor space. When you own sats, you own space in the Hotel. When you spend sats, you're trading the space you have for something else. This is why stacking matters: accumulating sats means accumulating room to live, room to breathe, room to rise. The people who understood this earliest own the most space. Everyone else is renting.",
  },
  {
    term: "The Ledger",
    definition: "The Hotel's immutable record of every transaction, every transfer, every ownership change since the beginning. The Ledger never lies. Any claim about who owns what can be verified instantly. Characters who lie about their history are always at risk of being checked. The Ledger is transparent, permanent, and merciless.",
  },
  {
    term: "Ghost Floors",
    definition: "Floors that are owned but uninhabited. Sealed, warm, empty. Millions of them exist throughout the Hotel. On the view screens, they appear as sealed doors — you know they're warm because the Ledger confirms they exist, but you can never see inside. Ghost Floors are the Hotel's most psychologically devastating feature — warmth you know exists behind doors that will never open. Some people watch Ghost Floor entrances obsessively. It drives them mad.",
  },
  {
    term: "The Eternal Fire",
    definition: "The visible crown of the Hotel — the combined thermal output of every mining rig in the building, rising upward and burning at the peak. The Fire is what keeps 21 million floors warm. The Firewalkers worship it as a conscious, living entity. The miners who maintain it know it burns because their machines are running. Sacred to some, mechanical to others, essential to all. The higher you go, the closer you get to the Fire, the warmer it becomes.",
  },
  {
    term: "View Screens",
    definition: "Screens available on every floor that display the public feed of any other floor in the Hotel. By default, a view screen shows the entrance of a floor — the exterior, the door, maybe a lobby. The interior of a floor is private, accessible only with the private key. Floor owners can choose to broadcast their interior feed publicly — the El Salvador Floors show their plazas and gardens, while the China Floors show nothing but a sealed door. Ghost Floors appear only as sealed doors. You know they're warm because the Ledger confirms they exist, but you can never see inside. The Genesis Floor has never broadcast its interior. The stories about what's inside have been passed down since the beginning. Nobody has ever actually seen the room on a screen.",
  },
  {
    term: "The Cult of Regret",
    definition: "The pervasive condition among Bottom Floor residents who sold, traded, or lost their keys during the Great Check-In. They know exactly what their floor would be worth now. They've done the math a thousand times. The view screens make it worse — they can watch their old floors, warm and empty, any time they want. Regret is the Bottom Floor's most common affliction, and there's no treatment.",
  },
  {
    term: "Orange-Pilled",
    definition: "To be told the story of the Hotel — really told, until it lands and you can't un-hear it. The phrase is older than the Hotel itself. Most people who checked in early were orange-pilled by someone: a parent, a friend, a stranger in a stairwell. The Wizard Sailor has orange-pilled more people than anyone in history, and the Gutter knows it. On Floors 1 through 3, \"the Sailor talked to me once\" is either a boast or a confession, depending on whether you listened.",
  },
  {
    term: "Laszlo's",
    definition: "The Hotel's most famous pizza chain, named after Laszlo — the man who traded 10,000 Bitcoin for two pizzas in the old world. Laszlo's locations exist on every floor cluster in the Hotel. On the Gutter, a Laszlo's pizza tastes like cardboard with cheap cheese and thin tomato sauce. As you rise, the quality rises with you — better ingredients, better ovens, better everything. On the El Salvador Floors, a Laszlo's pizza is made with real tomatoes, real cheese, and dough that someone actually kneaded by hand. Same name. Same logo. Completely different experience depending on where you are. May 22nd is Pizza Day throughout the Hotel — a minor holiday, the kind of thing people know about but don't go out of their way to celebrate. Good marketing for Laszlo's. That's about it.",
  },
  {
    term: "The Firewalkers",
    definition: "A religious cult centered on the Eternal Fire. The Firewalkers believe the Fire is conscious — a living entity that rewards the faithful with warmth and punishes the faithless with cold. Their rituals involve meditation on heat, breath exercises, and pilgrimages upward to floors as close to the Fire as they can reach. They are the Hotel's largest spiritual movement and one of its most devoted. Their temples burn artificial flames on every level. Their greeting is a whisper: \"The Fire sees.\"",
  },
  {
    term: "The Halving",
    definition: "The Hotel's most watched recurring event. Periodically, the rate at which new sats enter the economy is cut in half. The Halving reshapes power, trade, and politics every time it occurs. It's part economic event, part holiday, part existential crisis.",
  },
  {
    term: "Express Shafts",
    definition: "High-speed elevators that travel between major floor clusters without stopping. An Express can cover 10,000 floors in roughly twenty minutes. Access requires a transit pass that Bottom Floor residents can almost never afford. The elevator system is not a transportation network — it's a class barrier.",
  },
  {
    term: "Lightning",
    definition: "The Hotel's everyday payment layer. Fast, cheap, constant. You use Lightning to buy a Laszlo's pizza, pay for a Local Lift pass, tip a musician in a stairwell, settle a debt at a bar, send sats to a friend three thousand floors away. Lightning moves sats instantly without touching the Ledger. The Ledger tracks ownership — who holds which floors. Lightning tracks life. The Gutter does not use Lightning. The Gutter barters. This is one of the deepest structural barriers in the Hotel — the Gutter is disconnected from the digital economy that powers everything above it. Moving from barter to Lightning is one of the markers of climbing out.",
  },
  {
    term: "The Cold",
    definition: "The Cold didn't arrive all at once. It started in 1971, when the United States severed the dollar from gold. For decades, the petrodollar held things together — global powers \"controlling the weather\" with trade deals, sanctions, wars, and debt. Every time they printed more money, the temperature dropped. Then the petrodollar collapsed. The furnace died. And the Cold came all at once. The Cold is what happens when bad monetary policy compounds for seventy years and finally comes due. It isn't just weather. It's the consequence of a world that spent decades lying about the value of its money. Outside the Hotel, the Cold persists. Inside, warmth rises with the floors.",
  },
  {
    term: "Cold Storage",
    definition: "The most important security concept in the Hotel. Cold storage means keeping your keys offline, disconnected, locked in a physical vault that only you can access. The keys are not on your person. They are not on a device. They are in a place. The people who keep their keys in cold storage are the ones nobody can kidnap — because even if you take the person, the keys aren't on them. The Sterlings didn't understand this. They took their keys out of cold storage. They carried them during transit. They lost everything.",
  },
  {
    term: "The Expansionists",
    definition: "A faction that believes more floors can be created beyond the 21 million cap. They think the cap is a choice, not a law of physics. They work toward this goal by any means necessary — political campaigns to convince floor holders to change the protocol (always fail), and technical expeditions searching for backdoors in the Hotel's original code (always fail). Most of the Hotel considers them delusional. But they see 95% of humanity crammed into the Gutter and believe, with desperate conviction, that the answer is more room.",
  },
  {
    term: "The Ghost Floor Breakers",
    definition: "A faction that accepts the 21 million cap but wants to open the 3.7 million Lost Floors. Their methods: brute-force key cracking (never works), quantum computing research (never works), exploring the old world for lost keys, and tracking down descendants of original owners. Their only successes come from kidnapping high-net-worth individuals and extracting keys under threat of violence. Because of this, most of the Hotel views them as a terrorist organization. When they successfully extract a key, they keep the floor for themselves. They have never once opened a floor to the public. The idealism is a recruitment tool. The reality is theft.",
  },
  {
    term: "Geopolitical Tensions",
    definition: "Floor clusters have disputed borders, unresolved territorial claims, and histories of conflict. The Ledger records when floors change hands. It does not record why. Rumors persist of floors seized by force and transfers made under duress — the most persistent being whispers that the United States quietly took Venezuela's floors in an operation never officially disclosed. Food and water are the Hotel's deepest sources of tension. The Agricultural Belt feeds the building. The water extraction systems at the ground level hydrate it. Any disruption to either threatens every floor.",
  },
  {
    term: "The Thousand Floor Heist",
    definition: "The largest theft in Hotel history. The Sterlings — a young, inexperienced couple who inherited 1,000 floors — were tricked into removing their keys from cold storage during transit. The keys were taken. All 1,000 of them. The Hotel has no central law enforcement — once the Ledger records a transfer, it's done. The Sterlings were forced to the Gutter. The thief never moved into the floors. No activity has ever been detected. Most believe something happened to the thief before they could use the keys. The floors are Ghost Floors now. The Hotel's bleakest warning: never trust anyone with your keys.",
  },
  {
    term: "Corporate Estates",
    definition: "By 2140, the Hotel's largest corporate floor holders are no longer companies in any meaningful sense. They are feudal estates. The language is still corporate — CEOs, Boards, shareholders — but the reality is medieval. Tenants on corporate floors are bound by contracts and obligations. They cannot simply leave. In exchange, they receive warmth, food, security, and a standard of living far above the Gutter. They are the Hotel's middle class: comfortable but trapped. The estates compete with each other for talent — a skilled engineer on one estate might be recruited to another with a better contract. Every estate has its own rules, its own culture, its own version of justice.",
  },
  {
    term: "Mining (Miners)",
    definition: "The Hotel runs because miners run. Across every floor cluster, in every nation and corporate estate, machines grind through the mathematical work that verifies Ledger transactions and secures Lightning payments. The computation generates heat. That heat rises. The Eternal Fire at the Hotel's crown is the combined thermal output of every mining rig in the building. The math keeps ownership honest. The heat keeps people alive. Same machines, both functions, inseparable. Miners are decentralized — no single entity controls them. Nations, corporations, and individuals all run rigs, and the balance of power shifts with whoever can direct the most energy. Bhutan mined with rivers. The Gambit Floors run industrial operations. Independent miners in the mid-floors keep small rigs humming in back rooms. No strike can kill the Fire — shut down one operation and the others keep burning. By 2140, all 21 million floors are built. Miners no longer earn new floors. They earn transaction fees — sats paid every time ownership transfers on the Ledger or Lightning processes a payment. The Hotel's warmth is not free. Someone is always paying for it, and someone is always working to produce it. Nations and corporations that mine at industrial scale don't just earn more sats — they have a hand on the speed dial of everyone else's economy. Miners choose which transactions to verify and in what order. A nation with enough hash power can prioritize its own transfers and its allies', slow a rival's commerce to a crawl, or offer fast processing as a diplomatic bargaining chip. It is the Hotel's version of what the petrodollar did in the old world — control the flow of money, control the world. The difference is decentralization. No single nation can dominate it. But the nations with the most energy will always come closest.",
  },
];



/* ─── Shared Components ─── */

// A floor's own colour, lightened only as far as it needs to be read on the dark (4.6 to 1). Some floors are near-black.
function readable(hex) {
  const h = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join("") : hex.slice(1);
  const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lum = (c) => c.map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const dark = lum([20, 20, 20]) + 0.05;
  for (let t = 0; t <= 1; t += 0.05) {
    const c = rgb.map((v) => Math.round(v + (255 - v) * t));
    if ((lum(c) + 0.05) / dark >= 4.6) return `rgb(${c.join(",")})`;
  }
  return "#fff";
}

// Someone who has asked their device to reduce motion gets the embers and the Fire as a still picture.
const holdStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Embers() {
  const ref = useRef(null);
  const anim = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d"); let w, h;
    const resize = () => { w = c.width = window.innerWidth; h = c.height = window.innerHeight; };
    const onResize = () => { resize(); if (holdStill()) draw(); };
    resize(); window.addEventListener("resize", onResize);
    const P = Array.from({ length: 90 }, () => ({
      x: Math.random(), y: Math.random(), r: 0.4 + Math.random() * 2.2,
      sp: 0.0004 + Math.random() * 0.0012, dr: (Math.random() - 0.5) * 0.0004,
      a: 0.08 + Math.random() * 0.35, hue: Math.random(), ph: Math.random() * 6.28,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const t = Date.now() * 0.001;
      for (const p of P) {
        p.y -= p.sp; p.x += p.dr + Math.sin(t + p.ph) * 0.00015;
        if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        const tw = 0.5 + 0.5 * Math.sin(t * 1.5 + p.ph * 4);
        const a = p.a * tw;
        const col = p.hue < 0.5 ? `rgba(247,147,26,${a})` : p.hue < 0.8 ? `rgba(255,200,60,${a})` : `rgba(255,100,20,${a * 0.6})`;
        const g = ctx.createRadialGradient(p.x * w, p.y * h, 0, p.x * w, p.y * h, p.r * 7);
        g.addColorStop(0, col); g.addColorStop(1, "rgba(247,147,26,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.r * 7, 0, Math.PI * 2); ctx.fill();
      }
      if (!holdStill()) anim.current = requestAnimationFrame(draw);
    };
    draw();
    return () => { window.removeEventListener("resize", onResize); cancelAnimationFrame(anim.current); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }} />;
}

function Noise({ o = 0.04 }) {
  return <div style={{ position: "fixed", inset: 0, zIndex: 1, pointerEvents: "none", opacity: o, backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: "200px" }} />;
}

function Support() {
  const [ok, setOk] = useState(false);
  const cp = () => { navigator.clipboard?.writeText(BTC_ADDRESS).then(() => { setOk(true); setTimeout(() => setOk(false), 2000); }); };
  return (
    <div style={{ padding: "20px 24px", background: "rgba(247,147,26,0.05)", borderTop: "1px solid rgba(247,147,26,0.08)", textAlign: "center", position: "relative", zIndex: 2 }}>
      <div style={{ fontSize: 10, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: "0.15em", marginBottom: 8 }}>SUPPORT THIS PROJECT</div>
      <button type="button" onClick={cp} style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 16px", background: "rgba(247,147,26,0.08)", border: "1px solid rgba(247,147,26,0.15)", borderRadius: 6, cursor: "pointer" }}>
        <span style={{ fontSize: 14, color: ORANGE }}>₿</span>
        <span style={{ fontSize: 11, color: ORANGE, fontFamily: "'SF Mono','Fira Code',monospace", opacity: 0.8, maxWidth: 240, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{BTC_ADDRESS}</span>
        <span aria-live="polite" style={{ fontSize: 10, color: ok ? "#4ade80" : "rgba(255,255,255,.55)", fontFamily: "monospace" }}>{ok ? "✓ COPIED" : "COPY"}</span>
      </button>
      <div style={{ fontSize: 9, color: "rgba(255,255,255,.55)", fontFamily: "monospace", marginTop: 8 }}>every sat supports the universe</div>
    </div>
  );
}

/* ─── michaelcaffrey.ai: the same in every app ─── */

// The michaelcaffrey.ai account: one sign-in for every app on michaelcaffrey.ai. The Hotel doesn't need it. This only
// shows whether you're signed in, and opens the account page, which brings you back here. (The same button is in
// DollarDecay and DOMVS.)
function AccountChip() {
  const [email, setEmail] = useState(sharedAccountEmail);
  useEffect(() => {
    // Signed in or out in another app: shown as soon as this one is looked at again
    const check = () => { if (document.visibilityState !== "hidden") setEmail(sharedAccountEmail()); };
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => { document.removeEventListener("visibilitychange", check); window.removeEventListener("focus", check); };
  }, []);
  const place = { position: "absolute", top: "max(8px, env(safe-area-inset-top, 0px))", right: 12, zIndex: 3, display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 44, minHeight: 44, textDecoration: "none" };
  if (!email) {
    return <a href={accountPageUrl({ mode: "signin" })} style={{ ...place, padding: "0 6px", color: ORANGE, fontSize: 11, fontFamily: "monospace", letterSpacing: "0.15em", fontWeight: 600 }}>SIGN IN</a>;
  }
  return (
    <a href={accountPageUrl()} title={`Signed in as ${email}`} aria-label={`Your michaelcaffrey.ai account, signed in as ${email}`} style={place}>
      <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 32, height: 32, borderRadius: "50%", border: "1px solid rgba(247,147,26,0.5)", background: "rgba(247,147,26,0.1)", color: ORANGE, fontSize: 14, fontWeight: 700, fontFamily: "'Georgia',serif" }}>{email.charAt(0).toUpperCase()}</span>
    </a>
  );
}

// The michaelcaffrey.ai footer (mcShell.js) in the Hotel's colours: white and orange on the dark, in the lettering of
// its small print. It sits over the embers and the fire, like Support.
const footerLook = {
  position: "relative", zIndex: 2,
  "--mc-footer-text": "rgba(255,255,255,0.7)", "--mc-footer-muted": "rgba(255,255,255,0.5)",
  "--mc-footer-accent": ORANGE, "--mc-footer-line": "rgba(247,147,26,0.12)", "--mc-footer-font": "monospace",
};

function Glow({ h = 400, o = 0.08 }) {
  return <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: h, background: `radial-gradient(ellipse at top, rgba(247,147,26,${o}) 0%, transparent 70%)`, zIndex: 1, pointerEvents: "none" }} />;
}

function Meta({ label, value }) {
  return <div><div style={{ fontSize: 9, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: "0.12em", marginBottom: 2 }}>{label}</div><div style={{ fontSize: 12, color: "rgba(255,255,255,.64)", fontFamily: "monospace" }}>{value}</div></div>;
}

function Stat({ label, value }) {
  return <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 8, padding: 16 }}>
    <div style={{ fontSize: 9, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: "0.12em", marginBottom: 6 }}>{label}</div>
    <div style={{ fontSize: 16, color: ORANGE, fontFamily: "'Georgia',serif", fontWeight: 600 }}>{value}</div>
  </div>;
}

// A link to a page with its own address. A tap opens it here; a long press or a ctrl-click is left to the browser, so
// the link can be copied, shared or opened in a new tab.
function PageLink({ to, go, style, children }) {
  const onClick = (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    go(to);
  };
  return <a href={to} onClick={onClick} style={{ display: "block", color: "inherit", textDecoration: "none", ...style }}>{children}</a>;
}

/* ─── Splash (unchanged) ─── */

function Splash({ onEnter }) {
  const [v, setV] = useState(false);
  useEffect(() => { setTimeout(() => setV(true), 100); }, []);
  return (
    <div onClick={onEnter} style={{ minHeight: "100vh", background: ORANGE, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden", cursor: "pointer" }}>
      <Embers /><Noise o={0.06} />
      <div style={{ opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(30px)", transition: "all 1.2s cubic-bezier(0.22,1,0.36,1)", textAlign: "center", zIndex: 2 }}>
        <div style={{ fontSize: "clamp(14px,2.5vw,18px)", letterSpacing: "0.3em", color: DARK, opacity: 0.85, fontFamily: "monospace", marginBottom: 24 }}>₿ 21,000,000</div>
        <h1 style={{ fontSize: "clamp(48px,10vw,120px)", fontWeight: 900, color: DARK, lineHeight: 0.9, fontFamily: "'Georgia',serif", margin: "0 0 32px", letterSpacing: "-0.03em" }}><span style={{ display: "block", marginBottom: 8 }}>THE 21M</span> HOTEL</h1>
        <div style={{ width: 60, height: 2, background: DARK, opacity: 0.3, margin: "0 auto 24px" }} />
        <div style={{ fontSize: "clamp(16px,3vw,24px)", fontWeight: 600, color: DARK, opacity: 0.85, fontFamily: "'Georgia',serif", letterSpacing: "0.15em" }}><span aria-hidden="true">N E X U S</span></div>
      </div>
      {/* The whole screen takes a tap. This is the same door for a keyboard or a screen reader; its click reaches the screen. */}
      <button type="button" className="on-orange" style={{ position: "absolute", bottom: 26, padding: "14px 20px", background: "none", border: "none", borderRadius: 6, cursor: "pointer", opacity: v ? 1 : 0, transition: "opacity 2s ease 1.5s", fontSize: 13, fontWeight: 700, color: DARK, fontFamily: "monospace", letterSpacing: "0.2em", zIndex: 3, animation: "pulse 2s ease-in-out infinite" }}>TAP TO ENTER</button>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.8}}`}</style>
    </div>
  );
}

/* ─── Hub (restructured) ─── */

function Hub({ onSelect }) {
  const [v, setV] = useState(false);
  useEffect(() => { setTimeout(() => setV(true), 50); }, []);
  return (
    <div style={{ minHeight: "100vh", background: DARK, position: "relative", overflow: "hidden" }}>
      <Embers /><Noise /><Glow />
      <AccountChip />
      <div style={{ padding: "48px 24px 24px", textAlign: "center", position: "relative", zIndex: 2 }}>
        <div style={{ fontSize: 11, letterSpacing: "0.4em", color: ORANGE, opacity: 0.9, fontFamily: "monospace", marginBottom: 12 }}>TRANSMEDIA UNIVERSE</div>
        <h1 style={{ fontSize: "clamp(28px,5vw,42px)", fontWeight: 800, color: "#fff", fontFamily: "'Georgia',serif", margin: "0 0 4px", letterSpacing: "-0.02em" }}>THE 21M HOTEL</h1>
        <div style={{ fontSize: "clamp(14px,2.5vw,18px)", fontWeight: 600, color: ORANGE, opacity: 0.8, fontFamily: "'Georgia',serif", letterSpacing: "0.12em" }}>NEXUS</div>
        <div style={{ width: 40, height: 1, background: ORANGE, opacity: 0.3, margin: "20px auto 0" }} />
      </div>
      <div style={{ textAlign: "center", padding: "16px 24px 32px", opacity: v ? 0.8 : 0, transition: "opacity 1s ease .3s", position: "relative", zIndex: 2 }}>
        <p style={{ fontSize: 14, color: "#fff", fontFamily: "'Georgia',serif", fontStyle: "italic", lineHeight: 1.6, maxWidth: 420, margin: "0 auto" }}>One world. Every medium. Choose your entry point.</p>
      </div>

      {/* Featured sections above media */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, padding: "0 24px 12px", maxWidth: 700, margin: "0 auto", position: "relative", zIndex: 2 }}>
        {[
          { id: "floors", icon: "🏨", label: "THE FLOORS", desc: "Know the Building", count: `${FLOORS_DATA.length} FLOORS` },
          { id: "glossary", icon: "📜", label: "GLOSSARY", desc: "Hotel Lexicon", count: `${GLOSSARY_DATA.length} TERMS` },
          { id: "fire", icon: "🔥", label: "THE FIRE", desc: "Live from the Chain", count: "LIVE" },
          { id: "findfloor", icon: "🗝", label: "FIND YOUR FLOOR", desc: "Where Do You Live?", count: "CHECK IN" },
          { id: "hoteltoday", icon: "🌐", label: "THE HOTEL TODAY", desc: "Who Owns the Building?", count: "LIVE" },
          { id: "tower", icon: "🏢", label: "THE HOTEL", desc: "See the Building", count: "VISUAL" },
        ].map((item, i) => (
          <button type="button" key={item.id} onClick={() => onSelect(item.id)} style={{
            background: "rgba(247,147,26,0.04)", border: "1px solid rgba(247,147,26,0.15)", borderRadius: 8,
            padding: "24px 12px 20px", textAlign: "center", cursor: "pointer",
            opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(20px)",
            transition: `all .5s cubic-bezier(.22,1,.36,1) ${i * .08}s`,
          }}>
            <div aria-hidden="true" style={{ fontSize: 28, marginBottom: 10 }}>{item.icon}</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#fff", fontFamily: "'Georgia',serif", letterSpacing: ".08em", marginBottom: 4 }}>{item.label}</div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,.6)", fontFamily: "monospace" }}>{item.desc}</div>
            <div style={{ marginTop: 10, display: "inline-block", padding: "3px 10px", background: "#2E1F0C", borderRadius: 20, fontSize: 10, color: ORANGE, fontFamily: "monospace", fontWeight: 600 }}>{item.count}</div>
          </button>
        ))}
      </div>

      <div style={{ maxWidth: 700, margin: "12px auto 16px", padding: "0 24px", position: "relative", zIndex: 2 }}>
        <div style={{ height: 1, background: "rgba(255,255,255,0.06)" }} />
      </div>

      {/* Media grid with brighter locked tiles */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12, padding: "0 24px 40px", maxWidth: 700, margin: "0 auto", position: "relative", zIndex: 2 }}>
        {MEDIA.map((m, i) => {
          const locked = !m.active;
          const Tile = locked ? "div" : "button";
          return (
            <Tile key={m.id} {...(locked ? {} : { type: "button", onClick: () => onSelect(m.id) })} style={{
              background: locked ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.03)",
              border: "1px solid", borderColor: locked ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.06)",
              borderRadius: 8, padding: "28px 16px 20px", textAlign: "center",
              cursor: locked ? "default" : "pointer",
              opacity: v ? 1 : 0,
              transform: v ? "translateY(0)" : "translateY(20px)",
              transition: `all .5s cubic-bezier(.22,1,.36,1) ${(i + 3) * .08}s`, position: "relative",
            }}>
              {locked && <div style={{ position: "absolute", top: 8, right: 8, fontSize: 9, color: "rgba(247,147,26,.9)", fontFamily: "monospace", fontWeight: 600 }}>SOON</div>}
              <div aria-hidden="true" style={{ fontSize: 28, marginBottom: 10, opacity: locked ? 0.65 : 1 }}>{m.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: locked ? "rgba(255,255,255,.7)" : "#fff", fontFamily: "'Georgia',serif", letterSpacing: ".1em", marginBottom: 4 }}>{m.label}</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,.6)", fontFamily: "monospace" }}>{m.desc}</div>
              {m.count > 0 && <div style={{ marginTop: 10, display: "inline-block", padding: "3px 10px", background: "#2E1F0C", borderRadius: 20, fontSize: 10, color: ORANGE, fontFamily: "monospace", fontWeight: 600 }}>{m.count} {m.count === 1 ? "TITLE" : "TITLES"}</div>}
            </Tile>
          );
        })}
      </div>
      <Support />
      <div style={{ textAlign: "center", padding: "20px 24px 40px", position: "relative", zIndex: 2 }}>
        <p style={{ fontSize: 11, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".15em" }}>21,000,000 FLOORS · ONE FIRE · INFINITE STORIES</p>
      </div>
    </div>
  );
}

/* ─── Tales Screen ─── */

// How long a tale is, in English, to the nearest hundred words. "---" is a line between two parts, not a word.
const wordCount = (tale) =>
  (Math.round(tale.content.filter((part) => part !== "---").join(" ").split(/\s+/).length / 100) * 100).toLocaleString("en-US");

function TalesScreen({ onBack, go }) {
  const [v, setV] = useState(false);
  useEffect(() => { setTimeout(() => setV(true), 50); }, []);
  return (
    <div style={{ minHeight: "100vh", background: DARK, position: "relative", overflow: "hidden" }}>
      <Embers /><Noise /><Glow h={300} o={0.06} />
      <div style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: 12, position: "relative", zIndex: 2 }}>
        <button onClick={onBack} style={{ background: "rgba(0,0,0,.4)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 6, color: "rgba(255,255,255,.64)", padding: "6px 14px", cursor: "pointer", fontSize: 12, fontFamily: "monospace" }}>← NEXUS</button>
        <span style={{ fontSize: 11, color: "rgba(255,255,255,.55)", fontFamily: "monospace" }}>/ TALES</span>
      </div>
      <div style={{ textAlign: "center", padding: "20px 24px 40px", position: "relative", zIndex: 2 }}>
        <div aria-hidden="true" style={{ fontSize: 32, marginBottom: 12 }}>✍️</div>
        <h1 style={{ fontSize: "clamp(24px,4vw,36px)", fontWeight: 800, color: "#fff", fontFamily: "'Georgia',serif", margin: "0 0 8px" }}>Tales from the Hotel</h1>
        <p style={{ fontSize: 13, color: "rgba(255,255,255,.6)", fontFamily: "'Georgia',serif", fontStyle: "italic" }}>Short stories set across the floors</p>
        <p style={{ fontSize: 10, color: "rgba(255,255,255,.55)", fontFamily: "monospace", marginTop: 10, lineHeight: 1.6, maxWidth: 420, marginLeft: "auto", marginRight: "auto" }}>Each tale is a window into a different floor, a different life. Read them in any order.</p>
      </div>
      <div style={{ maxWidth: 600, margin: "0 auto", padding: "0 24px 40px", position: "relative", zIndex: 2 }}>
        {TALES_DATA.map((tale, i) => (
          <PageLink key={tale.id} to={talePath(tale)} go={go} style={{
            background: "rgba(247,147,26,0.04)", border: "1px solid rgba(247,147,26,0.15)", borderRadius: 10, padding: 24, cursor: "pointer",
            opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(20px)", transition: `all .6s cubic-bezier(.22,1,.36,1) ${i * .08}s`, marginBottom: 12,
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <div>
                <h2 style={{ fontSize: 20, fontWeight: 700, color: "#fff", fontFamily: "'Georgia',serif", margin: "0 0 4px" }}>{tale.title}</h2>
                <div style={{ fontSize: 11, color: ORANGE, fontFamily: "monospace", letterSpacing: ".1em", opacity: .8 }}>{(tale.subtitle ?? "").toUpperCase()}</div>
              </div>
              <div style={{ padding: "4px 10px", background: "rgba(247,147,26,.15)", borderRadius: 20, fontSize: 10, color: ORANGE, fontFamily: "monospace", fontWeight: 600, whiteSpace: "nowrap" }}>{wordCount(tale)} WORDS</div>
            </div>
            <p style={{ fontSize: 14, color: "rgba(255,255,255,.64)", fontFamily: "'Georgia',serif", lineHeight: 1.6, margin: "0 0 12px", fontStyle: "italic" }}>{tale.teaser}</p>
            <div style={{ display: "flex", gap: 16 }}>
              <Meta label="FLOOR" value={tale.floor} />
            </div>
          </PageLink>
        ))}
        <div style={{ border: "1px dashed rgba(255,255,255,.08)", borderRadius: 10, padding: 32, textAlign: "center", marginTop: 16, opacity: v ? 1 : 0, transition: "opacity .6s ease .4s" }}>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".1em" }}>MORE TALES COMING</div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,.55)", fontFamily: "monospace", marginTop: 8 }}>The Hotel has 21,000,000 floors. We've barely begun.</div>
        </div>
      </div>
      <Support />
    </div>
  );
}

/* ─── Tale Detail (reading view) ─── */

function TaleDetail({ tale, lang, setLang, onBack, go }) {
  const [v, setV] = useState(false);
  useEffect(() => {
    setV(false);
    const fadeIn = setTimeout(() => setV(true), 50);
    return () => clearTimeout(fadeIn);
  }, [tale.id]);
  const hasTranslations = tale.translations && Object.keys(tale.translations).length > 0;
  const langs = hasTranslations ? ["en", ...Object.keys(tale.translations)] : ["en"];
  const langNames = { en: "English", es: "Español", pt: "Português", ja: "日本語", fr: "Français", de: "Deutsch", zh: "中文", ko: "한국어", ar: "العربية" };
  const langLabels = { en: "EN", es: "ES", pt: "PT", ja: "JA", fr: "FR", de: "DE", zh: "ZH", ko: "KO", ar: "AR" };
  const t = lang === "en" ? tale : tale.translations[lang];
  const content = lang === "en" ? tale.content : t.content;
  const title = lang === "en" ? tale.title : (t.title || tale.title);
  const dedication = lang === "en" ? tale.dedication : (t.dedication || tale.dedication);
  const endnote = lang === "en" ? tale.endnote : (t.endnote || tale.endnote);
  const endnoteCloser = lang === "en" ? tale.endnoteCloser : (t.endnoteCloser || tale.endnoteCloser);
  return (
    <div style={{ minHeight: "100vh", background: DARK, position: "relative", overflow: "hidden" }}>
      <Noise />
      <div style={{ position: "relative", height: 160, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center top,rgba(247,147,26,.12),rgba(247,147,26,.02) 60%,transparent)" }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 100, background: `linear-gradient(to top,${DARK},transparent)` }} />
        <button onClick={onBack} style={{ position: "absolute", top: 20, left: 20, background: "rgba(0,0,0,.5)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 6, color: "rgba(255,255,255,.7)", padding: "6px 14px", cursor: "pointer", fontSize: 12, fontFamily: "monospace", zIndex: 3 }}>← BACK</button>
      </div>
      <div style={{ maxWidth: 600, margin: "-40px auto 0", padding: "0 24px 60px", position: "relative", zIndex: 2, opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(20px)", transition: "all .6s cubic-bezier(.22,1,.36,1)" }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontSize: 11, color: ORANGE, fontFamily: "monospace", letterSpacing: ".15em", marginBottom: 8, opacity: .9 }}>TALES FROM THE 21M HOTEL</div>
          <h1 style={{ fontSize: "clamp(28px,5vw,40px)", fontWeight: 800, color: "#fff", fontFamily: "'Georgia',serif", margin: "0 0 6px", lineHeight: 1.1 }} lang={lang}>{title}</h1>
          {dedication && (
            <p style={{ fontSize: 14, color: "rgba(255,255,255,.64)", fontFamily: "'Georgia',serif", fontStyle: "italic", margin: "8px 0 0" }}>{dedication}</p>
          )}
          {tale.subtitle && <p style={{ fontSize: 14, color: "rgba(255,255,255,.6)", fontFamily: "'Georgia',serif", fontStyle: "italic", margin: "8px 0 16px" }}>{tale.subtitle}</p>}
          {hasTranslations && (
            <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 12 }}>
              {langs.map(l => (
                <button type="button" key={l} lang={l} aria-pressed={lang === l} aria-label={`${langLabels[l] || l.toUpperCase()}, ${langNames[l] || l}`} onClick={() => setLang(l)} style={{
                  background: lang === l ? ORANGE : "rgba(255,255,255,.06)",
                  border: lang === l ? "1px solid " + ORANGE : "1px solid rgba(255,255,255,.1)",
                  borderRadius: 4, color: lang === l ? DARK : "rgba(255,255,255,.6)",
                  padding: "5px 12px", cursor: "pointer", fontSize: 11, fontWeight: 700,
                  fontFamily: "monospace", letterSpacing: ".08em", transition: "all .2s ease",
                }}>{langLabels[l] || l.toUpperCase()}</button>
              ))}
            </div>
          )}
          <div aria-hidden="true" style={{ fontSize: 16, color: ORANGE, opacity: 0.4 }}>─── ₿ ───</div>
        </div>
        <div lang={lang}>
          {content.map((para, i) => {
            if (para === "---") return (
              <div key={i} aria-hidden="true" style={{ textAlign: "center", margin: "32px 0", fontSize: 16, color: ORANGE, opacity: 0.3 }}>─── ₿ ───</div>
            );
            const isShortDialogue = para.startsWith("\u201C") || para.startsWith("\u300C") || (para.startsWith('"') && para.length < 80);
            const isShort = isShortDialogue && para.length < 80;
            return (
              <p key={i} style={{
                fontSize: 16, color: "rgba(255,255,255,.8)", fontFamily: "'Georgia',serif",
                lineHeight: 1.85, margin: isShort ? "0 0 8px" : "0 0 20px",
                textIndent: isShort ? 0 : 24,
              }}>{para}</p>
            );
          })}
        </div>
        {endnote && (
          <>
            <div style={{ textAlign: "center", marginTop: 48, marginBottom: 24 }}>
              <div aria-hidden="true" style={{ fontSize: 16, color: ORANGE, opacity: 0.3 }}>─── ₿ ───</div>
            </div>
            <div style={{ maxWidth: 480, margin: "0 auto", padding: "0 12px" }}>
              {endnote.split("\n\n").map((block, i) => (
                <p key={i} style={{ fontSize: 13, color: "rgba(255,255,255,.64)", fontFamily: "'Georgia',serif", fontStyle: "italic", lineHeight: 1.7, margin: "0 0 12px", textAlign: "center" }}>{block}</p>
              ))}
              {endnoteCloser && (
                <p style={{ fontSize: 13, color: ORANGE, fontFamily: "'Georgia',serif", fontStyle: "italic", lineHeight: 1.7, margin: "16px 0 0", textAlign: "center", opacity: .9 }}>{endnoteCloser}</p>
              )}
            </div>
          </>
        )}
        {!endnote && (
          <div style={{ textAlign: "center", marginTop: 48, marginBottom: 32 }}>
            <div aria-hidden="true" style={{ fontSize: 16, color: ORANGE, opacity: 0.3 }}>─── ₿ ───</div>
          </div>
        )}
        <div style={{ textAlign: "center", marginTop: endnote ? 32 : 0 }}>
          <div style={{ fontSize: 10, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".12em", marginBottom: 12 }}>FLOOR</div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,.6)", fontFamily: "monospace" }}>{tale.floor}</div>
        </div>
        {tale.file && (
          <div style={{ textAlign: "center", marginTop: 32 }}>
            <a href={`/tales/${tale.file}`} download={tale.file} style={{
              display: "inline-flex", alignItems: "center", gap: 8, textDecoration: "none",
              background: ORANGE, border: "none", color: DARK, padding: "12px 28px", borderRadius: 6,
              cursor: "pointer", fontSize: 12, fontWeight: 700, fontFamily: "monospace", letterSpacing: ".05em",
            }}>↓ DOWNLOAD PDF</a>
          </div>
        )}
        <AfterTale tale={tale} lang={lang} go={go} />
      </div>
      <Support />
    </div>
  );
}

// Where to go when a tale ends: the next one in the list (after the last, the first), in the same language if it has it,
// and word of new ones.
// The newsletter's form is on the front page of michaelcaffrey.ai, under the heading with this id.
const NEWSLETTER_URL = `${HUB_URL}/#news-heading`;

function AfterTale({ tale, lang, go }) {
  const next = TALES_DATA[(TALES_DATA.findIndex((t) => t.id === tale.id) + 1) % TALES_DATA.length];
  return (
    <nav aria-label="More tales" style={{ marginTop: 48 }}>
      <PageLink to={inLang(talePath(next), next.translations?.[lang] ? lang : "en")} go={go} style={{ background: "rgba(247,147,26,0.06)", border: "1px solid rgba(247,147,26,0.35)", borderRadius: 10, padding: 24 }}>
        <div style={{ fontSize: 11, color: ORANGE, fontFamily: "monospace", letterSpacing: ".15em", fontWeight: 700, marginBottom: 10 }}>NEXT TALE →</div>
        <div style={{ fontSize: 22, fontWeight: 700, color: "#fff", fontFamily: "'Georgia',serif", marginBottom: 8 }}>{next.translations?.[lang]?.title || next.title}</div>
        <p style={{ fontSize: 14, color: "rgba(255,255,255,.7)", fontFamily: "'Georgia',serif", lineHeight: 1.6, margin: 0, fontStyle: "italic" }}>{next.teaser}</p>
      </PageLink>
      <p style={{ fontSize: 14, color: "rgba(255,255,255,.7)", fontFamily: "'Georgia',serif", lineHeight: 1.6, margin: "20px 0 0", textAlign: "center" }}>
        Want to hear about new tales?<br />
        <a href={NEWSLETTER_URL} target="_blank" rel="noopener" style={{ display: "inline-block", padding: "10px 0", color: ORANGE }}>Get the michaelcaffrey.ai newsletter</a>
      </p>
    </nav>
  );
}

/* ─── BookList (locked — placeholder for future) ─── */

function BookList({ onBack, onPick }) {
  const [v, setV] = useState(false);
  useEffect(() => { setTimeout(() => setV(true), 50); }, []);
  return (
    <div style={{ minHeight: "100vh", background: DARK, position: "relative", overflow: "hidden" }}>
      <Embers /><Noise /><Glow h={300} o={0.06} />
      <div style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: 12, position: "relative", zIndex: 2 }}>
        <button onClick={onBack} style={{ background: "rgba(0,0,0,.4)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 6, color: "rgba(255,255,255,.64)", padding: "6px 14px", cursor: "pointer", fontSize: 12, fontFamily: "monospace" }}>← NEXUS</button>
        <span style={{ fontSize: 11, color: "rgba(255,255,255,.55)", fontFamily: "monospace" }}>/ BOOKS</span>
      </div>
      <div style={{ textAlign: "center", padding: "20px 24px 40px", position: "relative", zIndex: 2 }}>
        <div aria-hidden="true" style={{ fontSize: 32, marginBottom: 12 }}>📖</div>
        <h1 style={{ fontSize: "clamp(24px,4vw,36px)", fontWeight: 800, color: "#fff", fontFamily: "'Georgia',serif", margin: "0 0 8px" }}>Books</h1>
        <p style={{ fontSize: 13, color: "rgba(255,255,255,.6)", fontFamily: "'Georgia',serif", fontStyle: "italic" }}>Novels and novellas set in The 21M Hotel</p>
      </div>
      <div style={{ maxWidth: 600, margin: "0 auto", padding: "0 24px 40px", position: "relative", zIndex: 2 }}>
        {BOOKS.map((b, i) => (
          <div key={b.id} onClick={() => onPick(b)} style={{
            background: "rgba(255,255,255,.02)", border: "1px solid rgba(255,255,255,.06)", borderRadius: 10, padding: 24, cursor: "pointer",
            opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(20px)", transition: `all .6s cubic-bezier(.22,1,.36,1) ${i * .08}s`, marginBottom: 12,
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <div>
                <h2 style={{ fontSize: 20, fontWeight: 700, color: "#fff", fontFamily: "'Georgia',serif", margin: "0 0 4px" }}>{b.title}</h2>
                <div style={{ fontSize: 11, color: ORANGE, fontFamily: "monospace", letterSpacing: ".1em", opacity: .8 }}>{b.genre.toUpperCase()}</div>
              </div>
              <div style={{ padding: "4px 10px", background: "rgba(247,147,26,.15)", borderRadius: 20, fontSize: 10, color: ORANGE, fontFamily: "monospace", fontWeight: 600, whiteSpace: "nowrap" }}>{b.words} WORDS</div>
            </div>
            <p style={{ fontSize: 14, color: "rgba(255,255,255,.7)", fontFamily: "'Georgia',serif", lineHeight: 1.6, margin: "0 0 16px", fontStyle: "italic" }}>"{b.tagline}"</p>
            <p style={{ fontSize: 13, color: "rgba(255,255,255,.6)", fontFamily: "'Georgia',serif", lineHeight: 1.6, margin: 0 }}>{b.description}</p>
            <div style={{ display: "flex", gap: 16, marginTop: 16, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,.05)", flexWrap: "wrap" }}>
              <Meta label="FLOORS" value={b.floor} /><Meta label="HEAT" value={b.heat} /><Meta label="CHAPTERS" value={b.chapters} /><Meta label="BIBLE" value={b.bible} />
            </div>
          </div>
        ))}
        <div style={{ border: "1px dashed rgba(255,255,255,.08)", borderRadius: 10, padding: 32, textAlign: "center", marginTop: 16, opacity: v ? 1 : 0, transition: "opacity .6s ease .4s" }}>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".1em" }}>MORE STORIES COMING</div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,.55)", fontFamily: "monospace", marginTop: 8 }}>The Hotel has 21,000,000 floors. We've barely begun.</div>
        </div>
      </div>
      <Support />
    </div>
  );
}

/* ─── BookDetail (unchanged) ─── */

function BookDetail({ book, onBack }) {
  const [v, setV] = useState(false);
  useEffect(() => { setTimeout(() => setV(true), 50); }, []);
  return (
    <div style={{ minHeight: "100vh", background: DARK, position: "relative", overflow: "hidden" }}>
      <Embers /><Noise />
      <div style={{ position: "relative", height: 200, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center top,rgba(247,147,26,.15),rgba(247,147,26,.03) 60%,transparent)" }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 100, background: `linear-gradient(to top,${DARK},transparent)` }} />
        <button onClick={onBack} style={{ position: "absolute", top: 20, left: 20, background: "rgba(0,0,0,.5)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 6, color: "rgba(255,255,255,.7)", padding: "6px 14px", cursor: "pointer", fontSize: 12, fontFamily: "monospace", zIndex: 3 }}>← BACK</button>
      </div>
      <div style={{ maxWidth: 600, margin: "-60px auto 0", padding: "0 24px 40px", position: "relative", zIndex: 2, opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(20px)", transition: "all .6s cubic-bezier(.22,1,.36,1)" }}>
        <div style={{ fontSize: 11, color: ORANGE, fontFamily: "monospace", letterSpacing: ".15em", marginBottom: 8, opacity: .9 }}>{book.genre.toUpperCase()}</div>
        <h1 style={{ fontSize: "clamp(28px,5vw,40px)", fontWeight: 800, color: "#fff", fontFamily: "'Georgia',serif", margin: "0 0 8px", lineHeight: 1.1 }}>{book.title}</h1>
        <p style={{ fontSize: 16, color: "rgba(255,255,255,.64)", fontFamily: "'Georgia',serif", fontStyle: "italic", margin: "0 0 24px", lineHeight: 1.5 }}>{book.tagline}</p>
        <div style={{ marginBottom: 32 }}>
          <a href={`/books/${book.file}`} download={book.file} style={{
            display: "inline-flex", alignItems: "center", gap: 8, textDecoration: "none",
            background: ORANGE, border: "none", color: DARK, padding: "14px 32px", borderRadius: 6,
            cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "monospace", letterSpacing: ".05em",
          }}>↓ DOWNLOAD BOOK</a>
        </div>
        <div style={{ background: "rgba(255,255,255,.02)", border: "1px solid rgba(255,255,255,.06)", borderRadius: 10, padding: 24, marginBottom: 20 }}>
          <p style={{ fontSize: 15, color: "rgba(255,255,255,.7)", fontFamily: "'Georgia',serif", lineHeight: 1.7, margin: 0 }}>{book.description}</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
          <Stat label="FLOOR RANGE" value={book.floor} /><Stat label="TEMPERATURE" value={book.heat} />
          <Stat label="CHAPTERS" value={book.chapters} /><Stat label="WORD COUNT" value={book.words} />
          <Stat label="CANON BIBLE" value={book.bible?.toUpperCase()} />
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {book.themes.map(t => <span key={t} style={{ padding: "5px 12px", background: "rgba(247,147,26,.08)", border: "1px solid rgba(247,147,26,.15)", borderRadius: 20, fontSize: 11, color: "rgba(247,147,26,.9)", fontFamily: "monospace" }}>{t}</span>)}
        </div>
      </div>
      <Support />
    </div>
  );
}

/* ─── Floors Explorer ─── */

// On the list of floors, and on each floor's own page: someone sent straight to a floor hasn't seen the list.
function FictionNote({ color = "rgba(255,255,255,.55)" }) {
  return <p style={{ fontSize: 10, color, fontFamily: "monospace", marginTop: 10, textAlign: "center", lineHeight: 1.6, maxWidth: 420, marginLeft: "auto", marginRight: "auto" }}>{FICTION_NOTE}</p>;
}

function FloorsList({ onBack, go }) {
  const [v, setV] = useState(false);
  useEffect(() => { setTimeout(() => setV(true), 50); }, []);

  return (
    <div style={{ minHeight: "100vh", background: DARK, position: "relative", overflow: "hidden" }}>
      <Embers /><Noise /><Glow h={300} o={0.06} />
      <div style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: 12, position: "relative", zIndex: 2 }}>
        <button onClick={onBack} style={{ background: "rgba(0,0,0,.4)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 6, color: "rgba(255,255,255,.64)", padding: "6px 14px", cursor: "pointer", fontSize: 12, fontFamily: "monospace" }}>← NEXUS</button>
        <span style={{ fontSize: 11, color: "rgba(255,255,255,.55)", fontFamily: "monospace" }}>/ THE FLOORS</span>
      </div>
      <div style={{ textAlign: "center", padding: "20px 24px 40px", position: "relative", zIndex: 2 }}>
        <div aria-hidden="true" style={{ fontSize: 32, marginBottom: 12 }}>🏨</div>
        <h1 style={{ fontSize: "clamp(24px,4vw,36px)", fontWeight: 800, color: "#fff", fontFamily: "'Georgia',serif", margin: "0 0 8px" }}>Get to Know the Floors</h1>
        <p style={{ fontSize: 13, color: "rgba(255,255,255,.6)", fontFamily: "'Georgia',serif", fontStyle: "italic" }}>The Hotel is twenty-one million floors of civilization stacked on ice</p>
        <FictionNote />
      </div>
      <div style={{ maxWidth: 600, margin: "0 auto", padding: "0 24px 40px", position: "relative", zIndex: 2 }}>
        {FLOORS_DATA.map((floor, i) => (
          <PageLink key={floor.id} to={floorPath(floor)} go={go} style={{
            background: "rgba(255,255,255,.02)", border: "1px solid rgba(255,255,255,.06)",
            borderRadius: 10, padding: "18px 20px", cursor: "pointer",
            opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(20px)",
            transition: `all .6s cubic-bezier(.22,1,.36,1) ${Math.min(i, 8) * .06}s`, marginBottom: 10,
            display: "flex", alignItems: "center", gap: 16,
          }}>
            <span aria-hidden="true" style={{ fontSize: 28, width: 36, textAlign: "center", flexShrink: 0 }}>{floor.icon}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h2 style={{ fontSize: 17, fontWeight: 700, color: "#fff", fontFamily: "'Georgia',serif", margin: "0 0 3px" }}>{floor.name}</h2>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,.6)", fontFamily: "monospace", letterSpacing: ".08em" }}>{floor.floorRange}</div>
            </div>
            <span aria-hidden="true" style={{ color: "rgba(255,255,255,.55)", fontSize: 18, flexShrink: 0 }}>›</span>
          </PageLink>
        ))}
      </div>
      <Support />
    </div>
  );
}

/* ─── Floor Detail (a floor's own page) ─── */

function FloorDetail({ floor, onBack }) {
  const [v, setV] = useState(false);
  const accent = readable(floor.accent);
  useEffect(() => { setTimeout(() => setV(true), 50); }, []);
  return (
    <div style={{ minHeight: "100vh", background: DARK, position: "relative", overflow: "hidden" }}>
      <Embers /><Noise /><Glow h={300} o={0.06} />
      <div style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: 12, position: "relative", zIndex: 2 }}>
        <button onClick={onBack} style={{ background: "rgba(0,0,0,.4)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 6, color: "rgba(255,255,255,.64)", padding: "6px 14px", cursor: "pointer", fontSize: 12, fontFamily: "monospace" }}>← FLOORS</button>
        <span style={{ fontSize: 11, color: "rgba(255,255,255,.55)", fontFamily: "monospace" }}>/ THE 21M HOTEL</span>
      </div>
      <div style={{ maxWidth: 600, margin: "0 auto", padding: "12px 24px 40px", position: "relative", zIndex: 2, opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(20px)", transition: "all .6s cubic-bezier(.22,1,.36,1)" }}>
        <div style={{ background: "rgba(255,255,255,.02)", border: `1px solid ${floor.accent}33`, borderRadius: 10, padding: "28px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 6 }}>
            <span aria-hidden="true" style={{ fontSize: 36 }}>{floor.icon}</span>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: accent, fontFamily: "'Georgia',serif", margin: 0 }}>{floor.name}</h1>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,.6)", fontFamily: "monospace", letterSpacing: ".08em", marginTop: 2 }}>{floor.floorRange}</div>
            </div>
          </div>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,.64)", fontFamily: "'Georgia',serif", fontStyle: "italic", margin: "8px 0 20px" }}>{floor.tagline}</p>
          <div style={{ width: 30, height: 1, background: `${floor.accent}44`, marginBottom: 20 }} />
          <p style={{ fontSize: 14, color: "rgba(255,255,255,.7)", fontFamily: "'Georgia',serif", lineHeight: 1.75, margin: "0 0 20px" }}>{floor.description}</p>
          <div style={{ background: "rgba(0,0,0,.3)", borderLeft: `2px solid ${floor.accent}44`, padding: "14px 18px", borderRadius: "0 6px 6px 0" }}>
            <p style={{ fontSize: 13, fontStyle: "italic", color: "rgba(255,255,255,.6)", lineHeight: 1.7, margin: 0, fontFamily: "'Georgia',serif" }}>{floor.lore}</p>
          </div>
          {floor.link && (
            <a href={floor.link.url} target="_blank" rel="noopener noreferrer" style={{
              display: "inline-flex", alignItems: "center", gap: 8, marginTop: 20,
              padding: "12px 24px", background: "rgba(247,147,26,0.1)", border: `1px solid ${floor.accent}44`,
              borderRadius: 6, color: accent, fontSize: 11, fontFamily: "monospace", fontWeight: 600,
              letterSpacing: ".05em", textDecoration: "none",
            }}>{floor.link.label}</a>
          )}
        </div>
        <div style={{ marginTop: 24 }}><FictionNote color="rgba(255,255,255,.64)" /></div>
      </div>
      <Support />
    </div>
  );
}

/* ─── Glossary ─── */

function GlossaryEntry({ item }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{
      background: open ? "rgba(247,147,26,0.03)" : "rgba(255,255,255,.02)",
      border: "1px solid", borderColor: open ? "rgba(247,147,26,0.15)" : "rgba(255,255,255,.06)",
      borderRadius: 10, marginBottom: 8, transition: "all 0.2s ease", overflow: "hidden",
    }}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} style={{ width: "100%", background: "none", border: "none", textAlign: "left", padding: "16px 20px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div>
          <span style={{ fontSize: 17, fontWeight: 700, color: open ? ORANGE : "#fff", fontFamily: "'Georgia',serif", transition: "color 0.2s" }}>{item.term}</span>
          {item.aka && <span style={{ fontSize: 10, color: "rgba(255,255,255,.55)", fontFamily: "monospace", marginLeft: 10 }}>aka "{item.aka}"</span>}
        </div>
        <span aria-hidden="true" style={{ color: "rgba(255,255,255,.55)", fontSize: 18, transform: open ? "rotate(90deg)" : "rotate(0deg)", transition: "transform 0.2s", flexShrink: 0 }}>›</span>
      </button>
      {open && (
        <div style={{ padding: "0 20px 20px", animation: "floorFadeIn 0.3s ease" }}>
          <div style={{ width: 24, height: 1, background: "rgba(247,147,26,0.2)", marginBottom: 14 }} />
          <p style={{ fontSize: 14, color: "rgba(255,255,255,.7)", fontFamily: "'Georgia',serif", lineHeight: 1.75, margin: 0 }}>{item.definition}</p>
        </div>
      )}
    </div>
  );
}

function GlossaryScreen({ onBack }) {
  const [v, setV] = useState(false);
  const [search, setSearch] = useState("");
  useEffect(() => { setTimeout(() => setV(true), 50); }, []);
  const filtered = GLOSSARY_DATA.filter(item =>
    item.term.toLowerCase().includes(search.toLowerCase()) ||
    item.definition.toLowerCase().includes(search.toLowerCase()) ||
    (item.aka && item.aka.toLowerCase().includes(search.toLowerCase()))
  );
  return (
    <div style={{ minHeight: "100vh", background: DARK, position: "relative", overflow: "hidden" }}>
      <Embers /><Noise /><Glow h={300} o={0.06} />
      <div style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: 12, position: "relative", zIndex: 2 }}>
        <button onClick={onBack} style={{ background: "rgba(0,0,0,.4)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 6, color: "rgba(255,255,255,.64)", padding: "6px 14px", cursor: "pointer", fontSize: 12, fontFamily: "monospace" }}>← NEXUS</button>
        <span style={{ fontSize: 11, color: "rgba(255,255,255,.55)", fontFamily: "monospace" }}>/ GLOSSARY</span>
      </div>
      <div style={{ textAlign: "center", padding: "20px 24px 32px", position: "relative", zIndex: 2 }}>
        <div aria-hidden="true" style={{ fontSize: 32, marginBottom: 12 }}>📜</div>
        <h1 style={{ fontSize: "clamp(24px,4vw,36px)", fontWeight: 800, color: "#fff", fontFamily: "'Georgia',serif", margin: "0 0 8px" }}>Glossary</h1>
        <p style={{ fontSize: 13, color: "rgba(255,255,255,.6)", fontFamily: "'Georgia',serif", fontStyle: "italic", marginBottom: 24 }}>The language of the Hotel. Learn it or freeze.</p>
        <div style={{ maxWidth: 400, margin: "0 auto" }}>
          <input type="text" aria-label="Search the glossary" placeholder="Search terms..." value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ width: "100%", padding: "10px 16px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.4)", borderRadius: 6, color: "#fff", fontSize: 13, fontFamily: "monospace", boxSizing: "border-box" }} />
        </div>
      </div>
      <div style={{ maxWidth: 600, margin: "0 auto", padding: "0 24px 40px", position: "relative", zIndex: 2 }}>
        {filtered.map((item, i) => (
          <div key={item.term} style={{ opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(15px)", transition: `all .5s cubic-bezier(.22,1,.36,1) ${i * .04}s` }}>
            <GlossaryEntry item={item} />
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <p role="status" style={{ fontSize: 13, color: "rgba(255,255,255,.55)", fontFamily: "monospace", fontStyle: "italic" }}>No terms found. The Hotel keeps some secrets.</p>
          </div>
        )}
      </div>
      <Support />
    </div>
  );
}

/* ─── Real bitcoin numbers, from outside ─── */

// An outside service that is busy can answer with an error that is JSON too, so look at the status before the numbers.
async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.json();
}

const positive = (n) => {
  if (!(Number.isFinite(n) && n > 0)) throw new Error("Not a number we can show");
  return n;
};

// The public companies that hold bitcoin, from CoinGecko: null until they're here
function usePublicCompanies() {
  const [companies, setCompanies] = useState(null);
  const [err, setErr] = useState(false);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    let alive = true;
    getJson("https://api.coingecko.com/api/v3/companies/public_treasury/bitcoin")
      .then((data) => {
        if (!Array.isArray(data.companies)) throw new Error("No companies in the answer");
        if (alive) setCompanies(data.companies);
      })
      .catch(() => { if (alive) setErr(true); });
    return () => { alive = false; };
  }, [tries]);
  const retry = () => { setErr(false); setTries((n) => n + 1); };
  return { companies, err, retry };
}

// When an outside service doesn't answer
function OutOfReach({ retry, children }) {
  return (
    <div style={{ textAlign: "center", padding: "24px 0 32px" }}>
      <p role="alert" style={{ fontSize: 14, color: "rgba(255,255,255,.64)", fontFamily: "monospace", lineHeight: 1.6, margin: "0 0 16px" }}>{children}</p>
      <button type="button" onClick={retry} style={{ minHeight: 44, padding: "0 20px", background: "none", border: "1px solid rgba(247,147,26,.6)", borderRadius: 8, color: ORANGE, fontSize: 14, fontWeight: 700, fontFamily: "monospace", letterSpacing: ".08em", cursor: "pointer" }}>TRY AGAIN</button>
    </div>
  );
}

/* ─── The Fire (Live Bitcoin Data) ─── */

function calcSupply(height) {
  let supply = 0;
  let reward = 50;
  let remaining = height;
  while (remaining > 0) {
    const blocks = Math.min(remaining, 210000);
    supply += blocks * reward;
    remaining -= blocks;
    reward /= 2;
  }
  return Math.min(supply, 21000000);
}

// How many floors are still to be built, to the nearest ten thousand, without asking anyone: a new block comes about
// every ten minutes, and block 840,000 (the 2024 halving) was found on 20 April 2024.
function unbuiltFloors() {
  const height = 840000 + (Date.now() - Date.UTC(2024, 3, 20)) / 600000;
  return Math.round((21000000 - calcSupply(height)) / 10000) * 10000;
}

function BigFire({ intensity = 1 }) {
  const ref = useRef(null);
  const anim = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d"); let w, h;
    const resize = () => { w = c.width = window.innerWidth; h = c.height = window.innerHeight; };
    const onResize = () => { resize(); if (holdStill()) draw(); };
    resize(); window.addEventListener("resize", onResize);
    const count = 200;
    const P = Array.from({ length: count }, () => ({
      x: 0.3 + Math.random() * 0.4, y: 0.3 + Math.random() * 0.7,
      r: 0.5 + Math.random() * 3.5, sp: 0.0006 + Math.random() * 0.002,
      dr: (Math.random() - 0.5) * 0.0006, a: 0.1 + Math.random() * 0.5,
      hue: Math.random(), ph: Math.random() * 6.28,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const t = Date.now() * 0.001;
      const bright = 0.6 + intensity * 0.4;
      for (const p of P) {
        p.y -= p.sp * bright; p.x += p.dr + Math.sin(t * 0.8 + p.ph) * 0.0003;
        if (p.y < -0.05) { p.y = 1.05; p.x = 0.3 + Math.random() * 0.4; }
        const tw = 0.5 + 0.5 * Math.sin(t * 2 + p.ph * 3);
        const a = p.a * tw * bright;
        const col = p.hue < 0.4 ? `rgba(247,147,26,${a})` : p.hue < 0.65 ? `rgba(255,180,40,${a})` : p.hue < 0.85 ? `rgba(255,100,20,${a * 0.8})` : `rgba(255,220,80,${a * 0.6})`;
        const rad = p.r * (6 + intensity * 4);
        const g = ctx.createRadialGradient(p.x * w, p.y * h, 0, p.x * w, p.y * h, rad);
        g.addColorStop(0, col); g.addColorStop(1, "rgba(247,147,26,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x * w, p.y * h, rad, 0, Math.PI * 2); ctx.fill();
      }
      if (!holdStill()) anim.current = requestAnimationFrame(draw);
    };
    draw();
    return () => { window.removeEventListener("resize", onResize); cancelAnimationFrame(anim.current); };
  }, [intensity]);
  return <canvas ref={ref} aria-hidden="true" style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }} />;
}

function FireScreen({ onBack }) {
  const [v, setV] = useState(false);
  const [data, setData] = useState(null);
  const [err, setErr] = useState(false);
  const [tries, setTries] = useState(0);
  const [intensity, setIntensity] = useState(0.5);

  useEffect(() => { setTimeout(() => setV(true), 50); }, []);

  useEffect(() => {
    let alive = true;
    async function fetchFire() {
      try {
        const [tip, hashData, priceData] = await Promise.all([
          getJson("https://mempool.space/api/blocks/tip/height"),
          getJson("https://mempool.space/api/v1/mining/hashrate/1d"),
          getJson("https://mempool.space/api/v1/prices"),
        ]);
        const height = positive(tip);
        const hashrate = positive(hashData.currentHashrate);
        const price = positive(priceData.USD);
        if (!alive) return;

        const supply = calcSupply(height);
        const occupied = Math.floor(supply);
        const remaining = 21000000 - occupied;

        const ehash = hashrate / 1e18;
        const norm = Math.min(ehash / 1000, 1);
        setIntensity(0.3 + norm * 0.7);

        const marketCap = price * occupied;

        const genesis = new Date("2009-01-03T18:15:05Z");
        const now = new Date();
        const daysBurned = Math.floor((now - genesis) / (1000 * 60 * 60 * 24));

        const nextHalvingBlock = Math.ceil(height / 210000) * 210000;
        const blocksUntilHalving = nextHalvingBlock - height;
        const minutesUntilHalving = blocksUntilHalving * 10;
        const halvingDays = Math.floor(minutesUntilHalving / 60 / 24);
        const halvingHours = Math.floor((minutesUntilHalving / 60) % 24);

        setData({ occupied, remaining, ehash: ehash.toFixed(1), price, marketCap, daysBurned, halvingDays, halvingHours });
        setErr(false);
      } catch {
        // The last good numbers stay up
        if (alive) setErr(true);
      }
    }
    fetchFire();
    const timer = setInterval(fetchFire, 30000);
    return () => { alive = false; clearInterval(timer); };
  }, [tries]);

  const fmt = (n) => n.toLocaleString();
  const fmtUsd = (n) => "$" + n.toLocaleString(undefined, { maximumFractionDigits: 0 });
  const fmtTril = (n) => {
    if (n >= 1e12) return "$" + (n / 1e12).toFixed(2) + " TRILLION";
    if (n >= 1e9) return "$" + (n / 1e9).toFixed(1) + " BILLION";
    return fmtUsd(n);
  };

  const card = (content, accent, delay) => ({
    background: accent ? "rgba(247,147,26,0.06)" : "rgba(255,255,255,0.02)",
    border: `1px solid ${accent ? "rgba(247,147,26,0.15)" : "rgba(255,255,255,0.08)"}`,
    borderRadius: 10, padding: "28px 24px", marginBottom: 14, textAlign: "center",
    opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(20px)",
    transition: `all .8s cubic-bezier(.22,1,.36,1) ${delay}s`,
  });

  return (
    <div style={{ minHeight: "100vh", background: "#050200", position: "relative", overflow: "hidden" }}>
      <BigFire intensity={intensity} /><Noise o={0.03} />

      <div style={{ position: "relative", zIndex: 2 }}>
        <div style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={onBack} style={{ background: "rgba(0,0,0,.6)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 6, color: "rgba(255,255,255,.64)", padding: "6px 14px", cursor: "pointer", fontSize: 12, fontFamily: "monospace" }}>← NEXUS</button>
          <span style={{ fontSize: 11, color: "rgba(255,255,255,.55)", fontFamily: "monospace" }}>/ THE FIRE</span>
        </div>

        <div style={{ textAlign: "center", padding: "40px 24px 30px" }}>
          <div aria-hidden="true" style={{ fontSize: 48, marginBottom: 16, filter: `brightness(${0.8 + intensity * 0.4})` }}>🔥</div>
          <h1 style={{ fontSize: "clamp(28px,5vw,42px)", fontWeight: 800, color: "#fff", fontFamily: "'Georgia',serif", margin: "0 0 8px", textShadow: "0 0 40px rgba(247,147,26,0.3)" }}>The Fire</h1>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,.6)", fontFamily: "'Georgia',serif", fontStyle: "italic" }}>Live from the Bitcoin blockchain</p>
        </div>

        {err && !data && <OutOfReach retry={() => { setErr(false); setTries((n) => n + 1); }}>The Fire is beyond reach right now.</OutOfReach>}

        {data && (
          <div style={{ maxWidth: 400, margin: "0 auto", padding: "0 24px 60px" }}>

            {/* Days the Fire Has Burned */}
            <div style={card(true, true, 0.1)}>
              <div style={{ fontSize: "clamp(32px,6vw,48px)", fontWeight: 800, color: ORANGE, fontFamily: "'Georgia',serif", letterSpacing: "-0.02em" }}>{fmt(data.daysBurned)}</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,.6)", fontFamily: "monospace", letterSpacing: ".12em", marginTop: 8 }}>DAYS THE FIRE HAS BURNED</div>
            </div>

            {/* Floors Occupied */}
            <div style={card(true, true, 0.15)}>
              <div style={{ fontSize: "clamp(32px,6vw,48px)", fontWeight: 800, color: ORANGE, fontFamily: "'Georgia',serif", letterSpacing: "-0.02em" }}>{fmt(data.occupied)}</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,.6)", fontFamily: "monospace", letterSpacing: ".12em", marginTop: 8 }}>FLOORS OCCUPIED</div>
            </div>

            {/* Floors Still to Be Built */}
            <div style={card(false, false, 0.2)}>
              <div style={{ fontSize: "clamp(32px,6vw,48px)", fontWeight: 800, color: "#fff", fontFamily: "'Georgia',serif", letterSpacing: "-0.02em" }}>{fmt(data.remaining)}</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,.6)", fontFamily: "monospace", letterSpacing: ".12em", marginTop: 8 }}>FLOORS STILL TO BE BUILT</div>
            </div>

            {/* Price Per Floor */}
            <div style={card(true, true, 0.25)}>
              <div style={{ fontSize: "clamp(32px,6vw,48px)", fontWeight: 800, color: ORANGE, fontFamily: "'Georgia',serif", letterSpacing: "-0.02em" }}>{fmtUsd(data.price)}</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,.6)", fontFamily: "monospace", letterSpacing: ".12em", marginTop: 8 }}>PRICE PER FLOOR</div>
            </div>

            {/* The Hotel's Value */}
            <div style={card(true, true, 0.3)}>
              <div style={{ fontSize: "clamp(24px,5vw,36px)", fontWeight: 800, color: ORANGE, fontFamily: "'Georgia',serif", letterSpacing: "-0.02em" }}>{fmtTril(data.marketCap)}</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,.6)", fontFamily: "monospace", letterSpacing: ".12em", marginTop: 8 }}>THE HOTEL'S VALUE</div>
            </div>

            {/* The Fire's Hashrate */}
            <div style={{
              ...card(true, true, 0.35),
              marginBottom: 14,
            }}>
              <div style={{ fontSize: "clamp(32px,6vw,48px)", fontWeight: 800, color: ORANGE, fontFamily: "'Georgia',serif", letterSpacing: "-0.02em" }}>{data.ehash} EH/s</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,.6)", fontFamily: "monospace", letterSpacing: ".12em", marginTop: 8 }}>THE FIRE'S HASHRATE</div>
              <div style={{ marginTop: 14, height: 4, background: "rgba(255,255,255,0.05)", borderRadius: 2, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${intensity * 100}%`, background: `linear-gradient(90deg, ${ORANGE}, #ff6a00)`, borderRadius: 2, transition: "width 1s ease" }} />
              </div>
            </div>

            {/* Time Until Next Halving */}
            <div style={card(false, false, 0.4)}>
              <div style={{ fontSize: "clamp(28px,5vw,40px)", fontWeight: 800, color: "#fff", fontFamily: "'Georgia',serif", letterSpacing: "-0.02em" }}>{fmt(data.halvingDays)} DAYS</div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,.55)", fontFamily: "monospace", marginTop: 4 }}>{data.halvingHours} hours</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,.6)", fontFamily: "monospace", letterSpacing: ".12em", marginTop: 8 }}>UNTIL THE NEXT HALVING</div>
            </div>

            <div style={{ textAlign: "center", marginTop: 24, opacity: v ? 1 : 0, transition: "opacity 1s ease .6s" }}>
              <p style={{ fontSize: 11, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".1em" }}>LIVE DATA · REFRESHES EVERY 30 SECONDS</p>
            </div>
          </div>
        )}

        {!data && !err && (
          <div style={{ textAlign: "center", padding: "60px 24px" }}>
            <div role="status" style={{ fontSize: 13, color: "rgba(247,147,26,.9)", fontFamily: "monospace", animation: "pulse 2s ease-in-out infinite" }}>Reaching the Fire...</div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Find Your Floor ─── */

const FLOOR_TIERS = [
  {
    max: 100,
    floor: "Floor 1",
    zone: "The Bottom",
    desc: "The coldest habitable space in the Hotel. No room. No warmth. You sleep in shifts. You eat what you can find. The view screens show warm, empty floors above you twenty-four hours a day. You own almost nothing — and almost nothing is exactly what it feels like.",
    color: "#8aa3dc",
  },
  {
    max: 1000,
    floor: "Floors 2–3",
    zone: "The Bottom",
    desc: "Marginally better than Floor 1. You have a cubicle. You might have a blanket that isn't shared. The cold is still in your lungs every morning. You can see Floor 1 below you and you're grateful you're not there. You can see Floor 4 above you and you'd do anything to get there.",
    color: "#8aa3dc",
  },
  {
    max: 10000,
    floor: "Floors 4–50",
    zone: "The Lower Floors",
    desc: "You climbed out. The cold is still there but it doesn't own you anymore. Small businesses. Trade schools. Families who are building something. You can feel the warmth above you — not on your skin, not yet, but in the idea that things are getting better. Don't look down.",
    color: "#86a8c8",
  },
  {
    max: 100000,
    floor: "Floors 50–5,000",
    zone: "The Mid-Floors",
    desc: "You crossed the line. Space to yourself. A door that locks. Air that doesn't hurt to breathe. You're not comfortable yet — but you're not suffering. The view screens still show warmer floors above, but you've stopped watching them with desperation. Now you watch them with a plan.",
    color: "#b8a262",
  },
  {
    max: 1000000,
    floor: "Floors 5,000–20,000",
    zone: "The Agricultural Belt",
    desc: "Comfortable. Real warmth. Real food — not paste, not rations, but vegetables that grew in soil under light. You have space. You have choices. You can smell green things growing. Children here have never known the cold. This is what 100,000 sats buys you: a life worth living.",
    color: "#aa8833",
  },
  {
    max: 10000000,
    floor: "Floors 20,000–50,000",
    zone: "The Open Range",
    desc: "The frontier. Sparsely populated. Wide corridors. Experimental communities. You didn't just escape the Bottom — you built something. The air here is warm enough to forget that ice exists outside. People up here think in decades, not days.",
    color: "#cc7722",
  },
  {
    max: 100000000,
    floor: "Floors 50,000–200,000",
    zone: "The High Floors",
    desc: "Estates. Dynasties. The Named Floor territory begins here. El Salvador. Japan. The Wizard Sailor's Cathedral. Gambit's 1,100,000 floors. You don't just live in the Hotel — you shape it. The warmth here isn't a luxury. It's a fact of life. The cold is a story your grandparents told.",
    color: "#dd6611",
  },
  {
    max: Infinity,
    floor: "Floors 200,000+",
    zone: "The Highlands & Beyond",
    desc: "You own a full floor. Or more. The air is warm. The space is vast. Ghost Floors stretch in every direction — sealed, empty, yours. The Eternal Fire glows above. From here, the Bottom is a number on a view screen. You are the Hotel. The Hotel is you.",
    color: ORANGE,
  },
];

function FindFloorScreen({ onBack }) {
  const [v, setV] = useState(false);
  const [mode, setMode] = useState("sats"); // "sats" or "wallet"
  const [input, setInput] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [err, setErr] = useState("");
  const resultRef = useRef(null);

  useEffect(() => { setTimeout(() => setV(true), 50); }, []);

  useEffect(() => {
    if (showResult && resultRef.current) {
      setTimeout(() => {
        resultRef.current?.focus({ preventScroll: true });
        resultRef.current?.scrollIntoView({ behavior: holdStill() ? "auto" : "smooth", block: "start" });
      }, 100);
    }
  }, [showResult]);

  const handleCheckIn = () => {
    const sats = parseInt(input.replace(/,/g, ""), 10);
    if (isNaN(sats) || sats < 0) return;
    const tier = FLOOR_TIERS.find(t => sats <= t.max);
    if (tier) {
      setResult({ sats, tier, address: null });
      setShowResult(true);
      setErr("");
    }
  };

  const handleWalletLookup = async () => {
    const addr = address.trim();
    if (!addr) return;
    setErr("");
    setResult(null);
    setShowResult(false);
    setLoading(true);
    try {
      const res = await fetch(`https://mempool.space/api/address/${addr}`);
      if (!res.ok) throw new Error("Not found");
      const data = await res.json();
      const funded = (data.chain_stats?.funded_txo_sum || 0);
      const spent = (data.chain_stats?.spent_txo_sum || 0);
      const sats = funded - spent;
      const tier = FLOOR_TIERS.find(t => sats <= t.max);
      if (tier) {
        setResult({ sats, tier, address: addr });
        setShowResult(true);
      }
    } catch (e) {
      setErr("Could not find that address. Make sure it's a valid public Bitcoin address.");
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      if (mode === "sats") handleCheckIn();
      else handleWalletLookup();
    }
  };

  const fmt = (n) => n.toLocaleString();

  const btcEquiv = (sats) => {
    if (sats >= 100000000) return (sats / 100000000).toFixed(4) + " BTC";
    if (sats >= 1000000) return (sats / 1000000).toFixed(1) + "M sats";
    if (sats >= 1000) return (sats / 1000).toFixed(1) + "K sats";
    return sats + " sats";
  };

  const reset = () => {
    setResult(null);
    setShowResult(false);
    setInput("");
    setAddress("");
    setErr("");
  };

  const tabStyle = (active) => ({
    flex: 1, padding: "10px 12px", background: active ? "rgba(247,147,26,0.12)" : "rgba(255,255,255,0.02)",
    border: "1px solid", borderColor: active ? "rgba(247,147,26,0.3)" : "rgba(255,255,255,0.06)",
    borderRadius: 6, color: active ? ORANGE : "rgba(255,255,255,.6)", fontSize: 11, fontWeight: 600,
    fontFamily: "monospace", letterSpacing: ".08em", cursor: "pointer", textAlign: "center",
  });

  return (
    <div style={{ minHeight: "100vh", background: DARK, position: "relative", overflow: "hidden" }}>
      <Embers /><Noise /><Glow h={300} o={0.06} />

      <div style={{ position: "relative", zIndex: 2 }}>
        <div style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={onBack} style={{ background: "rgba(0,0,0,.4)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 6, color: "rgba(255,255,255,.64)", padding: "6px 14px", cursor: "pointer", fontSize: 12, fontFamily: "monospace" }}>← NEXUS</button>
          <span style={{ fontSize: 11, color: "rgba(255,255,255,.55)", fontFamily: "monospace" }}>/ FIND YOUR FLOOR</span>
        </div>

        <div style={{ textAlign: "center", padding: "40px 24px 32px" }}>
          <div aria-hidden="true" style={{ fontSize: 48, marginBottom: 16 }}>🗝</div>
          <h1 style={{ fontSize: "clamp(28px,5vw,42px)", fontWeight: 800, color: "#fff", fontFamily: "'Georgia',serif", margin: "0 0 8px" }}>Find Your Floor</h1>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,.6)", fontFamily: "'Georgia',serif", fontStyle: "italic", maxWidth: 400, margin: "0 auto" }}>The Hotel knows where you belong. Check in below.</p>
        </div>

        <div style={{
          maxWidth: 420, margin: "0 auto", padding: "0 24px",
          opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(20px)",
          transition: "all .6s cubic-bezier(.22,1,.36,1) .1s",
        }}>
          {/* Mode Toggle */}
          <div role="group" aria-label="How to check in" style={{ display: "flex", gap: 8, marginBottom: 20 }}>
            <button type="button" aria-pressed={mode === "sats"} onClick={() => { setMode("sats"); reset(); }} style={tabStyle(mode === "sats")}>I KNOW MY SATS</button>
            <button type="button" aria-pressed={mode === "wallet"} onClick={() => { setMode("wallet"); reset(); }} style={tabStyle(mode === "wallet")}>CHECK THE LEDGER</button>
          </div>

          {mode === "sats" && (
            <>
              <div style={{ marginBottom: 16 }}>
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label="Your sats"
                  placeholder="Enter your sats..."
                  value={input}
                  onChange={(e) => setInput(e.target.value.replace(/[^0-9,]/g, ""))}
                  onKeyDown={handleKeyDown}
                  style={{
                    width: "100%", padding: "16px 20px", background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(247,147,26,0.6)", borderRadius: 8, color: "#fff",
                    fontSize: 20, fontFamily: "'Georgia',serif", fontWeight: 700,
                    boxSizing: "border-box", textAlign: "center", letterSpacing: "0.02em",
                  }}
                />
              </div>
              <button onClick={handleCheckIn} style={{
                width: "100%", padding: "14px 24px", background: ORANGE, border: "none",
                borderRadius: 8, color: DARK, fontSize: 14, fontWeight: 700, fontFamily: "monospace",
                letterSpacing: ".08em", cursor: "pointer",
              }}>CHECK IN</button>
              <p style={{ fontSize: 11, color: "rgba(255,255,255,.55)", fontFamily: "monospace", textAlign: "center", marginTop: 12 }}>1 BTC = 100,000,000 sats</p>
            </>
          )}

          {mode === "wallet" && (
            <>
              <div style={{ marginBottom: 16 }}>
                <input
                  type="text"
                  aria-label="Your public Bitcoin address"
                  placeholder="Paste your public address..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  onKeyDown={handleKeyDown}
                  style={{
                    width: "100%", padding: "14px 16px", background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(247,147,26,0.6)", borderRadius: 8, color: "#fff",
                    fontSize: 13, fontFamily: "monospace",
                    boxSizing: "border-box", wordBreak: "break-all",
                  }}
                />
              </div>
              <button onClick={handleWalletLookup} disabled={loading} style={{
                width: "100%", padding: "14px 24px", background: loading ? "rgba(247,147,26,0.5)" : ORANGE,
                border: "none", borderRadius: 8, color: DARK, fontSize: 14, fontWeight: 700,
                fontFamily: "monospace", letterSpacing: ".08em", cursor: loading ? "wait" : "pointer",
              }}>{loading ? "CHECKING THE LEDGER..." : "CHECK THE LEDGER"}</button>
              <p style={{ fontSize: 10, color: "rgba(255,255,255,.55)", fontFamily: "monospace", textAlign: "center", marginTop: 12, lineHeight: 1.6 }}>Your public address only. Your keys stay yours. The Ledger never asks for permission — it only tells the truth.</p>
            </>
          )}

          {err && (
            <div role="alert" style={{ marginTop: 16, padding: "14px 18px", background: "rgba(255,80,80,0.08)", border: "1px solid rgba(255,80,80,0.2)", borderRadius: 8, textAlign: "center" }}>
              <p style={{ fontSize: 12, color: "#ffb0b0", fontFamily: "monospace", margin: 0 }}>{err}</p>
            </div>
          )}
        </div>

        {showResult && result && (
          <div ref={resultRef} tabIndex={-1} role="group" aria-label="Your floor" style={{ outline: "none",
            maxWidth: 420, margin: "32px auto 0", padding: "0 24px 60px",
            animation: "floorFadeIn 0.6s ease",
          }}>
            <style>{`@keyframes floorFadeIn{from{opacity:0;transform:translateY(15px)}to{opacity:1;transform:translateY(0)}}`}</style>

            {/* Ledger confirmation for wallet mode */}
            {result.address && (
              <div style={{
                background: "rgba(247,147,26,0.06)", border: "1px solid rgba(247,147,26,0.15)",
                borderRadius: 10, padding: "24px 24px", textAlign: "center", marginBottom: 14,
              }}>
                <div style={{ fontSize: 9, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".12em", marginBottom: 10 }}>THE LEDGER SAYS</div>
                <div style={{ fontSize: "clamp(28px,6vw,42px)", fontWeight: 800, color: ORANGE, fontFamily: "'Georgia',serif" }}>{fmt(result.sats)}</div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,.6)", fontFamily: "monospace", marginTop: 4 }}>{btcEquiv(result.sats)}</div>
              </div>
            )}

            {/* Your Position */}
            <div style={{
              background: `rgba(${result.tier.color === ORANGE ? "247,147,26" : "255,255,255"},0.04)`,
              border: `1px solid ${result.tier.color}44`,
              borderRadius: 10, padding: "32px 24px", textAlign: "center", marginBottom: 16,
            }}>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,.6)", fontFamily: "monospace", letterSpacing: ".12em", marginBottom: 12 }}>YOUR POSITION IN THE HOTEL</div>
              <div style={{ fontSize: "clamp(28px,6vw,42px)", fontWeight: 800, color: result.tier.color, fontFamily: "'Georgia',serif", marginBottom: 4 }}>{result.tier.floor}</div>
              <div style={{ fontSize: 14, color: "rgba(255,255,255,.64)", fontFamily: "'Georgia',serif", fontStyle: "italic" }}>{result.tier.zone}</div>
            </div>

            {/* Floor Registry — Phase 2 */}
            {(() => {
              const satsPerFloor = 100000000;
              const totalFloors = result.sats / satsPerFloor;
              const fullFloors = Math.floor(totalFloors);
              const partialPct = (Math.floor((result.sats % satsPerFloor) / 10000) / 100).toFixed(2);
              const pctOfHotel = ((result.sats / 2100000000000000) * 100);
              const pctDisplay = pctOfHotel < 0.000001 ? "< 0.000001%" : pctOfHotel < 0.01 ? pctOfHotel.toFixed(6) + "%" : pctOfHotel.toFixed(4) + "%";

              return (
                <div style={{
                  background: "rgba(247,147,26,0.04)", border: "1px solid rgba(247,147,26,0.12)",
                  borderRadius: 10, padding: "24px 20px", marginBottom: 16,
                }}>
                  <div style={{ fontSize: 9, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".12em", marginBottom: 14, textAlign: "center" }}>FLOOR REGISTRY</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    <div style={{ background: "rgba(0,0,0,0.2)", borderRadius: 8, padding: "14px 12px", textAlign: "center" }}>
                      <div style={{ fontSize: 20, fontWeight: 800, color: ORANGE, fontFamily: "'Georgia',serif" }}>
                        {fullFloors > 0 ? fmt(fullFloors) : "0"}
                      </div>
                      <div style={{ fontSize: 9, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".08em", marginTop: 4 }}>
                        {fullFloors === 1 ? "FULL FLOOR" : "FULL FLOORS"}
                      </div>
                    </div>
                    <div style={{ background: "rgba(0,0,0,0.2)", borderRadius: 8, padding: "14px 12px", textAlign: "center" }}>
                      <div style={{ fontSize: 20, fontWeight: 800, color: fullFloors > 0 ? ORANGE : result.tier.color, fontFamily: "'Georgia',serif" }}>
                        {result.sats > 0 && result.sats < 10000 ? "< 0.01%" : partialPct + "%"}
                      </div>
                      <div style={{ fontSize: 9, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".08em", marginTop: 4 }}>
                        {fullFloors > 0 ? "OF NEXT FLOOR" : "OF ONE FLOOR"}
                      </div>
                    </div>
                  </div>
                  <div style={{ marginTop: 12, textAlign: "center" }}>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,.6)", fontFamily: "monospace" }}>
                      {fmt(result.sats)} sats = {totalFloors >= 1 ? totalFloors.toFixed(4) : totalFloors >= 0.0001 ? totalFloors.toFixed(6) : totalFloors.toExponential(2)} floors
                    </div>
                    <div style={{ fontSize: 10, color: "rgba(255,255,255,.55)", fontFamily: "monospace", marginTop: 4 }}>
                      You own {pctDisplay} of the entire Hotel
                    </div>
                  </div>
                  <div style={{ marginTop: 14, padding: "10px 14px", background: "rgba(0,0,0,0.2)", borderRadius: 6 }}>
                    <div style={{ fontSize: 10, color: "rgba(255,255,255,.55)", fontFamily: "monospace", lineHeight: 1.7, textAlign: "center" }}>
                      1 floor = 100,000,000 sats = 1 BTC
                      <br />
                      The Hotel has 21,000,000 floors. Every sat is space.
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Stats Row (manual mode only) */}
            {!result.address && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 8, padding: "16px 12px", textAlign: "center" }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: ORANGE, fontFamily: "'Georgia',serif" }}>{fmt(result.sats)}</div>
                  <div style={{ fontSize: 9, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".1em", marginTop: 4 }}>YOUR SATS</div>
                </div>
                <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 8, padding: "16px 12px", textAlign: "center" }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: result.tier.color, fontFamily: "'Georgia',serif" }}>{result.tier.zone}</div>
                  <div style={{ fontSize: 9, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".1em", marginTop: 4 }}>YOUR ZONE</div>
                </div>
              </div>
            )}

            {/* Description */}
            <div style={{
              background: "rgba(0,0,0,0.3)", borderLeft: `2px solid ${result.tier.color}44`,
              padding: "20px 20px", borderRadius: "0 8px 8px 0", marginBottom: 16,
            }}>
              <p style={{ fontSize: 14, color: "rgba(255,255,255,.7)", fontFamily: "'Georgia',serif", lineHeight: 1.8, margin: 0 }}>{result.tier.desc}</p>
            </div>

            {/* Vertical Position Bar */}
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 10, padding: "20px 24px", marginBottom: 16 }}>
              <div style={{ fontSize: 9, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".1em", marginBottom: 12, textAlign: "center" }}>YOUR POSITION</div>
              <div style={{ position: "relative", height: 200, background: "rgba(255,255,255,0.02)", borderRadius: 6, overflow: "hidden" }}>
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, #1a2a4a, #2a3a5a, #4a5a3a, #6a5a2a, #8a4a1a, #aa3a0a, #F7931A)", opacity: 0.15 }} />
                <div style={{ position: "absolute", top: 4, left: 0, right: 0, textAlign: "center", fontSize: 8, color: "rgba(255,255,255,.55)", fontFamily: "monospace" }}>SUMMIT</div>
                <div style={{ position: "absolute", bottom: 4, left: 0, right: 0, textAlign: "center", fontSize: 8, color: "rgba(255,255,255,.55)", fontFamily: "monospace" }}>FLOOR 1</div>
                {(() => {
                  const logSats = result.sats > 0 ? Math.log10(result.sats) : 0;
                  const maxLog = Math.log10(2100000000000000);
                  const pct = Math.min(Math.max((logSats / maxLog) * 100, 2), 98);
                  return (
                    <div style={{
                      position: "absolute", left: 12, right: 12,
                      bottom: `${pct}%`, transform: "translateY(50%)",
                      display: "flex", alignItems: "center", gap: 8,
                    }}>
                      <div style={{ flex: 1, height: 2, background: result.tier.color, borderRadius: 1, boxShadow: `0 0 8px ${result.tier.color}66` }} />
                      <div style={{
                        padding: "3px 8px", background: result.tier.color,
                        borderRadius: 4, fontSize: 9, fontWeight: 700, color: DARK,
                        fontFamily: "monospace", whiteSpace: "nowrap",
                      }}>YOU — {btcEquiv(result.sats)}</div>
                      <div style={{ flex: 1, height: 2, background: result.tier.color, borderRadius: 1, boxShadow: `0 0 8px ${result.tier.color}66` }} />
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Verified Address (wallet mode only) */}
            {result.address && (
              <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 8, padding: "14px 16px", textAlign: "center", marginBottom: 14 }}>
                <div style={{ fontSize: 9, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".1em", marginBottom: 6 }}>VERIFIED ADDRESS</div>
                <div style={{ fontSize: 10, color: "rgba(255,255,255,.6)", fontFamily: "monospace", wordBreak: "break-all", lineHeight: 1.6 }}>{result.address}</div>
              </div>
            )}

            {/* Try Again */}
            <button onClick={reset} style={{
              width: "100%", padding: "12px 24px", background: "none",
              border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8,
              color: "rgba(255,255,255,.6)", fontSize: 12, fontFamily: "monospace",
              letterSpacing: ".1em", cursor: "pointer",
            }}>
              CHECK IN AGAIN
            </button>
          </div>
        )}
      </div>
      <Support />
    </div>
  );
}

/* ─── The Hotel Today ─── */

const KNOWN_ENTITIES = [
  // Monument
  { name: "Nakamoto Floors", country: "∅", total_holdings: 1100000, type: "Monument", note: "Sealed. Empty. As designed. The scarcity itself." },
  // ETFs
  { name: "BlackRock iShares (IBIT)", country: "🇺🇸", total_holdings: 568000, type: "ETF", note: "Largest Bitcoin ETF in the world" },
  { name: "Fidelity (FBTC)", country: "🇺🇸", total_holdings: 201815, type: "ETF", note: "Fidelity Wise Origin Bitcoin Fund" },
  { name: "Grayscale (GBTC)", country: "🇺🇸", total_holdings: 167683, type: "ETF", note: "First major Bitcoin trust, converted to spot ETF" },
  { name: "ARK 21Shares (ARKB)", country: "🇺🇸", total_holdings: 48978, type: "ETF", note: "ARK Invest and 21Shares spot Bitcoin ETF" },
  { name: "Bitwise (BITB)", country: "🇺🇸", total_holdings: 40230, type: "ETF", note: "Bitwise Bitcoin ETF" },
  // Governments
  { name: "United States", country: "🇺🇸", total_holdings: 207000, type: "Government", note: "Strategic Bitcoin Reserve + seized assets" },
  { name: "China", country: "🇨🇳", total_holdings: 194000, type: "Government", note: "Seized assets — banned crypto but kept the coins" },
  { name: "United Kingdom", country: "🇬🇧", total_holdings: 61000, type: "Government", note: "Seized from money laundering operations" },
  { name: "Ukraine", country: "🇺🇦", total_holdings: 46351, type: "Government", note: "Donated by the world during the war" },
  { name: "Bhutan", country: "🇧🇹", total_holdings: 10635, type: "Government", note: "Mined with hydroelectric power from the Himalayas" },
  { name: "El Salvador", country: "🇸🇻", total_holdings: 6101, type: "Government", note: "First nation to adopt Bitcoin as legal tender" },
  // Private Companies
  { name: "Block.one", country: "🇭🇰", total_holdings: 140000, type: "Private Company", note: "Creators of EOS, one of the largest private holders" },
  { name: "Tether", country: "🇻🇬", total_holdings: 96124, type: "Private Company", note: "Stablecoin giant backs reserves with Bitcoin" },
  { name: "SpaceX", country: "🇺🇸", total_holdings: 8285, type: "Private Company", note: "Private space launch company holds Bitcoin" },
  { name: "Cardone Capital", country: "🇺🇸", total_holdings: 2000, type: "Private Company", note: "Estimated — hybrid real estate + BTC funds" },
];

function HotelTodayScreen({ onBack }) {
  const [v, setV] = useState(false);
  const { companies, err, retry } = usePublicCompanies();

  useEffect(() => { setTimeout(() => setV(true), 50); }, []);

  // Without the public companies, the ones we know by heart still show
  const holders = !companies && !err ? null : [
    ...KNOWN_ENTITIES,
    ...(companies || []).map((c) => ({ name: c.name, country: c.country || "—", total_holdings: c.total_holdings || 0, type: "Public Company" })),
  ].sort((a, b) => b.total_holdings - a.total_holdings);

  const fmt = (n) => n.toLocaleString();
  const totalClaimed = holders ? holders.reduce((sum, c) => sum + c.total_holdings, 0) : 0;
  const pctClaimed = ((totalClaimed / 21000000) * 100).toFixed(1);

  const countryFlag = (c) => {
    if (c === "∅") return "∅";
    if (c.length <= 4) return c;
    const flags = { US: "🇺🇸", CA: "🇨🇦", JP: "🇯🇵", GB: "🇬🇧", HK: "🇭🇰", DE: "🇩🇪", AU: "🇦🇺", TH: "🇹🇭", SG: "🇸🇬", NO: "🇳🇴", KR: "🇰🇷", CN: "🇨🇳", BR: "🇧🇷", CH: "🇨🇭", SE: "🇸🇪", IN: "🇮🇳", FR: "🇫🇷", TW: "🇹🇼", NL: "🇳🇱", AR: "🇦🇷" };
    return flags[c] || c;
  };

  const typeBadge = (type) => {
    const colors = {
      "Government": { bg: "rgba(100,180,255,0.12)", border: "rgba(100,180,255,0.25)", text: "#6ab4ff" },
      "Individual": { bg: "rgba(180,130,255,0.12)", border: "rgba(180,130,255,0.25)", text: "#b482ff" },
      "Monument": { bg: "rgba(120,120,120,0.12)", border: "rgba(120,120,120,0.25)", text: "#A3A3A3" },
      "Public Company": { bg: "rgba(247,147,26,0.08)", border: "rgba(247,147,26,0.15)", text: ORANGE },
      "ETF": { bg: "rgba(80,200,120,0.12)", border: "rgba(80,200,120,0.25)", text: "#50c878" },
      "Private Company": { bg: "rgba(255,180,100,0.12)", border: "rgba(255,180,100,0.25)", text: "#ffb464" },
    };
    const c = colors[type] || colors["Public Company"];
    return { background: c.bg, border: `1px solid ${c.border}`, color: c.text, padding: "2px 8px", borderRadius: 12, fontSize: 8, fontFamily: "monospace", letterSpacing: ".06em", fontWeight: 600, whiteSpace: "nowrap" };
  };

  return (
    <div style={{ minHeight: "100vh", background: DARK, position: "relative", overflow: "hidden" }}>
      <Embers /><Noise /><Glow h={300} o={0.06} />

      <div style={{ position: "relative", zIndex: 2 }}>
        <div style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={onBack} style={{ background: "rgba(0,0,0,.4)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 6, color: "rgba(255,255,255,.64)", padding: "6px 14px", cursor: "pointer", fontSize: 12, fontFamily: "monospace" }}>← NEXUS</button>
          <span style={{ fontSize: 11, color: "rgba(255,255,255,.55)", fontFamily: "monospace" }}>/ THE HOTEL TODAY</span>
        </div>

        <div style={{ textAlign: "center", padding: "30px 24px 24px" }}>
          <div aria-hidden="true" style={{ fontSize: 48, marginBottom: 16 }}>🌐</div>
          <h1 style={{ fontSize: "clamp(28px,5vw,42px)", fontWeight: 800, color: "#fff", fontFamily: "'Georgia',serif", margin: "0 0 8px" }}>The Hotel Today</h1>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,.6)", fontFamily: "'Georgia',serif", fontStyle: "italic", maxWidth: 440, margin: "0 auto" }}>Every known entity with floors in the Hotel. Ranked by holdings. Updated live.</p>
        </div>

        {!holders && (
          <div style={{ textAlign: "center", padding: "60px 24px" }}>
            <div role="status" style={{ fontSize: 13, color: "rgba(247,147,26,.9)", fontFamily: "monospace", animation: "pulse 2s ease-in-out infinite" }}>Checking the Ledger...</div>
          </div>
        )}

        {err && <OutOfReach retry={retry}>The Ledger is beyond reach right now.</OutOfReach>}

        {holders && (
          <div style={{ maxWidth: 600, margin: "0 auto", padding: "0 24px 60px" }}>
            {/* Summary: only when everyone is counted */}
            {companies && <div style={{
              display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20,
              opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(15px)",
              transition: "all .6s cubic-bezier(.22,1,.36,1) .1s",
            }}>
              <div style={{ background: "rgba(247,147,26,0.06)", border: "1px solid rgba(247,147,26,0.15)", borderRadius: 10, padding: "20px 16px", textAlign: "center" }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: ORANGE, fontFamily: "'Georgia',serif" }}>{fmt(totalClaimed)}</div>
                <div style={{ fontSize: 9, color: "rgba(255,255,255,.6)", fontFamily: "monospace", letterSpacing: ".1em", marginTop: 6 }}>FLOORS CLAIMED</div>
              </div>
              <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "20px 16px", textAlign: "center" }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#fff", fontFamily: "'Georgia',serif" }}>{pctClaimed}%</div>
                <div style={{ fontSize: 9, color: "rgba(255,255,255,.6)", fontFamily: "monospace", letterSpacing: ".1em", marginTop: 6 }}>OF THE HOTEL</div>
              </div>
            </div>}

            {/* Entity List */}
            {holders.map((entity, i) => {
              const isSpecial = entity.type !== "Public Company";
              return (
                <div key={entity.name + i} style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "14px 16px",
                  background: isSpecial ? "rgba(247,147,26,0.03)" : "rgba(255,255,255,0.015)",
                  border: "1px solid",
                  borderColor: isSpecial ? "rgba(247,147,26,0.1)" : "rgba(255,255,255,0.04)",
                  borderRadius: 8, marginBottom: 6,
                  opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(10px)",
                  transition: `all .4s cubic-bezier(.22,1,.36,1) ${Math.min(i * .03, 1)}s`,
                }}>
                  {/* Rank */}
                  <div style={{ width: 28, fontSize: 11, color: "rgba(255,255,255,.55)", fontFamily: "monospace", textAlign: "center", flexShrink: 0 }}>
                    {i + 1}
                  </div>

                  {/* Flag */}
                  <div style={{ color: "rgba(255,255,255,.7)", fontSize: 18, width: 24, textAlign: "center", flexShrink: 0 }}>
                    {countryFlag(entity.country)}
                  </div>

                  {/* Name + Type */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: isSpecial ? "#fff" : "rgba(255,255,255,.8)", fontFamily: "'Georgia',serif", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {entity.name}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3 }}>
                      <span style={typeBadge(entity.type)}>{entity.type.toUpperCase()}</span>
                      {entity.note && <span style={{ fontSize: 9, color: "rgba(255,255,255,.55)", fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{entity.note}</span>}
                    </div>
                  </div>

                  {/* Holdings */}
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: isSpecial ? ORANGE : "rgba(255,255,255,.7)", fontFamily: "'Georgia',serif" }}>
                      {fmt(entity.total_holdings)}
                    </div>
                    <div style={{ fontSize: 8, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".06em", marginTop: 2 }}>
                      FLOORS
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Footer Notes */}
            <div style={{ marginTop: 20, padding: "16px 18px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 8 }}>
              <p style={{ fontSize: 10, color: "rgba(255,255,255,.55)", fontFamily: "monospace", lineHeight: 1.8, margin: 0 }}>
                Public company data updates live via CoinGecko. Government, ETF, private company, and individual holdings are updated periodically.
                Nakamoto Floors represent the estimated coins held in Satoshi's original wallets — untouched since the beginning. Numbers marked as estimated are based on the best publicly available data.
              </p>
            </div>
          </div>
        )}
      </div>
      <Support />
    </div>
  );
}


/* ─── The Tower (Visual Map) ─── */

function TowerFire({ width }) {
  const ref = useRef(null);
  const anim = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d");
    const w = width || 110, h = 180;
    c.width = w; c.height = h;
    const fireBase = 0.72;
    const emberCeiling = 0.12;
    const P = Array.from({ length: 65 }, (_, i) => ({
      x: 0.15 + Math.random() * 0.7, y: fireBase + Math.random() * 0.15,
      r: i < 45 ? (1 + Math.random() * 4) : (0.5 + Math.random() * 1.5),
      sp: i < 45 ? (0.0008 + Math.random() * 0.002) : (0.0003 + Math.random() * 0.0008),
      a: i < 45 ? (0.2 + Math.random() * 0.6) : (0.06 + Math.random() * 0.12),
      hue: Math.random(), ph: Math.random() * 6.28,
      isEmber: i >= 45,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const t = Date.now() * 0.001;
      for (const p of P) {
        p.y -= p.sp;
        p.x += Math.sin(t * (p.isEmber ? 0.5 : 1.0) + p.ph) * (p.isEmber ? 0.001 : 0.0005);
        if (p.isEmber && p.y < emberCeiling) { p.y = fireBase + Math.random() * 0.1; p.x = 0.15 + Math.random() * 0.7; }
        if (!p.isEmber && p.y < fireBase - 0.15) { p.y = fireBase + 0.15; p.x = 0.15 + Math.random() * 0.7; }
        const tw = 0.5 + 0.5 * Math.sin(t * 1.2 + p.ph * 3);
        const fade = p.isEmber ? Math.max(0, (p.y - emberCeiling) / (fireBase - emberCeiling)) : 1;
        const a = p.a * tw * fade;
        const col = p.hue < 0.4 ? `rgba(247,147,26,${a})` : p.hue < 0.7 ? `rgba(255,180,40,${a})` : `rgba(255,100,20,${a * 0.7})`;
        const g = ctx.createRadialGradient(p.x * w, p.y * h, 0, p.x * w, p.y * h, p.r * 3);
        g.addColorStop(0, col); g.addColorStop(1, "rgba(247,147,26,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.r * 3, 0, Math.PI * 2); ctx.fill();
      }
      if (!holdStill()) anim.current = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(anim.current);
  }, [width]);
  return <canvas ref={ref} aria-hidden="true" style={{ width: width || 110, height: 180, display: "block" }} />;
}

function TowerScreen({ onBack }) {
  const [v, setV] = useState(false);
  const { companies, err, retry } = usePublicCompanies();
  const loaded = companies || err;

  useEffect(() => { setTimeout(() => setV(true), 50); }, []);

  const TOTAL = 21000000;
  const UNBUILT = unbuiltFloors();
  const NAKAMOTO = 1100000;
  const LOST_EST = 3700000;
  const govTotal = KNOWN_ENTITIES.filter(e => e.type === "Government").reduce((s, e) => s + e.total_holdings, 0);
  const etfTotal = KNOWN_ENTITIES.filter(e => e.type === "ETF").reduce((s, e) => s + e.total_holdings, 0);
  const privateTotal = KNOWN_ENTITIES.filter(e => e.type === "Private Company").reduce((s, e) => s + e.total_holdings, 0);
  const publicCoTotal = (companies || []).reduce((s, c) => s + (c.total_holdings || 0), 0);
  const knownLit = govTotal + etfTotal + privateTotal + publicCoTotal;
  const believers = Math.max(TOTAL - UNBUILT - NAKAMOTO - LOST_EST - knownLit, 0);
  const litTotal = knownLit + believers;
  const darkRatio = LOST_EST / (TOTAL - UNBUILT - NAKAMOTO);

  const segments = [
    { label: "Unbuilt", amount: UNBUILT, lit: false, noWindows: true },
    { label: "Private Companies", amount: privateTotal, color: "#ffb464", lit: true, desc: "Block.one, Tether, SpaceX, Cardone" },
    { label: "Public Companies", amount: publicCoTotal, color: ORANGE, lit: true, desc: "Strategy, MARA, Metaplanet, Tesla & more" },
    { label: "Governments", amount: govTotal, color: "#6ab4ff", lit: true, desc: "US, China, UK, Ukraine, Bhutan, El Salvador" },
    { label: "ETFs", amount: etfTotal, color: "#50c878", lit: true, desc: "BlackRock, Fidelity, Grayscale, ARK, Bitwise" },
    // Whoever is left. When the public companies can't be loaded, they're in here too, and it says so.
    companies
      ? { label: "\u20bfelievers", amount: believers, color: ORANGE, lit: true, desc: "Individuals, HODLers, and millions of quiet wallets. Lights on." }
      : { label: "\u20bfelievers and Public Companies", amount: believers, color: ORANGE, lit: true, desc: "Counted together: the public companies can't be loaded right now." },
    { label: "Nakamoto Floors", amount: NAKAMOTO, lit: false, noWindows: false, desc: "Sealed. Untouched since the beginning." },
  ];

  const fmt = (n) => n.toLocaleString();
  const pct = (n) => ((n / TOTAL) * 100);

  const towerHeight = 640;
  const towerWidth = 110;

  const minSegHeight = 32;
  const rawHeights = segments.map(s => (s.amount / TOTAL) * towerHeight);
  const boosted = rawHeights.map((h, i) => segments[i].amount > 0 ? Math.max(h, minSegHeight) : 0);
  const boostedTotal = boosted.reduce((a, b) => a + b, 0);
  const scl = towerHeight / boostedTotal;
  const segHeights = boosted.map(h => h * scl);

  const WindowGrid = ({ height, lit, noWindows }) => {
    if (height < 6 || noWindows) return null;
    const rows = Math.max(Math.floor(height / 7), 1);
    const cols = 9;
    const darkRows = new Set();
    if (lit) {
      let lastDark = -3;
      for (let r = 0; r < rows; r++) {
        if (r - lastDark >= 3 && Math.random() < 0.1) { darkRows.add(r); lastDark = r; }
      }
    }
    return (
      <div style={{ position: "absolute", inset: 3, display: "flex", flexDirection: "column", justifyContent: "space-evenly", overflow: "hidden" }}>
        {Array.from({ length: Math.min(rows, 55) }, (_, r) => {
          const isFullDark = darkRows.has(r);
          return (
            <div key={r} style={{ display: "flex", justifyContent: "space-evenly" }}>
              {Array.from({ length: cols }, (_, c) => {
                const isLost = lit && !isFullDark && Math.random() < darkRatio;
                const isLit = lit && !isFullDark && !isLost;
                const warmth = 0.4 + Math.random() * 0.6;
                return (
                  <div key={c} style={{
                    width: 7, height: 4, borderRadius: 0.5,
                    background: isFullDark ? "rgba(255,255,255,0.01)"
                      : isLit ? `rgba(247,${Math.floor(110 + warmth * 90)},${Math.floor(warmth * 50)},${0.35 + warmth * 0.5})`
                      : lit ? "rgba(255,255,255,0.015)" : "rgba(255,255,255,0.01)",
                    boxShadow: isLit ? `0 0 ${2 + warmth * 3}px rgba(247,147,26,${0.1 + warmth * 0.25})` : "none",
                  }} />
                );
              })}
            </div>
          );
        })}
      </div>
    );
  };

  const litPct = pct(litTotal).toFixed(1);
  const darkPct = pct(LOST_EST + NAKAMOTO).toFixed(1);

  return (
    <div style={{ minHeight: "100vh", background: "#030303", position: "relative", overflow: "hidden" }}>
      <Noise o={0.03} />
      <div style={{ position: "relative", zIndex: 2 }}>
        <div style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={onBack} style={{ background: "rgba(0,0,0,.6)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 6, color: "rgba(255,255,255,.64)", padding: "6px 14px", cursor: "pointer", fontSize: 12, fontFamily: "monospace" }}>← NEXUS</button>
          <span style={{ fontSize: 11, color: "rgba(255,255,255,.55)", fontFamily: "monospace" }}>/ THE HOTEL</span>
        </div>

        <div style={{ textAlign: "center", padding: "20px 24px 24px" }}>
          <h1 style={{ fontSize: "clamp(28px,5vw,42px)", fontWeight: 800, color: "#fff", fontFamily: "'Georgia',serif", margin: "0 0 8px" }}>The Hotel</h1>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,.6)", fontFamily: "'Georgia',serif", fontStyle: "italic", maxWidth: 400, margin: "0 auto" }}>Twenty-one million floors. See who left the lights on.</p>
          <p style={{ fontSize: 9, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".06em", marginTop: 8 }}>Segments are representational and not drawn to exact proportional scale.</p>
        </div>

        {!loaded ? (
          <div style={{ textAlign: "center", padding: "60px 24px" }}>
            <div role="status" style={{ fontSize: 13, color: "rgba(247,147,26,.9)", fontFamily: "monospace", animation: "pulse 2s ease-in-out infinite" }}>Constructing the Hotel...</div>
          </div>
        ) : (
          <div style={{ maxWidth: 500, margin: "0 auto", padding: "0 24px 60px" }}>

            {/* Summary */}
            <div style={{
              display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 24,
              opacity: v ? 1 : 0, transition: "opacity .8s ease .1s",
            }}>
              <div style={{ background: "rgba(247,147,26,0.06)", border: "1px solid rgba(247,147,26,0.12)", borderRadius: 8, padding: "14px 8px", textAlign: "center" }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: ORANGE, fontFamily: "'Georgia',serif" }}>{litPct}%</div>
                <div style={{ fontSize: 8, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".08em", marginTop: 4 }}>LIGHTS ON</div>
              </div>
              <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 8, padding: "14px 8px", textAlign: "center" }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: "rgba(255,255,255,.55)", fontFamily: "'Georgia',serif" }}>{darkPct}%</div>
                <div style={{ fontSize: 8, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".08em", marginTop: 4 }}>LIGHTS OFF</div>
              </div>
              <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 8, padding: "14px 8px", textAlign: "center" }}>
                <div style={{ fontSize: 16, fontWeight: 800, color: "rgba(255,255,255,.55)", fontFamily: "'Georgia',serif" }}>{pct(UNBUILT).toFixed(1)}%</div>
                <div style={{ fontSize: 8, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".08em", marginTop: 4 }}>UNBUILT</div>
              </div>
            </div>

            {/* The Hotel — clean tower, no side labels */}
            <div style={{
              opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(20px)",
              transition: "all 1.2s cubic-bezier(.22,1,.36,1) .2s",
              display: "flex", flexDirection: "column", alignItems: "center",
            }}>
              {/* Fire centered on roof */}
              <div style={{ width: towerWidth, height: 70, marginBottom: 0, position: "relative", zIndex: 1, overflow: "visible" }}>
                <div style={{ position: "absolute", bottom: 0, left: 0 }}>
                  <TowerFire width={towerWidth} />
                </div>
              </div>

              {/* Hotel Building */}
              <div style={{
                width: towerWidth, height: towerHeight,
                display: "flex", flexDirection: "column",
                borderRadius: "3px 3px 0 0",
                overflow: "hidden",
                border: "1px solid rgba(255,255,255,0.08)",
                boxShadow: "0 0 80px rgba(247,147,26,0.05), 0 4px 30px rgba(0,0,0,0.5)",
                position: "relative",
              }}>
                {[...segments].reverse().map((seg, i) => {
                  const h = segHeights[segments.length - 1 - i];
                  const isUnbuilt = seg.label === "Unbuilt";
                  return (
                    <div key={seg.label} style={{
                      height: h, position: "relative", flexShrink: 0,
                      background: isUnbuilt
                        ? "repeating-linear-gradient(45deg, #050505, #050505 3px, #080808 3px, #080808 6px)"
                        : seg.lit ? "rgba(10,8,5,0.97)" : "rgba(4,4,4,0.99)",
                      borderBottom: "1px solid rgba(255,255,255,0.02)",
                      overflow: "hidden",
                    }}>
                      <WindowGrid height={h} lit={seg.lit} noWindows={seg.noWindows} />
                      {isUnbuilt && h >= 16 && (
                        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <span style={{ fontSize: 7, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".15em" }}>UNBUILT</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Ground */}
              <div style={{ width: towerWidth, height: 3, background: "rgba(255,255,255,0.06)", borderRadius: "0 0 2px 2px" }} />
            </div>

            {/* Dark windows note */}
            <div style={{
              marginTop: 16, padding: "10px 16px", textAlign: "center",
              background: "rgba(255,255,255,0.015)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: 8,
              opacity: v ? 1 : 0, transition: "opacity .8s ease .6s",
            }}>
              <p style={{ fontSize: 10, color: "rgba(255,255,255,.55)", fontFamily: "monospace", margin: 0, lineHeight: 1.7 }}>
                Dark windows & blacked-out floors = ~{fmt(LOST_EST)} lost coins scattered throughout
              </p>
            </div>

            {err && <OutOfReach retry={retry}>The Ledger is beyond reach right now.</OutOfReach>}

            {/* Breakdown */}
            <div style={{ marginTop: 28 }}>
              <div style={{ fontSize: 9, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".12em", marginBottom: 14, textAlign: "center" }}>BREAKDOWN</div>
              {segments.filter(s => s.amount > 0).map((seg, i) => {
                const barWidth = Math.max(pct(seg.amount), 0.3);
                return (
                  <div key={seg.label} style={{
                    marginBottom: 8,
                    opacity: v ? 1 : 0, transform: v ? "translateY(0)" : "translateY(10px)",
                    transition: `all .5s cubic-bezier(.22,1,.36,1) ${0.7 + i * 0.06}s`,
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{
                          width: 8, height: 8, borderRadius: 2, flexShrink: 0,
                          background: seg.lit ? (seg.color || ORANGE) : "rgba(255,255,255,0.06)",
                          boxShadow: seg.lit ? `0 0 4px ${(seg.color || ORANGE)}44` : "none",
                        }} />
                        <span style={{
                          fontSize: 11, fontWeight: 600, fontFamily: "'Georgia',serif",
                          color: seg.lit ? "#fff" : "rgba(255,255,255,.55)",
                        }}>{seg.label}</span>
                        {seg.lit && <span style={{ fontSize: 8, opacity: 0.4 }}>💡</span>}
                      </div>
                      <span style={{
                        fontSize: 11, fontFamily: "monospace", fontWeight: 700,
                        color: seg.lit ? (seg.color || ORANGE) : "rgba(255,255,255,.55)",
                      }}>{fmt(seg.amount)}</span>
                    </div>
                    <div style={{ height: 4, background: "rgba(255,255,255,0.03)", borderRadius: 2, overflow: "hidden", marginBottom: 2 }}>
                      <div style={{
                        height: "100%", width: `${barWidth}%`,
                        background: seg.lit ? (seg.color || ORANGE) : "rgba(255,255,255,0.04)",
                        borderRadius: 2, transition: "width 1.2s ease",
                        boxShadow: seg.lit ? `0 0 6px ${(seg.color || ORANGE)}33` : "none",
                      }} />
                    </div>
                    {seg.desc && <div style={{ fontSize: 9, color: "rgba(255,255,255,.55)", fontFamily: "monospace" }}>{seg.desc}</div>}
                  </div>
                );
              })}
            </div>

            {/* The Insight */}
            <div style={{
              marginTop: 28, padding: "20px 18px",
              background: "rgba(0,0,0,0.4)", borderLeft: "2px solid rgba(247,147,26,0.2)",
              borderRadius: "0 8px 8px 0",
              opacity: v ? 1 : 0, transition: "opacity 1s ease 1s",
            }}>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,.6)", fontFamily: "'Georgia',serif", lineHeight: 1.8, margin: 0, fontStyle: "italic" }}>
                Look at the Hotel. Most of the lights are on. Millions of {"\u20bf"}elievers checked in quietly — no announcements, no press releases, no SEC filings. They just hold their keys and keep the lights burning. The dark windows and blacked-out floors belong to the lost — coins that will never move again. At the very top, the Nakamoto Floors sit sealed and silent. At the bottom, the foundation is still being poured. The Hotel won't be finished until 2140.
              </p>
            </div>

            <div style={{ textAlign: "center", marginTop: 20, opacity: v ? 1 : 0, transition: "opacity 1s ease 1.2s" }}>
              <p style={{ fontSize: 10, color: "rgba(255,255,255,.55)", fontFamily: "monospace", letterSpacing: ".08em" }}>PUBLIC COMPANY DATA LIVE VIA COINGECKO · OTHER DATA UPDATED PERIODICALLY</p>
            </div>
          </div>
        )}
      </div>
      <Support />
    </div>
  );
}

/* ─── Main App ─── */

export default function App() {
  const { page, screen, lang, go, up, setLang } = useAddress();
  // Past the splash. The splash is for the front door: a reader sent to a tale or a floor, or who reloads one of the
  // hub's screens, is already inside.
  const [inside, setInside] = useState(page.path !== "/" || Boolean(screen));

  // When the screen changes, the keyboard and a screen reader start at the top of the new one, not where the old one
  // left them. Nothing moves on the first screen of a visit.
  const main = useRef(null);
  const shown = useRef(null);
  useEffect(() => {
    const now = `${inside} ${page.path} ${screen}`;
    if (shown.current && shown.current !== now) main.current?.focus({ preventScroll: true });
    shown.current = now;
  }, [inside, page.path, screen]);

  // The splash is the whole screen, on its own.
  if (!inside) return <main><Splash onEnter={() => setInside(true)} /></main>;

  const toHub = () => up("/");
  let view = <Hub onSelect={(id) => (id === "tales" || id === "floors" ? go(`/${id}`) : go("/", id))} />;
  if (page.tale) view = <TaleDetail tale={page.tale} lang={lang} setLang={setLang} onBack={() => up("/tales")} go={go} />;
  if (page.floor) view = <FloorDetail floor={page.floor} onBack={() => up("/floors")} />;
  if (page.path === "/tales") view = <TalesScreen onBack={toHub} go={go} />;
  if (page.path === "/floors") view = <FloorsList onBack={toHub} go={go} />;
  if (screen === "glossary") view = <GlossaryScreen onBack={toHub} />;
  if (screen === "fire") view = <FireScreen onBack={toHub} />;
  if (screen === "findfloor") view = <FindFloorScreen onBack={toHub} />;
  if (screen === "hoteltoday") view = <HotelTodayScreen onBack={toHub} />;
  if (screen === "tower") view = <TowerScreen onBack={toHub} />;

  // Every other screen ends with the michaelcaffrey.ai footer (mcShell.js, the same in every app; footerLook)
  return (
    <>
      <main ref={main} tabIndex={-1} style={{ outline: "none" }}>{view}</main>
      <mc-footer app="21mhotel" style={footerLook} />
    </>
  );
}
