import { useState, useEffect, useRef } from "react";
import {
  Home, BookOpen, Clock, User, Settings, Info, Search, ChevronLeft, ChevronRight,
  Check, X, Bell, Type, Users, Lock, ZoomIn, Activity, List, Award, Plus,
  Smartphone, Tablet as TabletIcon, Monitor,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Palette (field-sampled)                                             */
/*   bg #F6F8F5  card #FFFFFF  primary #246459  reference #E9F1F7      */
/*   selected/saved #E6F1EC  text #203431  secondary text #50625D      */
/* ------------------------------------------------------------------ */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap');
.cares{
  color-scheme:light;
  --bg:#F6F8F5; --card:#FFFFFF; --primary:#246459; --on-primary:#FFFFFF;
  --ref:#E9F1F7; --sage:#E6F1EC; --text:#203431; --muted:#50625D; --line:#D6E0DB;
  font-family:'Atkinson Hyperlegible', system-ui, sans-serif;
  color:var(--text); background:#E3E8E4;
}
.cares.hc{ --text:#000000; --muted:#203431; --line:#203431; --primary:#174A41; }
.cares *:focus-visible{ outline:3px solid var(--primary); outline-offset:2px; }
.bg{ background:var(--bg); }
.card{ background:var(--card); border:1px solid var(--line); }
.ref{ background:var(--ref); }
.sage{ background:var(--sage); }
.muted{ color:var(--muted); }
.pc{ color:var(--primary); }
.lb{ border-bottom:1px solid var(--line); }
.lt{ border-top:1px solid var(--line); }
.btn{ min-height:48px; border-radius:12px; padding:0 16px; font-weight:700; display:inline-flex; align-items:center; justify-content:center; gap:6px; white-space:nowrap; }
.btn-p{ background:var(--primary); color:var(--on-primary); }
.btn-o{ background:var(--card); color:var(--primary); border:1.5px solid var(--primary); }
.btn-t{ background:transparent; color:var(--text); }
.btn:disabled{ opacity:.35; cursor:default; }
.btn-sm{ min-height:40px; padding:0 14px; font-size:.9rem; }
.icon-btn{ width:44px; height:44px; border-radius:999px; display:flex; align-items:center; justify-content:center; color:var(--text); }
.chip{ border:1px solid var(--line); border-radius:999px; padding:8px 14px; min-height:40px; background:var(--card); color:var(--text); display:inline-flex; align-items:center; gap:6px; }
.chip.on{ background:var(--sage); border-color:var(--primary); color:var(--primary); font-weight:700; }
.option{ display:flex; align-items:center; gap:12px; width:100%; min-height:56px; padding:12px 14px; border-radius:12px; background:var(--card); border:1px solid var(--line); text-align:left; color:var(--text); }
.option.on{ background:var(--sage); border-color:var(--primary); }
.check{ flex:none; width:26px; height:26px; border-radius:7px; border:2px solid var(--muted); display:flex; align-items:center; justify-content:center; background:var(--card); }
.check.on{ background:var(--primary); border-color:var(--primary); color:#fff; }
.field{ width:100%; background:var(--card); border:1px solid var(--line); border-radius:12px; padding:12px 14px; color:var(--text); font:inherit; min-height:104px; resize:vertical; }
.field.one{ min-height:48px; resize:none; }
.field::placeholder{ color:var(--muted); opacity:.8; }
.field:focus{ outline:3px solid var(--primary); outline-offset:0; border-color:var(--primary); }
.step{ width:34px; height:34px; border-radius:999px; font-weight:700; font-size:15px; display:flex; align-items:center; justify-content:center; color:var(--muted); }
.step.sq{ border-radius:8px; }
.step.done{ background:var(--sage); color:var(--primary); }
.step.now{ background:var(--primary); color:#fff; }
.pill{ display:inline-flex; align-items:center; gap:4px; border-radius:999px; padding:6px 10px; font-size:12px; font-weight:700; white-space:nowrap; }
.nav{ display:flex; flex-direction:column; align-items:center; gap:2px; padding:10px 0 12px; color:var(--muted); }
.nav.on{ color:var(--primary); font-weight:700; }
.nav.on .ico{ background:var(--sage); }
.ico{ width:56px; height:30px; border-radius:999px; display:flex; align-items:center; justify-content:center; }
.switch{ width:52px; height:30px; border-radius:999px; background:var(--line); position:relative; flex:none; }
.switch::after{ content:''; position:absolute; top:3px; left:3px; width:24px; height:24px; border-radius:999px; background:#fff; transition:transform .15s; }
.switch.on{ background:var(--primary); }
.switch.on::after{ transform:translateX(22px); }
.bar{ height:6px; border-radius:999px; background:var(--sage); overflow:hidden; }
.bar > i{ display:block; height:100%; background:var(--primary); }
.day{ width:38px; height:38px; border-radius:999px; display:flex; align-items:center; justify-content:center; font-weight:700; }
.day.act{ background:var(--sage); color:var(--primary); }
.day.today{ box-shadow:inset 0 0 0 2px var(--primary); }
.sheet-bg{ background:rgba(32,52,49,.45); }
.rise{ animation:rise .2s ease-out; }
@keyframes rise{ from{ transform:translateY(12px); opacity:0 } to{ transform:none; opacity:1 } }
.cares input[type=range]{ accent-color:var(--primary); width:100%; height:32px; }
@media (prefers-reduced-motion: reduce){ .cares *{ transition:none !important; animation:none !important; } }
`;

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */
const toDate = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); };
const toIso = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
const TODAY = toIso(new Date());
const DAY_FULL = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };
const SIZE_LABEL = { standard: "Standard", large: "Large", xl: "Extra large" };
const addDays = (iso, n) => { const d = toDate(iso); d.setDate(d.getDate() + n); return toIso(d); };
const fmt = (iso, opts = { weekday: "short", month: "short", day: "numeric" }) => toDate(iso).toLocaleDateString("en-US", opts);
const fmtTime = (t) => { const [h, m] = t.split(":").map(Number); return new Date(2026, 0, 1, h, m).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); };
const WEEK_START = "2026-11-30";

const TYPE_META = {
  values: { hp: 1, title: "Values", steps: 10 },
  smart: { hp: 3, title: "SMART Goals", steps: 5 },
  thought: { hp: 6, title: "Thought Log", steps: 4 },
};

/* Workbook order from the CARES workbook (kidney version) */
const WORKBOOK = [
  { hp: 1, type: "values", title: "Values", desc: "Choose the values that matter most." },
  { hp: 2, title: "Pleasurable Activities", desc: "List activities you enjoy or would like to do." },
  { hp: 3, type: "smart", title: "SMART Goals", desc: "Set goals for valued and pleasurable activities." },
  { hp: 4, title: "Rationale for CBT", desc: "How thoughts, emotions, and behavior connect." },
  { hp: 5, title: "Automatic Thought Patterns", desc: "Built into the Thought Log in this app." },
  { hp: 6, type: "thought", title: "Thought Log", desc: "Record a situation, thought, feeling, and pattern." },
  { hp: 7, title: "Feelings Wheel", desc: "Built into the Thought Log in this app." },
  { hp: 8, title: "Changing Automatic Thoughts", desc: "Add alternative thoughts and feelings." },
  { hp: 9, title: "Strategies to Challenge Thoughts", desc: "Reality testing, reattribution, and more." },
  { hp: 10, title: "Guided Imagery", desc: "Guided imagery video." },
  { hp: 11, title: "Core Beliefs Example", desc: "An example of the core beliefs worksheet." },
  { hp: 12, title: "Core Beliefs", desc: "Connect an incident to your core beliefs." },
  { hp: 13, title: "Pacing", desc: "Plan active time and rest time." },
  { hp: 14, title: "Energy Conservation", desc: "Save energy for what matters." },
  { hp: 15, title: "Sleep Architecture", desc: "How sleep cycles work." },
  { hp: 16, title: "Sleep Hygiene", desc: "Strategies to improve your sleep." },
  { hp: 17, title: "Social Support", desc: "People who support you." },
];

const HOW_TO = {
  values: "Check which value(s) matter most to you. You can check more than one in each category. If a valued activity is not listed under a category, write it in the Other box.",
  smart: "Make up to three SMART goals for your valued and pleasurable activities. Answer the questions for each letter. Use the examples if you get stuck.",
  thought: "Identify a situation, feeling, or a thought that occurred recently. It does not matter which step comes first, so you can tap any number to jump. Use the Feelings Wheel in step 3 if you have trouble naming a feeling. In step 4, pick the Automatic Thought Pattern that matches your thought.",
};

const VALUE_STEPS = [
  { key: "family", title: "Family Relations", items: ["Work on current relationships", "Spend time with family", "Take an active role in raising my children", "Maintain consistent healthy communication"] },
  { key: "friends", title: "Friendships / Social Relationships", items: ["End destructive relationships", "Reach out for new relationships", "Feel a sense of belonging", "Have and keep close friends", "Spend time with friends"] },
  { key: "couple", title: "Marriage / Couples / Intimate Relationships", items: ["Establish a sense of safety and trust", "Give and receive affection", "Spend quality time with my partner", "Show my partner how much I appreciate them"] },
  { key: "community", title: "Citizenship / Community", items: ["Contribute to the larger community", "Help people in need", "Improve society", "Be committed to a cause", "Make sacrifices for others"] },
  { key: "physical", title: "Physical Well-being", items: ["Live in secure and safe surroundings", "Engage in regular exercise", "Have a steady income to meet needs", "Eat foods that are nourishing to my body", "Maintain a balance between rest and activity", "Get enough sleep", "Stay active"] },
  { key: "mental", title: "Mental / Emotional Health", items: ["Seek fun and things that give me pleasure", "Have free time", "Be independent and take care of myself", "Challenge my negative thinking", "Make my own decisions", "Engage in therapy", "Take my medications"] },
  { key: "spirit", title: "Spirituality", items: ["Follow traditions and customs", "Live according to spiritual principles", "Practice my religion or faith", "Grow in understanding my calling and purpose", "Discern the will of God", "Find meaning in life", "Develop a personal philosophy of life", "Spend time in nature"] },
  { key: "growth", title: "Education / Training / Personal Growth", items: ["Be involved in undertakings I believe are important", "Try new and different things in life", "Learn new things", "Be daring and seek adventure", "Have an exciting life", "Learn to do challenging things to grow"] },
  { key: "work", title: "Employment", items: ["Make important decisions about the organization", "Be a leader", "Be respected by others", "Be seen by others as successful", "Become well-known, obtain recognition", "Be productive, work hard"] },
  { key: "leisure", title: "Leisure Time", items: ["Be involved in undertakings I believe are important", "Enjoy the earned free time", "Enjoy my grandchildren", "Engage in hobbies I didn't have time for", "Travel"] },
];

/* Questions are from the workbook. "plain" lines are our clarifications (Finding 2). */
const SMART_STEPS = [
  { k: "S", word: "Specific", q: "What is the specific behavior you are going to do? When will you do it? Where will you do it?" },
  { k: "M", word: "Measurable", q: "How many times will you do the behavior? How long will you do the behavior for? How will we track progress?" },
  { k: "A", word: "Attainable", q: "Considering all of my other responsibilities, is this goal realistic? Am I sure I can meet it?", plain: "In other words: can you still do this on a tired day?" },
  { k: "R", word: "Relevant", q: "Will meeting this SMART goal help get me closer to my larger goals? If so, are my larger goals meaningful to me? Why?", plain: "In other words: which of your values does this goal connect to?" },
  { k: "T", word: "Time-Based", q: "When is my deadline for meeting this goal?" },
];

const EXAMPLES = {
  meal: { label: "Healthy meal", source: "workbook", goal: "Making a healthy meal",
    S: "On Tuesday after dialysis, I will stop at the store to buy healthy food. I will make a salad at home later that night.",
    M: "I will try at least once a week to make a healthy meal.",
    A: "Goal is attainable if I am not too tired from dialysis. If I am too tired, I will choose a non-dialysis day.",
    R: "Eating healthy will meet my goal of improving my physical health.",
    T: "I plan to do this once this week." },
  breathing: { label: "Square breathing", source: "workbook", goal: "Practicing square breathing",
    S: "I am going to practice the square breathing skill.",
    M: "For 2 to 3 minutes, at least once per day.",
    A: "It only takes a few minutes, so I can do it even on a busy day.",
    R: "Breathing practice helps me manage stress.",
    T: "For the next week." },
  walk: { label: "Walking", source: "team", goal: "Taking short walks",
    S: "I will walk to the mailbox and back after lunch.",
    M: "Three times this week, about 10 minutes each time.",
    A: "If I feel tired, I will rest halfway or try the next day.",
    R: "Staying active is one of my Physical Well-being values.",
    T: "By Sunday." },
};

/* Feelings Wheel (Gloria Willcox, 1982) from Home Practice 7 */
const FEELINGS = [
  { core: "Angry", color: "#F2C27B", words: ["Hostile", "Hurt", "Rage", "Stressed", "Critical", "Annoyed", "Selfish", "Jealous", "Furious", "Irritated", "Skeptical", "Frustrated"] },
  { core: "Scared", color: "#DCC5DE", words: ["Weak", "Insecure", "Confused", "Threatened", "Anxious", "Rejected", "Worthless", "Inferior", "Perplexed", "Nervous", "Worried", "Excluded"] },
  { core: "Happy", color: "#F2B8C0", words: ["Optimistic", "Excited", "Playful", "Content", "Accepted", "Interested", "Hopeful", "Energetic", "Aroused", "Joyful", "Valued", "Curious"] },
  { core: "Strong", color: "#93D3D6", words: ["Proud", "Strong", "Courageous", "Appreciated", "Faithful", "Empowered", "Confident", "Successful", "Creative", "Respected", "Loyal", "Focused"] },
  { core: "Calm", color: "#B9E3C6", words: ["Relief", "Thoughtful", "Secure", "Thankful", "Trusting", "Connected", "Safe", "Relaxed", "Serene", "Loving", "Sensitive", "Belonging"] },
  { core: "Sad", color: "#B8D4EA", words: ["Embarrassed", "Indifferent", "Depressed", "Lonely", "Vulnerable", "Remorseful", "Ashamed", "Bored", "Miserable", "Isolated", "Fragile", "Guilty"] },
];

/* Automatic Thought Patterns from Home Practice 5 */
const PATTERNS = [
  { name: "Catastrophizing", desc: "You expect things to turn out badly.", ex: "The pain I have been experiencing recently suggests my disease is progressing." },
  { name: "Overgeneralization", desc: "Drawing general conclusions based on one event or a single piece of evidence.", ex: "Because I did not get the job, I will never get any job." },
  { name: "All or Nothing", desc: "Events are only good or bad. There is no in between.", ex: "I am not a good parent if I lose my temper, even sometimes." },
  { name: "Chain Reaction", desc: "You link events together in a chain. One bad thing leads to another, and you can't separate them.", ex: "I was running late, I spilled my coffee, I lost my wallet, and now I need another round of treatment." },
  { name: "Personalization", desc: "You think people say or do things because of you, and that you are responsible for what they say or do.", ex: "He looked at his watch because I'm boring." },
  { name: "Should or Musts", desc: "You have strict rules about how you or others should feel and behave, and feel angry when they are broken.", ex: "I should exercise. I shouldn't be lazy." },
  { name: "Jumping to Conclusions", desc: "You link event A with event B without enough evidence.", ex: "My partner was late, so they really don't want to go out with me." },
  { name: "Blaming", desc: "You hold yourself accountable for others' decisions, or hold others responsible for your misfortunes.", ex: "It's really his/her fault that I feel this way." },
  { name: "Minimizing / Maximizing", desc: "You blow a problem out of proportion, or minimize the value of positive qualities.", ex: "All anyone will notice is the mistake I made during my presentation." },
];

/* Columns and example row from Home Practice 6 */
const TL_STEPS = [
  { title: "Situation", q: "What happened recently?", ex: "My friend cancelled plans." },
  { title: "Automatic Thought", q: "What went through your mind?", ex: "My friend doesn't like to spend time with me. Did I offend my friend?" },
  { title: "Feeling(s)", q: "What did you feel?", ex: "Rejected, disappointed, feeling down, sad, lonely, and isolated." },
  { title: "Automatic Thought Pattern", q: "Which pattern matches your automatic thought?", ex: "Personalization, Jumping to Conclusions" },
];

const blankGoal = () => ({ name: "", S: "", M: "", A: "", R: "", Rvals: [], T: "" });
const blank = (type) =>
  type === "values" ? { selected: {}, other: {} }
  : type === "smart" ? { goal: 0, goals: [blankGoal(), blankGoal(), blankGoal()] }
  : { situation: "", thought: "", feelings: [], feelingNote: "", patterns: [] };

const SEED = [];

const OTHER_PATIENTS = [
  { id: "p2", name: "James K.", week: 6, next: "Fri, Dec 4", entries: [
    { id: "j1", type: "values", status: "completed", updated: "2026-11-10", step: 9, data: { selected: { family: ["Spend time with family"], work: ["Be productive, work hard"], leisure: ["Enjoy my grandchildren"], mental: ["Engage in therapy", "Take my medications"] }, other: {} } },
    { id: "j2", type: "smart", status: "completed", updated: "2026-11-17", step: 4, data: { goal: 0, goals: [
      { name: "Play guitar again", S: "I will play guitar in the living room after dinner.", M: "15 minutes, twice this week.", A: "I can sit while playing. If I'm tired after dialysis I'll play the next day.", R: "Engaging in hobbies I didn't have time for.", T: "By Saturday." }, blankGoal(), blankGoal()] } },
    { id: "j3", type: "thought", status: "completed", updated: "2026-11-28", step: 3, data: { situation: "A coworker asked how treatment was going.", thought: "Everyone at work thinks I can't do my job anymore.", feelings: ["Insecure", "Frustrated"], feelingNote: "", patterns: ["Jumping to Conclusions"] } },
    { id: "j4", type: "thought", status: "in_progress", updated: "2026-11-30", step: 1, data: { situation: "Couldn't sleep the night before treatment.", thought: "", feelings: [], feelingNote: "", patterns: [] } },
  ] },
  { id: "p3", name: "Priya S.", week: 1, next: "Mon, Dec 7", entries: [
    { id: "r1", type: "values", status: "in_progress", updated: "2026-11-29", step: 2, data: { selected: { family: ["Take an active role in raising my children"], physical: ["Get enough sleep"] }, other: {} } },
  ] },
  { id: "p4", name: "David R.", week: 2, next: "Wed, Dec 9", entries: [] },
];

const NOTES = {
  home: { tag: "Finding 3", title: "Patient dashboard", points: ["Week calendar marks days with saved work.", "Prototype 2: a Start here card shows the first exercise, and a reminder card makes reminders easy to find."] },
  workbook: { tag: "Client priority", title: "Workbook", points: ["Exercises keep the original workbook order, which Dr. Steel confirmed reflects priority."] },
  values: { tag: "Findings 2 and 3", title: "Home Practice 1", points: ["One of the ten workbook categories per step.", "The instruction says more than one value can be checked.", "Autosave plus a manual Save button."] },
  smart: { tag: "Finding 2", title: "Home Practice 3", points: ["Workbook questions stay, with a plain language line for Attainable and Relevant.", "The workbook examples stay, with one more added example (walking).", "The R step lets patients select values from Home Practice 1 (Prototype 2: chips now toggle instead of adding duplicate text)."] },
  thought: { tag: "Finding 1", title: "Home Practice 6", points: ["The Feelings Wheel sits inside step 3, with a magnifier to enlarge it.", "Thought patterns are listed inside step 4."] },
  history: { tag: "Finding 3", title: "History", points: ["Past entries filtered by worksheet and grouped by date."] },
  profile: { tag: "Client requirement", title: "Profile", points: ["Tells patients who can see their entries."] },
  settings: { tag: "Finding 3 and accessibility", title: "Settings", points: ["Weekly reminders, as participants asked.", "Text size and high contrast."] },
  tHome: { tag: "Client requirement", title: "Therapist dashboard", points: ["Pick a patient, then see entries grouped by completion, all on one screen."] },
  tEntry: { tag: "Client requirement", title: "Entry review", points: ["Read only answers plus private session notes."] },
};

const summary = (e) => {
  if (e.type === "values") { const n = Object.values(e.data.selected || {}).flat().length; return `${n} value${n === 1 ? "" : "s"} chosen`; }
  if (e.type === "smart") { const g = e.data.goals.filter((x) => x.S || x.name); return g.length ? g.map((x, i) => x.name || `Goal ${i + 1}`).join(", ") : "No goal written yet"; }
  return e.data.situation || "New entry";
};

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */
function TopBar({ title, sub, onBack, backLabel, right }) {
  return (
    <div className="lb px-2 flex items-center gap-1" style={{ minHeight: 60, background: "var(--card)" }}>
      {onBack
        ? backLabel
          ? <button className="btn btn-t btn-sm flex-none" style={{ paddingLeft: 4, paddingRight: 8 }} onClick={onBack}><ChevronLeft size={22} />{backLabel}</button>
          : <button className="icon-btn" onClick={onBack} aria-label="Back"><ChevronLeft size={26} /></button>
        : <span className="w-3" />}
      <div className="flex-1 min-w-0">
        {sub && <p className="text-xs muted">{sub}</p>}
        <h1 className="font-bold text-lg leading-tight truncate">{title}</h1>
      </div>
      <div className="flex items-center flex-none">{right}</div>
    </div>
  );
}

function BottomSheet({ title, onClose, children }) {
  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-end sheet-bg" onClick={onClose}>
      <div className="rise rounded-t-3xl p-5 overflow-y-auto" style={{ background: "var(--card)", maxHeight: "85%" }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-lg">{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={22} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Toggle({ label, hint, checked, onChange }) {
  return (
    <button role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="w-full flex items-center justify-between gap-3 py-3 text-left">
      <span><span className="block">{label}</span>{hint && <span className="block text-sm muted">{hint}</span>}</span>
      <span className={`switch ${checked ? "on" : ""}`} aria-hidden="true" />
    </button>
  );
}

function SavedPill({ save }) {
  if (save.state === "saving") return <span className="pill muted" aria-live="polite">Saving…</span>;
  if (save.state === "saved") return <span className="pill sage pc" aria-live="polite"><Check size={13} strokeWidth={3} />Draft saved</span>;
  return <span className="pill muted">Autosave on</span>;
}

function Status({ status }) {
  return status === "completed"
    ? <span className="pill sage pc"><Check size={12} strokeWidth={3} />Completed</span>
    : <span className="pill ref" style={{ color: "var(--text)" }}>In progress</span>;
}

/* ------------------------------------------------------------------ */
/* Patient: Dashboard (lo-fi 1)                                        */
/* ------------------------------------------------------------------ */
function Dashboard({ entries, openEntry, openWorksheet, openSettings, go, settings }) {
  const [sel, setSel] = useState(TODAY);
  const wk = Math.floor(Math.round((toDate(sel) - toDate(WEEK_START)) / 864e5) / 7);
  const start = addDays(WEEK_START, wk * 7);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const datesOf = (e) => e.dates || [e.updated];
  const active = new Set(entries.flatMap(datesOf));
  const dayEntries = entries.filter((e) => datesOf(e).includes(sel));
  const inProg = entries.filter((e) => e.status === "in_progress");
  const done = entries.filter((e) => e.status === "completed").sort((a, b) => b.updated.localeCompare(a.updated));
  const doneTypes = new Set(done.map((e) => e.type));
  const practices = WORKBOOK.filter((w) => w.type);
  const next = practices.find((w) => !entries.some((e) => e.type === w.type));

  return (
    <>
      <TopBar title="CARES" right={<button className="icon-btn" onClick={openSettings} aria-label="Settings"><Settings size={24} /></button>} />
      <div className="px-5 py-5 flex flex-col gap-6">
        <div>
          <h2 className="text-2xl font-bold">Hi, Maria</h2>
          <p className="muted mt-1">Week 3 of your program</p>
        </div>

        <section className="card rounded-2xl p-3" aria-label="Calendar">
          <div className="flex items-center justify-between mb-1">
            <button className="icon-btn" onClick={() => setSel(addDays(sel, -7))} aria-label="Previous week"><ChevronLeft size={20} /></button>
            <span className="font-bold">{fmt(days[0], { month: "short", day: "numeric" })} to {fmt(days[6], { month: "short", day: "numeric" })}</span>
            <button className="icon-btn" onClick={() => setSel(addDays(sel, 7))} aria-label="Next week"><ChevronRight size={20} /></button>
          </div>
          <div className="grid grid-cols-7">
            {days.map((d) => (
              <button key={d} onClick={() => setSel(d)} aria-pressed={sel === d} aria-label={`${fmt(d)}${active.has(d) ? ", work saved" : ""}`}
                className="flex flex-col items-center gap-1 py-1 rounded-xl" style={sel === d ? { background: "var(--ref)" } : undefined}>
                <span className="text-xs muted" aria-hidden="true">{fmt(d, { weekday: "narrow" })}</span>
                <span className={`day ${active.has(d) ? "act" : ""} ${d === TODAY ? "today" : ""}`} aria-hidden="true">{toDate(d).getDate()}</span>
              </button>
            ))}
          </div>
          <div className="flex gap-4 justify-center mt-2 text-xs muted">
            <span className="flex items-center gap-1"><span className="day act" style={{ width: 14, height: 14 }} />Saved work</span>
            <span className="flex items-center gap-1"><span className="day today" style={{ width: 14, height: 14 }} />Today</span>
          </div>

          <div className="lt mt-3 pt-2">
            <p className="text-xs muted text-center">Tap a day to see your records</p>
            <div className="flex items-center justify-between">
              <button className="icon-btn" onClick={() => setSel(addDays(sel, -1))} aria-label="Previous day"><ChevronLeft size={20} /></button>
              <span className="font-bold">Records on {fmt(sel, { month: "long", day: "numeric" })}</span>
              <button className="icon-btn" onClick={() => setSel(addDays(sel, 1))} aria-label="Next day"><ChevronRight size={20} /></button>
            </div>
            {dayEntries.length === 0
              ? <p className="text-sm muted text-center pb-2">No records on this day.</p>
              : dayEntries.map((e) => (
                <button key={e.id} onClick={() => openEntry(e.id)} className="w-full flex items-center gap-3 px-2 py-2 text-left rounded-xl">
                  <span className="flex-1 min-w-0">
                    <span className="block font-bold">HP {TYPE_META[e.type].hp}: {TYPE_META[e.type].title}</span>
                    <span className="block text-sm muted truncate">{summary(e)}</span>
                  </span>
                  <Status status={e.status} />
                </button>
              ))}
          </div>
        </section>

        <section aria-labelledby="ip">
          <h2 id="ip" className="font-bold text-lg mb-3">In progress</h2>
          {inProg.length === 0 && next && (
            <div className="card rounded-2xl p-4" style={{ border: "2px solid var(--primary)" }}>
              <span className="pill sage pc">Start here</span>
              <p className="text-sm muted mt-3">Home Practice {next.hp}</p>
              <p className="font-bold text-lg">{next.title}</p>
              <p className="muted text-sm mt-1">{next.desc}</p>
              <button className="btn btn-p w-full mt-3" onClick={() => openWorksheet(next.type)}>Start Home Practice {next.hp}</button>
            </div>
          )}
          {inProg.length === 0 && !next && <p className="muted">Nothing in progress. Open the Workbook to start a new entry.</p>}
          <div className="flex flex-col gap-3">
            {inProg.map((e) => {
              const m = TYPE_META[e.type];
              return (
                <div key={e.id} className="card rounded-2xl p-4">
                  <p className="text-sm muted">Home Practice {m.hp}</p>
                  <p className="font-bold text-lg">{m.title}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="bar flex-1"><i style={{ width: `${(e.step / m.steps) * 100}%` }} /></div>
                    <span className="text-sm muted">Step {e.step + 1} of {m.steps}</span>
                  </div>
                  <button className="btn btn-p w-full mt-3" onClick={() => openEntry(e.id)}>Resume draft</button>
                </div>
              );
            })}
            {inProg.length > 0 && next && (
              <div className="card rounded-2xl p-4 flex items-center gap-3">
                <span className="flex-1 min-w-0">
                  <span className="block text-sm muted">Up next</span>
                  <span className="block font-bold">Home Practice {next.hp}: {next.title}</span>
                </span>
                <button className="btn btn-o btn-sm" onClick={() => openWorksheet(next.type)}>Start</button>
              </div>
            )}
          </div>
        </section>

        <section className="card rounded-2xl p-4 flex items-center gap-3" aria-label="Weekly reminder">
          <span className="w-10 h-10 rounded-full sage pc flex items-center justify-center flex-none"><Bell size={20} aria-hidden="true" /></span>
          <span className="flex-1 min-w-0">
            <span className="block font-bold">Weekly reminder</span>
            <span className="block text-sm muted">{settings.reminder ? `Every ${DAY_FULL[settings.day]} at ${fmtTime(settings.time)}` : "Off"}</span>
          </span>
          <button className="btn btn-o btn-sm" onClick={openSettings}>Change</button>
        </section>

        <section aria-labelledby="cp">
          <h2 id="cp" className="font-bold text-lg mb-2">Completed</h2>
          {done.length === 0 && <p className="muted">Nothing completed yet.</p>}
          {done.length > 0 && (
            <div className="card rounded-2xl">
              {done.map((e, i) => (
                <button key={e.id} onClick={() => openEntry(e.id)} className={`w-full flex items-center gap-3 px-4 py-3 text-left ${i < done.length - 1 ? "lb" : ""}`}>
                  <span className="flex-1">
                    <span className="block font-bold">Home Practice {TYPE_META[e.type].hp}: {TYPE_META[e.type].title}</span>
                    <span className="block text-sm muted">{fmt(e.updated)}</span>
                  </span>
                  <ChevronRight size={20} className="muted" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="card rounded-2xl p-4" aria-label="Your progress">
          <div className="flex items-baseline justify-between">
            <h2 className="font-bold text-lg">Your progress</h2>
            <span className="text-sm muted">{doneTypes.size} of {practices.length} completed</span>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-3">
            {practices.map((w) => {
              const ok = doneTypes.has(w.type);
              return (
                <div key={w.hp} className={`rounded-xl p-3 flex flex-col items-center gap-1 text-center ${ok ? "sage" : "ref"}`}>
                  <span className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: ok ? "var(--primary)" : "var(--card)", color: ok ? "#fff" : "var(--muted)" }}>
                    {ok ? <Award size={20} aria-hidden="true" /> : <Lock size={16} aria-hidden="true" />}
                  </span>
                  <span className="text-xs font-bold">HP {w.hp}</span>
                  <span className="text-xs muted leading-tight">{w.title}</span>
                </div>
              );
            })}
          </div>
          <p className="text-xs muted mt-3 text-center">Earn a badge for each practice you complete.</p>
        </section>
      </div>
    </>
  );
}

function WorkbookScreen({ entries, openWorksheet }) {
  return (
    <>
      <TopBar title="Workbook" />
      <div className="px-5 py-5">
        <p className="muted">Exercises are in the order your care team recommends.</p>
        <ol className="flex flex-col gap-3 mt-4">
          {WORKBOOK.map((w) => {
            const prog = w.type && entries.find((e) => e.type === w.type && e.status === "in_progress");
            const fin = w.type && entries.some((e) => e.type === w.type && e.status === "completed");
            return (
              <li key={w.hp} className="card rounded-2xl p-4 flex items-center gap-3" style={{ opacity: w.type ? 1 : 0.55 }}>
                <span className="w-10 h-10 rounded-full sage pc font-bold flex items-center justify-center flex-none">{w.hp}</span>
                <span className="flex-1 min-w-0">
                  <span className="block font-bold">{w.title}</span>
                  <span className="block text-sm muted">{w.desc}</span>
                  {fin && !prog && <span className="block text-xs pc font-bold mt-1">Completed before</span>}
                </span>
                {!w.type ? <Lock size={18} className="muted" aria-label="Not in this prototype" />
                  : prog ? <button className="btn btn-p btn-sm" onClick={() => openWorksheet(w.type)}>Continue</button>
                  : <button className="btn btn-o btn-sm" onClick={() => openWorksheet(w.type)}>Start</button>}
              </li>
            );
          })}
        </ol>
      </div>
    </>
  );
}

function HistoryScreen({ entries, openEntry }) {
  const [filter, setFilter] = useState("all");
  const list = entries.filter((e) => filter === "all" || e.type === filter).sort((a, b) => b.updated.localeCompare(a.updated));
  const groups = list.reduce((acc, e) => { (acc[e.updated] = acc[e.updated] || []).push(e); return acc; }, {});
  return (
    <>
      <TopBar title="History" />
      <div className="px-5 py-5">
        <div className="flex gap-2 flex-wrap" role="group" aria-label="Filter by worksheet">
          {[["all", "All"], ["values", "Values"], ["smart", "SMART Goals"], ["thought", "Thought Log"]].map(([k, l]) => (
            <button key={k} aria-pressed={filter === k} className={`chip ${filter === k ? "on" : ""}`} onClick={() => setFilter(k)}>{l}</button>
          ))}
        </div>
        {list.length === 0 && <p className="muted mt-6">No entries for this worksheet yet.</p>}
        {Object.entries(groups).map(([d, es]) => (
          <section key={d} className="mt-5">
            <h2 className="text-sm font-bold muted mb-2">{fmt(d, { weekday: "long", month: "long", day: "numeric" })}</h2>
            <div className="flex flex-col gap-2">
              {es.map((e) => (
                <button key={e.id} onClick={() => openEntry(e.id)} className="card rounded-2xl p-4 text-left flex items-center gap-3">
                  <span className="flex-1 min-w-0">
                    <span className="block font-bold">{TYPE_META[e.type].title}</span>
                    <span className="block text-sm muted truncate">{summary(e)}</span>
                  </span>
                  <Status status={e.status} />
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

function ProfileScreen({ go, settings }) {
  return (
    <>
      <TopBar title="Profile" />
      <div className="px-5 py-5 flex flex-col gap-4">
        <div className="card rounded-2xl p-4">
          <p className="font-bold text-lg">Maria L.</p>
          <p className="muted">Week 3 of your CARES program</p>
          <p className="mt-3"><span className="muted">Therapist</span><br />Dr. Steel's care team</p>
          <p className="mt-3"><span className="muted">Next session</span><br />Thursday, December 10</p>
        </div>
        <div className="card rounded-2xl">
          <button onClick={() => go("settings")} className="w-full flex items-center gap-3 px-4 py-4 text-left lb">
            <Bell size={20} aria-hidden="true" />
            <span className="flex-1"><span className="block font-bold">Reminders</span><span className="block text-sm muted">{settings.reminder ? `Every ${DAY_FULL[settings.day]} at ${fmtTime(settings.time)}` : "Off"}</span></span>
            <ChevronRight size={20} className="muted" aria-hidden="true" />
          </button>
          <button onClick={() => go("settings")} className="w-full flex items-center gap-3 px-4 py-4 text-left">
            <Type size={20} aria-hidden="true" />
            <span className="flex-1"><span className="block font-bold">Text size and contrast</span><span className="block text-sm muted">{SIZE_LABEL[settings.textSize]}{settings.contrast ? ", high contrast" : ""}</span></span>
            <ChevronRight size={20} className="muted" aria-hidden="true" />
          </button>
        </div>
        <div className="ref rounded-2xl p-4 flex gap-3">
          <Users size={20} className="flex-none mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">Your care team can see the entries you save. They use them to plan your sessions.</p>
        </div>
      </div>
    </>
  );
}

function SettingsScreen({ settings, setSettings, back }) {
  const set = (k, v) => setSettings((s) => ({ ...s, [k]: v }));
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const full = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };
  return (
    <>
      <TopBar title="Settings" onBack={back} />
      <div className="px-5 py-5 flex flex-col gap-4">
        <section className="card rounded-2xl px-4 py-2">
          <h2 className="font-bold flex items-center gap-2 pt-2"><Bell size={18} aria-hidden="true" />Reminders</h2>
          <Toggle label="Weekly reminder" checked={settings.reminder} onChange={(v) => set("reminder", v)} />
          {settings.reminder && (
            <div className="pb-3">
              <div className="flex flex-wrap gap-2">
                {DAYS.map((d) => <button key={d} aria-pressed={settings.day === d} className={`chip ${settings.day === d ? "on" : ""}`} onClick={() => set("day", d)}>{d}</button>)}
              </div>
              <select className="field one mt-3" value={settings.time} onChange={(e) => set("time", e.target.value)} aria-label="Reminder time">
                {["09:00", "12:00", "15:00", "18:00", "20:00"].map((t) => <option key={t} value={t}>{fmtTime(t)}</option>)}
              </select>
              <p className="text-sm mt-3 pc font-bold">Every {full[settings.day]} at {fmtTime(settings.time)}</p>
            </div>
          )}
        </section>
        <section className="card rounded-2xl px-4 py-2">
          <h2 className="font-bold flex items-center gap-2 pt-2"><Type size={18} aria-hidden="true" />Reading</h2>
          <div className="grid grid-cols-3 gap-2 mt-3" role="group" aria-label="Text size">
            {[["standard", "Standard", 16], ["large", "Large", 20], ["xl", "Extra large", 24]].map(([k, l, px]) => (
              <button key={k} aria-pressed={settings.textSize === k} onClick={() => set("textSize", k)} className={`option flex-col justify-center ${settings.textSize === k ? "on" : ""}`} style={{ gap: 2 }}>
                <span style={{ fontSize: px, fontWeight: 700 }} aria-hidden="true">A</span><span className="text-xs">{l}</span>
              </button>
            ))}
          </div>
          <Toggle label="High contrast" hint="Darker text and borders" checked={settings.contrast} onChange={(v) => set("contrast", v)} />
        </section>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Worksheet shell (lo-fi 2, 3, 4)                                     */
/*   header: back, Home Practice N, info                               */
/*   row 1: Previous | Next                                            */
/*   row 2: Autosaved | step nav | Save                                */
/* ------------------------------------------------------------------ */
function Sheet({ type, labels, square, filled, step, onStep, onBack, onFinish, onSave, save, children, wide, sections, onSection }) {
  const [info, setInfo] = useState(false);
  const [menu, setMenu] = useState(false);
  const ref = useRef(null);
  const navRef = useRef(null);
  const meta = TYPE_META[type];
  const last = step === labels.length - 1;
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = 0;
    const btn = navRef.current && navRef.current.children[step];
    if (btn && navRef.current) navRef.current.scrollLeft = btn.offsetLeft - navRef.current.clientWidth / 2 + btn.clientWidth / 2;
  }, [step]);

  const pick = (t) => { setMenu(false); if (t !== type) onSection(t); };
  const statusText = (s) => s.type === type ? "You are here" : s.status === "completed" ? "Completed" : s.status === "in_progress" ? "In progress" : "Not started";
  const sectionList = (
    <div className="flex flex-col gap-2">
      {sections.map((s) => {
        const here = s.type === type;
        return (
          <button key={s.type} onClick={() => pick(s.type)} aria-current={here ? "page" : undefined} className={`option ${here ? "on" : ""}`}>
            <span className="w-9 h-9 rounded-full flex items-center justify-center font-bold flex-none" style={{ background: here ? "var(--primary)" : "var(--sage)", color: here ? "#fff" : "var(--primary)" }}>{s.hp}</span>
            <span className="flex-1 min-w-0"><span className="block font-bold">{s.title}</span><span className="block text-xs muted">{statusText(s)}</span></span>
          </button>
        );
      })}
      <p className="text-xs muted mt-1">Your answers save automatically when you switch.</p>
    </div>
  );
  const inner = wide ? { maxWidth: 720, margin: "0 auto" } : undefined;

  return (
    <div className="flex flex-col flex-1 h-full min-h-0 relative">
      <TopBar title={`Home Practice ${meta.hp}`} onBack={onBack} backLabel="Save & exit"
        right={<>
          {!wide && <button className="icon-btn" onClick={() => setMenu(true)} aria-label="Workbook sections"><List size={24} /></button>}
          <button className="icon-btn" onClick={() => setInfo(true)} aria-label="Instructions"><Info size={24} /></button>
        </>} />
      <div className="flex flex-1 min-h-0">
        {wide && (
          <aside className="flex-none overflow-y-auto p-4" style={{ width: 260, borderRight: "1px solid var(--line)", background: "var(--card)" }} aria-label="Workbook sections">
            <p className="font-bold mb-3">Workbook sections</p>
            {sectionList}
          </aside>
        )}
        <div className="flex flex-col flex-1 min-w-0 min-h-0">
          <div ref={ref} className="flex-1 overflow-y-auto px-5 py-5">
            <div style={inner}>
              <h2 className="text-2xl font-bold">{meta.title}</h2>
              {children}
            </div>
          </div>
          <div className="lt px-3 pt-3 pb-3" style={{ background: "var(--card)" }}>
            <div style={inner}>
              <div className="flex items-center justify-between">
                <button className="btn btn-t" disabled={step === 0} onClick={() => onStep(step - 1)}><ChevronLeft size={20} />Previous</button>
                {last
                  ? <button className="btn btn-p" onClick={onFinish}><Check size={18} />Complete entry</button>
                  : <button className="btn btn-p" onClick={() => onStep(step + 1)}>Next<ChevronRight size={20} /></button>}
              </div>
              <div className="flex items-center justify-between mt-2 gap-1">
                <div style={{ width: 100, flex: "none" }}><SavedPill save={save} /></div>
                <nav ref={navRef} className="flex gap-1 overflow-x-auto" style={{ scrollbarWidth: "none", maxWidth: wide ? 420 : 170 }} aria-label="Steps">
                  {labels.map((l, i) => (
                    <button key={i} onClick={() => onStep(i)} aria-current={i === step ? "step" : undefined}
                      aria-label={`Step ${l}${filled[i] ? ", answered" : ""}`}
                      className={`step flex-none ${square ? "sq" : ""} ${i === step ? "now" : filled[i] ? "done" : ""}`}>{l}</button>
                  ))}
                </nav>
                <div style={{ width: 70, flex: "none" }} className="flex justify-end">
                  <button className="btn btn-o btn-sm" onClick={onSave}>Save</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {menu && <BottomSheet title="Workbook sections" onClose={() => setMenu(false)}>{sectionList}</BottomSheet>}
      {info && <BottomSheet title="Instructions" onClose={() => setInfo(false)}><p className="leading-relaxed">{HOW_TO[type]}</p></BottomSheet>}
    </div>
  );
}

/* Home Practice 1 */
function ValuesBody({ entry, update }) {
  const cat = VALUE_STEPS[entry.step];
  const sel = entry.data.selected[cat.key] || [];
  const toggle = (item) => update((e) => {
    const cur = e.data.selected[cat.key] || [];
    return { data: { ...e.data, selected: { ...e.data.selected, [cat.key]: cur.includes(item) ? cur.filter((x) => x !== item) : [...cur, item] } } };
  });
  return (
    <>
      <p className="mt-2 leading-relaxed">Check which value(s) matter most. <b>You can check more than one.</b> If a valued activity isn't listed, write it in Other.</p>
      <section className="card rounded-2xl p-4 mt-5">
        <p className="text-sm muted">Category {entry.step + 1} of {VALUE_STEPS.length}</p>
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-bold text-lg">{cat.title}</h3>
          <span className="text-sm muted flex-none">{sel.length} checked</span>
        </div>
        <div className="flex flex-col gap-2 mt-3">
          {cat.items.map((it) => {
            const on = sel.includes(it);
            return (
              <button key={it} role="checkbox" aria-checked={on} onClick={() => toggle(it)} className={`option ${on ? "on" : ""}`}>
                <span className={`check ${on ? "on" : ""}`} aria-hidden="true">{on && <Check size={16} strokeWidth={3} />}</span><span>{it}</span>
              </button>
            );
          })}
          <input className="field one" value={entry.data.other[cat.key] || ""} placeholder="Other: write a valued activity"
            onChange={(e) => { const v = e.target.value; update((x) => ({ data: { ...x.data, other: { ...x.data.other, [cat.key]: v } } })); }} aria-label="Other" />
        </div>
      </section>
    </>
  );
}

/* Home Practice 3 */
function SmartBody({ entry, update, values }) {
  const [ex, setEx] = useState("meal");
  const st = SMART_STEPS[entry.step];
  const gi = entry.data.goal;
  const g = entry.data.goals[gi];
  const setG = (patch) => update((e) => ({ data: { ...e.data, goals: e.data.goals.map((x, i) => (i === e.data.goal ? { ...x, ...patch } : x)) } }));
  const E = EXAMPLES[ex];
  return (
    <>
      <p className="mt-2 leading-relaxed">SMART goals for valued and pleasurable activities. You can make up to three.</p>
      <div className="grid grid-cols-3 gap-2 mt-4" role="tablist" aria-label="Goals">
        {entry.data.goals.map((x, i) => (
          <button key={i} role="tab" aria-selected={gi === i} onClick={() => update((e) => ({ data: { ...e.data, goal: i } }))}
            className={`option justify-center font-bold ${gi === i ? "on" : ""}`} style={{ minHeight: 44, padding: "6px 8px" }}>
            Goal {i + 1}{(x.S || x.name) && gi !== i ? " ✓" : ""}
          </button>
        ))}
      </div>

      <section className="card rounded-2xl p-4 mt-4">
        <h3 className="font-bold text-xl"><span className="pc">{st.k}</span>  {st.word}</h3>
        <p className="mt-2 leading-relaxed">{st.q}</p>
        {st.plain && <p className="mt-2 text-sm pc font-bold">{st.plain}</p>}

        <div className="ref rounded-xl p-3 mt-4">
          <p className="text-sm font-bold">Example</p>
          <div className="flex gap-2 mt-2 flex-wrap" role="tablist" aria-label="Examples">
            {Object.entries(EXAMPLES).map(([k, v]) => (
              <button key={k} role="tab" aria-selected={ex === k} className={`chip ${ex === k ? "on" : ""}`} style={{ minHeight: 34, padding: "4px 12px", fontSize: 14 }} onClick={() => setEx(k)}>{v.label}</button>
            ))}
          </div>
          <p className="text-xs muted mt-2">Goal: {E.goal}</p>
          <p className="mt-1 leading-relaxed" role="tabpanel"><b>{st.k}:</b> {E[st.k]}</p>
        </div>

        {st.k === "S" && (
          <input className="field one mt-4" value={g.name} onChange={(e) => setG({ name: e.target.value })} placeholder="Goal name, like Making a healthy meal" aria-label="Goal name" />
        )}
        {st.k === "R" && values.length > 0 && (
          <div className="mt-4">
            <p className="text-sm muted mb-2">Which of your values from Home Practice 1 does this goal connect to? Tap to select or unselect.</p>
            <div className="flex flex-wrap gap-2">
              {values.map((v) => {
                const on = (g.Rvals || []).includes(v);
                return (
                  <button key={v} aria-pressed={on} className={`chip ${on ? "on" : ""}`}
                    onClick={() => setG({ Rvals: on ? g.Rvals.filter((x) => x !== v) : [...(g.Rvals || []), v] })}>
                    {on ? <Check size={14} strokeWidth={3} /> : <Plus size={14} />}{v}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {st.k === "R" && values.length === 0 && <p className="text-sm muted mt-4">Tip: after you finish Home Practice 1, your values will show up here to pick from.</p>}
        <textarea className="field mt-3" value={g[st.k]} onChange={(e) => setG({ [st.k]: e.target.value })} placeholder={st.k === "R" ? "Why does this goal matter to you?" : `Write your ${st.k} for Goal ${gi + 1}`} aria-label={`${st.word}, goal ${gi + 1}`} />
      </section>
    </>
  );
}

/* Home Practice 7 wheel, used inside Home Practice 6 */
function Wheel({ size, selected, onToggle, core, setCore }) {
  const c = 120, ro = 116, ri = 44, seg = 360 / FEELINGS.length;
  const pt = (r, a) => [c + r * Math.cos((a * Math.PI) / 180), c + r * Math.sin((a * Math.PI) / 180)];
  const arc = (a0, a1) => {
    const [x0, y0] = pt(ro, a0), [x1, y1] = pt(ro, a1), [x2, y2] = pt(ri, a1), [x3, y3] = pt(ri, a0);
    return `M${x0} ${y0} A${ro} ${ro} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${ri} ${ri} 0 0 0 ${x3} ${y3} Z`;
  };
  const act = FEELINGS.find((f) => f.core === core);
  return (
    <div>
      <svg viewBox="0 0 240 240" className="mx-auto block" style={{ width: "100%", maxWidth: size }} role="group" aria-label="Feelings Wheel">
        {FEELINGS.map((f, i) => {
          const a0 = i * seg - 90 - seg / 2 + 1, a1 = (i + 1) * seg - 90 - seg / 2 - 1;
          const [lx, ly] = pt((ro + ri) / 2, (a0 + a1) / 2);
          const on = core === f.core;
          const pick = () => setCore(on ? null : f.core);
          return (
            <g key={f.core} role="button" tabIndex={0} aria-pressed={on} aria-label={f.core} onClick={pick}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } }}
              style={{ cursor: "pointer", opacity: core && !on ? 0.45 : 1 }}>
              <path d={arc(a0, a1)} fill={f.color} stroke={on ? "#246459" : "#FFFFFF"} strokeWidth={on ? 4 : 2} />
              <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fontSize="14" fontWeight="700" fill="#203431">{f.core}</text>
            </g>
          );
        })}
        <text x={c} y={c} textAnchor="middle" dominantBaseline="middle" fontSize="11" fill="#50625D">{core ? "Pick a word" : "Tap a color"}</text>
      </svg>
      {act && (
        <div className="flex flex-wrap gap-2 mt-3 justify-center">
          {[act.core, ...act.words].map((w) => {
            const on = selected.includes(w);
            return <button key={w} aria-pressed={on} className={`chip ${on ? "on" : ""}`} onClick={() => onToggle(w)}>{on && <Check size={14} strokeWidth={3} />}{w}</button>;
          })}
        </div>
      )}
      <p className="text-xs muted text-center mt-3">Feelings Wheel by Gloria Willcox, 1982</p>
    </div>
  );
}

/* Home Practice 6 */
function ThoughtBody({ entry, update }) {
  const [big, setBig] = useState(false);
  const [core, setCore] = useState(null);
  const d = entry.data;
  const s = entry.step;
  const st = TL_STEPS[s];
  const set = (k, v) => update((e) => ({ data: { ...e.data, [k]: v } }));
  const toggleIn = (k, v) => update((e) => { const cur = e.data[k]; return { data: { ...e.data, [k]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] } }; });
  const field = s === 0 ? "situation" : "thought";

  return (
    <>
      <p className="mt-2 leading-relaxed">Identify a situation, feeling, or thought from recently. It doesn't matter which step comes first.</p>

      <div className="ref rounded-xl p-3 mt-4">
        <p className="text-sm font-bold">Example from the workbook</p>
        <p className="mt-1 leading-relaxed">{st.ex}</p>
      </div>

      {s === 2 && (
        <section className="ref rounded-2xl p-4 mt-3" aria-label="Feelings Wheel">
          <div className="flex items-center justify-between">
            <h3 className="font-bold">Feelings Wheel</h3>
            <button className="icon-btn" style={{ background: "var(--card)" }} onClick={() => setBig(true)} aria-label="Enlarge Feelings Wheel"><ZoomIn size={20} /></button>
          </div>
          <p className="text-sm muted">Core emotions are in the center. Tap one to see more specific feelings.</p>
          <div className="mt-2"><Wheel size={220} selected={d.feelings} onToggle={(w) => toggleIn("feelings", w)} core={core} setCore={setCore} /></div>
        </section>
      )}

      {s === 3 && (
        <section className="ref rounded-2xl p-4 mt-3" aria-label="Automatic Thought Patterns">
          {d.thought && <p className="text-sm"><span className="muted">Your thought: </span><i>{d.thought}</i></p>}
          <h3 className="font-bold mt-1">Automatic Thought Patterns</h3>
          <p className="text-sm muted">From Home Practice 5. Check any that match.</p>
          <div className="flex flex-col gap-2 mt-3">
            {PATTERNS.map((p) => {
              const on = d.patterns.includes(p.name);
              return (
                <button key={p.name} role="checkbox" aria-checked={on} onClick={() => toggleIn("patterns", p.name)} className={`option items-start ${on ? "on" : ""}`}>
                  <span className={`check ${on ? "on" : ""}`} aria-hidden="true">{on && <Check size={16} strokeWidth={3} />}</span>
                  <span><span className="block font-bold">{p.name}</span><span className="block text-sm">{p.desc}</span><span className="block text-sm muted mt-1">"{p.ex}"</span></span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <section className="card rounded-2xl p-4 mt-4">
        <h3 className="font-bold text-lg">{s + 1}. {st.title}</h3>
        <p className="mt-1">{st.q}</p>
        {s < 2 && <textarea className="field mt-3" value={d[field]} onChange={(e) => set(field, e.target.value)} placeholder="Write your answer" aria-label={st.title} />}
        {s === 2 && (
          <>
            <div className="mt-3">
              {d.feelings.length === 0
                ? <p className="text-sm muted">Pick from the wheel above, or write another word below.</p>
                : <div className="flex flex-wrap gap-2">{d.feelings.map((f) => <button key={f} className="chip on" onClick={() => toggleIn("feelings", f)} aria-label={`Remove ${f}`}>{f}<X size={14} /></button>)}</div>}
            </div>
            <input className="field one mt-3" value={d.feelingNote} onChange={(e) => set("feelingNote", e.target.value)} placeholder="Write your answer" aria-label="Other feelings" />
          </>
        )}
        {s === 3 && (
          d.patterns.length === 0
            ? <p className="text-sm muted mt-3">Check a pattern above.</p>
            : <div className="flex flex-wrap gap-2 mt-3">{d.patterns.map((p) => <span key={p} className="chip on">{p}</span>)}</div>
        )}
      </section>

      {big && (
        <BottomSheet title="Feelings Wheel" onClose={() => setBig(false)}>
          <Wheel size={340} selected={d.feelings} onToggle={(w) => toggleIn("feelings", w)} core={core} setCore={setCore} />
          <button className="btn btn-p w-full mt-5" onClick={() => setBig(false)}>Done</button>
        </BottomSheet>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Therapist (lo-fi 5)                                                 */
/* ------------------------------------------------------------------ */
function EntryAnswers({ e }) {
  const QA = ({ q, children }) => <div className="py-3 lb"><dt className="text-sm muted">{q}</dt><dd className="mt-1 leading-relaxed">{children}</dd></div>;
  const none = <span className="muted">No answer yet</span>;
  if (e.type === "values") return <dl>{VALUE_STEPS.map((c) => { const v = [...(e.data.selected[c.key] || []), ...(e.data.other[c.key] ? [e.data.other[c.key]] : [])]; return <QA key={c.key} q={c.title}>{v.length ? v.join(", ") : none}</QA>; })}</dl>;
  if (e.type === "smart") {
    const goals = e.data.goals.map((g, i) => [g, i]).filter(([g]) => SMART_STEPS.some((s) => g[s.k]) || g.name || (g.Rvals || []).length);
    if (!goals.length) return <p className="py-3 muted">No goals written yet.</p>;
    return goals.map(([g, i]) => (
      <div key={i} className="mt-3">
        <p className="font-bold">Goal {i + 1}{g.name ? `: ${g.name}` : ""}</p>
        <dl>{SMART_STEPS.map((s) => { const v = s.k === "R" ? [(g.Rvals || []).length ? `Values: ${g.Rvals.join(", ")}` : "", g.R].filter(Boolean).join(". ") : g[s.k]; return <QA key={s.k} q={`${s.k}  ${s.word}`}>{v || none}</QA>; })}</dl>
      </div>
    ));
  }
  const d = e.data;
  const feels = [...d.feelings, ...(d.feelingNote ? [d.feelingNote] : [])];
  return (
    <dl>
      <QA q="Situation">{d.situation || none}</QA>
      <QA q="Automatic Thought">{d.thought || none}</QA>
      <QA q="Feeling(s)">{feels.length ? feels.join(", ") : none}</QA>
      <QA q="Automatic Thought Pattern">{d.patterns.length ? d.patterns.join(", ") : none}</QA>
    </dl>
  );
}

function TherapistHome({ patients, pid, setPid, openEntry, openSettings }) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("recent");
  const list = patients.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
  const p = patients.find((x) => x.id === pid);
  const order = (es) => [...es].sort((a, b) => sort === "recent" ? b.updated.localeCompare(a.updated) : TYPE_META[a.type].hp - TYPE_META[b.type].hp);
  return (
    <>
      <TopBar title="CARES" sub="Therapist" right={<button className="icon-btn" onClick={openSettings} aria-label="Settings"><Settings size={24} /></button>} />
      <div className="px-5 py-5">
        <h2 className="text-2xl font-bold">My patients</h2>
        <label className="relative block mt-3">
          <Search size={18} className="absolute muted" style={{ left: 14, top: 15 }} aria-hidden="true" />
          <input className="field one" style={{ paddingLeft: 40 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search patients" aria-label="Search patients" />
        </label>
        <div className="grid grid-cols-2 gap-2 mt-3" role="group" aria-label="Patients">
          {list.map((x) => (
            <button key={x.id} aria-pressed={pid === x.id} onClick={() => setPid(x.id)} className={`option justify-center font-bold ${pid === x.id ? "on" : ""}`} style={{ minHeight: 48 }}>{x.name}</button>
          ))}
        </div>
        {list.length === 0 && <p className="muted mt-3">No patients match "{q}".</p>}

        {p && (
          <section className="card rounded-2xl p-4 mt-5" aria-label={`${p.name} entries`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-bold text-lg">{p.name}</h3>
                <p className="text-sm muted">Week {p.week}. Next session {p.next}</p>
              </div>
              <select className="field one" style={{ width: "auto", minHeight: 40, padding: "6px 10px", fontSize: 14 }} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort entries">
                <option value="recent">Most recent</option>
                <option value="order">Workbook order</option>
              </select>
            </div>
            {[["completed", "Completed"], ["in_progress", "Not completed"]].map(([k, l]) => {
              const es = order(p.entries.filter((e) => e.status === k));
              return (
                <div key={k} className="mt-4">
                  <p className="font-bold text-sm muted mb-1">{l} ({es.length})</p>
                  {es.length === 0 && <p className="text-sm muted">None yet.</p>}
                  {es.map((e) => (
                    <button key={e.id} onClick={() => openEntry(e.id)} className="w-full flex items-center gap-3 py-3 lb text-left">
                      <span className="flex-1 min-w-0">
                        <span className="block font-bold">HP {TYPE_META[e.type].hp}: {TYPE_META[e.type].title}</span>
                        <span className="block text-sm muted truncate">{fmt(e.updated)}. {summary(e)}</span>
                      </span>
                      <ChevronRight size={20} className="muted" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              );
            })}
          </section>
        )}
      </div>
    </>
  );
}

function TherapistEntry({ patient, entry, back, note, setNote }) {
  return (
    <>
      <TopBar title={TYPE_META[entry.type].title} sub={`${patient.name}. Home Practice ${TYPE_META[entry.type].hp}`} onBack={back} />
      <div className="px-5 py-4">
        <div className="flex items-center justify-between"><span className="text-sm muted">Last saved {fmt(entry.updated)}</span><Status status={entry.status} /></div>
        <EntryAnswers e={entry} />
        <label className="block mt-5">
          <span className="font-bold">Session notes</span>
          <span className="block text-sm muted">Only you can see these.</span>
          <textarea className="field mt-2" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Points to bring up in the next session" />
        </label>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Therapist tablet: sidebar | patient list | entries | entry detail   */
/* ------------------------------------------------------------------ */
function TherapistTablet({ patients, pid, setPid, eid, setEid, notes, setNotes, settings, setSettings }) {
  const [tab, setTab] = useState("home");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("recent");
  const list = patients.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
  const p = patients.find((x) => x.id === pid);
  const order = (es) => [...es].sort((a, b) => sort === "recent" ? b.updated.localeCompare(a.updated) : TYPE_META[a.type].hp - TYPE_META[b.type].hp);
  const groups = p ? [["completed", "Completed"], ["in_progress", "Not completed"]].map(([k, l]) => [k, l, order(p.entries.filter((e) => e.status === k))]) : [];
  const flat = groups.flatMap((g) => g[2]);
  const entry = (p && p.entries.find((e) => e.id === eid)) || flat[0];
  const nav = [["home", Home, "Home"], ["records", BookOpen, "Records"], ["activity", Activity, "Activity"], ["profile", User, "Profile"]];

  return (
    <div className="flex h-full min-h-0">
      {/* Sidebar replaces the phone's bottom tab bar */}
      <nav className="flex flex-col items-center gap-1 py-4 flex-none" style={{ width: 88, background: "var(--card)", borderRight: "1px solid var(--line)" }} aria-label="Main">
        <p className="font-bold pc mb-1">CARES</p>
        <p className="text-xs muted mb-4">Therapist</p>
        {nav.map(([k, I, l]) => (
          <button key={k} onClick={() => setTab(k)} aria-current={tab === k ? "page" : undefined} className={`nav ${tab === k ? "on" : ""}`} style={{ width: 76 }}>
            <span className="ico"><I size={22} aria-hidden="true" /></span><span className="text-xs">{l}</span>
          </button>
        ))}
        <div className="flex-1" />
        <button onClick={() => setTab("settings")} aria-current={tab === "settings" ? "page" : undefined} className={`nav ${tab === "settings" ? "on" : ""}`} style={{ width: 76 }}>
          <span className="ico"><Settings size={22} aria-hidden="true" /></span><span className="text-xs">Settings</span>
        </button>
      </nav>

      {tab === "settings" && (
        <div className="flex-1 overflow-y-auto"><div style={{ maxWidth: 560 }}><SettingsScreen settings={settings} setSettings={setSettings} back={() => setTab("home")} /></div></div>
      )}
      {["records", "activity", "profile"].includes(tab) && (
        <div className="flex-1"><Placeholder title={nav.find((n) => n[0] === tab)[2]} /></div>
      )}

      {tab === "home" && (
        <>
          {/* Patient list */}
          <aside className="flex flex-col flex-none min-h-0" style={{ width: 260, borderRight: "1px solid var(--line)" }} aria-label="My patients">
            <div className="p-4 lb">
              <h1 className="text-xl font-bold">My patients</h1>
              <label className="relative block mt-3">
                <Search size={18} className="absolute muted" style={{ left: 12, top: 15 }} aria-hidden="true" />
                <input className="field one" style={{ paddingLeft: 36 }} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search patients" aria-label="Search patients" />
              </label>
            </div>
            <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
              {list.map((x) => {
                const done = x.entries.filter((e) => e.status === "completed").length;
                const open = x.entries.length - done;
                return (
                  <button key={x.id} aria-pressed={pid === x.id} onClick={() => setPid(x.id)} className={`option flex-col items-start ${pid === x.id ? "on" : ""}`} style={{ gap: 4 }}>
                    <span className="font-bold">{x.name}</span>
                    <span className="text-sm muted">Week {x.week}. Next {x.next}</span>
                    <span className="flex gap-2 mt-1">
                      <span className="pill sage pc">{done} completed</span>
                      {open > 0 && <span className="pill ref">{open} open</span>}
                    </span>
                  </button>
                );
              })}
              {list.length === 0 && <p className="muted text-sm p-2">No patients match "{q}".</p>}
            </div>
          </aside>

          {/* Selected patient */}
          <main className="flex-1 flex flex-col min-w-0 min-h-0">
            {p && (
              <>
                <header className="flex items-center justify-between gap-3 px-5 lb" style={{ minHeight: 72, background: "var(--card)" }}>
                  <div className="min-w-0">
                    <h2 className="text-xl font-bold">{p.name}</h2>
                    <p className="text-sm muted">Week {p.week} of the program. Next session {p.next}</p>
                  </div>
                  <select className="field one" style={{ width: "auto", minHeight: 40, padding: "6px 10px", fontSize: 14 }} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort entries">
                    <option value="recent">Most recent</option>
                    <option value="order">Workbook order</option>
                  </select>
                </header>
                <div className="flex-1 flex min-h-0">
                  <div className="overflow-y-auto p-4 flex-none" style={{ width: 290, borderRight: "1px solid var(--line)" }}>
                    {groups.map(([k, l, es]) => (
                      <section key={k} className="mb-5">
                        <h3 className="font-bold text-sm muted mb-2">{l} ({es.length})</h3>
                        {es.length === 0 && <p className="text-sm muted">None yet.</p>}
                        <div className="flex flex-col gap-2">
                          {es.map((e) => {
                            const on = entry && entry.id === e.id;
                            return (
                              <button key={e.id} onClick={() => setEid(e.id)} aria-current={on ? "true" : undefined} className={`option flex-col items-start ${on ? "on" : ""}`} style={{ gap: 2 }}>
                                <span className="font-bold">HP {TYPE_META[e.type].hp}: {TYPE_META[e.type].title}</span>
                                <span className="text-sm muted">{fmt(e.updated)}</span>
                                <span className="text-sm muted truncate w-full">{summary(e)}</span>
                              </button>
                            );
                          })}
                        </div>
                      </section>
                    ))}
                  </div>
                  <div className="flex-1 overflow-y-auto px-6 py-5 min-w-0">
                    {!entry && <p className="muted">{p.name} hasn't saved any entries yet.</p>}
                    {entry && (
                      <>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm muted">Home Practice {TYPE_META[entry.type].hp}. Last saved {fmt(entry.updated)}</p>
                            <h3 className="text-2xl font-bold mt-1">{TYPE_META[entry.type].title}</h3>
                          </div>
                          <Status status={entry.status} />
                        </div>
                        <div className="card rounded-2xl px-4 mt-4"><EntryAnswers e={entry} /></div>
                        <label className="block mt-5">
                          <span className="font-bold">Session notes</span>
                          <span className="block text-sm muted">Only you can see these.</span>
                          <textarea className="field mt-2" value={notes[entry.id] || ""} onChange={(ev) => { const v = ev.target.value; setNotes((n) => ({ ...n, [entry.id]: v })); }} placeholder="Points to bring up in the next session" />
                        </label>
                      </>
                    )}
                  </div>
                </div>
              </>
            )}
          </main>
        </>
      )}
    </div>
  );
}

function Placeholder({ title }) {
  return (<><TopBar title={title} /><div className="px-5 py-8 muted">This screen is outside the scope of this prototype.</div></>);
}

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */
export default function App() {
  const [role, setRole] = useState("patient");
  const [device, setDevice] = useState("phone");
  const [screen, setScreen] = useState({ name: "home" });
  const [tScreen, setTScreen] = useState({ name: "tHome", pid: "p1" });
  const [entries, setEntries] = useState(SEED);
  const [settings, setSettings] = useState({ textSize: "standard", contrast: false, reminder: true, day: "Sun", time: "18:00" });
  const [save, setSave] = useState({ state: "idle" });
  const [toast, setToast] = useState(null);
  const [notes, setNotes] = useState({});
  const [tab, setTab] = useState({ pid: "p1", eid: null });
  const timer = useRef(null);

  useEffect(() => {
    document.documentElement.style.fontSize = { standard: "17px", large: "19px", xl: "21px" }[settings.textSize];
    return () => { document.documentElement.style.fontSize = ""; };
  }, [settings.textSize]);

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3000); return () => clearTimeout(t); }, [toast]);

  const markSaved = () => { clearTimeout(timer.current); setSave({ state: "saving" }); timer.current = setTimeout(() => setSave({ state: "saved" }), 600); };
  const updateEntry = (id, fn) => { setEntries((es) => es.map((e) => (e.id === id ? { ...e, ...fn(e), updated: TODAY, dates: [...new Set([...(e.dates || [e.updated]), TODAY])] } : e))); markSaved(); };

  const openEntry = (id) => { const e = entries.find((x) => x.id === id); if (e) { setSave({ state: "idle" }); setScreen({ name: e.type, id }); } };
  const openWorksheet = (type) => {
    const ex = entries.find((e) => e.type === type && e.status === "in_progress");
    if (ex) return openEntry(ex.id);
    const id = `e${Date.now()}`;
    setEntries((es) => [...es, { id, type, status: "in_progress", updated: TODAY, step: 0, data: blank(type), dates: [TODAY] }]);
    setSave({ state: "idle" });
    setScreen({ name: type, id });
  };
  const finish = (id) => {
    const e = entries.find((x) => x.id === id);
    setEntries((es) => es.map((x) => (x.id === id ? { ...x, status: "completed", updated: TODAY } : x)));
    setScreen({ name: "home" });
    setToast(`${TYPE_META[e.type].title} completed. You earned a badge!`);
  };
  const goSettings = (from) => setScreen({ name: "settings", from });

  const myValues = (() => {
    const v = entries.filter((e) => e.type === "values").sort((a, b) => b.updated.localeCompare(a.updated))[0];
    return v ? [...new Set(Object.values(v.data.selected).flat())] : [];
  })();
  const sections = WORKBOOK.filter((w) => w.type).map((w) => {
    const es = entries.filter((e) => e.type === w.type);
    const status = es.some((e) => e.status === "in_progress") ? "in_progress" : es.some((e) => e.status === "completed") ? "completed" : "none";
    return { ...w, status };
  });
  const patients = [{ id: "p1", name: "Maria L.", week: 3, next: "Thu, Dec 10", entries }, ...OTHER_PATIENTS];
  const isWorksheet = ["values", "smart", "thought"].includes(screen.name);
  const wide = device !== "phone";

  /* ---- patient ---- */
  const renderSheet = (isWide) => {
    const entry = entries.find((e) => e.id === screen.id);
    if (!entry) return null;
    const update = (fn) => updateEntry(entry.id, fn);
    const onStep = (n) => updateEntry(entry.id, () => ({ step: n }));
    let labels, filled, body, square = false;
    if (entry.type === "values") {
      labels = VALUE_STEPS.map((_, i) => String(i + 1));
      filled = VALUE_STEPS.map((c) => (entry.data.selected[c.key] || []).length > 0 || !!entry.data.other[c.key]);
      body = <ValuesBody entry={entry} update={update} />;
    } else if (entry.type === "smart") {
      labels = SMART_STEPS.map((s) => s.k); square = true;
      const g = entry.data.goals[entry.data.goal];
      filled = SMART_STEPS.map((s) => (s.k === "R" ? !!g.R.trim() || (g.Rvals || []).length > 0 : !!g[s.k].trim()));
      body = <SmartBody entry={entry} update={update} values={myValues} />;
    } else {
      const d = entry.data;
      labels = ["1", "2", "3", "4"];
      filled = [!!d.situation.trim(), !!d.thought.trim(), d.feelings.length > 0 || !!d.feelingNote.trim(), d.patterns.length > 0];
      body = <ThoughtBody key={entry.id} entry={entry} update={update} />;
    }
    return (
      <Sheet type={entry.type} labels={labels} square={square} filled={filled} step={entry.step} onStep={onStep}
        onBack={() => { markSaved(); setScreen({ name: "home" }); }} onFinish={() => finish(entry.id)} onSave={markSaved} save={save}
        wide={isWide} sections={sections} onSection={openWorksheet}>
        {body}
      </Sheet>
    );
  };

  const renderScreen = () => {
    if (screen.name === "settings") return <SettingsScreen settings={settings} setSettings={setSettings} back={() => setScreen({ name: screen.from || "home" })} />;
    return (
      <>
        {screen.name === "home" && <Dashboard entries={entries} openEntry={openEntry} openWorksheet={openWorksheet} openSettings={() => goSettings("home")} go={(n) => setScreen({ name: n })} settings={settings} />}
        {screen.name === "workbook" && <WorkbookScreen entries={entries} openWorksheet={openWorksheet} />}
        {screen.name === "history" && <HistoryScreen entries={entries} openEntry={openEntry} />}
        {screen.name === "profile" && <ProfileScreen go={(n) => (n === "settings" ? goSettings("profile") : setScreen({ name: n }))} settings={settings} />}
      </>
    );
  };

  const patientTabs = [["home", Home, "Home"], ["workbook", BookOpen, "Workbook"], ["history", Clock, "History"], ["profile", User, "Profile"]];

  const renderPatientPhone = () => {
    if (isWorksheet) return renderSheet(false);
    if (screen.name === "settings") return <div className="h-full overflow-y-auto">{renderScreen()}</div>;
    return (
      <div className="flex flex-col h-full">
        <div className="flex-1 overflow-y-auto">{renderScreen()}</div>
        <TabBar tabs={patientTabs} current={screen.name} go={(k) => setScreen({ name: k })} />
      </div>
    );
  };

  const renderPatientWide = () => (
    <div className="flex flex-1 h-full min-h-0">
      <SideRail items={patientTabs} current={isWorksheet ? "workbook" : screen.name === "settings" ? "settings" : screen.name}
        go={(k) => (k === "settings" ? goSettings("home") : setScreen({ name: k }))} />
      <div className="flex-1 min-w-0 min-h-0 flex flex-col">
        {isWorksheet
          ? renderSheet(true)
          : <div className="flex-1 overflow-y-auto"><div style={{ maxWidth: 760, margin: "0 auto" }}>{renderScreen()}</div></div>}
      </div>
    </div>
  );

  /* ---- therapist phone ---- */
  const renderTherapistPhone = () => {
    if (tScreen.name === "settings") return <div className="h-full overflow-y-auto"><SettingsScreen settings={settings} setSettings={setSettings} back={() => setTScreen({ name: "tHome", pid: tScreen.pid })} /></div>;
    const patient = patients.find((p) => p.id === tScreen.pid);
    if (tScreen.name === "tEntry" && patient) {
      const entry = patient.entries.find((e) => e.id === tScreen.eid);
      return (
        <div className="h-full overflow-y-auto">
          <TherapistEntry patient={patient} entry={entry} back={() => setTScreen({ name: "tHome", pid: patient.id })}
            note={notes[entry.id] || ""} setNote={(v) => setNotes((n) => ({ ...n, [entry.id]: v }))} />
        </div>
      );
    }
    const tabs = [["tHome", Home, "Home"], ["tRecords", BookOpen, "Records"], ["tActivity", Activity, "Activity"], ["tProfile", User, "Profile"]];
    return (
      <div className="flex flex-col h-full">
        <div className="flex-1 overflow-y-auto">
          {tScreen.name === "tHome" && <TherapistHome patients={patients} pid={tScreen.pid} setPid={(pid) => setTScreen({ name: "tHome", pid })}
            openEntry={(eid) => setTScreen({ name: "tEntry", pid: tScreen.pid, eid })} openSettings={() => setTScreen({ name: "settings", pid: tScreen.pid })} />}
          {tScreen.name === "tRecords" && <Placeholder title="Records" />}
          {tScreen.name === "tActivity" && <Placeholder title="Activity" />}
          {tScreen.name === "tProfile" && <Placeholder title="Profile" />}
        </div>
        <TabBar tabs={tabs} current={tScreen.name} go={(k) => setTScreen({ name: k, pid: tScreen.pid })} />
      </div>
    );
  };

  const content = role === "patient"
    ? (wide ? renderPatientWide() : renderPatientPhone())
    : (wide
      ? <TherapistTablet patients={patients} pid={tab.pid} setPid={(pid) => setTab({ pid, eid: null })} eid={tab.eid} setEid={(eid) => setTab((t) => ({ ...t, eid }))}
          notes={notes} setNotes={setNotes} settings={settings} setSettings={setSettings} />
      : renderTherapistPhone());

  const FRAME = { phone: { maxWidth: 400, height: 800, radius: 28 }, tablet: { maxWidth: 1024, height: 740, radius: 28 }, desktop: { maxWidth: 1240, height: 760, radius: 12 } }[device];
  const note = wide ? null : NOTES[role === "patient" ? (screen.name === "settings" ? "settings" : screen.name) : tScreen.name];

  return (
    <div className={`cares min-h-screen w-full ${settings.contrast ? "hc" : ""}`}>
      <style>{CSS}</style>
      <div className="mx-auto px-4 py-6 flex flex-col lg:flex-row gap-8 items-center lg:items-start justify-center" style={{ maxWidth: wide ? 1290 : 980 }}>
        <div className="w-full flex flex-col items-center gap-3" style={{ maxWidth: FRAME.maxWidth }}>
          <div className="w-full flex flex-col gap-2" style={{ maxWidth: 400 }}>
            <p className="text-center"><span className="pill sage pc">Prototype 2</span></p>
            <div className="card rounded-xl p-1 grid grid-cols-2 w-full" role="group" aria-label="Choose a view">
              {[["patient", "Patient view"], ["therapist", "Therapist view"]].map(([k, l]) => (
                <button key={k} aria-pressed={role === k} onClick={() => setRole(k)} className={`btn ${role === k ? "btn-p" : "btn-t"}`} style={{ minHeight: 40 }}>{l}</button>
              ))}
            </div>
            <div className="card rounded-xl p-1 grid grid-cols-3 w-full" role="group" aria-label="Choose a device">
              {[["phone", "Phone", Smartphone], ["tablet", "Tablet", TabletIcon], ["desktop", "Computer", Monitor]].map(([k, l, I]) => (
                <button key={k} aria-pressed={device === k} onClick={() => setDevice(k)} className={`btn btn-sm ${device === k ? "btn-o" : "btn-t"}`} style={{ minHeight: 36 }}>
                  <I size={16} aria-hidden="true" />{l}
                </button>
              ))}
            </div>
          </div>
          <div className="bg overflow-hidden relative w-full flex flex-col"
            style={{ height: FRAME.height, maxWidth: FRAME.maxWidth, borderRadius: FRAME.radius, border: "1px solid var(--line)", boxShadow: "0 12px 40px rgba(32,52,49,.12)" }}>
            {device === "desktop" && (
              <div className="flex items-center gap-2 px-4 flex-none" style={{ height: 40, background: "#E3E8E4", borderBottom: "1px solid var(--line)" }} aria-hidden="true">
                <span className="w-3 h-3 rounded-full" style={{ background: "#E8A9A0" }} />
                <span className="w-3 h-3 rounded-full" style={{ background: "#F1DDA6" }} />
                <span className="w-3 h-3 rounded-full" style={{ background: "#BCDCCB" }} />
                <span className="text-xs muted rounded-md px-3 py-1 ml-3" style={{ background: "var(--card)" }}>cares-workbook</span>
              </div>
            )}
            <div className="flex-1 min-h-0 flex flex-col">{content}</div>
            {toast && role === "patient" && (
              <div className="rise absolute rounded-xl px-4 py-3 flex items-center gap-2 font-bold" role="status"
                style={wide
                  ? { right: 24, bottom: 24, width: 380, background: "var(--primary)", color: "#fff" }
                  : { left: 16, right: 16, bottom: 88, background: "var(--primary)", color: "#fff" }}>
                <Award size={18} />{toast}
              </div>
            )}
          </div>
        </div>
        {note && (
          <aside className="hidden lg:block pt-16" style={{ width: 300 }} aria-label="Design notes">
            <span className="pill sage pc">{note.tag}</span>
            <h2 className="text-xl font-bold mt-3">{note.title}</h2>
            <ul className="mt-3 flex flex-col gap-2">{note.points.map((p) => <li key={p} className="muted leading-relaxed">{p}</li>)}</ul>
          </aside>
        )}
      </div>
    </div>
  );
}

function SideRail({ items, current, go }) {
  const all = [...items, ["settings", Settings, "Settings"]];
  const Item = ([k, I, l]) => (
    <button key={k} onClick={() => go(k)} aria-current={current === k ? "page" : undefined} className={`nav ${current === k ? "on" : ""}`} style={{ width: 76 }}>
      <span className="ico"><I size={22} aria-hidden="true" /></span><span className="text-xs">{l}</span>
    </button>
  );
  return (
    <nav className="flex flex-col items-center gap-1 py-4 flex-none" style={{ width: 88, background: "var(--card)", borderRight: "1px solid var(--line)" }} aria-label="Main">
      <p className="font-bold pc mb-4">CARES</p>
      {all.slice(0, -1).map(Item)}
      <div className="flex-1" />
      {Item(all[all.length - 1])}
    </nav>
  );
}

function TabBar({ tabs, current, go }) {
  return (
    <nav className="lt grid grid-cols-4" style={{ background: "var(--card)" }} aria-label="Main">
      {tabs.map(([k, I, l]) => (
        <button key={k} onClick={() => go(k)} aria-current={current === k ? "page" : undefined} className={`nav ${current === k ? "on" : ""}`}>
          <span className="ico"><I size={22} aria-hidden="true" /></span><span className="text-xs">{l}</span>
        </button>
      ))}
    </nav>
  );
}
