import { Volume2, VolumeX } from "lucide-react";
import { setQuiet, useQuiet } from "./sound";

export function SoundButton() {
  const quiet = useQuiet();
  return (
    <button
      type="button"
      className="sound"
      aria-label="Sound and vibration"
      aria-pressed={!quiet}
      onClick={() => setQuiet(!quiet)}
    >
      {quiet ? <VolumeX /> : <Volume2 />}
    </button>
  );
}
