"use client";

/* eslint-disable @next/next/no-img-element */
import { CODE } from "../content/copy";
import { Show } from "../kit/Show";
import { SlideTitle } from "../kit/ui";
import type { SlideProps, StepDef } from "../types";

export const steps: StepDef[] = [{ key: "title", label: "برمجة: سيتم التدبيس، والصورة في المنتصف" }];

/** the owner's image (799×348), centred in the space under the title, shown whole at a size that reads from the back */
const IMG = { w: 1100, top: 330 };

/**
 * The programming track (owner, 2026-12-01): the title, the line under it, and one image in the middle.
 * Nothing else on purpose: no cards, icons or other text.
 */
export default function S34Code(_: SlideProps) {
  return (
    <div className="absolute inset-0">
      <SlideTitle sub={CODE.sub}>{CODE.title}</SlideTitle>
      <Show on from="up" delay={200} className="absolute inset-x-0 flex justify-center" style={{ top: IMG.top }}>
        <img src={CODE.image} alt="" width={IMG.w} style={{ width: IMG.w, height: "auto" }} draggable={false} />
      </Show>
    </div>
  );
}
