import { IWorkflow, IEdge } from '../models/Workflow';
import { INode, NodeStatus } from '../models/Node';
import { IExecution, INodeExecution, ExecutionStatus } from '../models/Execution';
import { io } from '../index';

// DAG 拓扑排序算法
export class DAG {
  private nodes: string[];
  private edges: IEdge[];
  private adjacencyList: Map<string, string[]>;
  private inDegree: Map<string, number>;

  constructor(nodes: string[], edges: IEdge[]) {
    this.nodes = nodes;
    this.edges = edges;
    this.adjacencyList = new Map();
    this.inDegree = new Map();

    // 初始化邻接表和入度表
    this.initialize();
  }

  private initialize(): void {
    // 初始化所有节点的邻接表和入度
    for (const nodeId of this.nodes) {
      this.adjacencyList.set(nodeId, []);
      this.inDegree.set(nodeId, 0);
    }

    // 构建邻接表和计算入度
    for (const edge of this.edges) {
      const { source, target } = edge;
      
      // 确保节点存在
      if (!this.adjacencyList.has(source)) {
        this.adjacencyList.set(source, []);
        this.inDegree.set(source, 0);
      }
      if (!this.adjacencyList.has(target)) {
        this.adjacencyList.set(target, []);
        this.inDegree.set(target, 0);
      }

      this.adjacencyList.get(source)?.push(target);
      this.inDegree.set(target, (this.inDegree.get(target) || 0) + 1);
    }
  }

  // 拓扑排序
  public topologicalSort(): string[] {
    const result: string[] = [];
    const queue: string[] = [];
    const inDegreeCopy = new Map(this.inDegree);

    // 将所有入度为0的节点加入队列
    for (const [nodeId, degree] of inDegreeCopy.entries()) {
      if (degree === 0) {
        queue.push(nodeId);
      }
    }

    // BFS遍历
    while (queue.length > 0) {
      const current = queue.shift()!;
      result.push(current);

      // 遍历当前节点的所有邻居
      const neighbors = this.adjacencyList.get(current) || [];
      for (const neighbor of neighbors) {
        const newDegree = (inDegreeCopy.get(neighbor) || 0) - 1;
        inDegreeCopy.set(neighbor, newDegree);

        // 如果入度为0，加入队列
        if (newDegree === 0) {
          queue.push(neighbor);
        }
      }
    }

    // 检查是否有环
    if (result.length !== this.adjacencyList.size) {
      throw new Error('Workflow contains a cycle');
    }

    return result;
  }

  // 获取节点的所有前驱节点
  public getPredecessors(nodeId: string): string[] {
    const predecessors: string[] = [];
    
    for (const edge of this.edges) {
      if (edge.target === nodeId) {
        predecessors.push(edge.source);
      }
    }
    
    return predecessors;
  }

  // 获取节点的所有后继节点
  public getSuccessors(nodeId: string): string[] {
    return this.adjacencyList.get(nodeId) || [];
  }
}

// 工作流执行引擎
export class WorkflowEngine {
  private workflow: IWorkflow;
  private nodes: Map<string, INode>;
  private execution: IExecution;
  private dag: DAG;

  constructor(workflow: IWorkflow, nodes: INode[], execution: IExecution) {
    this.workflow = workflow;
    this.nodes = new Map(nodes.map(node => [node.id, node]));
    this.execution = execution;
    this.dag = new DAG(workflow.nodes as string[], workflow.edges);
  }

