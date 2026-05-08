import mongoose, { Document, Schema } from 'mongoose';

// 节点类型枚举
export enum NodeType {
  START = 'start',
  END = 'end',
  CONDITION = 'condition',
  PARALLEL = 'parallel',
  AI_MODEL = 'ai_model',
  PROMPT_TEMPLATE = 'prompt_template',
  VECTOR_SEARCH = 'vector_search',
  DATA_TRANSFORM = 'data_transform',
  API_CALL = 'api_call',
  DATABASE = 'database',
  HUMAN_REVIEW = 'human_review',
  CUSTOM = 'custom',
}

// 节点状态枚举
export enum NodeStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  SUCCESS = 'success',
  FAILED = 'failed',
  SKIPPED = 'skipped',
  WAITING = 'waiting',
}

// 节点定义接口
export interface INode extends Document {
  type: NodeType;
  name: string;
  description?: string;
  config: any;
  inputs: INodeIO[];
  outputs: INodeIO[];
  createdAt: Date;
  updatedAt: Date;
}

// 节点输入输出接口
export interface INodeIO {
  id: string;
  name: string;
  type: string;
  required?: boolean;
  defaultValue?: any;
  description?: string;
  schema?: any;
}

// 节点模式
export const NodeSchema: Schema = new Schema({
  type: {
    type: String,
    enum: Object.values(NodeType),
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  config: Schema.Types.Mixed,
  inputs: [{
    id: String,
    name: String,
    type: String,
    required: Boolean,
    defaultValue: Schema.Types.Mixed,
    description: String,
    schema: Schema.Types.Mixed,
  }],
  outputs: [{
    id: String,
    name: String,
    type: String,
    description: String,
    schema: Schema.Types.Mixed,
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// 导出模型
export default mongoose.model<INode>('Node', NodeSchema);