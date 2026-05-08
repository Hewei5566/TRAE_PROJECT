import express from 'express';
import { getExecutions, getExecutionById, cancelExecution, getExecutionLogs } from '../controllers/execution';

const router = express.Router();

// 执行实例路由
router.get('/', getExecutions);
router.get('/:id', getExecutionById);
router.post('/:id/cancel', cancelExecution);
router.get('/:id/logs', getExecutionLogs);

export default router;