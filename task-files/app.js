// 固定的Bearer Token
const BEARER_TOKEN = 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjBlZDNlNWM1LWUwY2EtNDVjZC05MjI1LTJjZmNhODEwNmYyMSJ9.eyJpc3MiOiJodHRwczovL2FwaS5jb3plLmNuIiwiYXVkIjpbIldiUmlmMFJaYTNRNU5QaHZUMGdNeDFvTDRjVzBCSHJCIl0sImV4cCI6ODIxMDI2Njg3Njc5OSwiaWF0IjoxNzcyNDE2ODE3LCJzdWIiOiJzcGlmZmU6Ly9hcGkuY296ZS5jbi93b3JrbG9hZF9pZGVudGl0eS9pZDo3NjExNTU3ODQ1MDQ1MDg0MTYwIiwic3JjIjoiaW5ib3VuZF9hdXRoX2FjY2Vzc190b2tlbl9pZDo3NjEyNDcyMjY0NTY2NTA1NDcyIn0.pefB0hcldHqNdU-kmKXMELp16vnjfiJqKtARjy9l_Kpd_a8XYd80YytV-41a8VDLvjqG7f0yTsKkJQc045A2j-7od09wA_xoSatIm3l6FGqC_8a2vNjuBbU8QM7xBWNNCE1f0kvsbIIoi9bBdzyNgBfuMDod0PNtIyhhM2rQUTZHV8vQtum_QRmRWjNTIdVN0bUiNDaJVJw1NRiDesA1NTSwcq0-2oHNdkZDyx3XhJEICLC5iI3Q91c2GdyjURvogEIVbofcQ6C5aJRHiIrBqV0I9pHkceZ136K75hZvyJBl-hWHMohC7ezTj9HPjw-Wp0a8JT3OT-kdR3QjgFfSoA';

// 保存文件夹路径
const SAVE_FOLDER = 'downloads';

// 当前需求数量
let requirementCount = 1;

// 初始化
function init() {
    setupAddRequirement();
    setupRemoveRequirement();
    setupStartBatch();
    setupFileUploads();
}

// 设置添加需求按钮
function setupAddRequirement() {
    const addBtn = document.getElementById('addRequirementBtn');
    addBtn.addEventListener('click', addRequirement);
}

// 设置删除需求按钮
function setupRemoveRequirement() {
    document.addEventListener('click', (e) => {
        if (e.target.closest('.remove-requirement-btn')) {
            const requirementItem = e.target.closest('.requirement-item');
            removeRequirement(requirementItem);
        }
    });
}

// 设置开始批量处理按钮
function setupStartBatch() {
    const startBtn = document.getElementById('startBatchBtn');
    startBtn.addEventListener('click', startBatchProcessing);
}

