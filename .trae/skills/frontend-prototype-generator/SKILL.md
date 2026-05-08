---
name: 前端
description: Generates complete HTML/CSS/JS frontend prototypes from structured markdown prompts. Invoke when user provides a structured prompt with project overview, layout, requirements, mock data, and interaction details.
---

# 前端原型生成器

## 功能描述

该工具接收由产品经理助理生成的结构化提示词（包含7个章节），并严格按照提示词中的每一项要求，生成一个可直接运行的、交互完整的前端原型页面。输出为一个完整的、自包含的 `index.html` 文件代码，可直接在浏览器中打开运行。

## 输入输出示例

### 输入示例
```markdown
# 项目概述
体检套餐列表页，用于展示和预约体检套餐。核心功能包括：套餐列表展示、套餐详情查看、预约弹窗。

# 页面布局与视觉风格
- 整体结构：顶部导航栏、侧边栏（可选）、内容区
- 主色调：#0A6E7F（医疗风格）
- 圆角/阴影：卡片式布局，圆角4px，轻微阴影
- 响应式要求：适配桌面端和移动端

# 功能需求明细
1. 展示套餐列表，包含套餐名称、价格、明细
2. 点击套餐卡片显示详情
3. 点击预约按钮弹出预约表单
4. 表单包含基本个人信息填写
5. 提交预约后显示成功提示

# 模拟数据定义
```json
[
  {
    "id": 1,
    "name": "基础体检套餐",
    "price": 399,
    "details": ["血常规", "尿常规", "肝功能", "心电图"]
  },
  {
    "id": 2,
    "name": "全面体检套餐",
    "price": 899,
    "details": ["血常规", "尿常规", "肝功能", "心电图", "B超", "CT扫描"]
  }
]
```

# 交互行为描述
- 点击套餐卡片：展开/显示套餐详情
- 点击预约按钮：弹出预约表单
- 提交预约：显示成功提示（alert）
- 取消预约：关闭弹窗

# 技术实现要求
- HTML/CSS/JS
- 推荐使用Tailwind CDN + Font Awesome
- 无需后端，移动端适配
- 静态数据渲染

# 交付标准
要求前端生成一个独立的 `index.html` 文件，可直接在浏览器运行。

请根据以上需求生成一个完整的 HTML/CSS/JS 原型代码。
```

