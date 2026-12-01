"use client";

import { Image01Icon, SourceCodeIcon } from "@hugeicons/core-free-icons";
import { SpeechBubble } from "@/components/lab/wamda/SpeechBubble";
import { S07 } from "../content/copy";
import { D, EASE, MONO } from "../theme";
import { useBeats } from "../kit/beats";
import { Show } from "../kit/Show";
import { Icon } from "../kit/ui";
import { WamdaActor, bubbleTone, type WamdaAct, type WamdaLook } from "../character/Wamda";
import { stepper, type BgLevel, type SlideProps, type StepDef } from "../types";

export const steps: StepDef[] = [
  { key: "ask", label: "الظل يدخل ويسأل: متى التوليد بالنموذج، ومتى التوليد بالكود؟ (عند الدخول)" },
  { key: "image", label: "الجواب: التوليد بالنماذج" },
  { key: "code", label: "الجواب: التوليد بالكود" },
  { key: "message", label: "الرسالة: الفرق في طريقة الإنتاج ومستوى التحكم" },
  { key: "silhouette", label: "تختفي الإجابات، ويرجع الظل للنص تحت الضوء" },
  { key: "reveal", label: "الكشف: ومضة بالبرتقالي، ثم يسلّم بيده وفقاعة التعريف" },
  { key: "question", label: "كيف بتعلّمه طريقة شغلك؟" },
];

/**
 * The ground follows the stages: dark and still for the silhouette; the orange ASCII field
 * starts with the reveal (its own intro plays from that moment, in orange from its first frame).
 */
export function background(step: number): BgLevel {
  return step >= steps.findIndex((x) => x.key === "reveal") ? "ascii" : "plain";
}

/**
 * The character, centred on the slide. The slide shows no headline (its name stays in the deck's navigation),
 * so no space is kept for one; the question appears under the character at the last stage.
 */
const CHAR = { scale: 7, w: 72 * 7, h: 76 * 7, top: (1080 - 76 * 7) / 2 };
/**
 * While he asks, he stands at the left edge (where the old «مقاطعة» slide had him), his question above, the two answers
 * on the right, the image card first (right) as on slides 04–05. Then he glides to the centre for the reveal.
 */
const SIDE = { left: 130, top: 1080 - CHAR.h - 60 };
const ASK = { left: 360, top: 96, font: 50, maxWidth: 1420 };
const ANSWERS = { left: 680, top: 330, w: 1150, h: 640, gap: 30 };
/** the core message takes the question's place at the top, over the answers */
const MESSAGE = { left: 680, right: 90, top: 92 };
const ANSWER_LOOK = [
  { icon: Image01Icon, color: D.sky, tint: "rgba(165,216,255,.1)" },
  { icon: SourceCodeIcon, color: D.agent, tint: "rgba(255,122,0,.1)" },
];
/** the reveal runs from REVEAL.delay for REVEAL.ms; then he waves (hand only) for two waves, then speaks */
const REVEAL = { delay: 250, ms: 2000 };
const BEAT = { greet: REVEAL.delay + REVEAL.ms + 100, speak: REVEAL.delay + REVEAL.ms + 100 + 2000 };
/** his bubble: above him on the right, the tail at its bottom-left pointing to him; anchored by its bottom */
const BUBBLE = { left: 1090, bottom: 1080 - 330, font: 40, maxWidth: 700 };

// pixels thrown out by the reveal
const BURST = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2 + (i % 2) * 0.2;
  const r = 300 + (i % 3) * 70;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.8, s: 10 + (i % 4) * 5, d: (i % 5) * 0.04 };
});

