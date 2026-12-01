"use client";

import { ArrowLeft01Icon, PlayIcon, Search01Icon } from "@hugeicons/core-free-icons";
import type { CSSProperties, ReactNode } from "react";
import { RESEARCH, TRACK } from "../content/copy";
import { D, EASE, MONO } from "../theme";
import { Show } from "../kit/Show";
import { Icon, SlideTitle } from "../kit/ui";
import { AskBubble, TrackBody } from "../kit/Sim";
import { stepper, type SlideProps, type StepDef } from "../types";

export const steps: StepDef[] = [
  { key: "title", label: "البحث والتغذية البصرية: كيف أبحث بالذكاء الاصطناعي؟" },
  { key: "u1", label: "المنافسين والمراجع (بحث)" },
  { key: "u2", label: "المصطلح البصري (تغذية بصرية)" },
  { key: "u3", label: "مكوّن محدد (تغذية بصرية)" },
  { key: "u4", label: "شروحات يوتيوب (بحث)" },
];
const KEYS = ["u1", "u2", "u3", "u4"] as const;

/** a 2×2 grid, read right to left then top to bottom; every slot is reserved, so nothing shifts as cards arrive */
const GRID = { left: 110, top: 214, w: 1700, rowH: 384, gap: 28 };
const TAG_COLOR = { research: D.sky, visual: D.sage } as const;
/** when each part of a card's example appears, after the card itself (ms) */
const AT = { ask: 350, arrow: 800, result: 1050, stagger: 160 };

/**
 * Research and visual inspiration, one section (owner, 2026-12-01). Four independent uses from the owner's own work,
 * one per click; each card says which half of the section it belongs to (its tag), what the use is, and shows a
 * small example: your request in the human blue, what the agent brings back framed in the agent's orange.
 * The examples are shapes only: no real companies, videos or libraries.
 */
export default function S18Research({ step }: SlideProps) {
  const s = stepper(steps, step);

  return (
    <div className="absolute inset-0">
      <SlideTitle sub={RESEARCH.sub}>{TRACK.research}</SlideTitle>
      <TrackBody>
        <ol
          dir="rtl"
          className="absolute m-0 grid list-none grid-cols-2 p-0"
          style={{ left: GRID.left, top: GRID.top, width: GRID.w, gap: GRID.gap, gridAutoRows: GRID.rowH }}
        >
          {RESEARCH.uses.map((u, i) => {
            const on = s.at(KEYS[i]);
            const now = s.is(KEYS[i]);
            return (
              <Show
                as="li"
                key={u.title}
                on={on}
                from="up"
                className="flex flex-col rounded-[28px] px-[34px] py-[28px]"
                style={{ background: D.panel, border: `2px solid ${now ? D.agent : D.line}`, boxShadow: now ? `0 0 46px ${D.agent}26` : "none", transition: "border-color .5s ease, box-shadow .5s ease" }}
              >
                <div className="flex items-center gap-[18px]">
                  <span className="text-[26px] font-black tabular-nums" style={{ color: D.faint, fontFamily: MONO }}>
                    0{i + 1}
                  </span>
                  <h3 className="m-0 flex-1 text-[40px] font-black leading-[1.2]" style={{ color: D.paper }}>
                    {u.title}
                  </h3>
                  <span
                    className="rounded-full px-[18px] py-[7px] text-[22px] font-bold leading-none"
                    style={{ color: TAG_COLOR[u.tag], border: `1.5px solid ${TAG_COLOR[u.tag]}88` }}
                  >
                    {RESEARCH.tags[u.tag]}
                  </span>
                </div>
                <p className="m-0 mt-[14px] text-[25px] font-medium leading-[1.5]" style={{ color: D.mist }}>
                  {u.line}
                </p>
                <div className="mt-auto flex items-center gap-[18px]">
                  <Example i={i} on={on} />
                </div>
              </Show>
            );
          })}
        </ol>
      </TrackBody>
    </div>
  );
}

/** request → agent's results, right to left */
function Example({ i, on }: { i: number; on: boolean }) {
  const u = RESEARCH.uses[i];
  const results = (children: ReactNode[]) =>
    children.map((c, k) => (
      <Show key={k} on={on} from="up" delay={AT.result + k * AT.stagger}>
        {c}
      </Show>
    ));
  const arrow = (
    <Show on={on} from="fade" delay={AT.arrow}>
      <Icon icon={ArrowLeft01Icon} size={34} color={D.agent} stroke={2.2} />
    </Show>
  );

  if (i === 1) {
    const v = RESEARCH.uses[1];
    return (
      <>
        <Show on={on} from="up" delay={AT.ask}>
          <GlassReference />
        </Show>
        {arrow}
        <div className="flex flex-col items-start gap-[10px]">
          <Show on={on} from="pop" delay={AT.result}>
            <span dir="ltr" className="inline-block rounded-[12px] px-[16px] py-[8px] text-[24px] font-black leading-none" style={{ background: D.agent, color: D.agentInk, fontFamily: MONO }}>
              {v.term}
            </span>
          </Show>
          <div dir="ltr" className="flex flex-wrap gap-[8px]">
            {v.keywords.map((k, n) => (
              <Show key={k} on={on} from="up" delay={AT.result + 300 + n * AT.stagger}>
                <span className="flex items-center gap-[6px] rounded-full px-[12px] py-[6px] text-[17px] font-bold leading-none" style={{ color: D.mist, border: `1.5px solid ${D.lineStrong}`, fontFamily: MONO }}>
                  <Icon icon={Search01Icon} size={16} color={D.dim} />
                  {k}
                </span>
              </Show>
            ))}
          </div>
        </div>
      </>
    );
  }

  const ask = "ask" in u ? u.ask : "";
  const latinAsk = i === 2;
  return (
    <>
      <AskBubble on={on} size={22} text={<span dir={latinAsk ? "ltr" : "rtl"} style={latinAsk ? { fontFamily: MONO } : undefined}>{ask}</span>} style={{ maxWidth: 260, transitionDelay: on ? `${AT.ask}ms` : "0ms" }} />
      {arrow}
      <div className="flex gap-[12px]">
        {i === 0 && results([0, 1, 2].map((k) => <CaseStudy key={k} k={k} />))}
        {i === 2 && results([0, 1, 2].map((k) => <PricingCard key={k} k={k} />))}
        {i === 3 && results([0, 1, 2].map((k) => <Video key={k} k={k} />))}
      </div>
    </>
  );
}

