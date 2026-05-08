import { Request, Response } from 'express';
import Node, { INode } from '../models/Node';

// 创建节点
export const createNode = async (req: Request, res: Response): Promise<void> => {
  try {
    const nodeData = req.body;
    const node = new Node(nodeData);
    await node.save();
    res.status(201).json(node);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

// 获取所有节点
export const getNodes = async (req: Request, res: Response): Promise<void> => {
  try {
    const nodes = await Node.find();
    res.status(200).json(nodes);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

// 获取单个节点
export const getNodeById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const node = await Node.findById(id);
    if (!node) {
      res.status(404).json({ error: 'Node not found' });
      return;
    }
    res.status(200).json(node);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

// 更新节点
export const updateNode = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const nodeData = req.body;
    const node = await Node.findByIdAndUpdate(id, nodeData, { new: true });
    if (!node) {
      res.status(404).json({ error: 'Node not found' });
      return;
    }
    res.status(200).json(node);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

// 删除节点
export const deleteNode = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const node = await Node.findByIdAndDelete(id);
    if (!node) {
      res.status(404).json({ error: 'Node not found' });
      return;
    }
    res.status(200).json({ message: 'Node deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};