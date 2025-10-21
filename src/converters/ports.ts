import { EndpointSpec, PortConfig } from '../types/docker-api';

/**
 * Converts port mappings from Docker Compose format to Docker Engine API format
 * Supports formats like: "8080:80", "8080:80/tcp", "8080" (published only)
 */
export function convertPorts(ports: (string | any)[]): PortConfig[] {
  if (!ports || !Array.isArray(ports) || ports.length === 0) {
    return [];
  }

  const portConfigs: PortConfig[] = [];

  for (const port of ports) {
    if (typeof port === 'string') {
      // Example: "8080:80", "8080:80/tcp", "8080"
      const portMatch = port.match(/^(\d+)(?::(\d+))?(?:\/(tcp|udp))?(?:\/(host|ingress))?$/);
      
      if (portMatch) {
        const [, publishedPort, targetPort, protocol = 'tcp', mode] = portMatch;
        
        const portConfig: PortConfig = {
          Protocol: protocol.toLowerCase() as 'tcp' | 'udp',
          TargetPort: parseInt(targetPort || publishedPort, 10),
        };

        if (publishedPort) {
          portConfig.PublishedPort = parseInt(publishedPort, 10);
        }

        if (mode) {
          portConfig.PublishMode = mode;
        }

        portConfigs.push(portConfig);
      }
    } else if (typeof port === 'object' && port !== null) {
      // Object format with named properties
      const portConfig: PortConfig = {
        TargetPort: parseInt(port.target, 10) || 0,
        Protocol: (port.protocol || 'tcp').toLowerCase() as 'tcp' | 'udp',
      };

      if (port.published) {
        portConfig.PublishedPort = parseInt(port.published, 10);
      }

      if (port.mode) {
        portConfig.PublishMode = port.mode;
      }

      portConfigs.push(portConfig);
    }
  }

  return portConfigs;
}

/**
 * Creates an endpoint spec with the converted ports
 */
export function createEndpointSpec(ports: (string | any)[]): EndpointSpec | undefined {
  const portConfigs = convertPorts(ports);
  
  if (portConfigs.length > 0) {
    return {
      Ports: portConfigs
    };
  }

  return undefined;
}