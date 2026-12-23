import { GrainGradient } from "@paper-design/shaders-react";

const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function AuthBackground() {
  return (
    <GrainGradient
      speed={still ? 0 : 1}
      scale={1}
      rotation={0}
      offsetX={0}
      offsetY={0}
      softness={0.7}
      intensity={0.32}
      noise={0.18}
      shape="corners"
      frame={2854.5}
      colors={["#287764", "#b99c68", "#174a45", "#4a9c84"]}
      colorBack="#08241f"
      className="absolute inset-0 bg-[#08241f]"
    />
  );
}
