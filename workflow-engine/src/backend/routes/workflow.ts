import express from 'express';
import { createWorkflow, getWorkflows, getWorkflowById, updateWorkflow, deleteWorkflow, executeWorkflow } from '../controllers/workflow';

const router = express.Router();

// 工作流路由
router.post('/', createWorkflow);
router.get('/', getWorkflows);
router.get('/:id', getWorkflowById);
router.put('/:id', updateWorkflow);
router.delete('/:id', deleteWorkflow);
router.post('/:id/execute', executeWorkflow);

export default router;