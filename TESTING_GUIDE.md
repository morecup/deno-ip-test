# Deno Deploy IP 测试 - 多地区测试指南

## 方法 1：使用免费在线工具

### 1.1 Uptrends Free Tools

**网址**: https://www.uptrends.com/tools/uptime

**步骤**:
1. 访问网站
2. 在 "URL to test" 输入: `https://your-project.deno.dev/api/ip/simple`
3. 选择多个测试位置（免费版提供 10+ 个位置）
4. 点击 "Start test"
5. 记录每个位置返回的 IP 地址

**优点**:
- ✅ 免费
- ✅ 多个地理位置
- ✅ 无需注册

**缺点**:
- ❌ 有请求频率限制
- ❌ 不能自动化

---

### 1.2 Dotcom-Monitor

**网址**: https://www.dotcom-tools.com/website-speed-test

**步骤**:
1. 输入 URL: `https://your-project.deno.dev/api/ip`
2. 选择测试位置（25+ 个全球位置）
3. 运行测试
4. 查看每个位置的响应内容

---

### 1.3 GTmetrix

**网址**: https://gtmetrix.com/

**步骤**:
1. 注册免费账户
2. 输入测试 URL
3. 选择测试服务器位置
4. 查看响应头和内容

---

## 方法 2：使用 VPN 服务

### 2.1 推荐的免费 VPN

| VPN 服务 | 免费位置 | 限制 |
|---------|---------|------|
| ProtonVPN | 美国、荷兰、日本 | 速度限制 |
| Windscribe | 10+ 国家 | 10GB/月 |
| TunnelBear | 全球 | 500MB/月 |

### 2.2 测试步骤

```bash
# 1. 连接到美国 VPN
# 2. 运行测试
curl https://your-project.deno.dev/api/ip/simple

# 3. 记录结果
# 4. 切换到其他地区
# 5. 重复步骤 2-3
```

---

## 方法 3：使用代理服务

### 3.1 免费代理列表

**网站**:
- https://www.proxy-list.download/
- https://free-proxy-list.net/
- https://www.sslproxies.org/

### 3.2 使用 curl 测试

```bash
# HTTP 代理
curl -x http://proxy-ip:port https://your-project.deno.dev/api/ip/simple

# SOCKS5 代理
curl --socks5 proxy-ip:port https://your-project.deno.dev/api/ip/simple
```

### 3.3 Python 脚本（使用代理）

```python
import requests

proxies = {
    "http": "http://proxy-ip:port",
    "https": "http://proxy-ip:port",
}

response = requests.get(
    "https://your-project.deno.dev/api/ip",
    proxies=proxies,
    timeout=10
)

print(response.json())
```

---

## 方法 4：使用云服务器

### 4.1 免费云服务器选项

| 服务商 | 免费额度 | 位置 |
|-------|---------|------|
| AWS EC2 | 750 小时/月（12个月） | 全球多个区域 |
| Google Cloud | $300 信用额度（90天） | 全球多个区域 |
| Oracle Cloud | 永久免费层 | 多个区域 |
| Azure | $200 信用额度（30天） | 全球多个区域 |

### 4.2 测试步骤

```bash
# 在每个云服务器上运行
ssh user@server-ip

# 安装 curl（如果需要）
sudo apt-get update && sudo apt-get install -y curl

# 测试
curl https://your-project.deno.dev/api/ip/simple

# 或使用 Python 脚本
python3 test.py https://your-project.deno.dev
```

---

## 方法 5：使用浏览器扩展

### 5.1 推荐扩展

**Chrome/Edge**:
- Hola VPN（免费，多位置）
- SetupVPN（免费，多位置）
- Touch VPN（免费）

**Firefox**:
- Hoxx VPN（免费）
- ZenMate（免费）

### 5.2 测试步骤

1. 安装扩展
2. 选择国家/地区
3. 访问 `https://your-project.deno.dev/api/ip`
4. 查看响应的 JSON 数据
5. 记录 `edge_region` 和 `outbound_ip`

---

## 方法 6：请朋友帮忙

### 6.1 准备测试链接

创建一个简单的测试页面：

