import {
  BlastFurnaceSim,
  CokeMakingSim,
  DriSim,
  PelletizingSim,
  SinteringSim,
} from "./IronmakingSims";
import { BofSim, ContinuousCastingSim, EafSim } from "./SteelmakingSims";
import { CorrosionSim, FatigueSim, FeCDiagramSim, QuenchTemperSim } from "./MetallurgySims";

interface TopicSimulationProps {
  topicId: string;
  alreadyCompleted: boolean;
  onComplete: () => void;
}

export function TopicSimulation({ topicId, alreadyCompleted, onComplete }: TopicSimulationProps) {
  switch (topicId) {
    case "sintering":
      return <SinteringSim alreadyCompleted={alreadyCompleted} onComplete={onComplete} />;
    case "pelletizing":
      return <PelletizingSim alreadyCompleted={alreadyCompleted} onComplete={onComplete} />;
    case "blast-furnace":
      return <BlastFurnaceSim alreadyCompleted={alreadyCompleted} onComplete={onComplete} />;
    case "coke-making":
      return <CokeMakingSim alreadyCompleted={alreadyCompleted} onComplete={onComplete} />;
    case "dri":
      return <DriSim alreadyCompleted={alreadyCompleted} onComplete={onComplete} />;
    case "bof":
      return <BofSim alreadyCompleted={alreadyCompleted} onComplete={onComplete} />;
    case "eaf":
      return <EafSim alreadyCompleted={alreadyCompleted} onComplete={onComplete} />;
    case "continuous-casting":
      return <ContinuousCastingSim alreadyCompleted={alreadyCompleted} onComplete={onComplete} />;
    case "fe-c-diagram":
      return <FeCDiagramSim alreadyCompleted={alreadyCompleted} onComplete={onComplete} />;
    case "quench-temper":
      return <QuenchTemperSim alreadyCompleted={alreadyCompleted} onComplete={onComplete} />;
    case "corrosion":
      return <CorrosionSim alreadyCompleted={alreadyCompleted} onComplete={onComplete} />;
    case "fatigue":
      return <FatigueSim alreadyCompleted={alreadyCompleted} onComplete={onComplete} />;
    default:
      return null;
  }
}
