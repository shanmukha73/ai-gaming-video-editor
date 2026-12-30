import React from "react";
import { MotionItem } from "../types";
import { CalloutSample } from "./CalloutSample";
import { MetricCard } from "./MetricCard";
import { SceneCompare } from "./SceneCompare";
import { SceneFlow } from "./SceneFlow";
import { SceneHeadlineSample } from "./SceneHeadlineSample";
import { SceneSpotlight } from "./SceneSpotlight";
import { StepsCard } from "./StepsCard";

/**
 * CUSTOMIZE (`setup-editor`):
 * Motion graphics registry (`motion.json` item `type` -> Remotion component).
 */
export const GRAPHICS: Record<string, React.FC<{ item: MotionItem }>> = {
  callout: CalloutSample,
  steps: StepsCard,
  metric: MetricCard,
  "scene-headline": SceneHeadlineSample,
  "scene-compare": SceneCompare,
  "scene-flow": SceneFlow,
  "scene-spotlight": SceneSpotlight,
};
