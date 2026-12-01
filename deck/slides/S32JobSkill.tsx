"use client";

import Folder from "@/components/reactbits/Folder";
import { useMounted } from "@/components/lab/kit/useMounted";
import { File02Icon, Folder01Icon, Image01Icon, Pdf01Icon } from "@hugeicons/core-free-icons";
import { JOB, TRACK } from "../content/copy";
import { D, MONO } from "../theme";
import { Show } from "../kit/Show";
import { Icon, SlideTitle, type IconSvgElement } from "../kit/ui";
import { stepper, type SlideProps, type StepDef } from "../types";

export const steps: StepDef[] = [
  { key: "closed", label: "المجلدان مقفلان: السكيل (يمين) وملفاتك (يسار)" },
  { key: "skill", label: "يفتح مجلد السكيل: كيف يشتغل" },
  { key: "files", label: "يفتح مجلد ملفاتك: المعلومات اللي يبني عليها التقديم" },
  { key: "share", label: "«راح أشارككم السكيل.»" },
];

/** each folder's centre, and the line under it; RTL: the skill on the right, the applicant's files on the left */
const AT = { skill: 1418, files: 502 };
const FOLDER_Y = 610;
const ROLE_Y = 840;

const KIND: Record<string, { icon: IconSvgElement; color: string; bg: string }> = {
  file: { icon: File02Icon, color: D.cobalt, bg: D.paper },
  dir: { icon: Folder01Icon, color: D.agentDeep, bg: "#ffe2c2" },
  pdf: { icon: Pdf01Icon, color: "#d4402b", bg: D.paper },
  image: { icon: Image01Icon, color: D.cobalt, bg: "#dcecff" },
};
const BLUE_DIR = { color: "#1f6fd6", bg: "#d9e9ff" };

type Entry = { name: string; kind: string; label?: string };

function Card({ e, blue }: { e: Entry; blue?: boolean }) {
  const k = e.kind === "dir" && blue ? { ...KIND.dir, ...BLUE_DIR } : KIND[e.kind];
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-[10px] rounded-[10px] p-[10px]" style={{ background: k.bg }}>
      <Icon icon={k.icon} size={58} color={k.color} />
      <span dir="ltr" className="text-[21px] font-bold" style={{ color: D.ink, fontFamily: MONO }}>
        {e.name}
      </span>
      {e.label && (
        <span className="text-[19px] font-bold" style={{ color: "#4a5868" }}>
          {e.label}
        </span>
      )}
    </div>
  );
}

function SkillFolder({ x, label, entries, color, open, blue }: { x: number; label: string; entries: readonly Entry[]; color: string; open: boolean; blue?: boolean }) {
  const mounted = useMounted();
  return (
    <div className="pointer-events-none absolute" style={{ left: x, top: FOLDER_Y, transform: "translate(-50%, -50%) scale(.82)" }}>
      {mounted && (
        <Folder
          items={entries.map((e) => ({ title: e.name, content: <Card e={e} blue={blue} /> }))}
          label={label}
          mode="flap"
          variant="solid"
          color={color}
          paperColor={D.paper}
          layout="spread"
          size={2}
          open={open}
          draggable={false}
          zoomOnClick={false}
          closeOnOutsideClick={false}
          peek={false}
          intro
          theme="dark"
        />
      )}
    </div>
  );
}

/**
 * The job-application skill (owner, 2026-11-30), right after the data-entry slide. Slide 08's folder, twice:
 * the skill's own folder (orange, right) says how the agent works; the applicant's folder (blue, left) gives it
 * the facts and files the application is built on. No real personal data: generic file names only.
 */
export default function S32JobSkill({ step }: SlideProps) {
  const s = stepper(steps, step);
  const roles = [
    { x: AT.skill, text: JOB.skill.role, color: D.agent, on: s.at("skill") },
    { x: AT.files, text: JOB.files.role, color: D.sky, on: s.at("files") },
  ];

  return (
    <div className="absolute inset-0">
      <SlideTitle sub={JOB.sub}>{TRACK.data}</SlideTitle>

      <SkillFolder x={AT.skill} label={JOB.skill.root} entries={JOB.skill.entries} color={D.agent} open={s.at("skill")} />
      <SkillFolder x={AT.files} label={JOB.files.root} entries={JOB.files.entries} color="#3d8bff" open={s.at("files")} blue />

      {/* what each folder gives the agent, under it, once it opens */}
      {roles.map((r) => (
        <Show key={r.text} on={r.on} from="up" delay={300} className="absolute text-center" style={{ left: r.x - 420, width: 840, top: ROLE_Y }}>
          <span className="text-[38px] font-black leading-[1.3]" style={{ color: r.color }}>
            {r.text}
          </span>
        </Show>
      ))}

      <Show on={s.at("share")} from="up" className="absolute inset-x-0 flex justify-center" style={{ top: 960 }}>
        <span className="rounded-full px-[44px] py-[14px] text-[44px] font-black leading-none" style={{ background: D.agent, color: D.agentInk }}>
          {JOB.share}
        </span>
      </Show>
    </div>
  );
}
