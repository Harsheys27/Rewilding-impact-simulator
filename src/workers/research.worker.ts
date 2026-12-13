import {
  runResearchExperiment,
  type ResearchMessage,
} from '../lib/researchExperiment';

self.onmessage = () => {
  try {
    const message: ResearchMessage = {
      type: 'success',
      result: runResearchExperiment(),
    };

    self.postMessage(message);
  } catch (error) {
    const message: ResearchMessage = {
      type: 'error',
      message:
        error instanceof Error
          ? error.message
          : 'Research experiment failed.',
    };

    self.postMessage(message);
  }
};
