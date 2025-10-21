/**
 * Types representing Docker Engine API ServiceSpec
 * Based on Docker Engine API v1.45
 */

export interface ServiceSpec {
  Name: string;
  Labels?: { [key: string]: string };
  TaskTemplate: TaskSpec;
  Mode?: ServiceMode;
  UpdateConfig?: UpdateConfig;
  RollbackConfig?: UpdateConfig;
  Networks?: NetworkAttachmentConfig[];
  EndpointSpec?: EndpointSpec;
}

export interface TaskSpec {
  ContainerSpec: ContainerSpec;
  Resources?: ResourceRequirements;
  RestartPolicy?: RestartPolicy;
  Placement?: Placement;
  ForceUpdate?: number;
  Runtime?: string;
  Networks?: NetworkAttachmentConfig[];
  LogDriver?: Driver;
}

export interface ContainerSpec {
  Image: string;
  Labels?: { [key: string]: string };
  Command?: string[];
  Args?: string[];
  Env?: string[];
  Dir?: string;
  User?: string;
  Groups?: string[];
  Privileges?: Privileges;
  TTY?: boolean;
  OpenStdin?: boolean;
  ReadOnly?: boolean;
  Mounts?: Mount[];
  StopSignal?: string;
  StopGracePeriod?: number;
  HealthCheck?: HealthConfig;
  Hosts?: string[];
  DNSConfig?: DNSConfig;
  Secrets?: SecretReference[];
  Configs?: ConfigReference[];
  Isolation?: string;
  Init?: boolean;
  Sysctls?: { [key: string]: string };
  CapabilityAdd?: string[];
  CapabilityDrop?: string[];
}

export interface ResourceRequirements {
  Limits?: Limit;
  Reservation?: Resources;
}

export interface Limit {
  NanoCPUs?: number;
  MemoryBytes?: number;
  Pids?: number;
}

export interface Resources {
  NanoCPUs?: number;
  MemoryBytes?: number;
  GenericResources?: GenericResource[];
}

export interface GenericResource {
  NamedResourceSpec?: NamedGenericResource;
  DiscreteResourceSpec?: DiscreteGenericResource;
}

export interface NamedGenericResource {
  Kind: string;
  Value: string;
}

export interface DiscreteGenericResource {
  Kind: string;
  Value: number;
}

export interface ServiceMode {
  Replicated?: ReplicatedService;
  Global?: GlobalService;
}

export interface ReplicatedService {
  Replicas?: number;
}

export interface GlobalService {
  // This is a marker interface for global service mode
}

export interface UpdateConfig {
  Parallelism?: number;
  Delay?: number;
  FailureAction?: string;
  Monitor?: number;
  MaxFailureRatio?: number;
  Order?: string;
}

export interface NetworkAttachmentConfig {
  Target: string;
  Aliases?: string[];
  DriverOpts?: { [key: string]: string };
}

export interface EndpointSpec {
  Mode?: string;
  Ports?: PortConfig[];
}

export interface PortConfig {
  Name?: string;
  Protocol?: string;
  TargetPort: number;
  PublishedPort?: number;
  PublishMode?: string;
}

export interface Mount {
  Type: 'bind' | 'volume' | 'tmpfs' | 'namedpipe' | 'cluster';
  Source?: string;
  Target: string;
  ReadOnly?: boolean;
  Consistency?: string;
  BindOptions?: BindOptions;
  VolumeOptions?: VolumeOptions;
  TmpfsOptions?: TmpfsOptions;
}

export interface BindOptions {
  Propagation: string;
}

export interface VolumeOptions {
  NoCopy: boolean;
  Labels?: { [key: string]: string };
  DriverConfig?: Driver;
}

export interface TmpfsOptions {
  SizeBytes: number;
  Mode: number;
}

export interface RestartPolicy {
  Condition?: string;
  Delay?: number;
  MaxAttempts?: number;
  Window?: number;
}

export interface Placement {
  Constraints?: string[];
  Preferences?: PlacementPreference[];
  MaxReplicas?: number;
  Platforms?: Platform[];
}

export interface PlacementPreference {
  Spread: SpreadDescriptor;
}

export interface SpreadDescriptor {
  Spread: string;
}

export interface Platform {
  Architecture: string;
  OS: string;
}

export interface Driver {
  Name: string;
  Options?: { [key: string]: string };
}

export interface HealthConfig {
  Test?: string[];
  Interval?: number;
  Timeout?: number;
  Retries?: number;
  StartPeriod?: number;
}

export interface DNSConfig {
  Nameservers: string[];
  Search: string[];
  Options: string[];
}

export interface SecretReference {
  File: FileReference;
  SecretID: string;
  SecretName: string;
}

export interface ConfigReference {
  File: FileReference;
  ConfigID: string;
  ConfigName: string;
}

export interface FileReference {
  Name: string;
  UID: string;
  GID: string;
  Mode: number;
}

export interface Privileges {
  CredentialSpec?: CredentialSpec;
  SELinuxContext?: SELinuxContext;
}