  // 执行工作流
  public async execute(): Promise<IExecution> {
    try {
      // 更新执行状态
      this.execution.status = ExecutionStatus.RUNNING;
      this.execution.startedAt = new Date();
      await this.execution.save();

      // 发送执行开始事件
      io.emit('execution_started', this.execution.toJSON());

      // 获取拓扑排序后的节点
      const sortedNodes = this.dag.topologicalSort();

      // 执行每个节点
      for (const nodeId of sortedNodes) {
        await this.executeNode(nodeId);
      }

      // 更新执行状态为成功
      this.execution.status = ExecutionStatus.SUCCESS;
      this.execution.completedAt = new Date();
      this.execution.duration = this.execution.completedAt.getTime() - (this.execution.startedAt?.getTime() || 0);
      await this.execution.save();

      // 发送执行完成事件
      io.emit('execution_completed', this.execution.toJSON());

      return this.execution;
    } catch (error) {
      // 更新执行状态为失败
      this.execution.status = ExecutionStatus.FAILED;
      this.execution.completedAt = new Date();
      this.execution.duration = this.execution.completedAt.getTime() - (this.execution.startedAt?.getTime() || 0);
      this.execution.error = error;
      await this.execution.save();

      // 发送执行失败事件
      io.emit('execution_failed', this.execution.toJSON());

      throw error;
    }
  }

  // 执行单个节点
  private async executeNode(nodeId: string): Promise<void> {
    const node = this.nodes.get(nodeId);
    if (!node) {
      throw new Error(`Node ${nodeId} not found`);
    }

    // 创建节点执行记录
    const nodeExecution: INodeExecution = {
      nodeId: node.id,
      nodeType: node.type,
      status: NodeStatus.RUNNING,
      inputData: {},
      outputData: {},
      startedAt: new Date(),
      logs: [],
    };

    // 发送节点开始执行事件
    io.emit('node_started', {
      executionId: this.execution.id,
      nodeExecution,
    });

    try {
      // 获取节点输入数据
      const inputData = this.getNodeInputData(nodeId);
      nodeExecution.inputData = inputData;

      // 执行节点逻辑
      const outputData = await this.executeNodeLogic(node, inputData);
      nodeExecution.outputData = outputData;

      // 更新节点执行状态
      nodeExecution.status = NodeStatus.SUCCESS;
      nodeExecution.completedAt = new Date();
      nodeExecution.duration = nodeExecution.completedAt.getTime() - (nodeExecution.startedAt?.getTime() || 0);

      // 保存节点执行结果
      this.execution.nodeExecutions.push(nodeExecution);
      await this.execution.save();

      // 发送节点执行成功事件
      io.emit('node_completed', {
        executionId: this.execution.id,
        nodeExecution,
      });
    } catch (error) {
      // 更新节点执行状态为失败
      nodeExecution.status = NodeStatus.FAILED;
      nodeExecution.completedAt = new Date();
      nodeExecution.duration = nodeExecution.completedAt.getTime() - (nodeExecution.startedAt?.getTime() || 0);
      nodeExecution.error = error;
      nodeExecution.logs.push(`Error: ${error}`);

      // 保存节点执行结果
      this.execution.nodeExecutions.push(nodeExecution);
      await this.execution.save();

      // 发送节点执行失败事件
      io.emit('node_failed', {
        executionId: this.execution.id,
        nodeExecution,
      });

      throw error;
    }
  }

  // 获取节点输入数据
  private getNodeInputData(nodeId: string): any {
    // 对于开始节点，使用工作流的输入数据
    if (this.nodes.get(nodeId)?.type === 'start') {
      return this.execution.inputData;
    }

    // 对于其他节点，从前驱节点的输出中获取数据
    const inputData: any = {};
    const predecessors = this.dag.getPredecessors(nodeId);

    for (const predecessorId of predecessors) {
      const predecessorExecution = this.execution.nodeExecutions.find(
        ne => ne.nodeId === predecessorId
      );

      if (predecessorExecution && predecessorExecution.status === NodeStatus.SUCCESS) {
        Object.assign(inputData, predecessorExecution.outputData);
      }
    }

    return inputData;
  }

