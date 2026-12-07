import { useEffect, useState } from "react";
import { GrainGradient } from "@paper-design/shaders-react";
const graphite = ["#090a0b", "#36383b", "#171819"];

export function CardWave({ rotation }: { rotation: number }) {
  return <GrainGradient aria-hidden="true" className="card-wave" shape="wave"
    colorBack="#191a1c" colors={graphite} rotation={rotation} softness={0.7}
    intensity={0.15} noise={0.5} speed={0.35} minPixelRatio={1} maxPixelCount={60000} />;
}

export function useCardWaveEnabled() {
  const [showWave, setShowWave] = useState(false);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let supported: boolean | undefined;
    function syncWave() {
      if (!motion.matches && supported === undefined) {
        const gl = document.createElement("canvas").getContext("webgl2");
        supported = Boolean(gl);
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
      }
      setShowWave(!motion.matches && supported === true);
    }
    syncWave();
    motion.addEventListener("change", syncWave);
    return () => motion.removeEventListener("change", syncWave);
  }, []);
  return showWave;
}
