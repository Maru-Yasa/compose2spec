import { describe, it, expect } from 'vitest';
import {
  parseComposeToServiceSpecs,
  parseComposeToServiceSpecsSync,
  composeServiceToSpec
} from '../src/index';
import { ServiceSpec } from '../src/types/docker-api';

describe('compose2spec', () => {
  describe('parseComposeToServiceSpecs', () => {
    it('should convert a basic compose file to service specs', async () => {
      const composeYaml = `
version: "3.9"
services:
  web:
    image: nginx:latest
    ports:
      - "8080:80"
    environment:
      - FOO=bar
      - BAZ=qux
    deploy:
      replicas: 2
      resources:
        limits:
          memory: 512M
          cpus: "0.5"
    volumes:
      - data:/usr/share/nginx/html
    networks:
      - frontend

networks:
  frontend:
volumes:
  data:
`;

      const specs = await parseComposeToServiceSpecs(composeYaml);
      
      expect(specs).toHaveLength(1);
      
      const webService = specs[0];
      expect(webService.Name).toBe('web');
      expect(webService.TaskTemplate.ContainerSpec.Image).toBe('nginx:latest');
      expect(webService.TaskTemplate.ContainerSpec.Env).toContain('FOO=bar');
      expect(webService.TaskTemplate.ContainerSpec.Env).toContain('BAZ=qux');
      expect(webService.Mode?.Replicated?.Replicas).toBe(2);
      expect(webService.TaskTemplate.Resources?.Limits?.MemoryBytes).toBe(536870912); // 512MB in bytes
      expect(webService.TaskTemplate.Resources?.Limits?.NanoCPUs).toBe(500000000); // 0.5 CPU in nanocpus
      expect(webService.Networks).toEqual([{ Target: 'frontend' }]);
      expect(webService.EndpointSpec?.Ports).toEqual([
        { Protocol: 'tcp', PublishedPort: 8080, TargetPort: 80 }
      ]);
    });

    it('should handle environment variables in object format', async () => {
      const composeYaml = `
version: "3.9"
services:
  app:
    image: alpine:latest
    environment:
      FOO: bar
      BAZ: qux
`;

      const specs = await parseComposeToServiceSpecs(composeYaml);
      const service = specs[0];

      expect(service.TaskTemplate.ContainerSpec.Env).toContain('FOO=bar');
      expect(service.TaskTemplate.ContainerSpec.Env).toContain('BAZ=qux');
    });

    it('should handle different port formats', async () => {
      const composeYaml = `
version: "3.9"
services:
  app:
    image: alpine:latest
    ports:
      - "8080:80"
      - "8081:81/udp"
      - "9000"
`;

      const specs = await parseComposeToServiceSpecs(composeYaml);
      const service = specs[0];
      
      expect(service.EndpointSpec?.Ports).toEqual([
        { Protocol: 'tcp', PublishedPort: 8080, TargetPort: 80 },
        { Protocol: 'udp', PublishedPort: 8081, TargetPort: 81 },
        { Protocol: 'tcp', PublishedPort: 9000, TargetPort: 9000 }
      ]);
    });

    it('should handle volume mounts', async () => {
      const composeYaml = `
version: "3.9"
services:
  app:
    image: alpine:latest
    volumes:
      - /host/path:/container/path
      - named_volume:/container/volume
`;

      const specs = await parseComposeToServiceSpecs(composeYaml);
      const service = specs[0];
      
      expect(service.TaskTemplate.ContainerSpec.Mounts).toBeDefined();
      expect(service.TaskTemplate.ContainerSpec.Mounts).toEqual([
        {
          Type: 'bind',
          Source: '/host/path',
          Target: '/container/path'
        },
        {
          Type: 'volume',
          Source: 'named_volume',
          Target: '/container/volume'
        }
      ]);
    });

    it('should handle resource limits', async () => {
      const composeYaml = `
version: "3.9"
services:
  app:
    image: alpine:latest
    deploy:
      resources:
        limits:
          memory: 1G
          cpus: "0.25"
`;

      const specs = await parseComposeToServiceSpecs(composeYaml);
      const service = specs[0];
      
      expect(service.TaskTemplate.Resources?.Limits?.MemoryBytes).toBe(1073741824); // 1GB in bytes
      expect(service.TaskTemplate.Resources?.Limits?.NanoCPUs).toBe(250000000); // 0.25 CPU in nanocpus
    });
  });

  describe('parseComposeToServiceSpecsSync', () => {
    it('should synchronously convert a compose file to service specs', () => {
      const composeYaml = `
version: "3.9"
services:
  web:
    image: nginx:latest
    environment:
      - FOO=bar
`;

      const specs = parseComposeToServiceSpecsSync(composeYaml);
      
      expect(specs).toHaveLength(1);
      expect(specs[0].Name).toBe('web');
      expect(specs[0].TaskTemplate.ContainerSpec.Image).toBe('nginx:latest');
      expect(specs[0].TaskTemplate.ContainerSpec.Env).toContain('FOO=bar');
    });
  });

  describe('composeServiceToSpec', () => {
    it('should convert a single service definition to a service spec', () => {
      const serviceDef = {
        image: 'nginx:latest',
        environment: ['FOO=bar'],
        deploy: {
          replicas: 3
        },
        ports: ['8080:80']
      };

      const spec = composeServiceToSpec('web', serviceDef as any);
      
      expect(spec.Name).toBe('web');
      expect(spec.TaskTemplate.ContainerSpec.Image).toBe('nginx:latest');
      expect(spec.TaskTemplate.ContainerSpec.Env).toContain('FOO=bar');
      expect(spec.Mode?.Replicated?.Replicas).toBe(3);
      expect(spec.EndpointSpec?.Ports).toEqual([
        { Protocol: 'tcp', PublishedPort: 8080, TargetPort: 80 }
      ]);
    });
  });
});