import { ResourceRequirements, Limit } from '../types/docker-api';

/**
 * Converts resource limits from Docker Compose format to Docker Engine API format
 * Handles CPU and memory limits in various formats
 */
export function convertResources(resources: any): ResourceRequirements | undefined {
  if (!resources || typeof resources !== 'object') {
    return undefined;
  }

  let limits: Limit = {};

  // Handle limits
  if (resources.limits) {
    // Convert CPU limits - Docker Compose allows formats like "0.5", "0.500", "500m"
    if (resources.limits.cpus !== undefined) {
      const cpuValue = resources.limits.cpus;
      if (typeof cpuValue === 'string') {
        if (cpuValue.endsWith('m')) {
          // Handle milli-CPU format like "500m"
          limits.NanoCPUs = parseInt(cpuValue, 10) * 1_000_000; // Convert milli-CPU to nano-CPU
        } else {
          // Handle decimal format like "0.5"
          limits.NanoCPUs = parseFloat(cpuValue) * 1_000_000_000; // Convert CPU to nano-CPU
        }
      } else if (typeof cpuValue === 'number') {
        limits.NanoCPUs = cpuValue * 1_000_000_000; // Convert CPU to nano-CPU
      }
    } else if (resources.limits.cpu !== undefined) {
      // Handle alternative 'cpu' property name
      const cpuValue = resources.limits.cpu;
      if (typeof cpuValue === 'string') {
        if (cpuValue.endsWith('m')) {
          limits.NanoCPUs = parseInt(cpuValue, 10) * 1_000_000;
        } else {
          limits.NanoCPUs = parseFloat(cpuValue) * 1_000_000_000;
        }
      } else if (typeof cpuValue === 'number') {
        limits.NanoCPUs = cpuValue * 1_000_000_000;
      }
    }

    // Convert memory limits - Docker Compose allows formats like "512M", "4G", etc.
    if (resources.limits.memory) {
      const memoryValue = resources.limits.memory;
      if (typeof memoryValue === 'string') {
        limits.MemoryBytes = parseMemoryString(memoryValue);
      } else if (typeof memoryValue === 'number') {
        limits.MemoryBytes = memoryValue;
      }
    }
  }

  // Handle reservations (similar to limits)
  if (resources.reservations) {
    // For now, we only handle limits, but reservations could be added similarly
  }

  if (Object.keys(limits).length === 0) {
    return undefined;
  }

  return {
    Limits: limits
  };
}

/**
 * Parses memory string formats like "512M", "4G", "1024K", "1B", etc.
 */
function parseMemoryString(memoryStr: string): number {
  const match = memoryStr.match(/^(\d+(?:\.\d+)?)\s*(B|K|KB|M|MB|G|GB|T|TB)$/i);
  
  if (!match) {
    // If no unit is specified, assume bytes
    const num = parseFloat(memoryStr);
    return isNaN(num) ? 0 : num;
  }

  const [_, numStr, unit] = match;
  const num = parseFloat(numStr);

  switch (unit.toUpperCase()) {
    case 'B':
      return num;
    case 'K':
    case 'KB':
      return num * 1024;
    case 'M':
    case 'MB':
      return num * 1024 * 1024;
    case 'G':
    case 'GB':
      return num * 1024 * 1024 * 1024;
    case 'T':
    case 'TB':
      return num * 1024 * 1024 * 1024 * 1024;
    default:
      return num;
  }
}

/**
 * Adds resource requirements to the task spec
 */
export function addResourcesToTaskSpec(
  taskSpec: any,
  resources: any
): any {
  const resourceRequirements = convertResources(resources);
  
  if (resourceRequirements) {
    taskSpec.Resources = resourceRequirements;
  }
  
  return taskSpec;
}