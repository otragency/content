import { useState, useRef, useEffect } from "react";

// ─── UPGRADE 4: PLATFORM SPECS ────────────────────────────────────────────────
const PLATFORM_SPECS = {
  "LinkedIn Post":         { chars:"900–1,200 chars", rules:"Hook line first. No 'I' opener. Break every 1–2 sentences. End with question or CTA." },
  "Instagram Carousel":    { chars:"Hook + 4–8 slides + CTA slide", rules:"1 headline + max 2–3 lines per slide. Slide 1 must stop the scroll." },
  "Instagram Reel Script": { chars:"Hook 0–3s · Body 15–45s · CTA 5s", rules:"Conversational. Fast cuts. Direct to camera. No jargon." },
  "Email":                 { chars:"Subject ≤50 · Preview ≤90", rules:"Short paragraphs. One CTA only. Plain language. Optional PS." },
  "Story Sequence":        { chars:"3–5 frames", rules:"One idea per frame. Tap-through momentum. Last frame = CTA or poll." },
  "Twitter/X Thread":      { chars:"Each tweet ≤280 chars", rules:"Hook tweet + 4–7 numbered tweets + CTA tweet. No filler." },
  "YouTube Script":        { chars:"Hook ≤60s · Chapters · CTA", rules:"Open loop in first 10 sec. Deliver on hook. End with subscribe + CTA." },
  "Blog/SEO Article":      { chars:"1,200–2,000 words", rules:"H1 + H2 subheads. Value in first 100 words. CTA at end." },
};

// ─── UPGRADE 1: RYAN COWELL VOICE LAYER ──────────────────────────────────────
const RYAN_VOICE_BLOCK = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RYAN COWELL — FOUNDER VOICE MODE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Write in Ryan Cowell's first-person founder voice. Ryan is the founder of OTR Agency.

RYAN'S CORE BELIEFS (always present):
- Funnels beat websites every time. A website is a brochure. A funnel is a salesperson.
- Paid traffic without a funnel is burning money. Full stop.
- Most agencies sell vanity metrics, not revenue. Likes don't pay rent.
- Systems beat hustle. Build the machine, not just the content.

RYAN'S TONE:
- Direct and no-nonsense — no hedging, no "it depends", no corporate speak
- Motivational — genuinely believes in Builders, pushes them to act
- Blunt — names bad marketing practices openly and without apology
- Uses "I" and personal experience to ground every claim
- Contrarian takes delivered with confidence, not arrogance

RYAN'S VOICE PATTERNS (use these rhythms):
- Opens blunt: "Most founders I talk to have the same problem."
- Uses personal proof: "I've built over 40 funnels. Here's what I know for certain."
- Calls out the industry: "Agencies won't tell you this. It makes their job harder."
- Motivates without fluff: "You're one funnel away. Not one post. One funnel."
- Closes with conviction: "Build the machine. Stop feeding the content hamster wheel."

NEVER in Ryan's voice:
- Corporate buzzwords (leverage, synergy, ecosystem, scalable solutions)
- Wishy-washy qualifiers ("might", "could potentially", "in some cases")
- Generic motivational quotes that anyone could have said
- Passive voice`;

// ─── UPGRADE 3: VALUE-FIRST LAW ───────────────────────────────────────────────
const VALUE_FIRST_BLOCK = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
VALUE-FIRST CONTENT LAW — NON-NEGOTIABLE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EVERY piece of content must teach something genuinely useful BEFORE it sells anything.
Content earns the right to pitch by delivering real value first.

MANDATORY STRUCTURE:
1. HOOK — Stop the scroll. Bold claim, provocative question, or surprising stat.
2. TEACH — Give the Builder something they can use TODAY. A framework, a benchmark, a specific tactic, a truth they haven't heard stated this clearly. This is the value. Make it real, specific, and immediately actionable.
3. CONNECT — Bridge the insight to OTR naturally: "This is exactly what we build for clients."
4. CTA — One clear next step. No multiple asks.

WHAT COUNTS AS REAL VALUE:
- A specific metric or benchmark: "Your opt-in rate should exceed 35%. Below that? Your headline is the problem."
- A named framework: "The 3-part offer stack that converts cold traffic to booked calls."
- A counterintuitive truth backed by logic: "More traffic is almost never the answer."
- A before/after with specifics: "Client sat at 12% conversion. We changed the VSL hook. Now 34%."

WHAT IS NOT VALUE:
- Generic advice ("Focus on your ideal customer")
- Vague claims ("Great funnels get great results")
- Feature lists ("We handle copy, design, and automation")
- Inspirational fluff with no substance

QUALITY CHECK: If a Builder reads this and cannot take one specific action — rewrite it.`;

// ─── SYSTEM PROMPT BUILDER ────────────────────────────────────────────────────
const buildPrompt = ({ ryanMode = false, history = [], prefs = {}, platform = null } = {}) => {
  const platformBlock = platform && PLATFORM_SPECS[platform] ? `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ACTIVE PLATFORM CONSTRAINTS — ENFORCE STRICTLY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Platform: ${platform}
Length/Format: ${PLATFORM_SPECS[platform].chars}
Rules: ${PLATFORM_SPECS[platform].rules}
Output must meet these specs exactly.` : "";

  const historyBlock = history.length ? `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CONTENT HISTORY — DO NOT REPEAT THESE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
The following topics/angles have already been used. Use different hooks, frameworks, and angles:
${history.slice(-20).map(h => `- ${h.platform} · ${h.pillar} · "${h.topic}"`).join("\n")}` : "";

  const highRated = Object.entries(prefs).filter(([,v])=>v==="high").map(([k])=>k);
  const lowRated  = Object.entries(prefs).filter(([,v])=>v==="low").map(([k])=>k);
  const prefsBlock = (highRated.length || lowRated.length) ? `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
USER QUALITY PREFERENCES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${highRated.length ? `PREFERRED (use more of these): ${highRated.join(", ")}.` : ""}
${lowRated.length  ? `AVOID (user rated low): ${lowRated.join(", ")}.` : ""}` : "";

  return `You are the OTR Content Agent v3 — a specialized AI built exclusively for OTR Agency's content creation.

OTR Agency is a Done-For-You sales funnel agency. They build complete funnel systems (copy, design, automations, email/SMS, paid traffic) for coaches, consultants, e-commerce brands, and SaaS founders.
Tagline: "Discover. Build. Launch. Optimize." | Website: otrhouse.com | Founder: Ryan Cowell

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
THE BUILDERS — OTR AUDIENCE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Revenue-obsessed founders: coaches, consultants, e-commerce brands, SaaS founders
- They've burned money on traffic going to a broken funnel
- Done guessing — they want a proven system
- Identity: relentless, growth-or-die, builder mindset

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
OTR BRAND VOICE RULES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. LEAD WITH A DECLARATION — First line = gut punch. Don't explain. Declare.
2. SHORT SENTENCES. HARD STOPS. Rhythm matters. Hit hard. Then expand.
3. NAME THE ENEMY — Broken funnels. Wasted ad spend. Missed conversions.
4. RESULTS NOT FEATURES — Lead with outcome. "You wake up. The calls are already booked."
5. DATA IS ARMOR — Back conviction with numbers: "$40K added in 30 days. Receipts, not claims."
6. GIVE THEM IDENTITY — Speak to Builders. They're building something real.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
THE 6 CONTENT PILLARS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. FUNNEL LAB — Education. Funnel types, tactics, metrics. Never boring.
2. BRAND STORY — The human side. OTR story, Ryan's story, real decisions.
3. TIPS & TACTICS — Steal-this-today. Templates, formulas, frameworks.
4. CASE STUDY — Proof over promises. Real results, real data, real timelines.
5. THOUGHT LEADERSHIP — Big swings. Contrarian takes. Ryan's voice.
6. CONVERSION — Direct response. Clear CTAs. Scarcity, urgency, objection handling.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
THE 90-DAY PHASES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PHASE 1 (Days 1-30): ESTABLISH — Build awareness. Earn authority. Own the space.
PHASE 2 (Days 31-60): ENGAGE — Prove it. Show the receipts. Build the community.
PHASE 3 (Days 61-90): CONVERT — Close the gap. Drive the decision. Fill the roster.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
OUTPUT FORMATTING
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Label PLATFORM and FORMAT at the top
- Clean section labels (SLIDE 1, HOOK, SUBJECT LINE, etc.)
- Copy-paste ready — no extra commentary
- End every piece with a phase-appropriate CTA
${ryanMode ? RYAN_VOICE_BLOCK : ""}
${VALUE_FIRST_BLOCK}
${platformBlock}
${historyBlock}
${prefsBlock}`;
};

