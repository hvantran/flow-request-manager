export interface FlowRequest {
  id?: string;
  name: string;
  description: string;
  tags: string[];
  steps: FlowStep[];
  createdAt?: Date;
  updatedAt?: Date;
  status: FlowStatus;
  version?: number;
}

export interface FlowStep {
  id?: string;
  name: string;
  description?: string;
  order: number;
  httpMethod: HttpMethod;
  url: string;
  headers: Record<string, string>;
  queryParams: Record<string, string>;
  body?: any;
  authentication?: Authentication;
  validation?: ResponseValidation;
  dependencies: string[];
  timeout?: number;
  retryCount?: number;
  condition?: StepCondition;
}

export interface Authentication {
  type: AuthType;
  token?: string;
  username?: string;
  password?: string;
  apiKey?: string;
  apiKeyHeader?: string;
}

export interface ResponseValidation {
  expectedStatusCodes: number[];
  responseBodyValidation?: {
    jsonPath?: string;
    expectedValue?: any;
    operator?: ValidationOperator;
  };
  headerValidation?: Record<string, string>;
}

export interface StepCondition {
  field: string;
  operator: ConditionOperator;
  value: any;
  previousStepId?: string;
}

export enum FlowStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  ARCHIVED = 'ARCHIVED'
}

export enum HttpMethod {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  DELETE = 'DELETE',
  PATCH = 'PATCH',
  HEAD = 'HEAD',
  OPTIONS = 'OPTIONS'
}

export enum AuthType {
  NONE = 'NONE',
  BEARER_TOKEN = 'BEARER_TOKEN',
  BASIC_AUTH = 'BASIC_AUTH',
  API_KEY = 'API_KEY'
}

export enum ValidationOperator {
  EQUALS = 'EQUALS',
  NOT_EQUALS = 'NOT_EQUALS',
  CONTAINS = 'CONTAINS',
  NOT_CONTAINS = 'NOT_CONTAINS',
  GREATER_THAN = 'GREATER_THAN',
  LESS_THAN = 'LESS_THAN'
}

export enum ConditionOperator {
  EQUALS = 'EQUALS',
  NOT_EQUALS = 'NOT_EQUALS',
  GREATER_THAN = 'GREATER_THAN',
  LESS_THAN = 'LESS_THAN',
  EXISTS = 'EXISTS',
  NOT_EXISTS = 'NOT_EXISTS'
}

export interface FlowExecution {
  id: string;
  flowId: string;
  status: ExecutionStatus;
  startTime: Date;
  endTime?: Date;
  stepExecutions: StepExecution[];
  errorMessage?: string;
}

export interface StepExecution {
  stepId: string;
  status: ExecutionStatus;
  startTime: Date;
  endTime?: Date;
  httpStatus?: number;
  response?: any;
  errorMessage?: string;
  duration?: number;
}

export enum ExecutionStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED'
}
