import mongoose, { Document, Schema } from 'mongoose';

// 工作流状态枚举
export enum WorkflowStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DELETED = 'deleted',
}

// 工作流定义接口
export interface IWorkflow extends Document {
  name: string;
  description?: string;
  status: WorkflowStatus;
  nodes: string[]; // 节点ID数组
  edges: IEdge[];
  trigger: ITrigger;
  createdAt: Date;
  updatedAt: Date;
  version: number;
}

// 连线接口
export interface IEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  data?: any;
}

// 触发条件接口
export interface ITrigger {
  type: string;
  config: any;
}

// 工作流模式
export const WorkflowSchema: Schema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  status: {
    type: String,
    enum: Object.values(WorkflowStatus),
    default: WorkflowStatus.DRAFT,
  },
  nodes: [{
    type: Schema.Types.ObjectId,
    ref: 'Node',
  }],
  edges: [{
    id: String,
    source: String,
    target: String,
    sourceHandle: String,
    targetHandle: String,
    data: Schema.Types.Mixed,
  }],
  trigger: {
    type: {
      type: String,
      required: true,
    },
    config: Schema.Types.Mixed,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  version: {
    type: Number,
    default: 1,
  },
});

// 导出模型
export default mongoose.model<IWorkflow>('Workflow', WorkflowSchema);