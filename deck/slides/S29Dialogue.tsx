"use client";

import { DIALOGUE, TRACK } from "../content/copy";
import { D, EASE } from "../theme";
import { useBeats } from "../kit/beats";
import { Show } from "../kit/Show";
import { SlideTitle } from "../kit/ui";
import { TrackBody } from "../kit/Sim";
import { stepper, type SlideProps, type StepDef } from "../types";
import { asset } from "@/lib/asset";

export const steps: StepDef[] = [
  { key: "r1", label: "سؤال وجواب: ملاحظات المسودة، و«هذا اللي فهمته»" },
  { key: "tips", label: "نصائح عامة: المراجعة، جولة الأسئلة، الأزرار، الموافقة، المسودات" },
];

const COL = { w: 800, gap: 60, y: 262, rowGap: 18 };
const X0 = (1920 - COL.w * 2 - COL.gap) / 2;
const TIPS_Y = 750;

/**
 * The session as a conversation (owner's summary, 2026-11-25; reworked 2026-11-28): each row is one exchange, Claude's
 * question on the right and your direct answer to it on the left, as chat bubbles. Each click adds two rows; inside a
 * row Claude asks first, your answer follows. The general habits come last, apart from the examples, in their own box.
 */
export default function S29Dialogue({ step }: SlideProps) {
  const s = stepper(steps, step);
  const MARKS = [100, 600, 1100, 1600];
  // two rows, one click (owner, 2026-11-30: the timing and «try it» rows were removed with their click)
  const beats = [useBeats(step, s.idx("r1"), MARKS)];
  // bubble k of a click (two rows per click): visible when its click's beat has fired
  const shown = (row: number, you: boolean) => {
    const click = Math.floor(row / 2);
    const k = (row % 2) * 2 + (you ? 1 : 0);
    return beats[click] >= k + 1;
  };

  return (
    <div className="absolute inset-0">
      <SlideTitle sub={DIALOGUE.sub}>{TRACK.motion}</SlideTitle>
      <TrackBody>
        <div dir="rtl" className="absolute" style={{ left: X0, top: COL.y, width: COL.w * 2 + COL.gap }}>
          <div className="mb-[22px] grid" style={{ gridTemplateColumns: `${COL.w}px ${COL.w}px`, columnGap: COL.gap }}>
            <span className="flex items-center gap-[14px] text-[36px] font-black" style={{ color: D.agent }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset("/deck/logos/tools/claude.svg")} alt="" width={40} height={40} draggable={false} />
              {DIALOGUE.claude}
            </span>
            <span className="text-[36px] font-black" style={{ color: D.sky }}>
              {DIALOGUE.you}
            </span>
          </div>
          <div className="grid" style={{ gridTemplateColumns: `${COL.w}px ${COL.w}px`, columnGap: COL.gap, rowGap: COL.rowGap }}>
            {DIALOGUE.rows.map((r, i) => (
              <Row key={r.claude} claude={r.claude} you={r.you} onClaude={shown(i, false)} onYou={shown(i, true)} />
            ))}
          </div>
        </div>

        {/* the general habits, apart from the examples */}
        <Show on={s.at("tips")} from="up" className="absolute rounded-[26px] px-[36px] py-[24px]" style={{ left: X0, top: TIPS_Y, width: COL.w * 2 + COL.gap, background: D.panel, border: `2px solid ${D.lineStrong}` }}>
          <div dir="rtl">
            <span className="mb-[16px] block text-[30px] font-black" style={{ color: D.mist }}>
              {DIALOGUE.tipsTitle}
            </span>
            <ul className="m-0 grid list-none grid-cols-2 gap-x-[48px] gap-y-[12px] p-0">
              {DIALOGUE.tips.map((t) => (
                <li key={t} className="flex items-start gap-[14px] text-[25px] font-bold leading-[1.4]" style={{ color: D.paper }}>
                  <span className="mt-[13px] h-[10px] w-[10px] shrink-0 rounded-full" style={{ background: D.agent }} />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </Show>
      </TrackBody>
    </div>
  );
}

function Row({ claude, you, onClaude, onYou }: { claude: string; you: string; onClaude: boolean; onYou: boolean }) {
  const pop = (on: boolean) => ({ opacity: on ? 1 : 0, transform: on ? "none" : "translateY(14px) scale(.97)", transition: `opacity .4s ease, transform .5s ${EASE}` });
  return (
    <>
      <div className="flex items-center rounded-[24px_24px_8px_24px] px-[26px] py-[16px] text-[28px] font-bold leading-[1.4]" style={{ background: D.panel2, border: `2px solid ${D.agent}66`, color: D.paper, ...pop(onClaude) }}>
        {claude}
      </div>
      <div className="flex items-center self-center justify-self-start rounded-[24px_24px_24px_8px] px-[26px] py-[16px] text-[28px] font-bold leading-[1.4]" style={{ background: D.sky, color: D.ink, ...pop(onYou) }}>
        {you}
      </div>
    </>
  );
}