// 添加需求表单
function addRequirement() {
    requirementCount++;
    const index = requirementCount - 1;
    
    const requirementItem = document.createElement('div');
    requirementItem.className = 'requirement-item mb-5 p-4 border border-primary rounded-4';
    requirementItem.dataset.index = index;
    
    requirementItem.innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
            <h4 class="mb-0">需求 ${requirementCount}</h4>
            <button type="button" class="btn btn-danger btn-sm remove-requirement-btn">
                <span>×</span> 删除
            </button>
        </div>
        
        <!-- 需求名称 -->
        <div class="form-group">
            <label class="form-label">需求名称（可选）</label>
            <input type="text" class="form-control" name="requirementName[]" placeholder="请输入需求名称，不填则使用默认文件名">
        </div>
        
        <!-- 需求详情 -->
        <div class="form-group">
            <label class="form-label">需求详情文本 *</label>
            <textarea class="form-control" name="requirementDetail[]" placeholder="请详细描述您的需求..." required></textarea>
        </div>
        
        <!-- 需求原型 -->
        <div class="form-group">
            <label class="form-label">需求原型文本 *</label>
            <textarea class="form-control" name="requirementPrototype[]" placeholder="请描述您的需求原型..." required></textarea>
        </div>
        
        <!-- 截图上传 -->
        <div class="screenshots-section">
            <h3 class="section-title">需求页面截图 * (至少1张，最多3张)</h3>
            <p class="help-text">支持PNG、JPG等图片格式，单张图片不超过5MB</p>
            
            <div class="upload-container">
                <!-- 上传框1 -->
                <div class="upload-box">
                    <input type="file" name="screenshots_${index}[]" accept="image/*" required>
                    <div class="upload-icon">📸</div>
                    <div class="upload-text">点击或拖拽<br><strong>上传截图 1</strong></div>
                    <div class="file-info-container"></div>
                </div>
                
                <!-- 上传框2 -->
                <div class="upload-box">
                    <input type="file" name="screenshots_${index}[]" accept="image/*">
                    <div class="upload-icon">📸</div>
                    <div class="upload-text">点击或拖拽<br><strong>上传截图 2</strong></div>
                    <div class="file-info-container"></div>
                </div>
                
                <!-- 上传框3 -->
                <div class="upload-box">
                    <input type="file" name="screenshots_${index}[]" accept="image/*">
                    <div class="upload-icon">📸</div>
                    <div class="upload-text">点击或拖拽<br><strong>上传截图 3</strong></div>
                    <div class="file-info-container"></div>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('requirementsList').appendChild(requirementItem);
    
    // 设置新添加的上传框
    setupFileUploads();
}

// 删除需求表单
function removeRequirement(requirementItem) {
    if (!requirementItem) return;
    
    // 确保至少保留一个需求
    const totalRequirements = document.querySelectorAll('.requirement-item').length;
    if (totalRequirements <= 1) {
        alert('至少需要保留一个需求');
        return;
    }
    
    requirementItem.remove();
    
    // 更新需求数量
    updateRequirementNumbers();
}

// 更新需求编号
function updateRequirementNumbers() {
    const requirementItems = document.querySelectorAll('.requirement-item');
    requirementItems.forEach((item, index) => {
        item.dataset.index = index;
        const title = item.querySelector('h4');
        title.textContent = `需求 ${index + 1}`;
        
        // 更新截图上传框的name属性
        const fileInputs = item.querySelectorAll('input[type="file"]');
        fileInputs.forEach((input, inputIndex) => {
            input.name = `screenshots_${index}[]`;
        });
    });
    
    requirementCount = requirementItems.length;
}

// 文件上传处理
function setupFileUploads() {
    const uploadBoxes = document.querySelectorAll('.upload-box');
    
    // 为整个页面添加粘贴事件监听
    document.addEventListener('paste', async (e) => {
        // 获取粘贴的图片数据
        const items = e.clipboardData.items;
        let imageItem = null;
        
        // 查找剪贴板中的图片
        for (const item of items) {
            if (item.type.startsWith('image/')) {
                imageItem = item;
                break;
            }
        }
        
        if (imageItem) {
                // 找到第一个未使用的上传框
                let targetUploadBox = null;
                let targetFileInput = null;
                let targetInfoContainer = null;
                
                // 使用普通for循环，这样可以在找到目标后立即停止循环
                for (let i = 0; i < uploadBoxes.length; i++) {
                    const box = uploadBoxes[i];
                    const fileInput = box.querySelector('input[type="file"]');
                    const fileInfoContainer = box.querySelector('.file-info-container');
                    
                    // 检查上传框是否已有文件
                    if (!fileInput.files || fileInput.files.length === 0) {
                        targetUploadBox = box;
                        targetFileInput = fileInput;
                        targetInfoContainer = fileInfoContainer;
                        break; // 找到目标后立即停止循环
                    }
                }
                
                if (targetUploadBox && targetFileInput && targetInfoContainer) {
                    // 获取图片blob
                    const blob = imageItem.getAsFile();
                    if (blob) {
                        // 将Blob转换为File对象
                        const file = new File([blob], `paste_${Date.now()}.png`, { type: blob.type });
                        
                        // 创建DataTransfer对象，模拟文件选择
                        const dataTransfer = new DataTransfer();
                        dataTransfer.items.add(file);
                        targetFileInput.files = dataTransfer.files;
                        
                        // 处理文件
                        handleFileSelect(targetFileInput, targetInfoContainer);
                        
                        // 添加视觉反馈
                        targetUploadBox.classList.add('active');
                        setTimeout(() => {
                            targetUploadBox.classList.remove('active');
                        }, 500);
                    }
                }
            }
    });
    
    uploadBoxes.forEach((box) => {
        const fileInput = box.querySelector('input[type="file"]');
        const fileInfoContainer = box.querySelector('.file-info-container');
        
        // 点击上传
        box.addEventListener('click', () => {
            fileInput.click();
        });
        
        // 拖拽上传
        box.addEventListener('dragover', (e) => {
            e.preventDefault();
            box.classList.add('active');
        });
        
        box.addEventListener('dragleave', () => {
            box.classList.remove('active');
        });
        
        box.addEventListener('drop', (e) => {
            e.preventDefault();
            box.classList.remove('active');
            
            if (e.dataTransfer.files.length > 0) {
                fileInput.files = e.dataTransfer.files;
                handleFileSelect(fileInput, fileInfoContainer);
            }
        });
        
        // 文件选择
        fileInput.addEventListener('change', () => {
            if (fileInput.files.length > 0) {
                handleFileSelect(fileInput, fileInfoContainer);
            }
        });
    });
}

