const http = require('http');
const https = require('https');
const url = require('url');

// 创建代理服务器
const proxy = http.createServer((req, res) => {
    // 允许所有跨域请求
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', '*');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    
    // 处理OPTIONS请求
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }
    
    // 解析请求URL
    const parsedUrl = url.parse(req.url);
    
    // 目标API URL
    const targetUrl = `https://8j7yqh466p.coze.site${parsedUrl.pathname}`;
    const parsedTarget = url.parse(targetUrl);
    
    // 构建代理请求选项
    const options = {
        hostname: parsedTarget.hostname,
        port: parsedTarget.port || 443,
        path: parsedTarget.pathname + (parsedTarget.search || ''),
        method: req.method,
        headers: {
            ...req.headers,
            host: parsedTarget.hostname,
            'X-Forwarded-For': req.connection.remoteAddress
        }
    };
    
    // 移除不必要的头信息
    delete options.headers['connection'];
    delete options.headers['upgrade-insecure-requests'];
    delete options.headers['accept-encoding'];
    
    // 创建代理请求
    const proxyReq = https.request(options, (proxyRes) => {
        // 设置响应头
        res.writeHead(proxyRes.statusCode, proxyRes.headers);
        
        // 转发响应数据
        proxyRes.pipe(res);
    });
    
    // 处理代理请求错误
    proxyReq.on('error', (err) => {
        console.error('代理请求错误:', err);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Proxy Error: ' + err.message);
    });
    
    // 转发请求数据
    req.pipe(proxyReq);
});

// 启动代理服务器
const PORT = 5002;
proxy.listen(PORT, () => {
    console.log(`代理服务器已启动，运行在 http://localhost:${PORT}`);
    console.log(`使用方法：将API请求URL从 https://8j7yqh466p.coze.site/run 替换为 http://localhost:${PORT}/run`);
});
