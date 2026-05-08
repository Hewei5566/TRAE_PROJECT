# 工作流引擎 (Workflow Engine)

一个类似 Coze 的可视化工作流引擎，支持拖拽式流程设计、节点配置、实时执行监控等功能。

## 功能特性

- 🔧 **可视化编辑器**: 基于 React Flow 的拖拽式流程图设计
- 📦 **丰富的节点库**: 支持多种节点类型，包括 AI 模型调用、数据转换、API 调用等
- 🔗 **灵活的连线**: 支持节点间的复杂连线和条件分支
- ⚡ **实时执行监控**: 实时查看工作流执行状态和日志
- 📊 **执行历史**: 查看历史执行记录和性能指标
- 🐳 **容器化部署**: 支持 Docker 和 Docker Compose 部署

## 技术栈

### 后端
- **语言**: TypeScript
- **框架**: Express
- **数据库**: MongoDB
- **实时通信**: Socket.io
- **工作流引擎**: 自定义 DAG 执行引擎

### 前端
- **语言**: TypeScript
- **框架**: React
- **可视化库**: React Flow
- **构建工具**: Vite

## 系统架构

### 核心组件

1. **工作流引擎**: 基于 DAG（有向无环图）的执行引擎，负责节点拓扑排序和执行
2. **节点系统**: 模块化节点设计，支持多种类型节点
3. **可视化编辑器**: 基于 React Flow 的拖拽式流程图编辑器
4. **执行监控**: 实时监控工作流执行状态和日志

### 数据模型

- **工作流定义**: 存储节点配置、连线关系、触发条件等
- **节点定义**: 存储节点类型、参数、输入输出 schema
- **执行实例**: 存储工作流执行的状态、结果、日志等
- **事件日志**: 存储工作流执行过程中的详细事件

## 快速开始

### 前提条件

- Node.js 18+
- MongoDB 6.0+
- Docker (可选，用于容器化部署)

### 本地开发

1. **安装依赖**

```bash
# 安装后端依赖
npm install

# 安装前端依赖
cd src/frontend
npm install
```

2. **启动开发服务器**

```bash
# 启动后端服务器
npm run dev:backend

# 启动前端开发服务器
npm run dev:frontend
```

3. **访问应用**

- 前端: http://localhost:3000
- 后端 API: http://localhost:3001

### Docker 部署

1. **使用 Docker Compose 部署**

```bash
docker-compose up -d
```

2. **访问应用**

- 应用地址: http://localhost:3001

## 使用指南

### 创建工作流

1. 从左侧节点库拖拽节点到画布
2. 连接节点形成流程
3. 点击节点配置参数
4. 保存工作流
5. 执行工作流

### 节点类型

- **开始节点**: 工作流的起始点
- **结束节点**: 工作流的结束点
- **条件节点**: 根据条件执行不同分支
- **并行节点**: 并行执行多个分支
- **AI模型节点**: 调用 AI 模型
- **提示词模板节点**: 渲染提示词模板
- **数据转换节点**: 转换数据格式
- **API调用节点**: 调用外部 API

### 执行监控

- 实时查看执行状态
- 查看节点执行详情
- 查看执行日志
- 查看输入输出数据

## API 文档

### 工作流 API

- `GET /api/workflows`: 获取所有工作流
- `GET /api/workflows/:id`: 获取单个工作流
- `POST /api/workflows`: 创建工作流
- `PUT /api/workflows/:id`: 更新工作流
- `DELETE /api/workflows/:id`: 删除工作流
- `POST /api/workflows/:id/execute`: 执行工作流

### 节点 API

- `GET /api/nodes`: 获取所有节点
- `GET /api/nodes/:id`: 获取单个节点
- `POST /api/nodes`: 创建节点
- `PUT /api/nodes/:id`: 更新节点
- `DELETE /api/nodes/:id`: 删除节点

### 执行实例 API

- `GET /api/executions`: 获取所有执行实例
- `GET /api/executions/:id`: 获取单个执行实例
- `POST /api/executions/:id/cancel`: 取消执行实例
- `GET /api/executions/:id/logs`: 获取执行日志

## 项目结构

```
.
├── src/
│   ├── backend/              # 后端代码
│   │   ├── controllers/      # 控制器
│   │   ├── engine/           # 工作流引擎
│   │   ├── models/           # 数据模型
│   │   ├── routes/           # 路由
│   │   └── index.ts          # 入口文件
│   └── frontend/             # 前端代码
│       ├── src/
│       │   ├── components/   # 自定义组件
│       │   ├── App.tsx       # 主应用组件
│       │   ├── main.tsx      # 入口文件
│       │   └── index.css     # 样式文件
│       ├── index.html        # HTML 模板
│       ├── package.json      # 前端依赖
│       └── vite.config.ts    # Vite 配置
├── package.json              # 后端依赖
├── tsconfig.backend.json     # 后端 TypeScript 配置
├── Dockerfile                # Docker 构建文件
└── docker-compose.yml        # Docker Compose 配置
```

## 开发计划

- [x] 基础工作流引擎
- [x] 可视化编辑器
- [x] 核心节点类型
- [x] 实时执行监控
- [x] 容器化部署
- [ ] 更丰富的节点类型
- [ ] 工作流版本控制
- [ ] 多用户协作
- [ ] 更强大的条件表达式支持
- [ ] 工作流模板市场

## 贡献指南

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 许可证

MIT License

## 联系方式

如有问题或建议，欢迎提交 Issue 或 Pull Request。