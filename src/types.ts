export interface ModelMetadata {
  version: number;
  runId: string;
  accuracy: number; // e.g. 0.92
  latency: number;  // avg base latency in ms, e.g. 12
  status: 'production' | 'staging' | 'archived' | 'building' | 'rolled_back';
  createdAt: string;
  hyperparameters: {
    learningRate: number;
    batchSize: number;
    epochs: number;
    optimizer: string;
    modelType: string;
  };
}

export type PipelineStage = 'IDLE' | 'TRAINING' | 'MLFLOW_REGISTER' | 'DOCKER_BUILD' | 'CICD_TEST' | 'FASTAPI_DEPLOY' | 'ONLINE';

export interface MetricDataPoint {
  timestamp: string;
  latency: number;      // in ms
  psi: number;          // Population Stability Index (Drift)
  throughput: number;   // requests / sec
  accuracy: number;     // calculated model accuracy (rolling F1/Accuracy)
}

export interface TerminalLog {
  id: string;
  timestamp: string;
  source: 'SYSTEM' | 'MLFLOW' | 'DOCKER' | 'CICD' | 'FASTAPI' | 'DRIFT';
  type: 'info' | 'success' | 'warn' | 'error' | 'command';
  message: string;
}

export interface PredictionInput {
  creditScore: number;
  annualIncome: number;
  loanAmount: number;
  employmentLength: number;
  debtToIncomeRatio: number;
}

export interface PredictionResult {
  approved: boolean;
  probability: number;
  latency: number;
  modelVersion: number;
  featuresUsed: Record<string, number>;
}
