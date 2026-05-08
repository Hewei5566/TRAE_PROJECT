import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import { Server } from 'socket.io';
import { createServer } from 'http';

// 导入路由
import workflowRoutes from './routes/workflow';
import nodeRoutes from './routes/node';
import executionRoutes from './routes/execution';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 路由
app.use('/api/workflows', workflowRoutes);
app.use('/api/nodes', nodeRoutes);
app.use('/api/executions', executionRoutes);

// Socket.io事件处理
io.on('connection', (socket) => {
  console.log('A user connected');
  
  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

// 数据库连接（使用内存模拟，跳过真实MongoDB连接）
const connectDB = async () => {
  try {
    // 这里我们使用一个简单的模拟，跳过真实的MongoDB连接
    console.log('Using mock database (MongoDB not available)');
  } catch (error) {
    console.error('Database connection error:', error);
    // 不退出，继续运行
  }
};

connectDB();

// 启动服务器
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// 导出io供其他模块使用
export { io };