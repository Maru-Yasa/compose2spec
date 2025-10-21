import { parseComposeToServiceSpecs } from './src/index';

// Example usage of compose2spec
async function example() {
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

  try {
    const specs = await parseComposeToServiceSpecs(composeYaml);
    console.log('Generated ServiceSpecs:', JSON.stringify(specs, null, 2));
  } catch (error) {
    console.error('Error converting compose file:', error);
  }
}

example();