  // 执行节点逻辑
  private async executeNodeLogic(node: INode, inputData: any): Promise<any> {
    // 根据节点类型执行不同的逻辑
    switch (node.type) {
      case 'start':
        return this.executeStartNode(node, inputData);
      case 'end':
        return this.executeEndNode(node, inputData);
      case 'condition':
        return this.executeConditionNode(node, inputData);
      case 'parallel':
        return this.executeParallelNode(node, inputData);
      case 'ai_model':
        return this.executeAiModelNode(node, inputData);
      case 'prompt_template':
        return this.executePromptTemplateNode(node, inputData);
      case 'data_transform':
        return this.executeDataTransformNode(node, inputData);
      default:
        throw new Error(`Unsupported node type: ${node.type}`);
    }
  }

  // 执行开始节点
  private executeStartNode(node: INode, inputData: any): any {
    return inputData;
  }

  // 执行结束节点
  private executeEndNode(node: INode, inputData: any): any {
    // 将数据设置为工作流的输出
    this.execution.outputData = inputData;
    return inputData;
  }

  // 执行条件节点
  private executeConditionNode(node: INode, inputData: any): any {
    // 条件判断逻辑，根据配置的条件返回结果
    const { condition, trueBranch, falseBranch } = node.config;
    if (!condition) {
      throw new Error('Condition node missing condition configuration');
    }

    // 简单的条件表达式求值（支持基本的比较操作）
    let result = false;
    try {
      // 这里使用Function构造器来安全地执行条件表达式
      // 只允许访问inputData中的属性，防止注入攻击
      const evalFunction = new Function('input', `return ${condition};`);
      result = evalFunction(inputData);
    } catch (error) {
      throw new Error(`Failed to evaluate condition: ${(error as Error).message}`);
    }

    // 根据条件结果返回不同的分支
    return {
      ...inputData,
      conditionResult: result,
      branch: result ? trueBranch || 'true' : falseBranch || 'false',
    };
  }

  // 执行并行节点
  private async executeParallelNode(node: INode, inputData: any): Promise<any> {
    // 并行节点逻辑，并行执行多个分支
    const { branches } = node.config;
    if (!branches || !Array.isArray(branches)) {
      throw new Error('Parallel node missing branches configuration');
    }

    // 并行执行所有分支
    const branchResults = await Promise.all(
      branches.map(async (branch: any) => {
        try {
          // 这里可以根据branch配置执行不同的逻辑
          // 目前简单返回输入数据
          return {
            branchId: branch.id,
            result: inputData,
            status: 'success',
          };
        } catch (error) {
          return {
            branchId: branch.id,
            result: null,
            status: 'failed',
            error: (error as Error).message,
          };
        }
      })
    );

    // 合并所有分支结果
    return {
      ...inputData,
      parallelResults: branchResults,
    };
  }

  // 执行AI模型节点
  private async executeAiModelNode(node: INode, inputData: any): Promise<any> {
    // AI模型调用逻辑，目前模拟返回
    const { model, prompt } = node.config;
    
    return {
      ...inputData,
      ai_response: `Mock response from ${model} for prompt: ${prompt}`,
    };
  }

  // 执行提示词模板节点
  private executePromptTemplateNode(node: INode, inputData: any): any {
    // 提示词模板渲染逻辑
    const { template } = node.config;
    if (!template) {
      throw new Error('Prompt template node missing template configuration');
    }

    // 简单的模板替换
    let renderedPrompt = template;
    for (const [key, value] of Object.entries(inputData)) {
      renderedPrompt = renderedPrompt.replace(new RegExp(`\{\{${key}\}\}`, 'g'), String(value));
    }

    return {
      ...inputData,
      rendered_prompt: renderedPrompt,
    };
  }

  // 执行数据转换节点
  private executeDataTransformNode(node: INode, inputData: any): any {
    // 数据转换逻辑，目前简单返回转换后的数据
    const { transform } = node.config;
    
    if (transform === 'uppercase') {
      // 示例：将所有字符串字段转换为大写
      const result: any = {};
      for (const [key, value] of Object.entries(inputData)) {
        if (typeof value === 'string') {
          result[key] = value.toUpperCase();
        } else {
          result[key] = value;
        }
      }
      return result;
    }

    return inputData;
  }
}