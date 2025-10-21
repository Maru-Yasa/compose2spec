import { Mount } from '../types/docker-api';

/**
 * Converts volume mounts from Docker Compose format to Docker Engine API format
 * Supports formats like: "source:target", "source:target:options", and object format
 */
export function convertMounts(volumes: (string | any)[]): Mount[] {
  if (!volumes || !Array.isArray(volumes) || volumes.length === 0) {
    return [];
  }

  const mounts: Mount[] = [];

  for (const volume of volumes) {
    if (typeof volume === 'string') {
      // Handle string format: "source:target[:mode]"
      const parts = volume.split(':');
      if (parts.length >= 2) {
        const source = parts[0];
        const target = parts[1];
        const options = parts[2] ? parts[2].split(',') : [];

        // Determine mount type based on source
        let mountType: 'bind' | 'volume' | 'tmpfs' = 'volume';
        if (source.startsWith('/') || source.startsWith('./') || source.startsWith('../')) {
          mountType = 'bind';
        }

        const mount: Mount = {
          Type: mountType,
          Source: source,
          Target: target,
        };

        // Check if readonly is specified in options
        if (options.includes('ro') || options.includes('readonly')) {
          mount.ReadOnly = true;
        }

        mounts.push(mount);
      }
    } else if (typeof volume === 'object' && volume !== null) {
      // Handle object format
      const mount: Mount = {
        Type: volume.type || 'volume',
        Target: volume.target || volume.destination || volume.mount_path || '',
      };

      if (volume.source) {
        mount.Source = volume.source;
      }

      if (volume.read_only !== undefined) {
        mount.ReadOnly = volume.read_only;
      }

      if (volume.volume && typeof volume.volume === 'object') {
        mount.VolumeOptions = volume.volume;
      }

      if (volume.bind && typeof volume.bind === 'object') {
        mount.BindOptions = volume.bind;
      }

      if (volume.tmpfs && typeof volume.tmpfs === 'object') {
        mount.TmpfsOptions = volume.tmpfs;
      }

      mounts.push(mount);
    }
  }

  return mounts;
}

/**
 * Adds volume mounts to the container spec
 */
export function addMountsToContainerSpec(
  containerSpec: any, 
  volumes: (string | any)[]
): any {
  const mounts = convertMounts(volumes);
  
  if (mounts.length > 0) {
    containerSpec.Mounts = mounts;
  }
  
  return containerSpec;
}