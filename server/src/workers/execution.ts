import {
  parentPort,
  workerData,
} from 'node:worker_threads';

import {
  runSimulation,
} from '../../../src/lib/simulationEngine';

import {
  runResearchExperiment,
} from '../../../src/lib/researchExperiment';

import {
  prepareSimulation,
  prepareResearch,
} from '../validation/execution';

interface ExecutionInput {
  kind: 'simulation' | 'research';
  configuration: unknown;
}

function execute(input: ExecutionInput) {
  if (input.kind === 'research') {
    prepareResearch(input.configuration);

    return {
      result: runResearchExperiment(),
      provenance: {
        protocol: 'yellowstone-calibration-v1',
        evidenceType: 'experimental-hindcast',
        seed: 42,
        monteCarloRuns: 200,
        independentlyValidated: false,
      },
    };
  }

  const { config, agents } = prepareSimulation(
    input.configuration,
  );

  const result = runSimulation(
    agents,
    config.climate,
    config.years,
    config.monteCarloRuns,
    config.seed,
  );

  return {
    result,
    provenance: {
      evidenceType: 'experimental-simulation',
      seed: config.seed,
      monteCarloRuns: config.monteCarloRuns,
      resolvedConfiguration: config,
      resolvedAgents: agents,
      parameterStatus: 'provisional',
      independentlyValidated: false,
    },
  };
}

try {
  if (!parentPort) {
    throw new Error('Worker communication unavailable.');
  }

  const output = execute(workerData as ExecutionInput);

  parentPort.postMessage({
    type: 'success',
    ...output,
  });
} catch (error) {
  parentPort?.postMessage({
    type: 'error',
    message: error instanceof Error
      ? error.message
      : 'Scientific execution failed.',
  });
}
