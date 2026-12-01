"use client";

/* eslint-disable @next/next/no-img-element */
import { S28, TRACK } from "../content/copy";
import { MEDIA } from "../media/media";
import { D, EASE, MONO } from "../theme";
import { useBeats } from "../kit/beats";
import { Show } from "../kit/Show";
import { CubeIcon, Image01Icon } from "@hugeicons/core-free-icons";
import { SketchLayer, Stroke, sketchArrowHead, sketchLine } from "../kit/Sketch";
import { Icon, PlaceholderTag, SlideTitle, type IconSvgElement } from "../kit/ui";
import { AgentLine, AppWindow, AskBubble, FlowRail, TrackBody, type FlowState } from "../kit/Sim";
import { ProductModel } from "../kit/lazy3d";
import { stepper, type SlideProps, type StepDef } from "../types";
import { asset } from "@/lib/asset";

export const steps: StepDef[] = [
  { key: "ref", label: "شعار Blender وBlender MCP، وملاحظة فيديو الربط" },
  { key: "sheet", label: "Product Sheet الدرون من عدة زوايا" },
  { key: "claude", label: "المرجع ينتقل إلى Claude، ويظهر الاتصال بـBlender MCP" },
  { key: "blender", label: "نافذة Blender: الشكل الأساسي ← التفاصيل ← الخامات ← المجسم النهائي" },
  { key: "final", label: "طلب أنيميشن التفكيك في Claude، ثم الدرون: المراوح تدور وتوقف، يتفكك ويرجع (لوب)" },
];

const RAIL = { x: 160, y: 196, w: 1600 };
/**
 * First click: the tool, in the same block as slide 27's (logo → bold name → smaller note, centred, same sizes and
 * gaps). The path already sits under the title here, so the block is centred in the space under it.
 */
const TOOL = { top: 430, logo: 210, name: 58, note: 28 };
const INTRO = [100, 380, 640]; // logo, name, note
const SHEET = { x: 480, y: 300, w: 960, h: 720 };
const CLAUDE = { x: 1300, y: 300, w: 510, h: 720 };
const SHEET_IN = { x: CLAUDE.x + 30, y: CLAUDE.y + 74, w: 450 };
/** Blender window, then Blender MCP in the gap between it and Claude, so both connector strokes have room */
const BL = { x: 110, y: 300, w: 930, h: 720 };
const NODE = { x: (BL.x + BL.w + CLAUDE.x) / 2, y: 560 };
const VIEW = { x: BL.x + 60, y: BL.y + 104, w: BL.w - 60 - 250, h: BL.h - 104 - 4 }; // the viewport inside Blender
/** the model canvas renders at the final size and is scaled down inside Blender */
const CANVAS = { w: 1100, h: 760 };
/** last click: the model on its own, centred in the space left of Claude's panel */
const FINAL = { x: (BL.x + CLAUDE.x - 30 - CANVAS.w) / 2, y: 280 };
/** Blender's outliner: the base parts first (shown with the base shape), then the details */
const OUTLINER = ["Top_Shell", "Lower_Shell", "Arm_Module_FL", "Arm_Module_FR", "Arm_Module_RL", "Arm_Module_RR", "Brushless_Motor_FL", "Motor_Bell_FL", "Propeller_FL", "Battery_Pack", "Camera_Core", "Lens_Ring"];
const OUTLINER_BASE = 6;

/**
 * From a product sheet to a 3D model: the setup video first; then the drone's Product Sheet (made with an image
 * model); it goes to Claude, which talks to Blender through Blender MCP; a simulated Blender window shows the model
 * taking shape in four illustrative phases; last, the same Claude chat asks for an exploded-view animation, and the
 * drone plays it on its own: propellers spin and stop, it comes apart, holds, reassembles, loops.
 * The drone (owner's pick, 2026-11-30, no brand) was built in Blender through Blender MCP and exported as a GLB only:
 * no Blender render (owner). The phases and the loop are drawn live by ProductModel.
 */