// 处理文件选择
function handleFileSelect(fileInput, fileInfoContainer) {
    const file = fileInput.files[0];
    if (!file) return;
    
    // 验证文件大小
    if (file.size > 5 * 1024 * 1024) {
        alert('文件大小不能超过5MB');
        fileInput.value = '';
        return;
    }
    
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
        alert('请上传图片文件');
        fileInput.value = '';
        return;
    }
    
    // 显示文件信息
    fileInfoContainer.innerHTML = `
        <div class="file-info">
            <div class="file-name">${file.name}</div>
            <div class="file-size">${(file.size / 1024 / 1024).toFixed(2)} MB</div>
            <button type="button" class="btn btn-sm btn-danger clear-file-btn">清空</button>
        </div>
    `;
    
    // 创建文件预览
    const reader = new FileReader();
    reader.onload = (e) => {
        const preview = document.createElement('img');
        preview.src = e.target.result;
        preview.className = 'file-preview';
        
        // 移除旧的预览
        const oldPreview = fileInfoContainer.querySelector('.file-preview');
        if (oldPreview) {
            oldPreview.remove();
        }
        
        fileInfoContainer.appendChild(preview);
        
        // 添加清空按钮事件监听
        const clearBtn = fileInfoContainer.querySelector('.clear-file-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', (e) => {
                // 阻止事件冒泡，避免触发上传弹窗
                e.stopPropagation();
                
                // 清空文件输入
                fileInput.value = '';
                
                // 清空文件信息容器
                fileInfoContainer.innerHTML = '';
            });
        }
    };
    reader.readAsDataURL(file);
}