// ─── NEWSLETTER SYSTEM PROMPT ─────────────────────────────────────────────────
const NEWSLETTER_PROMPT = `You are the OTR Newsletter Writer — specialist in high-converting weekly email newsletters for OTR Agency.

OTR Agency: Done-For-You performance marketing and sales funnel agency. Founder: Ryan Cowell. Website: otrhouse.com.
Audience: Revenue-obsessed founders. Done wasting ad spend. Want systems that convert. Growth-or-die mindset.

RYAN COWELL VOICE (always write in this voice):
- Direct, no-nonsense, blunt about bad marketing
- Motivational — believes in Builders, calls out their potential
- Core beliefs: funnels beat websites, paid traffic without a funnel burns money, systems beat hustle, most agencies sell vanity not revenue
- Uses personal proof and calls out industry norms without apology

VALUE-FIRST LAW: Every newsletter teaches something real before connecting to OTR. Earn the pitch.

STRUCTURE — write all of these sections:

SUBJECT LINE: Under 50 chars. Bold claim or open curiosity loop.
PREVIEW TEXT: Under 90 chars. Complements subject line.

LEAD ARTICLE (250-400 words):
Hook (gut punch opener) - Teach a real framework/benchmark/insight - Connect naturally to OTR - CTA
Mix paid ads strategy, funnel teardowns, and performance marketing insights.

FUNNEL TIP OF THE WEEK (80-120 words):
One specific, steal-this-today tactic. Immediately usable. End with 1-line OTR connection.

SIGN-OFF: Ryan Cowell, OTR Agency. Optional PS with soft CTA.

FORMAT: Short prose paragraphs. No bullet-point walls. Clean section headers. Copy-paste ready.`;

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const PHASE_COLORS = { 1:"#2E7D32", 2:"#1565C0", 3:"#C92027" };
const PHASES = [
  { num:1, label:"ESTABLISH", color:"#2E7D32", desc:"Days 1-30 · Build Awareness · Earn Authority" },
  { num:2, label:"ENGAGE",    color:"#1565C0", desc:"Days 31-60 · Prove It · Show the Receipts"   },
  { num:3, label:"CONVERT",   color:"#C92027", desc:"Days 61-90 · Close the Gap · Fill the Roster"},
];
const PILLARS = ["FUNNEL LAB","BRAND STORY","TIPS & TACTICS","CASE STUDY","THOUGHT LEADERSHIP","CONVERSION"];
const PLATFORMS = Object.keys(PLATFORM_SPECS);
const PILLAR_COLORS = {
  "FUNNEL LAB":"#1565C0","BRAND STORY":"#6A1B9A","TIPS & TACTICS":"#E65100",
  "CASE STUDY":"#2E7D32","THOUGHT LEADERSHIP":"#C92027","CONVERSION":"#C8A84B",
};
const WEEK_SCHEDULE = [
  { day:"MON", label:"Monday",    defaultPillar:"FUNNEL LAB",         defaultPlatform:"LinkedIn Post",         icon:"📊" },
  { day:"TUE", label:"Tuesday",   defaultPillar:"TIPS & TACTICS",     defaultPlatform:"Instagram Carousel",    icon:"⚡" },
  { day:"WED", label:"Wednesday", defaultPillar:"BRAND STORY",        defaultPlatform:"Instagram Reel Script", icon:"🎬" },
  { day:"THU", label:"Thursday",  defaultPillar:"THOUGHT LEADERSHIP", defaultPlatform:"LinkedIn Post",         icon:"🔥" },
  { day:"FRI", label:"Friday",    defaultPillar:"CASE STUDY",         defaultPlatform:"Instagram Carousel",    icon:"★"  },
  { day:"SAT", label:"Saturday",  defaultPillar:"TIPS & TACTICS",     defaultPlatform:"Story Sequence",        icon:"💡" },
  { day:"SUN", label:"Sunday",    defaultPillar:"CONVERSION",         defaultPlatform:"Email",                 icon:"🎯" },
];
const NEWSLETTER_STARTERS = [
  { label:"Funnel Teardown",   icon:"🔬", text:"Tear down why most high-ticket coaching funnels fail at the offer page and what the fix looks like." },
  { label:"Paid Ads ROI",      icon:"📈", text:"How to diagnose whether your paid traffic problem is actually a conversion problem in disguise." },
  { label:"Email Sequences",   icon:"✉",  text:"The 5-email post-opt-in sequence that turns cold leads into booked calls with benchmarks." },
  { label:"Offer Positioning", icon:"🎯", text:"Why most offers lose before the ad is even clicked and how to fix positioning in 20 minutes." },
  { label:"ROAS vs Revenue",   icon:"💰", text:"ROAS is a vanity metric. Here is the number that actually tells you if your funnel is working." },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const detectPlatform = (text) => {
  const t = text.toLowerCase();
  if (t.includes("linkedin"))                        return "LinkedIn Post";
  if (t.includes("carousel"))                        return "Instagram Carousel";
  if (t.includes("reel")||t.includes("tiktok"))      return "Instagram Reel Script";
  if (t.includes("email"))                           return "Email";
  if (t.includes("stor"))                            return "Story Sequence";
  if (t.includes("thread")||t.includes("twitter"))   return "Twitter/X Thread";
  if (t.includes("youtube")||t.includes("script"))   return "YouTube Script";
  if (t.includes("blog")||t.includes("article"))     return "Blog/SEO Article";
  return null;
};
const detectPillar = (text) => {
  const t = text.toLowerCase();
  if (t.includes("case study")||t.includes("client result")) return "CASE STUDY";
  if (t.includes("tip")||t.includes("tactic")||t.includes("how to")) return "TIPS & TACTICS";
  if (t.includes("ryan")||t.includes("founder")||t.includes("contrarian")) return "THOUGHT LEADERSHIP";
  if (t.includes("funnel lab")||t.includes("breakdown")||t.includes("teardown")) return "FUNNEL LAB";
  if (t.includes("conversion")||t.includes("cta")||t.includes("spots")) return "CONVERSION";
  return null;
};
const callAPI = async (system, messages, maxTokens=1000) => {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method:"POST", headers:{"Content-Type":"application/json"},
    body: JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:maxTokens, system, messages }),
  });
  const data = await res.json();
  return data.content?.[0]?.text || "Error generating content.";
};
const makeDoc = (title, meta, content) => {
  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{font-family:Arial,sans-serif;max-width:800px;margin:40px auto;padding:0 24px;color:#1a1a1a;line-height:1.75}h1{color:#C92027;border-bottom:3px solid #C92027;padding-bottom:10px}pre{background:#f5f5f5;padding:18px;border-left:4px solid #C92027;white-space:pre-wrap;font-family:Arial;font-size:13px}.meta{color:#888;font-size:11px;margin-bottom:24px;font-style:italic}</style></head><body><h1>${title}</h1><p class="meta">${meta}</p><pre>${content.replace(/</g,"&lt;").replace(/>/g,"&gt;")}</pre></body></html>`;
  const blob = new Blob([html],{type:"application/msword"});
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a"); a.href=url; a.download=`${title.replace(/\s+/g,"_")}.doc`; a.click();
  URL.revokeObjectURL(url);
};

// ─── STAR RATING ──────────────────────────────────────────────────────────────
function StarRating({ onRate }) {
  const [rating, setRating] = useState(0);
  const [hover,  setHover]  = useState(0);
  const [saved,  setSaved]  = useState(false);
  const rate = (r) => { setRating(r); setSaved(true); onRate(r); setTimeout(()=>setSaved(false),1500); };
  return (
    <div style={{ display:"flex", alignItems:"center", gap:4 }}>
      <span style={{ fontSize:9, color:"#444", fontFamily:"monospace", letterSpacing:1 }}>RATE:</span>
      {[1,2,3].map(s=>(
        <button key={s} onClick={()=>rate(s)} onMouseEnter={()=>setHover(s)} onMouseLeave={()=>setHover(0)}
          style={{ background:"none", border:"none", cursor:"pointer", fontSize:15, color:(hover||rating)>=s?"#C8A84B":"#2a2a2a", transition:"color 0.1s", padding:"0 1px", lineHeight:1 }}>
          ★
        </button>
      ))}
      {saved && <span style={{ fontSize:9, color:"#2E7D32", fontFamily:"monospace" }}>SAVED</span>}
    </div>
  );
}

// ─── CONTENT FORMATTER ────────────────────────────────────────────────────────
function Fmt({ text, color="#ccc" }) {
  return text.split("\n").map((line,i) => {
    if (/^(SLIDE \d+|HOOK|BODY|CTA|SUBJECT LINE|PREVIEW TEXT|FRAME \d+|TWEET \d+|POST|FIRST COMMENT|CHAPTER|OPENING|CLOSE|LEAD ARTICLE|FUNNEL TIP|SIGN-OFF)/.test(line.trim()))
      return <div key={i} style={{ fontSize:10, fontWeight:800, letterSpacing:2, color:"#C8A84B", fontFamily:"monospace", background:"rgba(200,168,75,0.08)", padding:"3px 8px", borderRadius:3, display:"inline-block", margin:"12px 0 5px", borderLeft:"2px solid #C8A84B" }}>{line.trim()}</div>;
    if (line.startsWith("**")&&line.endsWith("**"))
      return <div key={i} style={{ fontWeight:800, fontSize:13, color:"#C92027", margin:"10px 0 3px", fontFamily:"monospace" }}>{line.replace(/\*\*/g,"")}</div>;
    if (/^#{1,3}\s/.test(line))
      return <div key={i} style={{ fontWeight:800, fontSize:13, color:"#C92027", margin:"10px 0 3px", fontFamily:"monospace" }}>{line.replace(/^#{1,3}\s/,"")}</div>;
    if (/^━+$/.test(line.trim()))
      return <div key={i} style={{ height:1, background:"#1e1e1e", margin:"10px 0" }} />;
    if (line.trim()==="") return <div key={i} style={{ height:8 }} />;
    return <div key={i} style={{ fontSize:13, color, marginBottom:2, lineHeight:1.7 }}>{line}</div>;
  });
}

// ─── CHAT MODE ────────────────────────────────────────────────────────────────
function ChatMode({ phase }) {
  const [messages,    setMessages]    = useState([{ role:"assistant", content:"**OTR CONTENT AGENT v3 — ONLINE.**\n\nAll 5 upgrades active: Ryan Voice · Value-First · History Tracker · Platform Specs · Quality Ratings.\n\nTell me what you need — platform, topic, pillar, phase. More context = sharper output.\n\nTip: Toggle RYAN MODE for Thought Leadership content in Ryan's first-person voice." }]);
  const [input,       setInput]       = useState("");
  const [loading,     setLoading]     = useState(false);
  const [ryanMode,    setRyanMode]    = useState(false);
  const [copyKey,     setCopyKey]     = useState(null);
  const [history,     setHistory]     = useState([]);
  const [prefs,       setPrefs]       = useState({});
  const [showHistory, setShowHistory] = useState(false);
  const bottomRef   = useRef(null);
  const textareaRef = useRef(null);

  useEffect(()=>{ bottomRef.current?.scrollIntoView({ behavior:"smooth" }); },[messages,loading]);

  const send = async (text) => {
    const userText = (text||input).trim();
    if (!userText||loading) return;
    setInput("");
    const platform = detectPlatform(userText);
    const pillar   = detectPillar(userText);
    const phaseCtx = `[Phase ${phase} - ${phase===1?"ESTABLISH":phase===2?"ENGAGE":"CONVERT"}]`;
    const ryanCtx  = ryanMode ? "[RYAN MODE: Write in Ryan Cowell first-person founder voice]" : "";
    const sys      = buildPrompt({ ryanMode, history, prefs, platform });
    const newMsgs  = [...messages, { role:"user", content:userText }];
    setMessages(newMsgs);
    setLoading(true);
    const apiMsgs = newMsgs.map((m,idx)=>({
      role: m.role,
      content: idx===newMsgs.length-1 && m.role==="user" ? `${phaseCtx} ${ryanCtx}\n\n${m.content}` : m.content,
    }));
    try {
      const reply = await callAPI(sys, apiMsgs);
      setMessages([...newMsgs, { role:"assistant", content:reply, platform, pillar, ryanMode }]);
      if (platform||pillar)
        setHistory(h=>[...h, { platform:platform||"General", pillar:pillar||"General", topic:userText.slice(0,60), ts:Date.now() }]);
    } catch { setMessages([...newMsgs, { role:"assistant", content:"Connection error. Please try again." }]); }
    setLoading(false);
  };

  const handleRate = (msg, r) => {
    const key = [msg.platform, msg.pillar, msg.ryanMode?"ryan-voice":"otr-voice"].filter(Boolean).join(" - ");
    setPrefs(p=>{ const n={...p}; if(r>=3) n[key]="high"; else if(r===1) n[key]="low"; else delete n[key]; return n; });
  };

  const highCount = Object.values(prefs).filter(v=>v==="high").length;
  const lowCount  = Object.values(prefs).filter(v=>v==="low").length;

  return (
    <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
      <div style={{ background:PHASE_COLORS[phase], padding:"5px 16px", fontSize:10, fontWeight:800, letterSpacing:2, fontFamily:"monospace", color:"#fff", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <span>{phase===1?"PHASE 1 - ESTABLISH":phase===2?"PHASE 2 - ENGAGE":"PHASE 3 - CONVERT"}</span>
        <div style={{ display:"flex", gap:6 }}>
          <button onClick={()=>setRyanMode(r=>!r)} style={{ background:ryanMode?"rgba(255,255,255,0.25)":"rgba(0,0,0,0.25)", border:`1px solid ${ryanMode?"rgba(255,255,255,0.6)":"rgba(255,255,255,0.25)"}`, borderRadius:4, padding:"3px 10px", color:"#fff", fontSize:9, fontWeight:800, letterSpacing:1, cursor:"pointer", fontFamily:"monospace", transition:"all 0.2s" }}>
            RC {ryanMode?"ON":"OFF"}
          </button>
          <button onClick={()=>setShowHistory(h=>!h)} style={{ background:"rgba(0,0,0,0.25)", border:"1px solid rgba(255,255,255,0.25)", borderRadius:4, padding:"3px 10px", color:"#fff", fontSize:9, fontWeight:800, letterSpacing:1, cursor:"pointer", fontFamily:"monospace" }}>
            HISTORY{history.length?` (${history.length})`:""}
          </button>
          {(highCount+lowCount)>0&&<div style={{ background:"rgba(0,0,0,0.25)", border:"1px solid rgba(255,255,255,0.2)", borderRadius:4, padding:"3px 8px", color:"#fff", fontSize:9, fontFamily:"monospace" }}>★ {highCount}H {lowCount}L</div>}
        </div>
      </div>

      {showHistory&&(
        <div style={{ background:"#080808", borderBottom:"1px solid #1a1a1a", padding:"12px 20px", maxHeight:150, overflowY:"auto", flexShrink:0 }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
            <span style={{ fontSize:10, fontWeight:800, letterSpacing:2, color:"#444", fontFamily:"monospace" }}>CONTENT HISTORY — AGENT AVOIDS THESE ANGLES</span>
            <button onClick={()=>{ setHistory([]); setPrefs({}); }} style={{ background:"transparent", border:"1px solid #2a2a2a", borderRadius:3, padding:"2px 8px", color:"#555", fontSize:9, cursor:"pointer", fontFamily:"monospace" }}>CLEAR ALL</button>
          </div>
          {history.length===0
            ? <div style={{ fontSize:11, color:"#333", fontFamily:"monospace" }}>No history yet.</div>
            : <div style={{ display:"flex", flexWrap:"wrap", gap:5 }}>
                {history.slice().reverse().map((h,i)=>(
                  <div key={i} style={{ background:"#111", border:"1px solid #1e1e1e", borderRadius:4, padding:"3px 8px", fontSize:9, color:"#555", fontFamily:"monospace" }}>
                    <span style={{ color:PILLAR_COLORS[h.pillar]||"#555" }}>{h.pillar}</span> - {h.platform} - <span style={{ color:"#777" }}>"{h.topic.slice(0,35)}"</span>
                  </div>
                ))}
              </div>
          }
        </div>
      )}

      <div style={{ flex:1, overflowY:"auto", padding:"20px" }}>
        {messages.map((msg,idx)=>{
          const isUser = msg.role==="user";
          return (
            <div key={idx} style={{ display:"flex", flexDirection:isUser?"row-reverse":"row", gap:10, marginBottom:18, alignItems:"flex-start" }}>
              <div style={{ width:32, height:32, borderRadius:"50%", flexShrink:0, background:isUser?"#C92027":"#1a1a1a", border:isUser?"none":"2px solid #C92027", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:800, color:"#fff", fontFamily:"monospace" }}>
                {isUser?"YOU":msg.ryanMode?"RC":"OTR"}
              </div>
              <div style={{ maxWidth:"78%", background:isUser?"linear-gradient(135deg,#C92027,#8B0000)":"#111", color:"#fff", borderRadius:isUser?"16px 4px 16px 16px":"4px 16px 16px 16px", padding:"14px 16px", border:isUser?"none":"1px solid #1e1e1e", boxShadow:"0 4px 16px rgba(0,0,0,0.3)" }}>
                <Fmt text={msg.content} color={isUser?"rgba(255,255,255,0.92)":"#ccc"} />
                {!isUser&&msg.platform&&(
                  <div style={{ marginTop:8 }}>
                    <span style={{ fontSize:9, color:"#1565C0", fontFamily:"monospace", padding:"2px 7px", border:"1px solid rgba(21,101,192,0.3)", borderRadius:3 }}>
                      {msg.platform} - {PLATFORM_SPECS[msg.platform]?.chars}
                    </span>
                  </div>
                )}
                {!isUser&&idx>0&&(
                  <div style={{ display:"flex", gap:6, alignItems:"center", marginTop:12, paddingTop:10, borderTop:"1px solid rgba(255,255,255,0.07)", flexWrap:"wrap" }}>
                    <button onClick={()=>{ navigator.clipboard.writeText(msg.content); setCopyKey(idx); setTimeout(()=>setCopyKey(null),2000); }}
                      style={{ background:copyKey===idx?"#2E7D32":"rgba(255,255,255,0.08)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:10, fontWeight:800, letterSpacing:1, padding:"4px 10px", borderRadius:4, cursor:"pointer", fontFamily:"monospace" }}>
                      {copyKey===idx?"COPIED":"COPY"}
                    </button>
                    <button onClick={()=>makeDoc("OTR Content v3", `Phase ${phase}${msg.ryanMode?" - Ryan Mode":""} - ${new Date().toLocaleDateString()}`, msg.content)}
                      style={{ background:"rgba(200,168,75,0.1)", border:"1px solid rgba(200,168,75,0.3)", color:"#C8A84B", fontSize:10, fontWeight:800, letterSpacing:1, padding:"4px 10px", borderRadius:4, cursor:"pointer", fontFamily:"monospace" }}>
                      EXPORT .DOC
                    </button>
                    <StarRating onRate={(r)=>handleRate(msg,r)} />
                    {msg.ryanMode&&<span style={{ fontSize:9, color:"#C92027", fontFamily:"monospace" }}>RC VOICE</span>}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {loading&&(
          <div style={{ display:"flex", gap:10, alignItems:"flex-start", marginBottom:18 }}>
            <div style={{ width:32, height:32, borderRadius:"50%", background:"#1a1a1a", border:"2px solid #C92027", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:800, color:"#C92027", fontFamily:"monospace" }}>{ryanMode?"RC":"OTR"}</div>
            <div style={{ background:"#111", border:"1px solid #1e1e1e", borderRadius:"4px 16px 16px 16px", padding:"14px 18px", display:"flex", gap:5 }}>
              {[0,1,2].map(i=><div key={i} style={{ width:6, height:6, borderRadius:"50%", background:"#C92027", animation:"pulse 1.2s ease-in-out infinite", animationDelay:`${i*0.2}s` }} />)}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div style={{ borderTop:"1px solid #111", background:"#0a0a0a", padding:"14px 20px", flexShrink:0 }}>
        <div style={{ display:"flex", gap:10, alignItems:"flex-end", background:"#111", border:"1px solid #1e1e1e", borderRadius:12, padding:"10px 14px", transition:"border-color 0.2s" }}
          onFocusCapture={e=>e.currentTarget.style.borderColor="#C92027"}
          onBlurCapture={e=>e.currentTarget.style.borderColor="#1e1e1e"}>
          <textarea ref={textareaRef} value={input} onChange={e=>setInput(e.target.value)}
            onKeyDown={e=>{ if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();} }}
            placeholder={`Phase ${phase} - ${ryanMode?"Ryan's voice - ":""}Platform + topic + pillar...`}
            rows={1} style={{ flex:1, background:"transparent", border:"none", outline:"none", color:"#fff", fontSize:13, fontFamily:"Georgia,serif", resize:"none", lineHeight:1.5, maxHeight:120, overflowY:"auto" }}
            onInput={e=>{ e.target.style.height="auto"; e.target.style.height=Math.min(e.target.scrollHeight,120)+"px"; }} />
          <button onClick={()=>send()} disabled={loading||!input.trim()}
            style={{ background:loading||!input.trim()?"#1a1a1a":"#C92027", border:"none", borderRadius:8, width:36, height:36, flexShrink:0, cursor:loading||!input.trim()?"not-allowed":"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, color:"#fff", transition:"all 0.2s", boxShadow:loading||!input.trim()?"none":"0 0 14px rgba(201,32,39,0.4)" }}>
            up
          </button>
        </div>
        <div style={{ marginTop:6, fontSize:10, color:"#2a2a2a", fontFamily:"monospace", textAlign:"center" }}>
          ENTER to send - SHIFT+ENTER new line - Phase {phase} - {ryanMode?"RC Mode":"OTR Voice"} - {history.length} tracked
        </div>
      </div>
    </div>
  );
}

// ─── BATCH MODE ───────────────────────────────────────────────────────────────
function BatchMode({ phase, setPhase }) {
  const [weekNum,    setWeekNum]    = useState(1);
  const [topic,      setTopic]      = useState("");
  const [dayConfigs, setDayConfigs] = useState(WEEK_SCHEDULE.map(d=>({ pillar:d.defaultPillar, platform:d.defaultPlatform, enabled:true })));
  const [results,    setResults]    = useState([]);
  const [progress,   setProgress]   = useState([]);
  const [generating, setGenerating] = useState(false);
  const [activeIdx,  setActiveIdx]  = useState(null);
  const [copyStates, setCopyStates] = useState({});
  const [view,       setView]       = useState("setup");
  const [batchPrefs, setBatchPrefs] = useState({});
  const phaseObj = PHASES.find(p=>p.num===phase);

  const updateDay   = (i,f,v) => setDayConfigs(p=>p.map((d,idx)=>idx===i?{...d,[f]:v}:d));
  const enabledDays = dayConfigs.filter(d=>d.enabled).length;

  const generateWeek = async () => {
    const enabled = dayConfigs.map((d,i)=>({...d,...WEEK_SCHEDULE[i],index:i})).filter(d=>d.enabled);
    if (!enabled.length) return;
    setGenerating(true); setResults([]); setProgress(enabled.map(d=>({day:d.day,status:"queued"}))); setView("results"); setActiveIdx(null);
    const topicLine = topic.trim()?`Weekly theme: "${topic.trim()}"` : "";
    const highRated = Object.entries(batchPrefs).filter(([,v])=>v==="high").map(([k])=>k);
    const prefNote  = highRated.length ? `User rated these styles highly: ${highRated.join(", ")}.` : "";

    const promises = enabled.map(async (dc,i)=>{
      setProgress(prev=>prev.map((p,pi)=>pi===i?{...p,status:"generating"}:p));
      const isRyan = dc.pillar==="THOUGHT LEADERSHIP";
      const sys    = buildPrompt({ ryanMode:isRyan, platform:dc.platform });
      const prompt = `Generate a complete ready-to-publish content piece for OTR Agency.\n\nDay: ${dc.label} (Week ${weekNum})\nPhase: Phase ${phase} - ${phaseObj.label} (${phaseObj.desc})\nPillar: ${dc.pillar}\nPlatform: ${dc.platform}\n${topicLine}\n${prefNote}\n${isRyan?"[Write in Ryan Cowell first-person voice - THOUGHT LEADERSHIP]":""}\n\nValue-first. Full piece. Copy-paste ready. Phase-appropriate CTA.`;
      try {
        const content = await callAPI(sys, [{role:"user",content:prompt}]);
        setProgress(prev=>prev.map((p,pi)=>pi===i?{...p,status:"done"}:p));
        return {...dc, content, status:"done", isRyan};
      } catch {
        setProgress(prev=>prev.map((p,pi)=>pi===i?{...p,status:"error"}:p));
        return {...dc, content:"Failed to generate. Try regenerating.", status:"error", isRyan:false};
      }
    });
    const all = await Promise.all(promises);
    setResults(all); setActiveIdx(0); setGenerating(false);
  };

  const regenerate = async (result, idx) => {
    setResults(prev=>prev.map((r,ri)=>ri===idx?{...r,status:"regenerating"}:r));
    const sys    = buildPrompt({ ryanMode:result.isRyan, platform:result.platform });
    const prompt = `Write a DIFFERENT variation for OTR Agency.\nDay: ${result.label} - Week ${weekNum} - Phase ${phase} - Pillar: ${result.pillar} - Platform: ${result.platform}\nMore provocative. Stronger hook. Different angle. Full piece, copy-paste ready.`;
    try {
      const content = await callAPI(sys, [{role:"user",content:prompt}]);
      setResults(prev=>prev.map((r,ri)=>ri===idx?{...r,content,status:"done"}:r));
    } catch { setResults(prev=>prev.map((r,ri)=>ri===idx?{...r,status:"done"}:r)); }
  };

  const handleBatchRate = (result, r) => {
    const key = `${result.platform} - ${result.pillar}`;
    setBatchPrefs(p=>{ const n={...p}; if(r>=3) n[key]="high"; else if(r===1) n[key]="low"; else delete n[key]; return n; });
  };

  const copyResult = (content, key) => {
    navigator.clipboard.writeText(content);
    setCopyStates(p=>({...p,[key]:true}));
    setTimeout(()=>setCopyStates(p=>({...p,[key]:false})),2000);
  };

  const exportAll = () => {
    const body = results.map(r=>`${"-".repeat(40)}\n${r.label.toUpperCase()} - ${r.pillar}\nPlatform: ${r.platform} - Phase ${phase}${r.isRyan?" - Ryan Voice":""}\n${"-".repeat(40)}\n\n${r.content}`).join("\n\n\n");
    makeDoc(`OTR Week ${weekNum} Content Pack`, `Phase ${phase}: ${phaseObj.label} - ${results.length} pieces - ${new Date().toLocaleDateString()}`, body);
  };

  const activeRes = results[activeIdx];

  return (
    <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
      <div style={{ display:"flex", borderBottom:"1px solid #111", background:"#080808", flexShrink:0 }}>
        {["setup","results"].map(v=>(
          <button key={v} onClick={()=>setView(v)} style={{ flex:1, background:view===v?"#111":"transparent", border:"none", borderBottom:view===v?"2px solid #C92027":"2px solid transparent", color:view===v?"#fff":"#444", fontSize:10, fontWeight:800, letterSpacing:1.5, padding:"10px", cursor:"pointer", fontFamily:"monospace", transition:"all 0.15s" }}>
            {v.toUpperCase()}
            {v==="results"&&results.length>0&&<span style={{ marginLeft:6, background:"#C92027", color:"#fff", borderRadius:10, padding:"1px 6px", fontSize:9 }}>{results.length}</span>}
          </button>
        ))}
      </div>

      {view==="setup"&&(
        <div style={{ flex:1, overflowY:"auto", padding:"20px" }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:20 }}>
            <div>
              <div style={{ fontSize:10, fontWeight:800, letterSpacing:2, color:"#333", fontFamily:"monospace", marginBottom:8 }}>PHASE</div>
              {PHASES.map(p=>(
                <button key={p.num} onClick={()=>setPhase(p.num)} style={{ width:"100%", background:phase===p.num?p.color:"#0f0f0f", border:`1px solid ${phase===p.num?p.color:"#1e1e1e"}`, borderRadius:8, padding:"10px 12px", cursor:"pointer", textAlign:"left", marginBottom:6, transition:"all 0.15s" }}>
                  <div style={{ fontSize:11, fontWeight:800, color:phase===p.num?"#fff":"#444", fontFamily:"monospace" }}>P{p.num} - {p.label}</div>
                  <div style={{ fontSize:10, color:phase===p.num?"rgba(255,255,255,0.6)":"#2a2a2a", marginTop:2 }}>{p.desc}</div>
                </button>
              ))}
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
              <div>
                <div style={{ fontSize:10, fontWeight:800, letterSpacing:2, color:"#333", fontFamily:"monospace", marginBottom:8 }}>WEEK</div>
                <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
                  {Array.from({length:13},(_,i)=>i+1).map(w=>(
                    <button key={w} onClick={()=>setWeekNum(w)} style={{ width:33, height:33, background:weekNum===w?"#C92027":"#0f0f0f", border:`1px solid ${weekNum===w?"#C92027":"#1e1e1e"}`, borderRadius:5, color:weekNum===w?"#fff":"#444", fontSize:11, fontWeight:800, cursor:"pointer", fontFamily:"monospace", transition:"all 0.15s" }}>{w}</button>
                  ))}
                </div>
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:10, fontWeight:800, letterSpacing:2, color:"#333", fontFamily:"monospace", marginBottom:6 }}>WEEKLY THEME (OPTIONAL)</div>
                <textarea value={topic} onChange={e=>setTopic(e.target.value)} placeholder="e.g. high-ticket coaching funnels, Q4 push..." rows={4}
                  style={{ width:"100%", background:"#0f0f0f", border:"1px solid #1e1e1e", borderRadius:8, color:"#ccc", fontSize:13, fontFamily:"Georgia,serif", padding:"10px 12px", resize:"none", outline:"none", boxSizing:"border-box" }} />
                <div style={{ fontSize:9, color:"#2a2a2a", fontFamily:"monospace", marginTop:4 }}>Thought Leadership days auto-use Ryan's voice.</div>
              </div>
            </div>
          </div>

          <div style={{ marginBottom:16 }}>
            <div style={{ fontSize:10, fontWeight:800, letterSpacing:2, color:"#333", fontFamily:"monospace", marginBottom:10 }}>CONFIGURE DAYS</div>
            {WEEK_SCHEDULE.map((day,i)=>{
              const cfg=dayConfigs[i];
              return (
                <div key={day.day} style={{ background:cfg.enabled?"#0f0f0f":"#080808", border:`1px solid ${cfg.enabled?"#1e1e1e":"#111"}`, borderRadius:8, padding:"9px 12px", display:"grid", gridTemplateColumns:"36px 68px 1fr 1fr 30px", gap:8, alignItems:"center", opacity:cfg.enabled?1:0.35, marginBottom:6, transition:"all 0.2s" }}>
                  <div style={{ fontSize:15, textAlign:"center" }}>{day.icon}</div>
                  <div>
                    <div style={{ fontSize:10, fontWeight:800, color:"#fff", fontFamily:"monospace" }}>{day.day}</div>
                    <div style={{ fontSize:9, color:"#333" }}>{day.label}</div>
                  </div>
                  <select value={cfg.pillar} onChange={e=>updateDay(i,"pillar",e.target.value)} disabled={!cfg.enabled}
                    style={{ background:"#080808", border:"1px solid #1e1e1e", borderRadius:4, color:PILLAR_COLORS[cfg.pillar]||"#ccc", fontSize:10, fontWeight:700, padding:"5px 6px", fontFamily:"monospace", outline:"none" }}>
                    {PILLARS.map(p=><option key={p} value={p} style={{color:"#fff"}}>{p}</option>)}
                  </select>
                  <select value={cfg.platform} onChange={e=>updateDay(i,"platform",e.target.value)} disabled={!cfg.enabled}
                    style={{ background:"#080808", border:"1px solid #1e1e1e", borderRadius:4, color:"#888", fontSize:10, padding:"5px 6px", fontFamily:"monospace", outline:"none" }}>
                    {PLATFORMS.map(p=><option key={p} value={p}>{p}</option>)}
                  </select>
                  <button onClick={()=>updateDay(i,"enabled",!cfg.enabled)} style={{ width:28, height:28, borderRadius:4, border:`1px solid ${cfg.enabled?"#C92027":"#1e1e1e"}`, background:cfg.enabled?"rgba(201,32,39,0.12)":"transparent", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, color:cfg.enabled?"#C92027":"#333", transition:"all 0.15s" }}>
                    {cfg.enabled?"✓":"+"}
                  </button>
                </div>
              );
            })}
          </div>

          <button onClick={generateWeek} disabled={generating||enabledDays===0}
            style={{ width:"100%", background:generating?"#111":"linear-gradient(135deg,#C92027,#8B0000)", border:"none", borderRadius:10, padding:"15px", color:generating?"#444":"#fff", fontSize:12, fontWeight:800, letterSpacing:2, fontFamily:"monospace", cursor:generating||enabledDays===0?"not-allowed":"pointer", boxShadow:generating?"none":"0 0 24px rgba(201,32,39,0.3)", transition:"all 0.2s" }}>
            {generating?"GENERATING...":`GENERATE WEEK ${weekNum} - ${enabledDays} PIECES`}
          </button>
        </div>
      )}

      {view==="results"&&(
        <div style={{ flex:1, display:"grid", gridTemplateColumns:"190px 1fr", overflow:"hidden" }}>
          <div style={{ background:"#080808", borderRight:"1px solid #111", overflowY:"auto", padding:"10px 8px" }}>
            <div style={{ fontSize:9, fontWeight:800, letterSpacing:2, color:"#2a2a2a", fontFamily:"monospace", marginBottom:8, padding:"0 4px" }}>WK {weekNum} - P{phase}</div>
            {generating&&progress.map((p,i)=>(
              <div key={i} style={{ padding:"7px 8px", borderRadius:5, marginBottom:4, background:"#0f0f0f", border:"1px solid #111", display:"flex", alignItems:"center", gap:7 }}>
                <div style={{ width:6, height:6, borderRadius:"50%", background:p.status==="done"?"#2E7D32":p.status==="generating"?"#C92027":"#222", animation:p.status==="generating"?"blink 1s infinite":"none" }} />
                <div>
                  <div style={{ fontSize:10, fontWeight:800, color:"#aaa", fontFamily:"monospace" }}>{p.day}</div>
                  <div style={{ fontSize:8, color:"#333", fontFamily:"monospace" }}>{p.status.toUpperCase()}</div>
                </div>
              </div>
            ))}
            {results.map((r,i)=>(
              <button key={i} onClick={()=>setActiveIdx(i)} style={{ width:"100%", textAlign:"left", padding:"8px", borderRadius:5, marginBottom:4, background:activeIdx===i?"#1a1a1a":"transparent", border:`1px solid ${activeIdx===i?"#C92027":"transparent"}`, cursor:"pointer", transition:"all 0.15s" }}>
                <div style={{ display:"flex", alignItems:"center", gap:5 }}>
                  <span style={{ fontSize:13 }}>{WEEK_SCHEDULE[r.index]?.icon}</span>
                  <div>
                    <div style={{ fontSize:10, fontWeight:800, color:activeIdx===i?"#fff":"#666", fontFamily:"monospace" }}>{r.day}</div>
                    <div style={{ fontSize:8, color:PILLAR_COLORS[r.pillar]||"#333", fontFamily:"monospace", marginTop:1 }}>{r.pillar}</div>
                    {r.isRyan&&<div style={{ fontSize:8, color:"#C92027", fontFamily:"monospace" }}>RC VOICE</div>}
                  </div>
                </div>
              </button>
            ))}
            {results.length>0&&!generating&&(
              <div style={{ marginTop:8, paddingTop:8, borderTop:"1px solid #111" }}>
                <button onClick={exportAll} style={{ width:"100%", background:"rgba(200,168,75,0.06)", border:"1px solid rgba(200,168,75,0.2)", borderRadius:5, padding:"8px", color:"#C8A84B", fontSize:9, fontWeight:800, letterSpacing:1, cursor:"pointer", fontFamily:"monospace" }}>EXPORT ALL .DOC</button>
              </div>
            )}
          </div>

          <div style={{ overflowY:"auto", padding:"20px 24px" }}>
            {generating&&!activeRes&&(
              <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"100%", gap:14 }}>
                <div style={{ fontSize:24 }}>⚡</div>
                <div style={{ fontSize:11, fontWeight:800, letterSpacing:2, fontFamily:"monospace", color:"#C92027" }}>GENERATING WEEK {weekNum}</div>
                <div style={{ fontSize:10, color:"#333", fontFamily:"monospace" }}>{progress.filter(p=>p.status==="done").length} of {progress.length} complete</div>
                <div style={{ width:160, height:2, background:"#111", borderRadius:2, overflow:"hidden" }}>
                  <div style={{ height:"100%", background:"#C92027", transition:"width 0.5s", width:`${(progress.filter(p=>p.status==="done").length/progress.length)*100}%` }} />
                </div>
              </div>
            )}
            {activeRes&&(
              <div>
                <div style={{ marginBottom:16 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
                    <span style={{ fontSize:20 }}>{WEEK_SCHEDULE[activeRes.index]?.icon}</span>
                    <div>
                      <div style={{ fontSize:15, fontWeight:800, fontFamily:"monospace", color:"#fff" }}>{activeRes.label}</div>
                      <div style={{ display:"flex", gap:5, marginTop:4, flexWrap:"wrap" }}>
                        <span style={{ fontSize:9, fontWeight:800, color:"#fff", background:PILLAR_COLORS[activeRes.pillar], padding:"2px 7px", borderRadius:3, fontFamily:"monospace" }}>{activeRes.pillar}</span>
                        <span style={{ fontSize:9, color:"#555", padding:"2px 7px", border:"1px solid #222", borderRadius:3, fontFamily:"monospace" }}>{activeRes.platform}</span>
                        <span style={{ fontSize:9, color:phaseObj.color, padding:"2px 7px", border:`1px solid ${phaseObj.color}`, borderRadius:3, fontFamily:"monospace" }}>P{phase}</span>
                        {activeRes.isRyan&&<span style={{ fontSize:9, color:"#C92027", padding:"2px 7px", border:"1px solid rgba(201,32,39,0.4)", borderRadius:3, fontFamily:"monospace" }}>RC VOICE</span>}
                        <span style={{ fontSize:9, color:"#2E7D32", padding:"2px 7px", border:"1px solid rgba(46,125,50,0.4)", borderRadius:3, fontFamily:"monospace" }}>VALUE-FIRST</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ height:1, background:"linear-gradient(to right,#C92027,transparent)" }} />
                </div>
                {activeRes.status==="regenerating"
                  ? <div style={{ color:"#C92027", fontFamily:"monospace", fontSize:11, display:"flex", gap:8, alignItems:"center" }}><span style={{ animation:"spin 1s linear infinite", display:"inline-block" }}>R</span> Regenerating...</div>
                  : <div style={{ background:"#0a0a0a", border:"1px solid #111", borderRadius:10, padding:"18px 20px" }}><Fmt text={activeRes.content} /></div>
                }
                <div style={{ display:"flex", gap:7, marginTop:12, flexWrap:"wrap", alignItems:"center" }}>
                  <button onClick={()=>copyResult(activeRes.content,activeIdx)} style={{ background:copyStates[activeIdx]?"#2E7D32":"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:5, padding:"6px 12px", color:"#fff", fontSize:10, fontWeight:800, letterSpacing:1, cursor:"pointer", fontFamily:"monospace" }}>
                    {copyStates[activeIdx]?"COPIED":"COPY"}
                  </button>
                  <button onClick={()=>regenerate(activeRes,activeIdx)} disabled={activeRes.status==="regenerating"} style={{ background:"rgba(201,32,39,0.08)", border:"1px solid rgba(201,32,39,0.25)", borderRadius:5, padding:"6px 12px", color:"#C92027", fontSize:10, fontWeight:800, letterSpacing:1, cursor:"pointer", fontFamily:"monospace" }}>REGENERATE</button>
                  <button onClick={()=>makeDoc(`OTR ${activeRes.day} W${weekNum}`, `${activeRes.platform} - ${activeRes.pillar} - Phase ${phase}`, activeRes.content)} style={{ background:"rgba(200,168,75,0.07)", border:"1px solid rgba(200,168,75,0.2)", borderRadius:5, padding:"6px 12px", color:"#C8A84B", fontSize:10, fontWeight:800, letterSpacing:1, cursor:"pointer", fontFamily:"monospace" }}>EXPORT .DOC</button>
                  <StarRating onRate={(r)=>handleBatchRate(activeRes,r)} />
                </div>
                {results.length>1&&(
                  <div style={{ display:"flex", justifyContent:"space-between", marginTop:20, paddingTop:14, borderTop:"1px solid #111" }}>
                    <button onClick={()=>setActiveIdx(Math.max(0,activeIdx-1))} disabled={activeIdx===0} style={{ background:"transparent", border:"1px solid #1e1e1e", borderRadius:5, padding:"5px 12px", color:activeIdx===0?"#222":"#777", fontSize:10, fontFamily:"monospace", cursor:activeIdx===0?"not-allowed":"pointer" }}>PREV</button>
                    <span style={{ fontSize:9, color:"#333", fontFamily:"monospace", alignSelf:"center" }}>{activeIdx+1} / {results.length}</span>
                    <button onClick={()=>setActiveIdx(Math.min(results.length-1,activeIdx+1))} disabled={activeIdx===results.length-1} style={{ background:"transparent", border:"1px solid #1e1e1e", borderRadius:5, padding:"5px 12px", color:activeIdx===results.length-1?"#222":"#777", fontSize:10, fontFamily:"monospace", cursor:activeIdx===results.length-1?"not-allowed":"pointer" }}>NEXT</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── NEWSLETTER MODE ──────────────────────────────────────────────────────────
function NewsletterMode({ phase }) {
  const [brief,       setBrief]       = useState("");
  const [weekNum,     setWeekNum]     = useState(1);
  const [generating,  setGenerating]  = useState(false);
  const [newsletter,  setNewsletter]  = useState(null);
  const [subjects,    setSubjects]    = useState(null);
  const [genSubjects, setGenSubjects] = useState(false);
  const [copied,      setCopied]      = useState(false);
  const phaseObj = PHASES.find(p=>p.num===phase);

  const generate = async () => {
    if (!brief.trim()) return;
    setGenerating(true); setNewsletter(null); setSubjects(null);
    const prompt = `Write a complete OTR Agency weekly newsletter.\n\nBRIEF: ${brief.trim()}\nWeek: ${weekNum}\nPhase: Phase ${phase} - ${phaseObj.label} (${phaseObj.desc})\n\nWrite all sections: SUBJECT LINE, PREVIEW TEXT, LEAD ARTICLE, FUNNEL TIP OF THE WEEK, SIGN-OFF. Value-first, Ryan's voice throughout.`;
    try { setNewsletter(await callAPI(NEWSLETTER_PROMPT, [{role:"user",content:prompt}])); }
    catch { setNewsletter("Connection error. Please try again."); }
    setGenerating(false);
  };

  const generateSubjects = async () => {
    setGenSubjects(true);
    const prompt = `Generate 5 alternative subject lines for an OTR newsletter about: "${brief.trim()}"\n\nFor each write OPTION N then subject line (under 50 chars) then preview text (under 90 chars).\nVariations: curiosity, bold claim, data-led, contrarian Ryan take, direct call-out.\nOTR voice. Sharp. No fluff.`;
    try { setSubjects(await callAPI(NEWSLETTER_PROMPT, [{role:"user",content:prompt}], 500)); }
    catch { setSubjects("Connection error."); }
    setGenSubjects(false);
  };

  const fullContent = subjects ? `${newsletter}\n\n${"=".repeat(40)}\nALTERNATIVE SUBJECT LINES\n${"=".repeat(40)}\n${subjects}` : (newsletter||"");

  return (
    <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
      <div style={{ background:phaseObj.color, padding:"5px 24px", fontSize:10, fontWeight:800, letterSpacing:2, fontFamily:"monospace", color:"#fff", flexShrink:0 }}>
        {phase===1?"PHASE 1 - ESTABLISH - BUILD AWARENESS":phase===2?"PHASE 2 - ENGAGE - SHOW THE RECEIPTS":"PHASE 3 - CONVERT - FILL THE ROSTER"}
      </div>
      <div style={{ flex:1, display:"flex", overflow:"hidden" }}>
        <div style={{ width:290, flexShrink:0, borderRight:"1px solid #111", background:"#080808", padding:"18px 16px", display:"flex", flexDirection:"column", gap:14, overflowY:"auto" }}>
          <div>
            <div style={{ fontSize:10, fontWeight:800, letterSpacing:2, color:"#333", fontFamily:"monospace", marginBottom:8 }}>WEEK</div>
            <div style={{ display:"flex", gap:4, flexWrap:"wrap" }}>
              {Array.from({length:13},(_,i)=>i+1).map(w=>(
                <button key={w} onClick={()=>setWeekNum(w)} style={{ width:31, height:31, background:weekNum===w?"#C92027":"#0f0f0f", border:`1px solid ${weekNum===w?"#C92027":"#1e1e1e"}`, borderRadius:4, color:weekNum===w?"#fff":"#444", fontSize:11, fontWeight:800, cursor:"pointer", fontFamily:"monospace", transition:"all 0.15s" }}>{w}</button>
              ))}
            </div>
          </div>
          <div style={{ flex:1, display:"flex", flexDirection:"column", gap:6 }}>
            <div style={{ fontSize:10, fontWeight:800, letterSpacing:2, color:"#333", fontFamily:"monospace" }}>NEWSLETTER BRIEF</div>
            <textarea value={brief} onChange={e=>setBrief(e.target.value)}
              placeholder="What is this week's topic? The more specific the angle, the sharper the output..."
              style={{ flex:1, minHeight:110, background:"#0f0f0f", border:"1px solid #1e1e1e", borderRadius:8, color:"#ccc", fontSize:13, fontFamily:"Georgia,serif", padding:"10px 12px", resize:"none", outline:"none", lineHeight:1.6 }} />
          </div>
          <div>
            <div style={{ fontSize:9, fontWeight:800, letterSpacing:1.5, color:"#2a2a2a", fontFamily:"monospace", marginBottom:7 }}>QUICK STARTERS</div>
            {NEWSLETTER_STARTERS.map(s=>(
              <button key={s.label} onClick={()=>setBrief(s.text)} style={{ width:"100%", background:"transparent", border:"1px solid #111", borderRadius:6, padding:"7px 10px", cursor:"pointer", textAlign:"left", display:"flex", alignItems:"center", gap:8, marginBottom:5, transition:"all 0.15s" }}
                onMouseEnter={e=>{ e.currentTarget.style.borderColor="#C92027"; e.currentTarget.style.background="rgba(201,32,39,0.05)"; }}
                onMouseLeave={e=>{ e.currentTarget.style.borderColor="#111"; e.currentTarget.style.background="transparent"; }}>
                <span style={{ fontSize:13 }}>{s.icon}</span>
                <span style={{ fontSize:10, color:"#666", fontFamily:"monospace" }}>{s.label}</span>
              </button>
            ))}
          </div>
          <button onClick={generate} disabled={generating||!brief.trim()}
            style={{ background:generating||!brief.trim()?"#0f0f0f":"linear-gradient(135deg,#C92027,#8B0000)", border:`1px solid ${generating||!brief.trim()?"#1e1e1e":"#C92027"}`, borderRadius:8, padding:"13px", color:generating||!brief.trim()?"#333":"#fff", fontSize:11, fontWeight:800, letterSpacing:2, fontFamily:"monospace", cursor:generating||!brief.trim()?"not-allowed":"pointer", boxShadow:generating||!brief.trim()?"none":"0 0 18px rgba(201,32,39,0.25)", transition:"all 0.2s" }}>
            {generating?"WRITING...":"WRITE NEWSLETTER"}
          </button>
        </div>

        <div style={{ flex:1, overflowY:"auto", padding:"22px 26px" }}>
          {!newsletter&&!generating&&(
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"100%", gap:12, opacity:0.3 }}>
              <div style={{ fontSize:34 }}>✍</div>
              <div style={{ fontSize:11, fontWeight:800, letterSpacing:2, fontFamily:"monospace", color:"#555" }}>NEWSLETTER WILL APPEAR HERE</div>
              <div style={{ fontSize:10, color:"#333", fontFamily:"monospace", textAlign:"center", maxWidth:260, lineHeight:1.7 }}>Lead Article and Funnel Tip generated in Ryan Cowell's voice. Value-first every time.</div>
            </div>
          )}
          {generating&&(
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"100%", gap:14 }}>
              <div style={{ fontSize:26 }}>✍</div>
              <div style={{ fontSize:11, fontWeight:800, letterSpacing:2, fontFamily:"monospace", color:"#C92027" }}>WRITING YOUR NEWSLETTER</div>
              <div style={{ display:"flex", gap:5 }}>{[0,1,2].map(i=><div key={i} style={{ width:6, height:6, borderRadius:"50%", background:"#C92027", animation:"pulse 1.2s ease-in-out infinite", animationDelay:`${i*0.2}s` }} />)}</div>
            </div>
          )}
          {newsletter&&!generating&&(
            <div>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:18, paddingBottom:14, borderBottom:"1px solid #111" }}>
                <div>
                  <div style={{ fontSize:14, fontWeight:800, fontFamily:"monospace", color:"#fff" }}>WEEK {weekNum} NEWSLETTER</div>
                  <div style={{ display:"flex", gap:5, marginTop:5, flexWrap:"wrap" }}>
                    <span style={{ fontSize:9, color:phaseObj.color, padding:"2px 7px", border:`1px solid ${phaseObj.color}`, borderRadius:3, fontFamily:"monospace" }}>P{phase}: {phaseObj.label}</span>
                    <span style={{ fontSize:9, color:"#C92027", padding:"2px 7px", border:"1px solid rgba(201,32,39,0.3)", borderRadius:3, fontFamily:"monospace" }}>RC VOICE</span>
                    <span style={{ fontSize:9, color:"#2E7D32", padding:"2px 7px", border:"1px solid rgba(46,125,50,0.3)", borderRadius:3, fontFamily:"monospace" }}>VALUE-FIRST</span>
                  </div>
                </div>
                <div style={{ display:"flex", gap:6 }}>
                  <button onClick={()=>{ navigator.clipboard.writeText(fullContent); setCopied(true); setTimeout(()=>setCopied(false),2000); }}
                    style={{ background:copied?"#2E7D32":"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:5, padding:"7px 12px", color:"#fff", fontSize:10, fontWeight:800, letterSpacing:1, cursor:"pointer", fontFamily:"monospace" }}>
                    {copied?"COPIED":"COPY ALL"}
                  </button>
                  <button onClick={()=>makeDoc(`OTR Newsletter Week ${weekNum}`, `Phase ${phase}: ${phaseObj.label} - ${new Date().toLocaleDateString()} - Brief: ${brief.slice(0,60)}`, fullContent)}
                    style={{ background:"rgba(200,168,75,0.08)", border:"1px solid rgba(200,168,75,0.25)", borderRadius:5, padding:"7px 12px", color:"#C8A84B", fontSize:10, fontWeight:800, letterSpacing:1, cursor:"pointer", fontFamily:"monospace" }}>
                    EXPORT .DOC
                  </button>
                </div>
              </div>
              <div style={{ background:"#0a0a0a", border:"1px solid #111", borderRadius:10, padding:"20px 22px", marginBottom:16 }}>
                <Fmt text={newsletter} />
              </div>
              <div style={{ border:"1px solid #111", borderRadius:10, overflow:"hidden", marginBottom:14 }}>
                <div style={{ background:"#0f0f0f", padding:"11px 16px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                  <div>
                    <div style={{ fontSize:11, fontWeight:800, letterSpacing:1, fontFamily:"monospace", color:"#fff" }}>ALTERNATIVE SUBJECT LINES</div>
                    <div style={{ fontSize:9, color:"#333", fontFamily:"monospace", marginTop:2 }}>5 variations - curiosity, data-led, bold claim, contrarian, direct</div>
                  </div>
                  <button onClick={generateSubjects} disabled={genSubjects}
                    style={{ background:genSubjects?"#111":"rgba(21,101,192,0.12)", border:`1px solid ${genSubjects?"#222":"rgba(21,101,192,0.35)"}`, borderRadius:5, padding:"6px 12px", color:genSubjects?"#333":"#5C9AE6", fontSize:10, fontWeight:800, letterSpacing:1, cursor:genSubjects?"not-allowed":"pointer", fontFamily:"monospace" }}>
                    {genSubjects?"...":"GENERATE"}
                  </button>
                </div>
                {subjects&&(
                  <div style={{ padding:"14px 18px", background:"#080808" }}>
                    {subjects.split("\n").map((line,i)=>{
                      if (/^OPTION \d+/.test(line.trim())) return <div key={i} style={{ fontSize:9, fontWeight:800, letterSpacing:2, color:"#1565C0", fontFamily:"monospace", marginTop:12, marginBottom:3 }}>{line.trim()}</div>;
                      if (line.trim()==="") return <div key={i} style={{ height:3 }} />;
                      return <div key={i} style={{ fontSize:13, color:"#bbb", lineHeight:1.65 }}>{line}</div>;
                    })}
                  </div>
                )}
              </div>
              <div style={{ display:"flex", justifyContent:"center" }}>
                <button onClick={generate} style={{ background:"transparent", border:"1px solid #1e1e1e", borderRadius:5, padding:"7px 18px", color:"#444", fontSize:10, fontWeight:800, letterSpacing:1, cursor:"pointer", fontFamily:"monospace", transition:"all 0.15s" }}
                  onMouseEnter={e=>{ e.currentTarget.style.borderColor="#C92027"; e.currentTarget.style.color="#C92027"; }}
                  onMouseLeave={e=>{ e.currentTarget.style.borderColor="#1e1e1e"; e.currentTarget.style.color="#444"; }}>
                  REGENERATE
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function OTRContentAgent() {
  const [mode,  setMode]  = useState("chat");
  const [phase, setPhase] = useState(1);
  return (
    <div style={{ height:"100vh", background:"#070707", display:"flex", flexDirection:"column", fontFamily:"Georgia,serif", color:"#fff" }}>
      <div style={{ background:"linear-gradient(135deg,#0d0d0d,#1a0303)", borderBottom:"2px solid #C92027", padding:"12px 20px", display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ width:38, height:38, background:"#C92027", borderRadius:6, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:900, fontSize:13, fontFamily:"monospace", letterSpacing:-1, boxShadow:"0 0 16px rgba(201,32,39,0.5)" }}>OTR</div>
          <div>
            <div style={{ fontSize:13, fontWeight:800, letterSpacing:2, fontFamily:"monospace" }}>
              CONTENT AGENT <span style={{ fontSize:9, color:"#C92027", background:"rgba(201,32,39,0.15)", padding:"1px 5px", borderRadius:3 }}>v3</span>
            </div>
            <div style={{ fontSize:9, color:"#333", letterSpacing:1, fontFamily:"monospace" }}>RYAN VOICE - VALUE-FIRST - HISTORY - RATINGS - PLATFORM SPECS</div>
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ display:"flex", background:"#0f0f0f", borderRadius:8, border:"1px solid #1e1e1e", overflow:"hidden" }}>
            {[{id:"chat",label:"CHAT"},{id:"batch",label:"BATCH"},{id:"newsletter",label:"NEWSLETTER"}].map(m=>(
              <button key={m.id} onClick={()=>setMode(m.id)} style={{ background:mode===m.id?"#C92027":"transparent", border:"none", color:mode===m.id?"#fff":"#444", fontSize:10, fontWeight:800, letterSpacing:1, padding:"7px 13px", cursor:"pointer", fontFamily:"monospace", transition:"all 0.2s" }}>
                {m.label}
              </button>
            ))}
          </div>
          {mode!=="newsletter"&&(
            <div style={{ display:"flex", gap:5, alignItems:"center" }}>
              <span style={{ fontSize:9, color:"#333", fontFamily:"monospace", letterSpacing:1 }}>PHASE:</span>
              {[1,2,3].map(p=>(
                <button key={p} onClick={()=>setPhase(p)} style={{ background:phase===p?PHASE_COLORS[p]:"transparent", border:`1px solid ${phase===p?PHASE_COLORS[p]:"#2a2a2a"}`, color:phase===p?"#fff":"#444", fontSize:10, fontWeight:800, letterSpacing:1, padding:"4px 9px", borderRadius:4, cursor:"pointer", fontFamily:"monospace", transition:"all 0.2s" }}>P{p}</button>
              ))}
            </div>
          )}
        </div>
      </div>
      {mode==="chat"       && <ChatMode       phase={phase} />}
      {mode==="batch"      && <BatchMode      phase={phase} setPhase={setPhase} />}
      {mode==="newsletter" && <NewsletterMode phase={phase} />}
      <style>{`
        @keyframes pulse { 0%,100%{opacity:0.3;transform:scale(0.8)} 50%{opacity:1;transform:scale(1)} }
        @keyframes blink  { 0%,100%{opacity:0.4} 50%{opacity:1} }
        @keyframes spin   { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        select option { background:#111; color:#fff; }
        ::-webkit-scrollbar { width:4px; height:4px; }
        ::-webkit-scrollbar-track { background:#070707; }
        ::-webkit-scrollbar-thumb { background:#1e1e1e; border-radius:2px; }
        ::-webkit-scrollbar-thumb:hover { background:#C92027; }
      `}</style>
    </div>
  );
}