/** a project-page thumbnail: a cover image block and the label */
function CaseStudy({ k }: { k: number }) {
  const covers = [`linear-gradient(135deg, ${D.sky}, ${D.cobalt})`, `linear-gradient(135deg, ${D.sage}, #5a6f73)`, `linear-gradient(135deg, ${D.paper}, ${D.sky})`];
  return (
    <div className="flex w-[124px] flex-col overflow-hidden rounded-[14px]" style={{ background: D.panel3, border: `1.5px solid ${D.agent}77` }}>
      <span className="h-[64px]" style={{ background: covers[k] }} />
      <span className="flex flex-col gap-[6px] px-[10px] py-[9px]">
        <span dir="ltr" className="text-[15px] font-bold leading-none" style={{ color: D.mist, fontFamily: MONO }}>
          {RESEARCH.uses[0].result}
        </span>
        <span className="h-[6px] w-[70%] rounded-full" style={{ background: D.lineStrong }} />
      </span>
    </div>
  );
}

/** a reference image with a frosted-glass card on a colourful ground: the thing whose name we don't know */
function GlassReference() {
  return (
    <div className="relative h-[118px] w-[164px] overflow-hidden rounded-[16px]" style={{ background: `radial-gradient(circle at 25% 30%, ${D.agent}, transparent 55%), radial-gradient(circle at 80% 75%, ${D.azure}, transparent 55%), ${D.cobalt}` }}>
      <span
        className="absolute inset-x-[22px] inset-y-[24px] rounded-[14px]"
        style={{ background: "rgba(255,255,255,.18)", border: "1.5px solid rgba(255,255,255,.45)", backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" }}
      />
      <span className="absolute bottom-[34px] right-[36px] h-[7px] w-[60px] rounded-full" style={{ background: "rgba(255,255,255,.8)" }} />
      <span className="absolute bottom-[50px] right-[36px] h-[7px] w-[40px] rounded-full" style={{ background: "rgba(255,255,255,.55)" }} />
    </div>
  );
}

/** three pricing-card variations, each in its own style */
function PricingCard({ k }: { k: number }) {
  const look: { bg: string; line: string; bar: string; button: string; border: string }[] = [
    { bg: D.paper, line: "#c6d3e6", bar: D.ink, button: D.cobalt, border: "transparent" },
    { bg: D.panel3, line: D.lineStrong, bar: D.paper, button: D.agent, border: D.agent },
    { bg: D.panel2, line: D.line, bar: D.sky, button: "transparent", border: D.sky },
  ];
  const l = look[k];
  const bar = (w: string, h: number, c: string, extra?: CSSProperties) => <span className="block rounded-full" style={{ width: w, height: h, background: c, ...extra }} />;
  return (
    <div className="flex h-[132px] w-[108px] flex-col gap-[8px] rounded-[14px] p-[12px]" style={{ background: l.bg, border: `1.5px solid ${l.border}` }}>
      {bar("50%", 6, l.line)}
      {bar("70%", 14, l.bar)}
      {[80, 64, 72].map((w) => (
        <span key={w}>{bar(`${w}%`, 5, l.line)}</span>
      ))}
      <span className="mt-auto block h-[18px] rounded-[6px]" style={{ background: l.button, border: l.button === "transparent" ? `1.5px solid ${l.border}` : "none" }} />
    </div>
  );
}

/** a video result: a 16:9 thumbnail with a play mark, and two lines for its title */
function Video({ k }: { k: number }) {
  const grounds = [`linear-gradient(135deg, #2a3a4c, ${D.ink})`, `linear-gradient(135deg, ${D.agentDeep}, ${D.ink})`, `linear-gradient(135deg, #24364a, #0d1622)`];
  return (
    <div className="flex w-[132px] flex-col gap-[8px]">
      <span className="relative flex h-[74px] items-center justify-center overflow-hidden rounded-[12px]" style={{ background: grounds[k], border: `1.5px solid ${D.agent}77` }}>
        <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full" style={{ background: "rgba(255,255,255,.92)" }}>
          <span className="flex" style={{ transform: "translateX(1px)" }}>
            <Icon icon={PlayIcon} size={18} color={D.ink} stroke={2.4} />
          </span>
        </span>
      </span>
      <span className="h-[7px] w-[90%] rounded-full" style={{ background: D.lineStrong }} />
      <span className="h-[7px] w-[60%] rounded-full" style={{ background: D.line }} />
    </div>
  );
}