export interface CredentialSpec {
  Config: string;
  File: string;
  Registry: string;
}

export interface SELinuxContext {
  Disable: boolean;
  User: string;
  Role: string;
  Type: string;
  Level: string;
}

/**
 * Types for Docker Compose
 */
export interface ComposeFile {
  version: string;
  services: { [name: string]: ServiceDefinition };
  networks?: { [name: string]: NetworkDefinition };
  volumes?: { [name: string]: VolumeDefinition };
  configs?: { [name: string]: ConfigDefinition };
  secrets?: { [name: string]: SecretDefinition };
}

export interface ServiceDefinition {
  image?: string;
  command?: string | string[];
  entrypoint?: string | string[];
  environment?: { [key: string]: string } | string[];
  ports?: (string | PortDefinition)[];
  volumes?: (string | VolumeDefinition)[];
  networks?: string[] | { [name: string]: NetworkAttachment };
  deploy?: DeployConfig;
  restart?: string;
  labels?: { [key: string]: string } | string[];
  logging?: LoggingConfig;
  hostname?: string;
  domainname?: string;
  user?: string;
  working_dir?: string;
  entrypoint?: string | string[];
  healthcheck?: HealthCheckConfig;
  secrets?: (string | ServiceSecret)[];
  configs?: (string | ServiceConfig)[];
  depends_on?: string[];
  cap_add?: string[];
  cap_drop?: string[];
  dns?: string | string[];
  dns_search?: string | string[];
  environment_file?: string | string[];
  expose?: string[];
  external_links?: string[];
  extra_hosts?: string[];
  labels?: { [key: string]: string } | string[];
  links?: string[];
  logging?: LoggingConfig;
  network_mode?: string;
  pid?: string;
  stdin_open?: boolean;
  tty?: boolean;
  ulimits?: { [name: string]: UlimitConfig };
  volumes?: (string | VolumeDefinition)[];
  [key: string]: any; // Allow for any additional properties
}

export interface PortDefinition {
  target: number;
  published: number;
  protocol?: string;
  mode?: string;
}

export interface VolumeDefinition {
  type: string;
  source?: string;
  target: string;
  read_only?: boolean;
  bind?: BindOptions;
  volume?: VolumeOptions;
  tmpfs?: TmpfsOptions;
}

export interface NetworkDefinition {
  driver?: string;
  driver_opts?: { [key: string]: string };
  ipam?: IPAMConfig;
  external?: boolean | ExternalConfig;
  internal?: boolean;
  attachable?: boolean;
  ingress?: boolean;
  labels?: { [key: string]: string } | string[];
}

export interface VolumeDefinition {
  driver?: string;
  driver_opts?: { [key: string]: string };
  external?: boolean | ExternalConfig;
  labels?: { [key: string]: string } | string[];
}

export interface ConfigDefinition {
  file?: string;
  external?: boolean | ExternalConfig;
  labels?: { [key: string]: string } | string[];
  template_driver?: string;
}

export interface SecretDefinition {
  file?: string;
  external?: boolean | ExternalConfig;
  labels?: { [key: string]: string } | string[];
  template_driver?: string;
}

export interface NetworkAttachment {
  aliases?: string[];
  ipv4_address?: string;
  ipv6_address?: string;
  link_local_ips?: string[];
  driver_opts?: { [key: string]: string };
}

export interface DeployConfig {
  replicas?: number;
  placement?: Placement;
  resources?: ResourcesConfig;
  restart_policy?: RestartPolicy;
  update_config?: UpdateConfig;
  rollback_config?: UpdateConfig;
  labels?: { [key: string]: string } | string[];
  constraints?: string[];
  preferences?: { spread: string }[];
  mode?: string;
  endpoint_mode?: string;
}

export interface ResourcesConfig {
  limits?: ResourceConfig;
  reservations?: ResourceConfig;
}

export interface ResourceConfig {
  cpus?: string | number;
  memory?: string;
  pids?: number;
  devices?: DeviceConfig[];
}

export interface DeviceConfig {
  capabilities?: string[];
  driver?: string;
  count?: number | string;
}

export interface LoggingConfig {
  driver?: string;
  options?: { [key: string]: string };
}

export interface HealthCheckConfig {
  test: string | string[];
  interval?: string;
  timeout?: string;
  retries?: number;
  start_period?: string;
}

export interface ServiceSecret {
  source: string;
  target?: string;
  uid?: string;
  gid?: string;
  mode?: number;
}

export interface ServiceConfig {
  source: string;
  target?: string;
  uid?: string;
  gid?: string;
  mode?: number;
}

export interface UlimitConfig {
  soft: number;
  hard: number;
}

export interface IPAMConfig {
  driver?: string;
  config?: IPAMPool[];
}

export interface IPAMPool {
  subnet?: string;
  ip_range?: string;
  gateway?: string;
  auxiliary_addresses?: { [key: string]: string };
}

export interface ExternalConfig {
  name?: string;
}