### 输出示例
```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>体检套餐列表</title>
    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Font Awesome CDN -->
    <link href="https://cdn.jsdelivr.net/npm/font-awesome@4.7.0/css/font-awesome.min.css" rel="stylesheet">
    <style>
        :root {
            --primary-color: #0A6E7F;
        }
        .card {
            transition: all 0.3s ease;
        }
        .card:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
        }
        .modal {
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.5);
            z-index: 50;
        }
        .modal-content {
            background-color: white;
            border-radius: 4px;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
            max-width: 500px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
        }
    </style>
</head>
<body class="bg-gray-50">
    <!-- 导航栏 -->
    <nav class="bg-[#0A6E7F] text-white shadow-md">
        <div class="container mx-auto px-4 py-3 flex justify-between items-center">
            <h1 class="text-xl font-bold">体检系统</h1>
            <div>
                <button class="px-4 py-2 bg-white text-[#0A6E7F] rounded hover:bg-gray-100 transition">登录</button>
            </div>
        </div>
    </nav>

    <!-- 内容区 -->
    <div class="container mx-auto px-4 py-8">
        <h2 class="text-2xl font-bold mb-6 text-center">体检套餐列表</h2>
        
        <!-- 套餐卡片容器 -->
        <div id="package-container" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <!-- 卡片将通过JS动态生成 -->
        </div>
    </div>

    <!-- 预约弹窗 -->
    <div id="appointment-modal" class="modal flex items-center justify-center">
        <div class="modal-content p-6">
            <div class="flex justify-between items-center mb-4">
                <h3 class="text-xl font-bold">预约体检</h3>
                <button id="close-modal" class="text-gray-500 hover:text-gray-700">
                    <i class="fa fa-times text-xl"></i>
                </button>
            </div>
            
            <form id="appointment-form">
                <input type="hidden" id="package-id">
                
                <div class="mb-4">
                    <label class="block text-sm font-medium text-gray-700 mb-1">套餐名称</label>
                    <input type="text" id="package-name" class="w-full px-3 py-2 border border-gray-300 rounded" readonly>
                </div>
                
                <div class="mb-4">
                    <label class="block text-sm font-medium text-gray-700 mb-1">姓名</label>
                    <input type="text" id="name" class="w-full px-3 py-2 border border-gray-300 rounded" required>
                </div>
                
                <div class="mb-4">
                    <label class="block text-sm font-medium text-gray-700 mb-1">手机号</label>
                    <input type="tel" id="phone" class="w-full px-3 py-2 border border-gray-300 rounded" required>
                    <p id="phone-error" class="text-red-500 text-sm mt-1 hidden">请输入有效的手机号码</p>
                </div>
                
                <div class="mb-4">
                    <label class="block text-sm font-medium text-gray-700 mb-1">预约日期</label>
                    <input type="date" id="date" class="w-full px-3 py-2 border border-gray-300 rounded" required>
                </div>
                
                <div class="flex justify-end space-x-4 pt-4">
                    <button type="button" id="cancel-appointment" class="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100 transition">取消</button>
                    <button type="submit" class="px-4 py-2 bg-[#0A6E7F] text-white rounded hover:bg-opacity-90 transition">提交预约</button>
                </div>
            </form>
        </div>
    </div>

    <script>
        // 模拟数据
        const packages = [
            {
                "id": 1,
                "name": "基础体检套餐",
                "price": 399,
                "details": ["血常规", "尿常规", "肝功能", "心电图"]
            },
            {
                "id": 2,
                "name": "全面体检套餐",
                "price": 899,
                "details": ["血常规", "尿常规", "肝功能", "心电图", "B超", "CT扫描"]
            }
        ];

        // 渲染套餐卡片
        function renderPackages() {
            const container = document.getElementById('package-container');
            container.innerHTML = '';
            
            packages.forEach(pkg => {
                const card = document.createElement('div');
                card.className = 'card bg-white rounded-lg shadow p-6';
                
                card.innerHTML = `
                    <h3 class="text-xl font-bold mb-2">${pkg.name}</h3>
                    <p class="text-2xl font-bold text-[#0A6E7F] mb-4">¥${pkg.price}</p>
                    <div class="mb-4">
                        <h4 class="font-medium mb-2">套餐明细：</h4>
                        <ul class="list-disc pl-5">
                            ${pkg.details.map(detail => `<li>${detail}</li>`).join('')}
                        </ul>
                    </div>
                    <button class="book-btn w-full py-2 bg-[#0A6E7F] text-white rounded hover:bg-opacity-90 transition" data-id="${pkg.id}">预约</button>
                `;
                
                container.appendChild(card);
            });
            
            // 添加预约按钮事件
            document.querySelectorAll('.book-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const packageId = parseInt(this.getAttribute('data-id'));
                    const pkg = packages.find(p => p.id === packageId);
                    
                    // 填充表单
                    document.getElementById('package-id').value = pkg.id;
                    document.getElementById('package-name').value = pkg.name;
                    
                    // 显示弹窗
                    document.getElementById('appointment-modal').style.display = 'flex';
                });
            });
        }

        // 关闭弹窗
        function closeModal() {
            document.getElementById('appointment-modal').style.display = 'none';
            document.getElementById('appointment-form').reset();
            document.getElementById('phone-error').classList.add('hidden');
        }

        // 表单验证
        function validateForm() {
            const phone = document.getElementById('phone').value;
            const phoneRegex = /^1[3-9]\d{9}$/;
            
            if (!phoneRegex.test(phone)) {
                document.getElementById('phone-error').classList.remove('hidden');
                return false;
            }
            
            return true;
        }

        // 初始化
        document.addEventListener('DOMContentLoaded', function() {
            renderPackages();
            
            // 关闭弹窗事件
            document.getElementById('close-modal').addEventListener('click', closeModal);
            document.getElementById('cancel-appointment').addEventListener('click', closeModal);
            
            // 点击遮罩关闭弹窗
            document.getElementById('appointment-modal').addEventListener('click', function(e) {
                if (e.target === this) {
                    closeModal();
                }
            });
            
            // 表单提交事件
            document.getElementById('appointment-form').addEventListener('submit', function(e) {
                e.preventDefault();
                
                if (validateForm()) {
                    alert('预约成功！我们会尽快与您联系。');
                    closeModal();
                }
            });
        });
    </script>
</body>
</html>
```

## 工作流程

1. 接收用户提供的结构化提示词（包含7个章节）
2. 解析提示词中的项目概述、页面布局、功能需求、模拟数据、交互行为和技术实现要求
3. 根据解析结果生成完整的HTML/CSS/JS代码
4. 确保代码满足所有要求：响应式设计、交互完整、无后端依赖
5. 输出完整的HTML代码，可直接在浏览器中运行

## 实现细则

1. **解析提示词**：提取“功能需求明细”中的每个操作点，逐一用代码实现
2. **视觉风格**：严格按照“页面布局与视觉风格”中的颜色、圆角、间距、字体等要求
3. **模拟数据**：将提示词中提供的JSON数据复制到JS变量中，用`map`或循环生成HTML
4. **交互反馈**：
   - 弹出模态框（遮罩层 + 内容层，可通过取消/关闭按钮或点击遮罩关闭）
   - 表单验证（如手机号正则）在提交时检查，错误信息显示在模态框内
   - 所有操作成功后，用`alert`或动态提示条告知用户
5. **无后端依赖**：不使用fetch/ajax/localStorage等复杂存储，所有操作仅影响当前DOM或弹窗
6. **图表处理**：若提示词要求图表，引入Chart.js CDN，并用提示词中给出的示例数据初始化
7. **交付质量**：代码缩进清晰，添加必要注释，避免全局样式污染

## 限制

- 不生成任何后端代码（Node、PHP等）
- 不使用Vue/React/Angular等框架（除非提示词明确允许），原生JS优先
- 不包含外部图片资源（可使用Font Awesome图标或Unicode字符代替）
- 不遗漏提示词中任何功能点

## 适用场景

- 当用户提供了结构化的前端开发提示词时
- 当需要快速生成可交互的前端原型页面时
- 当需要验证产品需求的可行性时