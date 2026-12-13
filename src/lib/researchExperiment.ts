import { runParameterCalibration } from './parameterCalibration';
import { runSensitivityAnalysis } from './sensitivityAnalysis';

export function runResearchExperiment() {
  const calibration = runParameterCalibration();

  const sensitivity = runSensitivityAnalysis(
    calibration.protocol.seed,
    calibration.protocol.runs,
  );

  return {
    calibration,
    sensitivity,
  };
}

export type ResearchResult =
  ReturnType<typeof runResearchExperiment>;

export type ResearchMessage =
  | {
      type: 'success';
      result: ResearchResult;
    }
  | {
      type: 'error';
      message: string;
    };
