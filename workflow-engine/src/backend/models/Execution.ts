import mongoose, { Document, Schema } from 'mongoose';
import { NodeStatus } from './Node';

// 执行状态枚举
export enum ExecutionStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  SUCCESS = 'success',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
  PAUSED = 'paused',
}

// 执行实例接口
export interface IExecution extends Document {
  workflowId: string;
  workflowVersion: number;
  status: ExecutionStatus;
  inputData: any;
  outputData: any;
  nodeExecutions: INodeExecution[];
  createdAt: Date;
  updatedAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  duration?: number;
  error?: any;
}

// 节点执行接口
export interface INodeExecution {
  nodeId: string;
  nodeType: string;
  status: NodeStatus;
  inputData: any;
  outputData: any;
  startedAt?: Date;
  completedAt?: Date;
  duration?: number;
  error?: any;
  logs: string[];
}

// 执行实例模式
export const ExecutionSchema: Schema = new Schema({
  workflowId: {
    type: Schema.Types.ObjectId,
    ref: 'Workflow',
    required: true,
  },
  workflowVersion: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: Object.values(ExecutionStatus),
    default: ExecutionStatus.PENDING,
  },
  inputData: Schema.Types.Mixed,
  outputData: Schema.Types.Mixed,
  nodeExecutions: [{
    nodeId: String,
    nodeType: String,
    status: String,
    inputData: Schema.Types.Mixed,
    outputData: Schema.Types.Mixed,
    startedAt: Date,
    completedAt: Date,
    duration: Number,
    error: Schema.Types.Mixed,
    logs: [String],
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  startedAt: Date,
  completedAt: Date,
  duration: Number,
  error: Schema.Types.Mixed,
});

// 导出模型
export default mongoose.model<IExecution>('Execution', ExecutionSchema);