/** The reveal. From here on, Wamda is orange for the rest of the workshop. */
export default function S07NewHire({ step }: SlideProps) {
  const s = stepper(steps, step);
  const r = useBeats(step, s.idx("reveal"), [BEAT.greet, BEAT.speak]);
  // once revealed he stays orange; switching the look then also keeps the reveal from replaying
  const look: WamdaLook = s.past("reveal") || (s.is("reveal") && r >= 1) ? "orange" : s.at("reveal") ? "reveal" : "silhouette";
  // from the reveal on he stands still (no bob, no walking frames); only his hand moves, and only while greeting
  const act: WamdaAct = !s.at("reveal") ? "idle" : s.is("reveal") && r === 1 ? "greeting" : "standing";
  const speaking = s.past("reveal") || (s.is("reveal") && r >= 2);
  const lit = s.at("reveal");
  const asking = !s.at("silhouette");
  const answered = Math.max(0, step - s.idx("ask"));
  return (
    <div className="absolute inset-0">
      {/* the spotlight on the centre axis: a neutral beam for the stranger, an orange one from the reveal.
          Two layers cross-fade, so no colour in between ever shows. */}
      {[
        { on: s.at("silhouette") && !lit, a: "rgba(242,245,245,.045)", b: "rgba(242,245,245,.08)", floor: "rgba(0,0,0,.55)" },
        { on: lit, a: "rgba(255,122,0,.14)", b: "rgba(255,178,94,.2)", floor: "rgba(255,122,0,.35)" },
      ].map((l, i) => (
        <div key={i} className="absolute inset-0" style={{ opacity: l.on ? 1 : 0, transition: "opacity .9s ease" }} aria-hidden>
          <div
            className="absolute left-1/2 top-0 h-[1080px] w-[900px] -translate-x-1/2"
            style={{ background: `conic-gradient(from 180deg at 50% -10%, transparent 163deg, ${l.a} 173deg, ${l.b} 180deg, ${l.a} 187deg, transparent 197deg)` }}
          />
          <div className="absolute left-1/2 h-[56px] w-[560px] -translate-x-1/2 rounded-[50%]" style={{ top: CHAR.top + CHAR.h - 14, background: `radial-gradient(closest-side, ${l.floor}, transparent)` }} />
        </div>
      ))}

      {/* no visible headline on this slide; kept for screen readers only, it takes no space */}
      <h1 className="sr-only">{S07.headline}</h1>

      {/* the question he opens the slide with, and the two answers, one per click */}
      <Show on={asking && !s.at("message")} from="fade" dur={350} className="absolute" style={{ left: ASK.left, top: ASK.top }}>
        <div style={{ animation: "deck-glitch .4s .1s steps(2) both" }}>
          <SpeechBubble key="ask" text={S07.ask} effect="words" interrupt tone={bubbleTone("silhouette")} tail="end" fontSize={ASK.font} maxWidth={ASK.maxWidth} />
        </div>
      </Show>
      <ul className="absolute m-0 grid list-none grid-cols-2 p-0" style={{ left: ANSWERS.left, top: ANSWERS.top, width: ANSWERS.w, gap: ANSWERS.gap }}>
        {S07.answers.map((a, i) => {
          const l = ANSWER_LOOK[i];
          return (
            <Show
              as="li"
              key={a.name}
              on={asking && answered > i}
              from="up"
              className="flex flex-col gap-[24px] rounded-[28px] px-[36px] py-[32px]"
              style={{ height: ANSWERS.h, background: D.panel, border: `2px solid ${answered === i + 1 && asking ? l.color : D.line}` }}
            >
              <div className="flex items-center gap-[20px]">
                <span className="flex h-[76px] w-[76px] flex-none items-center justify-center rounded-[20px]" style={{ background: l.tint }}>
                  <Icon icon={l.icon} size={46} color={l.color} />
                </span>
                <div className="flex flex-col gap-[6px]">
                  <h3 className="m-0 text-[44px] font-black leading-[1.15]" style={{ color: l.color }}>
                    {a.name}
                  </h3>
                  <span dir="ltr" className="self-start text-[22px] font-bold" style={{ color: D.dim, fontFamily: MONO }}>
                    {a.latin}
                  </span>
                </div>
              </div>
              <ul className="m-0 flex list-none flex-col gap-[14px] p-0">
                {a.points.map((t, k) => (
                  <li
                    key={t}
                    className="flex items-start gap-[14px] text-[29px] font-bold leading-[1.4]"
                    style={{ color: D.mist, opacity: answered > i ? 1 : 0, transition: `opacity .4s ease ${answered > i ? 250 + k * 90 : 0}ms` }}
                  >
                    <span className="mt-[16px] h-[10px] w-[10px] flex-none rounded-full" style={{ background: l.color }} />
                    {t}
                  </li>
                ))}
              </ul>
            </Show>
          );
        })}
      </ul>

      {/* the core message, in the question's place */}
      <Show on={asking && s.at("message")} from="up" className="absolute flex flex-col gap-[14px]" style={{ left: MESSAGE.left, right: MESSAGE.right, top: MESSAGE.top }}>
        <p className="m-0 text-[42px] font-black leading-[1.4]" style={{ color: D.paper }}>
          {S07.message.lead}
        </p>
        <p className="m-0 text-[32px] font-bold leading-[1.4]" style={{ color: D.agentSoft }}>
          {S07.message.rest}
        </p>
      </Show>

      {/* the new hire: at the left edge while he asks, then centred under the light; the same figure throughout */}
      <div
        className="absolute"
        style={{ left: asking ? SIDE.left : 960 - CHAR.w / 2, top: asking ? SIDE.top : CHAR.top, transition: `left .9s ${EASE}, top .9s ${EASE}` }}
      >
        {/* details hidden until the reveal */}
        <div style={{ animation: "deck-slam .55s cubic-bezier(.2,.9,.2,1) both" }}>
          <WamdaActor look={look} act={s.is("ask") ? "questioning" : act} scale={CHAR.scale} revealDelay={REVEAL.delay} revealMs={REVEAL.ms} glow={lit} />
        </div>
        {s.is("reveal") && (
          <div className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden>
            <div className="absolute -left-[250px] -top-[250px] h-[500px] w-[500px] rounded-full" style={{ border: `6px solid ${D.agent}`, animation: "deck-tap 1.4s .9s ease-out both" }} />
            {BURST.map((b, i) => (
              <span
                key={i}
                className="absolute"
                style={{
                  width: b.s,
                  height: b.s,
                  background: i % 3 ? D.agent : D.agentSoft,
                  ["--bx" as string]: `${b.x}px`,
                  ["--by" as string]: `${b.y}px`,
                  animation: `s07-burst 1.3s ${1 + b.d}s cubic-bezier(.2,.8,.2,1) both`,
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* his introduction, once the greeting is done; it stays for the question */}
      <div className="absolute" style={{ left: BUBBLE.left, bottom: BUBBLE.bottom }}>
        {speaking && <SpeechBubble key="greeting" text={S07.greeting} effect="type" tone="orange" tail="end" fontSize={BUBBLE.font} maxWidth={BUBBLE.maxWidth} />}
      </div>

      {/* the question, under the character on the same axis */}
      <div className="absolute inset-x-[110px] flex justify-center" style={{ top: CHAR.top + CHAR.h + 64 }}>
        <Show on={s.at("question")} from="up" delay={150}>
          <p className="m-0 text-[50px] font-bold leading-[1.4]" style={{ color: D.agentSoft }}>
            {S07.question}
          </p>
        </Show>
      </div>
      <style>{`@keyframes s07-burst { 0% { opacity: 0; transform: translate(0,0) scale(.4); } 15% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--bx), var(--by)) scale(1); } }`}</style>
    </div>
  );
}
