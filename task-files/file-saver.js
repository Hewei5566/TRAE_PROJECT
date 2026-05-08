const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const SAVE_FOLDER = 'D:\\TRAE_PROJECT\\task-files\\downloads';

if (!fs.existsSync(SAVE_FOLDER)) {
    try {
        fs.mkdirSync(SAVE_FOLDER, { recursive: true });
        console.log(`创建保存文件夹: ${SAVE_FOLDER}`);
    } catch (error) {
        console.error(`创建保存文件夹失败: ${error.message}`);
    }
}

const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    if (req.method === 'POST' && req.url === '/save') {
        let body = '';
        
        req.on('data', chunk => {
            body += chunk.toString();
        });
        
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const { requirementIndex, manualUrl, requirementName } = data;
                
                if (!requirementIndex || !manualUrl) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: '缺少必要参数' }));
                    return;
                }
                
                const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
                let fileName = '';
                
                if (requirementName) {
                    // 使用需求名称作为文件名，替换特殊字符
                    const safeRequirementName = requirementName.replace(/[^a-zA-Z0-9\u4e00-\u9fa5_-]/g, '_');
                    fileName = `${safeRequirementName}_${timestamp}.docx`;
                } else {
                    fileName = `requirement_${requirementIndex}_manual_${timestamp}.docx`;
                }
                
                const filePath = path.join(SAVE_FOLDER, fileName);
                
                console.log(`准备下载文件: ${manualUrl}`);
                console.log(`保存路径: ${filePath}`);
                
                const protocol = manualUrl.startsWith('https') ? https : http;
                
                protocol.get(manualUrl, (fileResponse) => {
                    if (fileResponse.statusCode !== 200) {
                        console.error(`下载文件失败，状态码: ${fileResponse.statusCode}`);
                        res.writeHead(500, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ error: `下载文件失败，状态码: ${fileResponse.statusCode}` }));
                        return;
                    }
                    
                    const chunks = [];
                    fileResponse.on('data', (chunk) => {
                        chunks.push(chunk);
                    });
                    
                    fileResponse.on('end', () => {
                        const fileBuffer = Buffer.concat(chunks);
                        
                        console.log(`文件大小: ${fileBuffer.length} bytes`);
                        
                        fs.writeFile(filePath, fileBuffer, (err) => {
                            if (err) {
                                console.error('保存文件失败:', err);
                                res.writeHead(500, { 'Content-Type': 'application/json' });
                                res.end(JSON.stringify({ error: `保存文件失败: ${err.message}` }));
                                return;
                            }
                            
                            console.log(`文件保存成功: ${filePath}`);
                            res.writeHead(200, { 'Content-Type': 'application/json' });
                            res.end(JSON.stringify({ 
                                success: true, 
                                message: '文件保存成功',
                                filePath: filePath 
                            }));
                        });
                    });
                }).on('error', (error) => {
                    console.error('下载文件失败:', error);
                    res.writeHead(500, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: `下载文件失败: ${error.message}` }));
                });
            } catch (error) {
                console.error('处理请求失败:', error);
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: '无效的JSON格式' }));
            }
        });
        
        return;
    }
    
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: '未找到资源' }));
});

const PORT = 5003;
server.listen(PORT, () => {
    console.log(`文件保存服务器已启动，运行在 http://localhost:${PORT}`);
    console.log(`保存文件夹: ${SAVE_FOLDER}`);
    console.log(`API端点: POST http://localhost:${PORT}/save`);
    console.log('请求格式: { "requirementIndex": 1, "manualUrl": "https://example.com/manual.html" }');
});