```html
<!DOCTYPE html>
<html>
<head>
  <title>帮我测试 Deno Deploy IP</title>
  <script>
    async function runTest() {
      const result = await fetch('https://your-project.deno.dev/api/ip');
      const data = await result.json();
      document.getElementById('result').textContent = JSON.stringify(data, null, 2);
    }
    window.onload = runTest;
  </script>
</head>
<body>
  <h1>测试结果</h1>
  <pre id="result">加载中...</pre>
</body>
</html>
```

### 6.2 分享给不同地区的朋友

1. 将测试页面部署到 GitHub Pages 或 Deno Deploy
2. 发送链接给朋友
3. 请他们截图发送结果

---

## 方法 7：使用专业测试服务

### 7.1 Pingdom（免费试用）

**网址**: https://www.pingdom.com/

**功能**:
- 100+ 全球测试位置
- 详细的响应数据
- 自动化测试

### 7.2 StatusCake（免费版）

**网址**: https://www.statuscake.com/

**功能**:
- 多个测试位置
- API 访问
- 定时测试

---

## 数据收集模板

### Excel 表格

| 测试日期 | 测试方法 | 测试位置 | Edge Region | 出站 IP | IP 国家 | IP 城市 | 延迟(ms) | 备注 |
|---------|---------|---------|-------------|---------|---------|---------|----------|------|
| 2025-10-15 | VPN | 美国 | us-west2 | 35.230.45.67 | USA | LA | 89 | ProtonVPN |
| 2025-10-15 | VPN | 日本 | asia-northeast1 | 34.120.208.123 | Japan | Tokyo | 234 | ProtonVPN |

### 快速记录格式

```text
测试 #1
- 方法: VPN (ProtonVPN)
- 位置: 美国
- Edge Region: us-west2
- 出站 IP: 35.230.45.67
- IP 位置: USA/Los Angeles
- 延迟: 89ms
- 时间: 2025-10-15 08:30

测试 #2
- 方法: VPN (ProtonVPN)
- 位置: 日本
- Edge Region: asia-northeast1
- 出站 IP: 34.120.208.123
- IP 位置: Japan/Tokyo
- 延迟: 234ms
- 时间: 2025-10-15 08:35
```

---

## 自动化脚本（高级）

### 使用 GitHub Actions

创建 `.github/workflows/test-ip.yml`:

```yaml
name: Test Deno Deploy IP

on:
  schedule:
    - cron: '0 */6 * * *'  # 每 6 小时运行一次
  workflow_dispatch:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - name: Test from GitHub Actions
        run: |
          curl -s https://your-project.deno.dev/api/ip > result.json
          cat result.json

      - name: Upload results
        uses: actions/upload-artifact@v3
        with:
          name: test-results
          path: result.json
```

---

## 预期结果分析

### 正常情况

```text
✅ 不同地区 → 不同 Edge Region → 不同出站 IP
✅ 同一地区连续测试 → 同一出站 IP（稳定）
✅ 出站 IP 地理位置 ≈ Edge Region 位置
```

### 异常情况

```text
⚠️  同一地区 → 不同出站 IP（可能是负载均衡）
⚠️  出站 IP 位置 ≠ Edge Region（可能是 NAT 网关）
❌ 所有地区 → 同一出站 IP（配置问题）
```

---

## 常见问题

### Q1: 为什么有时候 IP 会变化？

**A**: 可能原因：
- Deno Deploy 更新基础设施
- 负载均衡切换
- NAT 网关池轮换

### Q2: 能否强制使用特定地区的节点？

**A**: 不能。Deno Deploy 自动根据请求来源选择最近的节点。

### Q3: 出站 IP 会被封禁吗？

**A**: 如果大量请求，目标网站可能封禁 Deno Deploy 的 IP。建议：
- 控制请求频率
- 使用自己的代理池
- 遵守目标网站的 robots.txt

---

## 总结

**推荐测试方案**（按优先级）：

1. **免费在线工具**（最简单）
   - Uptrends, Dotcom-Monitor

2. **VPN 服务**（最灵活）
   - ProtonVPN（免费，3个位置）

3. **云服务器**（最准确）
   - AWS/GCP 免费层

4. **请朋友帮忙**（最真实）
   - 不同国家的朋友

选择适合你的方法，开始测试吧！
