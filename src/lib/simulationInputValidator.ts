import {
  SIMULATION_LIMITS,
  type InputValidationResult,
  type ValidationIssue,
  SimulationValidationError,
  createValidationResult,
} from './simulationValidator';

import { validateSpecies } from './speciesValidator';
import { validateGeneticFitness } from './geneticFitnessValidator';
import { validateClimate } from './climateValidator';
import { validateSimulationConfig } from './simulationConfigValidator';

export function validateSimulationInputs(
  agents: unknown,
  climate: unknown,
  years: unknown,
  monteCarloRuns: unknown,
  seed: unknown
): InputValidationResult {
  const issues: ValidationIssue[] = [];

  issues.push(...validateSpecies(agents).issues);

  issues.push(...validateClimate(climate).issues);

  issues.push(
    ...validateSimulationConfig(
      years,
      monteCarloRuns,
      seed,
      Array.isArray(agents) ? agents.length : undefined
    ).issues
  );

  if (
    Array.isArray(agents) &&
    agents.length <= SIMULATION_LIMITS.MAX_SPECIES
  ) {
    for (let index = 0; index < agents.length; index++) {
      const agent = agents[index];

      if (
        typeof agent !== 'object' ||
        agent === null ||
        Array.isArray(agent)
      ) {
        continue;
      }

      issues.push(
        ...validateGeneticFitness(
          agent.geneticFitness,
          `species[${index}].geneticFitness`
        ).issues
      );
    }
  }

  return createValidationResult(issues);
}

export function assertValidSimulationInputs(
  agents: unknown,
  climate: unknown,
  years: unknown,
  monteCarloRuns: unknown,
  seed: unknown
): void {
  const result = validateSimulationInputs(
    agents,
    climate,
    years,
    monteCarloRuns,
    seed
  );

  if (!result.valid) {
    throw new SimulationValidationError(result.issues);
  }
}