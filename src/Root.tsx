import { Composition } from "remotion";
import { ChalchitraPromo } from "./projects/chalchitra";
import {
  CHALCHITRA_DURATION_FRAMES,
  CHALCHITRA_FPS,
  CHALCHITRA_HEIGHT,
  CHALCHITRA_WIDTH,
} from "./projects/chalchitra/config";
import { KnifeBrowsEdit } from "./projects/knife-brows";
import {
  KB_DURATION_FRAMES,
  KB_FPS,
  KB_HEIGHT,
  KB_WIDTH,
} from "./projects/knife-brows/config";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="chalchitra"
        component={ChalchitraPromo}
        durationInFrames={CHALCHITRA_DURATION_FRAMES}
        fps={CHALCHITRA_FPS}
        width={CHALCHITRA_WIDTH}
        height={CHALCHITRA_HEIGHT}
      />
      <Composition
        id="knife-brows"
        component={KnifeBrowsEdit}
        durationInFrames={KB_DURATION_FRAMES}
        fps={KB_FPS}
        width={KB_WIDTH}
        height={KB_HEIGHT}
      />
    </>
  );
};
