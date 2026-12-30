import React from "react";
import { AbsoluteFill } from "remotion";
import { cueTime, fitLine, FocusFrame, PinNote, PipPosition, sprSec, Stage, useMotionTime } from "../primitives";
import { SPRING_IN, theme } from "../theme";
import { FocusBox, MotionItem } from "../types";

/** Full-frame screenshot/artifact spotlight with Ken Burns push-in and optional SpeakerPip. */
export const SceneSpotlight: React.FC<{ item: MotionItem }> = ({ item }) => {
  const { frame, fps } = useMotionTime();
  const base = item.from as number;
  const pip = (item.pip as PipPosition | undefined) ?? "right";
  const src = (item.src as string | undefined) ?? "";
  const title = item.title as string | undefined;
  const aspectRatio = typeof item.aspectRatio === "number" ? item.aspectRatio : 16 / 9;
  const focus = item.focus as FocusBox | undefined;
  const notes = (item.notes as PinNote[] | undefined) ?? [];
  const label = item.label as string | undefined;
  const headP = sprSec(frame, fps, base, SPRING_IN);

  const box = pip === "right" ? { left: 90, top: title ? 170 : 110, maxW: 1140, maxH: title ? 800 : 860 } : { left: 160, top: title ? 170 : 110, maxW: 1600, maxH: title ? 800 : 860 };

  return (
    <Stage item={item} pip={pip}>
      <AbsoluteFill style={{ fontFamily: theme.font }}>
        {title ? (
          <div
            style={{
              position: "absolute",
              top: 64,
              left: box.left,
              right: pip === "right" ? 660 : 160,
              fontSize: fitLine(title, 54, box.maxW).size,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              color: theme.text,
              opacity: Math.min(1, headP * 1.4),
              transform: `translateY(${(1 - headP) * 16}px)`,
            }}
          >
            {title}
          </div>
        ) : null}
        {src ? (
          <FocusFrame
            src={src}
            aspectRatio={aspectRatio}
            box={box}
            inAt={base + 0.08}
            zoomAt={focus ? cueTime(item, "zoom", 0.7) : undefined}
            backAt={focus && item.cues?.back !== undefined ? cueTime(item, "back", 0) : undefined}
            focus={focus}
            label={label}
            notes={notes}
          />
        ) : null}
      </AbsoluteFill>
    </Stage>
  );
};
