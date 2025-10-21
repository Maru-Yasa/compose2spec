import { ServiceSpec, ContainerSpec } from '../types/docker-api';

/**
 * Converts environment variables from Docker Compose format to Docker Engine API format
 * Supports both array format (["A=1", "B=2"]) and object format ({A: "1", B: "2"})
 */
export function convertEnvironment(environment: { [key: string]: string } | string[]): string[] {
  if (!environment) {
    return [];
  }

  if (Array.isArray(environment)) {
    // Already in the correct format ["A=1", "B=2"]
    return environment.filter(env => typeof env === 'string' && env.includes('='));
  } else {
    // Object format {A: "1", B: "2"}
    return Object.entries(environment).map(([key, value]) => `${key}=${value}`);
  }
}

/**
 * Adds environment variables to the container spec
 */
export function addEnvironmentToContainerSpec(
  containerSpec: ContainerSpec, 
  environment: { [key: string]: string } | string[]
): ContainerSpec {
  const envVars = convertEnvironment(environment);
  
  if (envVars.length > 0) {
    containerSpec.Env = envVars;
  }
  
  return containerSpec;
}