export default function S28Watch3D({ step, dev }: SlideProps) {
  const s = stepper(steps, step);
  const intro = useBeats(step, s.idx("ref"), INTRO);
  const c = useBeats(step, s.idx("claude"), [100, 900, 1600]);
  const p = useBeats(step, s.idx("blender"), [100, 900, 2300, 3700, 5100]);
  const f = useBeats(step, s.idx("final"), [100, 800, 1500, 2600]);
  const phase = s.at("final") ? 4 : s.is("blender") ? Math.max(0, p - 1) : 0;
  const inBlender = s.is("blender");
  const final = s.at("final");
  const now = s.idx("ref") === step ? -1 : Math.min(4, step);
  const state = (i: number): FlowState => (now < 0 ? "todo" : i < now ? "done" : i === now ? "now" : "todo");
  const sheetSmall = s.at("claude");
  const k = SHEET_IN.w / SHEET.w;
  const vScale = Math.min(VIEW.w / CANVAS.w, VIEW.h / CANVAS.h);
  const built = (inBlender && p >= 5) || final;

  return (
    <div className="absolute inset-0">
      <SlideTitle sub={S28.sub}>{TRACK.d3}</SlideTitle>
      <TrackBody>
      <FlowRail items={S28.flow} state={state} x={RAIL.x} y={RAIL.y} w={RAIL.w} h={74} gap={40} size={23} />

      {/* the tool first: the Blender logo, Blender MCP, and a note about the setup video (no link); it leaves on the next click */}
      <div className="absolute inset-x-0 flex flex-col items-center" style={{ top: TOOL.top, opacity: s.is("ref") ? 1 : 0, transform: s.is("ref") ? "none" : "translateY(-30px)", transition: `opacity .4s ease, transform .6s ${EASE}`, pointerEvents: "none" }}>
        <Show on={intro >= 1} from="scale" dur={700}>
          <img src={asset("/deck/logos/mcp/blender.png")} alt="Blender" width={TOOL.logo} height={TOOL.logo} draggable={false} style={{ width: TOOL.logo, height: TOOL.logo, objectFit: "contain" }} />
        </Show>
        <Show on={intro >= 2} from="up" className="mt-[26px]">
          <span dir="ltr" className="block font-black leading-[1.1]" style={{ fontSize: TOOL.name, color: D.paper }}>
            {S28.tool.name}
          </span>
        </Show>
        <Show on={intro >= 3} from="up" className="mt-[14px]">
          <p dir="rtl" className="m-0 text-center font-medium leading-[1.4]" style={{ fontSize: TOOL.note, color: D.mist }}>
            {S28.tool.note}
          </p>
        </Show>
      </div>

      {/* Claude: the sheet and the build request, then (last click) the animation request in the same chat */}
      <Show on={sheetSmall} from="start" className="absolute flex flex-col gap-[16px] rounded-[26px] p-[26px]" style={{ left: CLAUDE.x, top: CLAUDE.y, width: CLAUDE.w, height: CLAUDE.h, background: D.panel, border: `1.5px solid ${D.lineStrong}` }}>
        <span dir="ltr" className="flex items-center justify-end gap-[12px] text-[26px] font-black" style={{ color: D.paper }}>
          Claude
          <img src={asset("/deck/logos/tools/claude.svg")} alt="" width={34} height={34} draggable={false} />
        </span>
        {/* room for the sheet, which sits on top of the panel; it folds away on the last click */}
        <div className="flex-none" style={{ height: final ? 0 : (SHEET_IN.w * SHEET.h) / SHEET.w + 6, marginTop: final ? -16 : 0, transition: `height .6s ${EASE}, margin .6s ${EASE}` }} />
        <AskBubble on={c >= 1} size={26} text={S28.ask} />
        <AgentLine on={c >= 2} done={built} text={inBlender ? S28.phases[Math.max(0, Math.min(3, p - 2))] : final ? S28.phases[3] : S28.analyzing} size={23} style={{ marginTop: 10 }} />
        <AskBubble on={final && f >= 1} size={26} text={S28.askAnim} style={{ marginTop: 18 }} />
        <AgentLine on={final && f >= 2} done={f >= 4} text={f >= 4 ? S28.animDone : S28.animating} size={23} style={{ marginTop: 10 }} />
      </Show>

      {/* the Product Sheet: big, then into Claude's panel */}
      <div
        className="absolute overflow-hidden rounded-[18px]"
        style={{
          left: SHEET.x,
          top: SHEET.y,
          width: SHEET.w,
          height: SHEET.h,
          transformOrigin: "top left",
          transform: sheetSmall ? `translate(${SHEET_IN.x - SHEET.x}px, ${SHEET_IN.y - SHEET.y}px) scale(${k})` : "none",
          opacity: s.at("sheet") && !final ? 1 : 0,
          border: `2px solid ${D.lineStrong}`,
          boxShadow: "0 30px 80px rgba(0,0,0,.5)",
          transition: `transform .9s ${EASE}, opacity .5s ease`,
        }}
      >
        {MEDIA.s27.sheet ? (
          <img src={MEDIA.s27.sheet} alt="Product Sheet" className="h-full w-full object-cover" draggable={false} />
        ) : (
          <Slot icon={Image01Icon} label="Product Sheet" size={150} />
        )}
        <PlaceholderTag dev={dev && !MEDIA.s27.sheet} label="MEDIA.s27.sheet" />
      </div>

      {/* Blender MCP: the bridge. Just the Blender logo (owner, 2026-11-24: no tile, frame, background or badge) */}
      <Show on={sheetSmall && !final} from="pop" delay={500} className="absolute flex flex-col items-center gap-[10px]" style={{ left: NODE.x - 60, top: NODE.y - 70 }}>
        <span className="flex h-[120px] w-[120px] items-center justify-center">
          <img src={asset("/deck/logos/mcp/blender.png")} alt="Blender" width={112} height={112} style={{ objectFit: "contain" }} draggable={false} />
        </span>
        <span dir="ltr" className="whitespace-nowrap text-[22px] font-black" style={{ color: D.mist }}>
          Blender MCP
        </span>
      </Show>
      <SketchLayer>
        <Stroke d={sketchLine([CLAUDE.x - 8, NODE.y], [NODE.x + 62, NODE.y], 4)} color={D.agent} width={4} draw={sheetSmall && !final && c >= 2} dur={400} />
        <Stroke d={sketchArrowHead([NODE.x + 62, NODE.y], Math.PI, 18, 4)} color={D.agent} width={4} draw={sheetSmall && !final && c >= 2} delay={380} dur={200} />
        <Stroke d={sketchLine([NODE.x - 62, NODE.y], [BL.x + BL.w + 8, NODE.y], 7)} color={D.agent} width={4} draw={sheetSmall && !final && c >= 3} dur={300} dash="3 14" />
      </SketchLayer>

      {/* simulated Blender */}
      <div className="absolute inset-0" style={{ opacity: inBlender ? 1 : 0, transform: inBlender ? "none" : "translateY(50px)", transition: `opacity .5s ease, transform .7s ${EASE}`, pointerEvents: "none" }}>
        <AppWindow x={BL.x} y={BL.y} w={BL.w} h={BL.h} title="Drone.blend" logo={asset("/deck/logos/mcp/blender.png")} bar="#2b2b2b" body="#1d1d1d" border="#3c3c3c">
          <div dir="ltr" className="absolute inset-x-0 top-0 flex items-center gap-[22px] px-[18px] text-[17px] font-bold" style={{ height: 50, background: "#262626", borderBottom: "1px solid #3c3c3c", color: "#a8a8a8", fontFamily: MONO }}>
            {["Layout", "Modeling", "Shading", "Animation"].map((t, i) => (
              <span key={t} className="rounded-[6px] px-[10px] py-[4px]" style={{ background: (i === 1 && p < 4) || (i === 2 && p >= 4) ? "#3d5a80" : "transparent", color: "#e0e0e0" }}>
                {t}
              </span>
            ))}
          </div>
          <div className="absolute left-0" style={{ top: 50, bottom: 0, width: 60, background: "#262626", borderRight: "1px solid #3c3c3c" }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="mx-auto mt-[14px] block h-[30px] w-[30px] rounded-[6px]" style={{ background: i === 1 ? "#3d5a80" : "#333" }} />
            ))}
          </div>
          <div className="absolute" style={{ top: 50, left: 60, right: 250, bottom: 0, background: "radial-gradient(ellipse at 50% 45%, #474747, #2f2f2f 75%)" }}>
            <div className="absolute inset-0" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
          </div>
          <div dir="ltr" className="absolute right-0" style={{ top: 50, bottom: 0, width: 250, background: "#262626", borderLeft: "1px solid #3c3c3c", padding: "14px 12px", fontFamily: MONO, fontSize: 16, color: "#cfcfcf" }}>
            <p className="m-0 mb-[10px] font-bold" style={{ color: "#8f8f8f" }}>
              Outliner
            </p>
            {OUTLINER.map((n, i) => {
              const on = (p >= 2 && i < OUTLINER_BASE) || p >= 3;
              return (
                <p key={n} className="m-0 truncate rounded-[5px] px-[8px] py-[6px]" style={{ opacity: on ? 1 : 0, transform: on ? "none" : "translateX(-8px)", transition: `all .35s ease ${on ? (i % OUTLINER_BASE) * 60 : 0}ms`, background: on && p === 3 && i >= OUTLINER_BASE ? "rgba(255,122,0,.18)" : "transparent" }}>
                  ▸ {n}
                </p>
              );
            })}
          </div>
        </AppWindow>
        {/* the four phases, read right to left above the viewport */}
        <div className="absolute flex gap-[12px]" style={{ right: 1920 - (VIEW.x + VIEW.w) + 16, top: BL.y + 118 }}>
          {S28.phases.map((t, i) => {
            const st = phase - 1 === i ? "now" : phase - 1 > i ? "done" : "todo";
            return (
              <span key={t} className="rounded-full px-[16px] py-[7px] text-[20px] font-bold" style={{ color: st === "now" ? D.agentInk : st === "done" ? D.sky : "#9a9a9a", background: st === "now" ? D.agent : "rgba(0,0,0,.45)", border: `1.5px solid ${st === "todo" ? "#555" : st === "now" ? D.agent : D.sky}`, transition: "all .3s" }}>
                {t}
              </span>
            );
          })}
        </div>
      </div>

      {/* the model: inside Blender's viewport, then on its own, playing the exploded-view loop */}
      <div
        className="absolute"
        style={{
          left: 0,
          top: 0,
          width: CANVAS.w,
          height: CANVAS.h,
          transformOrigin: "top left",
          transform: final ? `translate(${FINAL.x}px, ${FINAL.y}px)` : `translate(${VIEW.x + (VIEW.w - CANVAS.w * vScale) / 2}px, ${VIEW.y + 40 + (VIEW.h - CANVAS.h * vScale) / 2}px) scale(${vScale})`,
          opacity: (inBlender && p >= 2) || final ? 1 : 0,
          transition: `transform .9s ${EASE}, opacity .5s ease`,
          pointerEvents: "none",
        }}
      >
        {MEDIA.s27.model ? (
          <ProductModel src={MEDIA.s27.model} phase={phase} loop={final && f >= 4} width={CANVAS.w} height={CANVAS.h} />
        ) : (
          <div className="absolute overflow-hidden rounded-[24px]" style={{ inset: 40, opacity: final ? 1 : 0, transition: "opacity .5s ease" }}>
            <Slot icon={CubeIcon} label={S28.model} size={170} />
            <PlaceholderTag dev={dev} label="MEDIA.s27.model" />
          </div>
        )}
      </div>
      </TrackBody>
    </div>
  );
}

/** a neutral frame where a product image or model goes, when the media is missing */
function Slot({ icon, label, size }: { icon: IconSvgElement; label: string; size: number }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-[18px]" style={{ background: `radial-gradient(ellipse at 50% 40%, ${D.panel3}, ${D.panel} 75%)`, border: `2px dashed ${D.line}`, borderRadius: "inherit" }}>
      <Icon icon={icon} size={size} color={D.faint} stroke={1.3} />
      <span dir="auto" className="text-[26px] font-bold" style={{ color: D.dim }}>
        {label}
      </span>
    </div>
  );
}
