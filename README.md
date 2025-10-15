# Deno Deploy 出站 IP 行为验证工具

## 项目简介

这是一个用于验证 Deno Deploy 边缘计算平台出站 IP 行为的测试工具。

**验证目标：**
- ✅ 不同边缘节点的出站 IP 是否不同
- ✅ 同一节点的 IP 是否稳定
- ✅ 出站 IP 与边缘节点地理位置的关系
- ✅ 多次连续请求的 IP 一致性

---
   
## 快速开始

### 1. 本地测试

```bash
# 安装 Deno（如果还没有）
# Windows (PowerShell)
irm https://deno.land/install.ps1 | iex

# macOS/Linux
curl -fsSL https://deno.land/install.sh | sh

# 运行本地测试
deno run --allow-net --allow-env main.ts

# 访问 http://localhost:8000
```

### 2. 部署到 Deno Deploy

#### 方法 A：通过 GitHub（推荐）

1. 创建 GitHub 仓库并推送代码：
```bash
git init
git add .
git commit -m "Initial commit: Deno Deploy IP test"
git remote add origin https://github.com/你的用户名/deno-ip-test.git
git push -u origin main
```

2. 访问 [Deno Deploy Dashboard](https://dash.deno.com/projects)
3. 点击 "New Project"
4. 选择 "Deploy from GitHub"
5. 授权并选择你的仓库
6. 入口文件设置为：`main.ts`
7. 点击 "Deploy"

#### 方法 B：使用 deployctl CLI

```bash
# 安装 deployctl
deno install -A --no-check -r -f https://deno.land/x/deploy/deployctl.ts

# 登录 Deno Deploy
deployctl login

# 部署项目
deployctl deploy --project=deno-ip-test main.ts

# 你会得到一个 URL，类似：
# https://deno-ip-test.deno.dev
```

---

## API 端点说明

### 1. `GET /`
**功能**：显示使用说明页面（HTML）

**示例**：
```bash
curl https://your-project.deno.dev/
```

---

### 2. `GET /api/ip`
**功能**：获取完整的出站 IP 信息和边缘节点详情

**响应示例**：
```json
{
  "outbound_ip": "34.120.208.123",
  "edge_region": "asia-northeast1",
  "edge_datacenter": "gcp-asia-northeast1-a",
  "ip_geolocation": {
    "country": "Japan",
    "city": "Tokyo",
    "latitude": 35.6895,
    "longitude": 139.6917,
    "timezone": "Asia/Tokyo"
  },
  "timestamp": "2025-10-15T08:30:45.123Z",
  "request_info": {
    "user_agent": "curl/7.68.0",
    "cf_ray": "8a1b2c3d4e5f6g7h",
    "cf_connecting_ip": "203.0.113.42"
  },
  "latency_ms": 234
}
```

---

### 3. `GET /api/ip/simple`
**功能**：仅返回出站 IP 地址（纯文本）

**示例**：
```bash
curl https://your-project.deno.dev/api/ip/simple
# 输出：34.120.208.123
```

---

### 4. `GET /api/batch?count=10`
**功能**：批量测试（连续请求 N 次，观察 IP 是否变化）

**参数**：
- `count`：请求次数（默认 5，最大 20）

**响应示例**：
```json
{
  "results": [
    {
      "request_number": 1,
      "outbound_ip": "34.120.208.123",
      "edge_region": "asia-northeast1",
      "timestamp": "2025-10-15T08:30:45.123Z"
    },
    {
      "request_number": 2,
      "outbound_ip": "34.120.208.123",
      "edge_region": "asia-northeast1",
      "timestamp": "2025-10-15T08:30:45.456Z"
    }
  ],
  "analysis": {
    "total_requests": 10,
    "unique_ips": 1,
    "ip_list": ["34.120.208.123"],
    "ip_stable": true
  }
}
```

---

### 5. `GET /api/test-external`
**功能**：测试向多个外部服务发起请求，验证 IP 一致性

**响应示例**：
```json
{
  "edge_region": "asia-northeast1",
  "test_results": [
    {
      "service": "httpbin.org",
      "detected_ip": "34.120.208.123",
      "latency_ms": 145
    },
    {
      "service": "ipify.org",
      "detected_ip": "34.120.208.123",
      "latency_ms": 98
    }
  ],
  "consistency_check": {
    "all_services_report_same_ip": true,
    "detected_ips": ["34.120.208.123", "34.120.208.123"]
  },
  "timestamp": "2025-10-15T08:30:45.789Z"
}
```

---

## 测试方法

### 方法 1：使用不同地区的 VPN

1. 连接到美国 VPN
2. 访问 `https://your-project.deno.dev/api/ip`
3. 记录 `edge_region` 和 `outbound_ip`
4. 切换到欧洲 VPN，重复步骤 2-3
5. 对比结果

### 方法 2：使用在线多地区测试工具

推荐工具：
- [Uptrends](https://www.uptrends.com/tools/uptime)
- [Dotcom-Monitor](https://www.dotcom-tools.com/website-speed-test)
- [GTmetrix](https://gtmetrix.com/)

步骤：
1. 在工具中输入你的 API 端点 URL
2. 选择多个测试地区（美国、欧洲、亚洲等）
3. 运行测试
4. 收集每个地区的响应数据

### 方法 3：使用 Shell 脚本批量测试

创建 `test.sh`：
```bash
#!/bin/bash

URL="https://your-project.deno.dev/api/ip/simple"
ITERATIONS=20

echo "测试 URL: $URL"
echo "测试次数: $ITERATIONS"
echo "---"

for i in $(seq 1 $ITERATIONS); do
  IP=$(curl -s $URL)
  echo "[$i] IP: $IP"
  sleep 1
done

echo "---"
echo "统计唯一 IP 数量..."
```

运行：
```bash
chmod +x test.sh
./test.sh | tee results.txt
```

### 方法 4：使用 Python 脚本（跨平台）

创建 `test.py`：
```python
import requests
import time
from collections import Counter

URL = "https://your-project.deno.dev/api/ip/simple"
ITERATIONS = 20

print(f"测试 URL: {URL}")
print(f"测试次数: {ITERATIONS}")
print("---")

ips = []
for i in range(1, ITERATIONS + 1):
    try:
        response = requests.get(URL, timeout=10)
        ip = response.text.strip()
        ips.append(ip)
        print(f"[{i}] IP: {ip}")
        time.sleep(1)
    except Exception as e:
        print(f"[{i}] 错误: {e}")

print("---")
print("统计结果:")
ip_counts = Counter(ips)
for ip, count in ip_counts.items():
    print(f"  {ip}: {count} 次")
print(f"唯一 IP 数量: {len(ip_counts)}")
```

运行：
```bash
pip install requests
python test.py
```

---

## 数据收集模板

### Excel/Google Sheets 表格

| 测试时间 | 请求来源地区 | Edge Region | 出站 IP | IP 国家 | IP 城市 | 延迟(ms) | 备注 |
|---------|-------------|-------------|---------|---------|---------|----------|------|
| 2025-10-15 08:30 | 中国 | asia-northeast1 | 34.120.208.123 | Japan | Tokyo | 234 | VPN 测试 |
| 2025-10-15 08:35 | 美国 | us-west2 | 35.230.45.67 | USA | Los Angeles | 89 | VPN 测试 |

### Markdown 表格

```markdown
## 测试结果

| 测试序号 | 请求来源 | Edge Region | 出站 IP | IP 地理位置 | 稳定性 |
|---------|---------|-------------|---------|-------------|--------|
| 1 | 中国 | asia-northeast1 | 34.120.208.123 | Japan/Tokyo | ✅ 10/10 相同 |
| 2 | 美国 | us-west2 | 35.230.45.67 | USA/LA | ✅ 10/10 相同 |
| 3 | 欧洲 | europe-west1 | 34.76.123.45 | Belgium/Brussels | ✅ 10/10 相同 |

### 结论
- 不同地区请求确实路由到不同边缘节点 ✅
- 每个节点的出站 IP 稳定 ✅
- 出站 IP 与节点地理位置匹配 ✅
```

---

## 预期结果

基于 Deno Deploy 的架构，你应该观察到：

### ✅ 预期行为

1. **不同地区 → 不同节点 → 不同 IP**
   - 从中国访问 → 亚洲节点 → 亚洲 IP
   - 从美国访问 → 美国节点 → 美国 IP

2. **同一节点 IP 稳定**
   - 连续 10 次请求 → 同一个 IP

3. **IP 与节点地理位置匹配**
   - `edge_region: asia-northeast1` → IP 位于日本

### ❌ 不支持的功能

1. **无法手动选择节点**
   - 没有 API 可以指定"使用欧洲节点"

2. **IP 不保证唯一**
   - 多个部署可能共享同一出站 IP

3. **IP 可能变化**
   - Deno Deploy 更新基础设施时，IP 可能改变

---

## 故障排查

### 问题 1：本地运行报错 "Permission denied"

**解决**：
```bash
deno run --allow-net --allow-env main.ts
```

### 问题 2：部署后访问 404

**检查**：
- 确认入口文件是 `main.ts`
- 检查 Deno Deploy 项目设置中的 "Entrypoint"

### 问题 3：API 返回 "All IP detection services failed"

**原因**：
- 外部 IP 检测服务可能暂时不可用
- 网络连接问题

**解决**：
- 等待几分钟后重试
- 检查 Deno Deploy 状态页面

---

## 进阶：自动化测试脚本

创建 `advanced_test.py`（需要多地区代理）：

```python
import requests
import json
from datetime import datetime

# 配置多个代理（需要自己准备）
PROXIES = {
    "美国": {"http": "http://us-proxy:8080", "https": "http://us-proxy:8080"},
    "欧洲": {"http": "http://eu-proxy:8080", "https": "http://eu-proxy:8080"},
    "亚洲": {"http": "http://asia-proxy:8080", "https": "http://asia-proxy:8080"},
}

URL = "https://your-project.deno.dev/api/ip"

results = []
for region, proxy in PROXIES.items():
    print(f"测试地区: {region}")
    try:
        response = requests.get(URL, proxies=proxy, timeout=10)
        data = response.json()
        results.append({
            "test_region": region,
            "edge_region": data.get("edge_region"),
            "outbound_ip": data.get("outbound_ip"),
            "ip_location": data.get("ip_geolocation", {}).get("country"),
            "timestamp": datetime.now().isoformat()
        })
        print(f"  ✅ 成功: {data.get('outbound_ip')}")
    except Exception as e:
        print(f"  ❌ 失败: {e}")

# 保存结果
with open("test_results.json", "w") as f:
    json.dump(results, f, indent=2, ensure_ascii=False)

print("\n结果已保存到 test_results.json")
```

---

## 许可证

MIT License

---

## 联系方式

如有问题，请提交 Issue 或 Pull Request。