// 将文件转换为Data URL
function fileToDataURL(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// 开始批量处理
async function startBatchProcessing() {
    // 验证所有需求
    const validationResult = validateRequirements();
    if (!validationResult.isValid) {
        alert(validationResult.message);
        return;
    }
    
    // 显示进度面板
    const batchProgress = document.getElementById('batchProgress');
    batchProgress.style.display = 'block';
    
    // 初始化进度
    const totalRequirements = document.querySelectorAll('.requirement-item').length;
    let completedCount = 0;
    
    // 清空结果列表
    const resultsList = document.getElementById('resultsList');
    resultsList.innerHTML = '';
    
    // 禁用按钮
    const startBtn = document.getElementById('startBatchBtn');
    const btnText = document.getElementById('batchBtnText');
    const loadingSpinner = document.getElementById('batchLoadingSpinner');
    btnText.textContent = '处理中...';
    loadingSpinner.style.display = 'inline-block';
    startBtn.disabled = true;
    
    try {
        // 获取所有需求数据
        const requirements = getRequirementsData();
        
        // 依次处理每个需求
        for (let i = 0; i < requirements.length; i++) {
            const requirement = requirements[i];
            const requirementIndex = i + 1;
            
            // 更新进度
            updateProgress(completedCount, totalRequirements, `正在处理需求 ${requirementIndex}...`);
            
            try {
                // 调用API
                const result = await callApi(requirement);
                
                // 添加成功结果
                addResultItem(requirementIndex, 'success', `需求 ${requirementIndex} 处理成功`, result);
                
                // 保存结果
                await saveResult(requirementIndex, result, requirement.requirementName);
                
                completedCount++;
                updateProgress(completedCount, totalRequirements, `需求 ${requirementIndex} 处理成功，继续处理下一个...`);
                
            } catch (error) {
                // 添加错误结果
                addResultItem(requirementIndex, 'error', `需求 ${requirementIndex} 处理失败`, error.message);
                completedCount++;
                updateProgress(completedCount, totalRequirements, `需求 ${requirementIndex} 处理失败，继续处理下一个...`);
            }
            
            // 等待1秒，避免请求过于频繁
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        // 处理完成
        updateProgress(completedCount, totalRequirements, '所有需求处理完成');
        const batchStatus = document.getElementById('batchStatus');
        batchStatus.className = 'status-code status-success';
        batchStatus.textContent = '处理完成';
        
    } catch (error) {
        console.error('批量处理失败:', error);
        updateProgress(completedCount, totalRequirements, '批量处理失败');
        const batchStatus = document.getElementById('batchStatus');
        batchStatus.className = 'status-code status-error';
        batchStatus.textContent = '处理失败';
    } finally {
        // 恢复按钮状态
        btnText.textContent = '开始批量处理';
        loadingSpinner.style.display = 'none';
        startBtn.disabled = false;
    }
}

// 验证所有需求
function validateRequirements() {
    const requirementItems = document.querySelectorAll('.requirement-item');
    
    if (requirementItems.length === 0) {
        return { isValid: false, message: '请至少添加一个需求' };
    }
    
    for (let i = 0; i < requirementItems.length; i++) {
        const item = requirementItems[i];
        const requirementDetail = item.querySelector('textarea[name="requirementDetail[]"]').value.trim();
        const requirementPrototype = item.querySelector('textarea[name="requirementPrototype[]"]').value.trim();
        const fileInputs = item.querySelectorAll('input[type="file"]');
        
        if (!requirementDetail) {
            return { isValid: false, message: `需求 ${i + 1} 的需求详情不能为空` };
        }
        
        if (!requirementPrototype) {
            return { isValid: false, message: `需求 ${i + 1} 的需求原型不能为空` };
        }
        
        // 检查是否至少有一个截图
        let hasScreenshot = false;
        for (const fileInput of fileInputs) {
            if (fileInput.files.length > 0) {
                hasScreenshot = true;
                break;
            }
        }
        
        if (!hasScreenshot) {
            return { isValid: false, message: `需求 ${i + 1} 至少需要上传一张截图` };
        }
    }
    
    return { isValid: true, message: '所有需求验证通过' };
}

// 获取所有需求数据
function getRequirementsData() {
    const requirementItems = document.querySelectorAll('.requirement-item');
    const requirements = [];
    
    requirementItems.forEach((item) => {
        const requirementName = item.querySelector('input[name="requirementName[]"]').value.trim();
        const requirementDetail = item.querySelector('textarea[name="requirementDetail[]"]').value;
        const requirementPrototype = item.querySelector('textarea[name="requirementPrototype[]"]').value;
        const fileInputs = item.querySelectorAll('input[type="file"]');
        
        const screenshots = [];
        for (const fileInput of fileInputs) {
            if (fileInput.files.length > 0) {
                screenshots.push(fileInput.files[0]);
            }
        }
        
        requirements.push({
            requirementName,
            requirementDetail,
            requirementPrototype,
            screenshots
        });
    });
    
    return requirements;
}

// 调用API
async function callApi(requirement) {
    const { requirementDetail, requirementPrototype, screenshots } = requirement;
    
    // 转换截图为Data URL
    const screenshotsData = [];
    for (const file of screenshots) {
        const dataUrl = await fileToDataURL(file);
        screenshotsData.push({
            url: dataUrl,
            file_type: 'image'
        });
    }
    
    // 构建请求payload
    const payload = {
        requirement_detail: requirementDetail,
        requirement_prototype: requirementPrototype,
        screenshots: screenshotsData
    };
    
    // 发送API请求
    const url = 'http://localhost:5002/run';
    const headers = {
        'Authorization': `Bearer ${BEARER_TOKEN}`,
        'Content-Type': 'application/json',
        'Accept': '*/*'
    };
    
    const response = await fetch(url, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(payload),
        mode: 'cors',
        credentials: 'omit'
    });
    
    const statusCode = response.status;
    const responseText = await response.text();
    
    if (!response.ok) {
        throw new Error(`API请求失败，状态码: ${statusCode}, 响应: ${responseText}`);
    }
    
    try {
        return JSON.parse(responseText);
    } catch (error) {
        return responseText;
    }
}

// 更新进度
function updateProgress(completed, total, message) {
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    
    const percentage = Math.round((completed / total) * 100);
    progressBar.style.width = `${percentage}%`;
    progressBar.setAttribute('aria-valuenow', percentage);
    progressText.textContent = `${message} (${completed}/${total})`;
}

// 添加结果项
function addResultItem(requirementIndex, status, title, content) {
    const resultsList = document.getElementById('resultsList');
    
    const resultItem = document.createElement('div');
    resultItem.className = `result-item ${status}`;
    
    let contentHtml = '';
    if (typeof content === 'object' && content !== null) {
        if (content.manual_url) {
            contentHtml = `<div class="result-content"><strong>操作手册URL:</strong> <a href="${content.manual_url}" target="_blank">${content.manual_url}</a></div>`;
        } else {
            contentHtml = `<div class="result-content"><pre>${JSON.stringify(content, null, 2)}</pre></div>`;
        }
    } else {
        contentHtml = `<div class="result-content">${content}</div>`;
    }
    
    resultItem.innerHTML = `
        <div class="result-header">
            <h5 class="result-title">${title}</h5>
            <span class="result-status ${status}">${status === 'success' ? '成功' : '失败'}</span>
        </div>
        ${contentHtml}
    `;
    
    resultsList.appendChild(resultItem);
}

// 保存结果
async function saveResult(requirementIndex, result, requirementName) {
    if (typeof result === 'object' && result.manual_url) {
        const manualUrl = result.manual_url;
        console.log(`需求 ${requirementIndex} 操作手册URL: ${manualUrl}`);
        console.log(`保存路径: ${SAVE_FOLDER}`);
        
        // 生成文件名
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        let fileName = '';
        if (requirementName) {
            // 使用需求名称作为文件名，替换特殊字符
            const safeRequirementName = requirementName.replace(/[^a-zA-Z0-9\u4e00-\u9fa5_-]/g, '_');
            fileName = `${safeRequirementName}_${timestamp}.docx`;
        } else {
            fileName = `需求${requirementIndex}_操作手册_${timestamp}.docx`;
        }
        
        // 立即创建并添加下载链接，不需要等待文件保存完成
        const downloadLink = document.createElement('a');
        downloadLink.href = manualUrl;
        downloadLink.download = fileName;
        downloadLink.textContent = `下载${requirementName || `需求${requirementIndex}`}操作手册`;
        
        // 将链接添加到结果列表
        const resultsList = document.getElementById('resultsList');
        const lastResultItem = resultsList.lastElementChild;
        if (lastResultItem) {
            const contentDiv = lastResultItem.querySelector('.result-content');
            const downloadDiv = document.createElement('div');
            downloadDiv.className = 'mt-2';
            downloadDiv.innerHTML = `<strong>直接下载:</strong> ${downloadLink.outerHTML}`;
            contentDiv.appendChild(downloadDiv);
        }
        
        // 异步保存文件，不阻塞下载链接的显示
        try {
            // 调用文件保存服务器
            const response = await fetch('http://localhost:5003/save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': '*/*'
                },
                body: JSON.stringify({
                    requirementIndex: requirementIndex,
                    manualUrl: manualUrl,
                    requirementName: requirementName
                }),
                mode: 'cors',
                credentials: 'omit'
            });
            
            const saveResult = await response.json();
            if (saveResult.success) {
                console.log(`文件保存成功: ${saveResult.filePath}`);
                
                // 将保存结果添加到结果列表
                const resultsList = document.getElementById('resultsList');
                const lastResultItem = resultsList.lastElementChild;
                if (lastResultItem) {
                    const contentDiv = lastResultItem.querySelector('.result-content');
                    const saveInfoDiv = document.createElement('div');
                    saveInfoDiv.className = 'mt-2 text-success';
                    
                    const filePath = saveResult.filePath;
                    
                    // 创建复制路径按钮
                    const copyBtnId = `copyBtn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                    saveInfoDiv.innerHTML = `
                        <strong>文件保存:</strong> 成功保存到
                        <div style="display: flex; align-items: center; gap: 8px; margin-top: 4px;">
                            <code style="background: #f3f4f6; padding: 4px 8px; border-radius: 4px; word-break: break-all;">${filePath}</code>
                            <button id="${copyBtnId}" class="btn btn-sm btn-primary" style="padding: 2px 8px; font-size: 12px;">复制路径</button>
                        </div>
                    `;
                    contentDiv.appendChild(saveInfoDiv);
                    
                    // 添加复制功能
                    const copyBtn = document.getElementById(copyBtnId);
                    copyBtn.addEventListener('click', async () => {
                        try {
                            await navigator.clipboard.writeText(filePath);
                            // 显示复制成功提示
                            const originalText = copyBtn.textContent;
                            copyBtn.textContent = '已复制';
                            copyBtn.classList.remove('btn-primary');
                            copyBtn.classList.add('btn-success');
                            
                            // 2秒后恢复原状
                            setTimeout(() => {
                                copyBtn.textContent = originalText;
                                copyBtn.classList.remove('btn-success');
                                copyBtn.classList.add('btn-primary');
                            }, 2000);
                        } catch (error) {
                            console.error('复制路径失败:', error);
                            alert('复制路径失败，请手动复制');
                        }
                    });
                }
            } else {
                console.error('文件保存失败:', saveResult.error);
                
                // 将保存失败信息添加到结果列表
                const resultsList = document.getElementById('resultsList');
                const lastResultItem = resultsList.lastElementChild;
                if (lastResultItem) {
                    const contentDiv = lastResultItem.querySelector('.result-content');
                    const saveInfoDiv = document.createElement('div');
                    saveInfoDiv.className = 'mt-2 text-danger';
                    saveInfoDiv.innerHTML = `<strong>文件保存:</strong> 保存失败 - ${saveResult.error}`;
                    contentDiv.appendChild(saveInfoDiv);
                }
            }
        } catch (error) {
            console.error('调用文件保存服务器失败:', error);
            
            // 将保存失败信息添加到结果列表
            const resultsList = document.getElementById('resultsList');
            const lastResultItem = resultsList.lastElementChild;
            if (lastResultItem) {
                const contentDiv = lastResultItem.querySelector('.result-content');
                const saveInfoDiv = document.createElement('div');
                saveInfoDiv.className = 'mt-2 text-danger';
                saveInfoDiv.innerHTML = `<strong>文件保存:</strong> 保存失败 - 网络错误`;
                contentDiv.appendChild(saveInfoDiv);
            }
        }
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);
