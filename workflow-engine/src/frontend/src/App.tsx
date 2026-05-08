import React, { useState, useCallback, useRef } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  Connection,
  addEdge,
  useNodesState,
  useEdgesState,
  ReactFlowInstance,
  NodeTypes,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { io, Socket } from 'socket.io-client';
import { customNodes } from './components/CustomNodes';

// 节点类型定义
type NodeType = 
  | 'start' 
  | 'end' 
  | 'condition' 
  | 'parallel' 
  | 'ai_model' 
  | 'prompt_template' 
  | 'vector_search' 
  | 'data_transform' 
  | 'api_call' 
  | 'database' 
  | 'human_review';

// 节点配置接口
interface NodeConfig {
  id: string;
  name: string;
  type: NodeType;
  config: any;
}

// 执行状态类型
type ExecutionStatus = 'pending' | 'running' | 'success' | 'failed' | 'cancelled';

// 执行实例接口
interface Execution {
  id: string;
  status: ExecutionStatus;
  inputData: any;
  outputData: any;
  nodeExecutions: any[];
  logs: string[];
}

const App: React.FC = () => {
  // ReactFlow 状态
  const [nodes, setNodes, onNodesChange] = useNodesState<NodeConfig>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<Node<NodeConfig> | null>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);
  
  // 自定义节点类型
  const nodeTypes: NodeTypes = customNodes;
  
  // 执行状态
  const [execution, setExecution] = useState<Execution | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  
  // Socket.io 连接
  const socketRef = useRef<Socket | null>(null);
  
  // 初始化 Socket.io 连接
  React.useEffect(() => {
    socketRef.current = io('http://localhost:3001');
    
    // 监听执行事件
    socketRef.current.on('execution_started', (data) => {
      setExecution(data);
      setIsExecuting(true);
    });
    
    socketRef.current.on('execution_completed', (data) => {
      setExecution(data);
      setIsExecuting(false);
    });
    
    socketRef.current.on('execution_failed', (data) => {
      setExecution(data);
      setIsExecuting(false);
    });
    
    socketRef.current.on('node_started', (data) => {
      setExecution(prev => prev ? {...prev, nodeExecutions: [...prev.nodeExecutions, data.nodeExecution]} : prev);
    });
    
    socketRef.current.on('node_completed', (data) => {
      setExecution(prev => {
        if (!prev) return prev;
        const nodeExecutions = [...prev.nodeExecutions];
        const index = nodeExecutions.findIndex(ne => ne.nodeId === data.nodeExecution.nodeId);
        if (index !== -1) {
          nodeExecutions[index] = data.nodeExecution;
        } else {
          nodeExecutions.push(data.nodeExecution);
        }
        return {...prev, nodeExecutions};
      });
    });
    
    socketRef.current.on('node_failed', (data) => {
      setExecution(prev => {
        if (!prev) return prev;
        const nodeExecutions = [...prev.nodeExecutions];
        const index = nodeExecutions.findIndex(ne => ne.nodeId === data.nodeExecution.nodeId);
        if (index !== -1) {
          nodeExecutions[index] = data.nodeExecution;
        } else {
          nodeExecutions.push(data.nodeExecution);
        }
        return {...prev, nodeExecutions};
      });
    });
    
    return () => {
      socketRef.current?.disconnect();
    };
  }, []);
  
  // 节点面板数据
  const nodePalette = [
    { type: 'start', name: '开始节点' },
    { type: 'end', name: '结束节点' },
    { type: 'condition', name: '条件节点' },
    { type: 'parallel', name: '并行节点' },
    { type: 'ai_model', name: 'AI模型节点' },
    { type: 'prompt_template', name: '提示词模板' },
    { type: 'data_transform', name: '数据转换' },
    { type: 'api_call', name: 'API调用' },
  ];
  
  // 处理节点拖拽
  const onDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);
  
  // 处理节点放置
  const onDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      
      const type = event.dataTransfer.getData('application/reactflow');
      
      // 检查是否是有效的节点类型
      if (!type || !reactFlowInstance) {
        return;
      }
      
      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      
      // 创建新节点
      const newNode: Node<NodeConfig> = {
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: {
          id: `${type}-${Date.now()}`,
          name: nodePalette.find(np => np.type === type)?.name || type,
          type: type as NodeType,
          config: {},
        },
      };
      
      setNodes(nds => [...nds, newNode]);
    },
    [reactFlowInstance, setNodes, nodePalette]
  );
  
  // 处理节点选择
  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node<NodeConfig>) => {
      setSelectedNode(node);
    },
    [setSelectedNode]
  );
  
  // 处理画布点击（取消选择）
  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);
  
  // 处理连线
  const onConnect = useCallback(
    (params: Connection) => {
      setEdges(eds => addEdge(params, eds));
    },
    [setEdges]
  );
  
  // 更新节点配置
  const updateNodeConfig = useCallback(
    (key: string, value: any) => {
      if (!selectedNode) return;
      
      setNodes(nds =>
        nds.map(node =>
          node.id === selectedNode.id
            ? {
                ...node,
                data: {
                  ...node.data,
                  config: {
                    ...node.data.config,
                    [key]: value,
                  },
                },
              }
            : node
        )
      );
    },
    [selectedNode, setNodes]
  );
  
  // 保存工作流
  const saveWorkflow = useCallback(async () => {
    try {
      const response = await fetch('/api/workflows', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: '测试工作流',
          description: '测试工作流',
          status: 'active',
          nodes: nodes.map(node => node.id),
          edges: edges.map(edge => ({
            id: edge.id,
            source: edge.source,
            target: edge.target,
            sourceHandle: edge.sourceHandle,
            targetHandle: edge.targetHandle,
            data: edge.data,
          })),
          trigger: {
            type: 'manual',
            config: {},
          },
        }),
      });
      
      const workflow = await response.json();
      alert('工作流保存成功！');
      console.log('保存的工作流:', workflow);
    } catch (error) {
      console.error('保存工作流失败:', error);
      alert('保存工作流失败，请重试！');
    }
  }, [nodes, edges]);
  
  // 加载示例工作流
  const loadSampleWorkflow = useCallback(() => {
    // 创建示例节点
    const sampleNodes = [
      {
        id: 'start-1',
        type: 'start',
        position: { x: 100, y: 200 },
        data: {
          id: 'start-1',
          name: '开始',
          type: 'start',
          config: {},
        },
      },
      {
        id: 'ai_model-1',
        type: 'ai_model',
        position: { x: 300, y: 200 },
        data: {
          id: 'ai_model-1',
          name: 'AI模型调用',
          type: 'ai_model',
          config: {
            model: 'gpt-3.5-turbo',
            prompt: '你好，请介绍一下你自己。',
          },
        },
      },
      {
        id: 'data_transform-1',
        type: 'data_transform',
        position: { x: 500, y: 200 },
        data: {
          id: 'data_transform-1',
          name: '数据转换',
          type: 'data_transform',
          config: {
            transform: 'uppercase',
          },
        },
      },
      {
        id: 'end-1',
        type: 'end',
        position: { x: 700, y: 200 },
        data: {
          id: 'end-1',
          name: '结束',
          type: 'end',
          config: {},
        },
      },
    ];
    
    // 创建示例连线
    const sampleEdges = [
      {
        id: 'edge-1',
        source: 'start-1',
        target: 'ai_model-1',
      },
      {
        id: 'edge-2',
        source: 'ai_model-1',
        target: 'data_transform-1',
      },
      {
        id: 'edge-3',
        source: 'data_transform-1',
        target: 'end-1',
      },
    ];
    
    setNodes(sampleNodes);
    setEdges(sampleEdges);
  }, [setNodes, setEdges]);
  
  // 执行工作流
  const executeWorkflow = useCallback(async () => {
    try {
      const response = await fetch('/api/workflows', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: '测试工作流',
          description: '测试工作流',
          status: 'active',
          nodes: nodes.map(node => node.id),
          edges: edges.map(edge => ({
            id: edge.id,
            source: edge.source,
            target: edge.target,
            sourceHandle: edge.sourceHandle,
            targetHandle: edge.targetHandle,
            data: edge.data,
          })),
          trigger: {
            type: 'manual',
            config: {},
          },
        }),
      });
      
      const workflow = await response.json();
      
      // 执行工作流
      const executionResponse = await fetch(`/api/workflows/${workflow._id}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputData: {
            message: 'Hello, World!',
          },
        }),
      });
      
      const execution = await executionResponse.json();
      setExecution(execution);
      setIsExecuting(execution.status === 'running');
    } catch (error) {
      console.error('执行工作流失败:', error);
    }
  }, [nodes, edges]);
  
  // 渲染节点配置面板
  const renderNodeConfig = () => {
    if (!selectedNode) return null;
    
    const { data } = selectedNode;
    
    return (
      <div className="node-config">
        <h3>节点配置</h3>
        <div className="form-group">
          <label>节点名称</label>
          <input
            type="text"
            value={data.name}
            onChange={(e) => setNodes(nds =>
              nds.map(node =>
                node.id === selectedNode.id
                  ? { ...node, data: { ...node.data, name: e.target.value } }
                  : node
              )
            )}
          />
        </div>
        
        {/* 根据节点类型渲染不同的配置选项 */}
        {data.type === 'ai_model' && (
          <>
            <div className="form-group">
              <label>模型名称</label>
              <input
                type="text"
                value={data.config.model || ''}
                onChange={(e) => updateNodeConfig('model', e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>提示词</label>
              <textarea
                value={data.config.prompt || ''}
                onChange={(e) => updateNodeConfig('prompt', e.target.value)}
              />
            </div>
          </>
        )}
        
        {data.type === 'prompt_template' && (
          <div className="form-group">
            <label>模板内容</label>
            <textarea
              value={data.config.template || ''}
              onChange={(e) => updateNodeConfig('template', e.target.value)}
              placeholder="例如：你好，{{name}}！今天是{{date}}。"
            />
          </div>
        )}
        
        {data.type === 'data_transform' && (
          <div className="form-group">
            <label>转换类型</label>
            <select
              value={data.config.transform || 'uppercase'}
              onChange={(e) => updateNodeConfig('transform', e.target.value)}
            >
              <option value="uppercase">大写转换</option>
              <option value="lowercase">小写转换</option>
              <option value="trim">去除空格</option>
            </select>
          </div>
        )}
        
        {data.type === 'api_call' && (
          <>
            <div className="form-group">
              <label>API URL</label>
              <input
                type="text"
                value={data.config.url || ''}
                onChange={(e) => updateNodeConfig('url', e.target.value)}
                placeholder="https://api.example.com/endpoint"
              />
            </div>
            <div className="form-group">
              <label>请求方法</label>
              <select
                value={data.config.method || 'GET'}
                onChange={(e) => updateNodeConfig('method', e.target.value)}
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>
            </div>
          </>
        )}
      </div>
    );
  };
  
  // 渲染执行监控面板
  const renderExecutionPanel = () => {
    return (
      <div className="execution-panel">
        <h3>执行监控</h3>
        
        {/* 执行状态 */}
        <div className="execution-status">
          {execution ? (
            <>
              <span 
                className={`status-indicator status-${execution.status}`}
              />
              <span>{execution.status === 'pending' ? '等待中' : 
                     execution.status === 'running' ? '运行中' : 
                     execution.status === 'success' ? '成功' : 
                     execution.status === 'failed' ? '失败' : '已取消'}</span>
              {execution.duration && (
                <span style={{ marginLeft: '10px', fontSize: '12px', color: '#666' }}>
                  耗时: {execution.duration}ms
                </span>
              )}
            </>
          ) : (
            <>
              <span className="status-indicator status-pending" />
              <span>未执行</span>
            </>
          )}
        </div>
        
        {/* 执行操作按钮 */}
        <div style={{ marginTop: '10px', display: 'flex', gap: '5px' }}>
          <button 
            className="btn btn-primary" 
            onClick={executeWorkflow}
            disabled={isExecuting}
            style={{ flex: 1 }}
          >
            {isExecuting ? '执行中...' : '执行工作流'}
          </button>
        </div>
        
        {/* 执行日志 */}
        {execution && (
          <>
            <h4 style={{ marginTop: '15px', marginBottom: '10px', fontSize: '14px', fontWeight: 'bold' }}>
              执行日志
            </h4>
            <div className="execution-logs">
              {execution.nodeExecutions.length > 0 ? (
                execution.nodeExecutions.map((nodeExec, index) => (
                  <div key={index} className="log-entry">
                    <span style={{ marginRight: '5px' }}>
                      {nodeExec.status === 'running' ? '⏳' : 
                       nodeExec.status === 'success' ? '✅' : 
                       nodeExec.status === 'failed' ? '❌' : '⏸️'}
                    </span>
                    <span style={{ fontWeight: 'bold' }}>{nodeExec.nodeType}</span>
                    <span style={{ marginLeft: '5px', marginRight: '5px' }}>-</span>
                    <span>{nodeExec.status}</span>
                    {nodeExec.duration && (
                      <span style={{ marginLeft: '10px', fontSize: '11px', color: '#666' }}>
                        ({nodeExec.duration}ms)
                      </span>
                    )}
                    {nodeExec.error && (
                      <div style={{ marginTop: '5px', fontSize: '11px', color: '#f44336', paddingLeft: '20px' }}>
                        错误: {nodeExec.error}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="log-entry" style={{ color: '#999' }}>
                  暂无执行日志
                </div>
              )}
            </div>
            
            {/* 输入输出数据 */}
            <h4 style={{ marginTop: '15px', marginBottom: '10px', fontSize: '14px', fontWeight: 'bold' }}>
              数据信息
            </h4>
            <div style={{ fontSize: '12px', marginBottom: '10px' }}>
              <div style={{ marginBottom: '5px' }}>
                <strong>输入数据:</strong>
                <div style={{ marginTop: '3px', background: '#f5f5f5', padding: '5px', borderRadius: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {JSON.stringify(execution.inputData || {})}
                </div>
              </div>
              {execution.outputData && (
                <div>
                  <strong>输出数据:</strong>
                  <div style={{ marginTop: '3px', background: '#f5f5f5', padding: '5px', borderRadius: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {JSON.stringify(execution.outputData || {})}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
  };
  
  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">工作流编辑器</h1>
        <div className="app-actions">
          <button 
            className="btn btn-secondary" 
            onClick={saveWorkflow}
          >
            保存
          </button>
          <button className="btn btn-secondary">导出</button>
          <button className="btn btn-secondary">导入</button>
          <button 
            className="btn btn-primary" 
            onClick={loadSampleWorkflow}
          >
            加载示例
          </button>
        </div>
      </header>
      <div className="app-content">
        {/* 节点面板 */}
        <aside className="sidebar">
          <h2 className="sidebar-title">节点库</h2>
          <div className="node-palette">
            {nodePalette.map((node) => (
              <div
                key={node.type}
                className="palette-node"
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.setData('application/reactflow', node.type);
                  event.dataTransfer.effectAllowed = 'move';
                }}
              >
                {node.name}
              </div>
            ))}
          </div>
        </aside>
        
        {/* 流程画布 */}
        <div className="flow-container">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setReactFlowInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            fitView
            nodeTypes={nodeTypes}
          >
            <Background color="#aaa" gap={16} />
            <Controls />
            <MiniMap
              nodeStrokeWidth={3}
              zoomable
              pannable
            />
          </ReactFlow>
          
          {/* 节点配置面板 */}
          {renderNodeConfig()}
          
          {/* 执行监控面板 */}
          {renderExecutionPanel()}
        </div>
      </div>
    </div>
  );
};

export default App;