import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';

// 节点配置接口
interface NodeConfig {
  id: string;
  name: string;
  type: string;
  config: any;
}

// 基础节点组件
const BaseNode: React.FC<NodeProps<NodeConfig>> = ({ data }) => {
  return (
    <div className={`react-flow__node react-flow__node-${data.type}`}>
      <Handle
        type="target"
        position={Position.Left}
        style={{ top: '50%' }}
      />
      <div className="node-header">{data.name}</div>
      <div className="node-type">{data.type}</div>
      <Handle
        type="source"
        position={Position.Right}
        style={{ top: '50%' }}
      />
    </div>
  );
};

// 开始节点组件
const StartNode: React.FC<NodeProps<NodeConfig>> = ({ data }) => {
  return (
    <div className="react-flow__node react-flow__node-start">
      <div className="node-header">{data.name || '开始'}</div>
      <div className="node-type">开始节点</div>
      <Handle
        type="source"
        position={Position.Right}
        style={{ top: '50%' }}
      />
    </div>
  );
};

// 结束节点组件
const EndNode: React.FC<NodeProps<NodeConfig>> = ({ data }) => {
  return (
    <div className="react-flow__node react-flow__node-end">
      <Handle
        type="target"
        position={Position.Left}
        style={{ top: '50%' }}
      />
      <div className="node-header">{data.name || '结束'}</div>
      <div className="node-type">结束节点</div>
    </div>
  );
};

// 条件节点组件
const ConditionNode: React.FC<NodeProps<NodeConfig>> = ({ data }) => {
  return (
    <div className="react-flow__node react-flow__node-condition">
      <Handle
        type="target"
        position={Position.Left}
        style={{ top: '50%' }}
      />
      <div className="node-header">{data.name || '条件'}</div>
      <div className="node-type">条件节点</div>
      <Handle
        type="source"
        position={Position.Right}
        id="true"
        style={{ top: '30%' }}
      />
      <Handle
        type="source"
        position={Position.Right}
        id="false"
        style={{ top: '70%' }}
      />
    </div>
  );
};

// 并行节点组件
const ParallelNode: React.FC<NodeProps<NodeConfig>> = ({ data }) => {
  return (
    <div className="react-flow__node react-flow__node-parallel">
      <Handle
        type="target"
        position={Position.Left}
        style={{ top: '50%' }}
      />
      <div className="node-header">{data.name || '并行'}</div>
      <div className="node-type">并行节点</div>
      <Handle
        type="source"
        position={Position.Right}
        id="branch1"
        style={{ top: '20%' }}
      />
      <Handle
        type="source"
        position={Position.Right}
        id="branch2"
        style={{ top: '50%' }}
      />
      <Handle
        type="source"
        position={Position.Right}
        id="branch3"
        style={{ top: '80%' }}
      />
    </div>
  );
};

// AI模型节点组件
const AIModelNode: React.FC<NodeProps<NodeConfig>> = ({ data }) => {
  return (
    <div className="react-flow__node react-flow__node-ai_model">
      <Handle
        type="target"
        position={Position.Left}
        style={{ top: '50%' }}
      />
      <div className="node-header">{data.name || 'AI模型'}</div>
      <div className="node-type">AI模型节点</div>
      {data.config.model && (
        <div style={{ fontSize: '10px', marginTop: '5px' }}>
          模型: {data.config.model}
        </div>
      )}
      <Handle
        type="source"
        position={Position.Right}
        style={{ top: '50%' }}
      />
    </div>
  );
};

// 提示词模板节点组件
const PromptTemplateNode: React.FC<NodeProps<NodeConfig>> = ({ data }) => {
  return (
    <div className="react-flow__node react-flow__node-prompt_template">
      <Handle
        type="target"
        position={Position.Left}
        style={{ top: '50%' }}
      />
      <div className="node-header">{data.name || '提示词模板'}</div>
      <div className="node-type">提示词模板</div>
      {data.config.template && (
        <div style={{ fontSize: '10px', marginTop: '5px', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          模板: {data.config.template}
        </div>
      )}
      <Handle
        type="source"
        position={Position.Right}
        style={{ top: '50%' }}
      />
    </div>
  );
};

// 数据转换节点组件
const DataTransformNode: React.FC<NodeProps<NodeConfig>> = ({ data }) => {
  return (
    <div className="react-flow__node react-flow__node-data_transform">
      <Handle
        type="target"
        position={Position.Left}
        style={{ top: '50%' }}
      />
      <div className="node-header">{data.name || '数据转换'}</div>
      <div className="node-type">数据转换</div>
      {data.config.transform && (
        <div style={{ fontSize: '10px', marginTop: '5px' }}>
          转换: {data.config.transform}
        </div>
      )}
      <Handle
        type="source"
        position={Position.Right}
        style={{ top: '50%' }}
      />
    </div>
  );
};

// API调用节点组件
const ApiCallNode: React.FC<NodeProps<NodeConfig>> = ({ data }) => {
  return (
    <div className="react-flow__node react-flow__node-api_call">
      <Handle
        type="target"
        position={Position.Left}
        style={{ top: '50%' }}
      />
      <div className="node-header">{data.name || 'API调用'}</div>
      <div className="node-type">API调用</div>
      {data.config.url && (
        <div style={{ fontSize: '10px', marginTop: '5px', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          URL: {data.config.url}
        </div>
      )}
      <Handle
        type="source"
        position={Position.Right}
        style={{ top: '50%' }}
      />
    </div>
  );
};

// 导出所有自定义节点
export const customNodes = {
  start: StartNode,
  end: EndNode,
  condition: ConditionNode,
  parallel: ParallelNode,
  ai_model: AIModelNode,
  prompt_template: PromptTemplateNode,
  data_transform: DataTransformNode,
  api_call: ApiCallNode,
  default: BaseNode,
};
