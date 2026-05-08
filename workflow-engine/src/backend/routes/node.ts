import express from 'express';
import { createNode, getNodes, getNodeById, updateNode, deleteNode } from '../controllers/node';

const router = express.Router();

// 节点路由
router.post('/', createNode);
router.get('/', getNodes);
router.get('/:id', getNodeById);
router.put('/:id', updateNode);
router.delete('/:id', deleteNode);

export default router;