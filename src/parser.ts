import { readFileSync } from 'fs';
import yaml from 'js-yaml';
import {
  ServiceSpec,
  TaskSpec,
  ContainerSpec,
  ServiceMode,
  ReplicatedService,
  NetworkAttachmentConfig,
  ComposeFile,
  ServiceDefinition
} from './types/docker-api';
import { addEnvironmentToContainerSpec } from './converters/env';
import { createEndpointSpec } from './converters/ports';
import { addMountsToContainerSpec } from './converters/mounts';
import { addResourcesToTaskSpec } from './converters/resources';

/**
 * Converts a single Docker Compose service definition to a Docker Engine API ServiceSpec
 */
export function composeServiceToSpec(serviceName: string, serviceDef: ServiceDefinition): ServiceSpec {
  // Start building the ServiceSpec
  const serviceSpec: ServiceSpec = {
    Name: serviceName,
    TaskTemplate: createTaskSpec(serviceDef),
  };

  // Add networks if specified
  if (serviceDef.networks) {
    let networks: string[] = [];
    
    if (Array.isArray(serviceDef.networks)) {
      networks = serviceDef.networks;
    } else if (typeof serviceDef.networks === 'object') {
      // Handle object format with additional configuration
      networks = Object.keys(serviceDef.networks);
    }

    if (networks.length > 0) {
      serviceSpec.Networks = networks.map(networkName => ({
        Target: networkName
      }));
    }
  }

  // Add endpoint spec for ports
  if (serviceDef.ports) {
    const endpointSpec = createEndpointSpec(serviceDef.ports);
    if (endpointSpec) {
      serviceSpec.EndpointSpec = endpointSpec;
    }
  }

  // Add service mode for replicas
  if (serviceDef.deploy?.replicas !== undefined) {
    serviceSpec.Mode = {
      Replicated: {
        Replicas: serviceDef.deploy.replicas
      }
    };
  } else {
    // Default to single replica if no deploy block or replicas specified
    serviceSpec.Mode = {
      Replicated: {
        Replicas: 1
      }
    };
  }

  // Add labels if present
  if (serviceDef.labels) {
    if (Array.isArray(serviceDef.labels)) {
      // Convert array format ["key=value"] to object
      const labelObj: { [key: string]: string } = {};
      serviceDef.labels.forEach(label => {
        const [key, ...valueParts] = label.split('=');
        if (key && valueParts.length > 0) {
          labelObj[key] = valueParts.join('=');
        }
      });
      serviceSpec.Labels = labelObj;
    } else if (typeof serviceDef.labels === 'object') {
      serviceSpec.Labels = serviceDef.labels;
    }
  }

  return serviceSpec;
}

/**
 * Creates the TaskSpec portion of the ServiceSpec from a service definition
 */
function createTaskSpec(serviceDef: ServiceDefinition): TaskSpec {
  const taskSpec: TaskSpec = {
    ContainerSpec: createContainerSpec(serviceDef),
  };

  // Add resources if specified
  if (serviceDef.deploy?.resources) {
    addResourcesToTaskSpec(taskSpec, serviceDef.deploy.resources);
  }

  // Add restart policy if specified
  if (serviceDef.restart) {
    taskSpec.RestartPolicy = {
      Condition: restartPolicyToCondition(serviceDef.restart)
    };
  }

  return taskSpec;
}

/**
 * Creates the ContainerSpec portion of the TaskSpec from a service definition
 */
function createContainerSpec(serviceDef: ServiceDefinition): ContainerSpec {
  const containerSpec: ContainerSpec = {
    Image: serviceDef.image || '',
  };

  // Add environment variables
  if (serviceDef.environment) {
    addEnvironmentToContainerSpec(containerSpec, serviceDef.environment);
  }

  // Add command if specified
  if (serviceDef.command) {
    if (typeof serviceDef.command === 'string') {
      containerSpec.Command = [serviceDef.command];
    } else if (Array.isArray(serviceDef.command)) {
      containerSpec.Command = serviceDef.command;
    }
  }

  // Add entrypoint if specified
  if (serviceDef.entrypoint) {
    if (typeof serviceDef.entrypoint === 'string') {
      containerSpec.Args = [serviceDef.entrypoint];
    } else if (Array.isArray(serviceDef.entrypoint)) {
      containerSpec.Args = serviceDef.entrypoint;
    }
  }

  // Add mounts/volumes
  if (serviceDef.volumes) {
    addMountsToContainerSpec(containerSpec, serviceDef.volumes);
  }

  return containerSpec;
}

/**
 * Maps Docker Compose restart policy to Docker Engine API condition
 */
function restartPolicyToCondition(restart: string): string {
  switch (restart) {
    case 'always':
      return 'any';
    case 'on-failure':
      return 'on-failure';
    case 'unless-stopped':
      return 'any';
    case 'no':
    case 'none':
      return 'none';
    default:
      return 'any';
  }
}

/**
 * Parses a Docker Compose YAML file and converts it to an array of ServiceSpec objects
 */
export async function parseComposeToServiceSpecs(input: string | object): Promise<ServiceSpec[]> {
  let composeData: ComposeFile;

  if (typeof input === 'string') {
    // Input is a file path or YAML string
    if (input.trim().startsWith('{') || input.trim().startsWith('version:')) {
      // It's a YAML string
      composeData = yaml.load(input) as ComposeFile;
    } else {
      // It's a file path
      const yamlContent = readFileSync(input, 'utf8');
      composeData = yaml.load(yamlContent) as ComposeFile;
    }
  } else {
    // Input is already a parsed object
    composeData = input as ComposeFile;
  }

  const serviceSpecs: ServiceSpec[] = [];

  if (!composeData.services) {
    console.warn('No services defined in the compose file');
    return serviceSpecs;
  }

  // Convert each service in the compose file
  for (const [serviceName, serviceDef] of Object.entries(composeData.services)) {
    try {
      const serviceSpec = composeServiceToSpec(serviceName, serviceDef);
      serviceSpecs.push(serviceSpec);
    } catch (error) {
      console.warn(`Failed to convert service '${serviceName}':`, error);
    }
  }

  return serviceSpecs;
}

/**
 * Synchronous version of parseComposeToServiceSpecs
 */
export function parseComposeToServiceSpecsSync(input: string | object): ServiceSpec[] {
  let composeData: ComposeFile;

  if (typeof input === 'string') {
    // Input is a file path or YAML string
    if (input.trim().startsWith('{') || input.trim().startsWith('version:')) {
      // It's a YAML string
      composeData = yaml.load(input) as ComposeFile;
    } else {
      // It's a file path
      const yamlContent = readFileSync(input, 'utf8');
      composeData = yaml.load(yamlContent) as ComposeFile;
    }
  } else {
    // Input is already a parsed object
    composeData = input as ComposeFile;
  }

  const serviceSpecs: ServiceSpec[] = [];

  if (!composeData.services) {
    console.warn('No services defined in the compose file');
    return serviceSpecs;
  }

  // Convert each service in the compose file
  for (const [serviceName, serviceDef] of Object.entries(composeData.services)) {
    try {
      const serviceSpec = composeServiceToSpec(serviceName, serviceDef);
      serviceSpecs.push(serviceSpec);
    } catch (error) {
      console.warn(`Failed to convert service '${serviceName}':`, error);
    }
  }

  return serviceSpecs;
}

// Export the main functions
export default parseComposeToServiceSpecs;