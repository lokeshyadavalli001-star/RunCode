import type { ExecutionRequest, ExecutionResult } from '@/types/compiler';

export interface ExecutionProvider {
  readonly name: string;
  execute(request: ExecutionRequest): Promise<ExecutionResult>;
}
