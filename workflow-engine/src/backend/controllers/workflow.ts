import { Request, Response } from 'express';
import Workflow, { IWorkflow } from '../models/Workflow';
import Node from '../models/Node';
import Execution from '../models/Execution';
import { WorkflowEngine } from '../engine/WorkflowEngine';

// 创建工作流
export const createWorkflow = async (req: Request, res: Response): Promise<void> => {
  try {
    const workflowData = req.body;
    const workflow = new Workflow(workflowData);
    await workflow.save();
    res.status(201).json(workflow);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

// 获取所有工作流
export const getWorkflows = async (req: Request, res: Response): Promise<void> => {
  try {
    const workflows = await Workflow.find();
    res.status(200).json(workflows);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

// 获取单个工作流
export const getWorkflowById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const workflow = await Workflow.findById(id).populate('nodes');
    if (!workflow) {
      res.status(404).json({ error: 'Workflow not found' });
      return;
    }
    res.status(200).json(workflow);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

// 更新工作流
export const updateWorkflow = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const workflowData = req.body;
    const workflow = await Workflow.findByIdAndUpdate(id, workflowData, { new: true });
    if (!workflow) {
      res.status(404).json({ error: 'Workflow not found' });
      return;
    }
    res.status(200).json(workflow);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

// 删除工作流
export const deleteWorkflow = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const workflow = await Workflow.findByIdAndDelete(id);
    if (!workflow) {
      res.status(404).json({ error: 'Workflow not found' });
      return;
    }
    res.status(200).json({ message: 'Workflow deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

// 执行工作流
export const executeWorkflow = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { inputData } = req.body;

    // 获取工作流
    const workflow = await Workflow.findById(id);
    if (!workflow) {
      res.status(404).json({ error: 'Workflow not found' });
      return;
    }

    // 获取工作流的所有节点
    const nodes = await Node.find({ _id: { $in: workflow.nodes } });

    // 创建执行实例
    const execution = new Execution({
      workflowId: workflow.id,
      workflowVersion: workflow.version,
      inputData,
      nodeExecutions: [],
    });
    await execution.save();

    // 创建工作流引擎并执行
    const engine = new WorkflowEngine(workflow, nodes, execution);
    const result = await engine.execute();

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};