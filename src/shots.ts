import type React from "react";
import { LOOP_SHOTS } from "./loopShots";

export type Shot = { id: string; from: number; to: number; El: React.ComponentType<{ f: number }> };
// El 收到整片绝对帧 f。
export const SHOTS: Shot[] = LOOP_SHOTS;
