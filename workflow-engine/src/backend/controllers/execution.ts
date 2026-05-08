import { Request, Response } from 'express';
import Execution, { ExecutionStatus } from '../models/Execution';

// 获取所有执行实例
export const getExecutions = async (req: Request, res: Response): Promise<void> => {
  try {
    const executions = await Execution.find().populate('workflowId');
    res.status(200).json(executions);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

// 获取单个执行实例
export const getExecutionById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const execution = await Execution.findById(id).populate('workflowId');
    if (!execution) {
      res.status(404).json({ error: 'Execution not found' });
      return;
    }
    res.status(200).json(execution);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

// 取消执行实例
export const cancelExecution = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const execution = await Execution.findById(id);
    if (!execution) {
      res.status(404).json({ error: 'Execution not found' });
      return;
    }

    // 只有运行中的执行才能被取消
    if (execution.status !== ExecutionStatus.RUNNING) {
      res.status(400).json({ error: 'Only running executions can be cancelled' });
      return;
    }

    // 更新执行状态为已取消
    execution.status = ExecutionStatus.CANCELLED;
    execution.completedAt = new Date();
    execution.duration = execution.completedAt.getTime() - (execution.startedAt?.getTime() || 0);
    await execution.save();

    res.status(200).json(execution);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

// 获取执行日志
export const getExecutionLogs = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const execution = await Execution.findById(id);
    if (!execution) {
      res.status(404).json({ error: 'Execution not found' });
      return;
    }

    // 提取所有节点执行的日志
    const logs = execution.nodeExecutions.flatMap(nodeExec => [
      `[${nodeExec.startedAt?.toISOString()}] Node ${nodeExec.nodeId} (${nodeExec.nodeType}) started`,
      ...nodeExec.logs.map(log => `[${nodeExec.startedAt?.toISOString()}] ${log}`),
      `[${nodeExec.completedAt?.toISOString()}] Node ${nodeExec.nodeId} (${nodeExec.nodeType}) ${nodeExec.status}${nodeExec.duration ? ` in ${nodeExec.duration}ms` : ''}`,
    ]);

    res.status(200).json({ logs });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};