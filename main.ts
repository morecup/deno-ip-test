/**
 * Deno Deploy 出站 IP 行为验证工具
 *
 * 功能：
 * 1. 检测当前边缘节点的出站 IP
 * 2. 收集边缘节点的地理位置信息
 * 3. 记录请求时间和响应延迟
 * 4. 支持批量测试和数据导出
 */

interface IPInfo {
  // 出站 IP 地址
  outbound_ip: string;
  // 边缘节点区域（如果可用）
  edge_region?: string;
  // 边缘节点数据中心（如果可用）
  edge_datacenter?: string;
  // IP 地理位置信息
  ip_geolocation?: {
    country?: string;
    city?: string;
    latitude?: number;
    longitude?: number;
    timezone?: string;
  };
  // 请求时间戳
  timestamp: string;
  // 请求来源信息
  request_info: {
    user_agent?: string;
    cf_ray?: string; // Cloudflare Ray ID（如果通过 CF）
    cf_connecting_ip?: string; // 真实客户端 IP
  };
  // 响应延迟（毫秒）
  latency_ms: number;
}

/**
 * 获取出站 IP 地址（使用多个服务交叉验证）
 */
async function getOutboundIP(): Promise<string> {
  const ipServices = [
    "https://api.ipify.org?format=json",
    "https://api64.ipify.org?format=json",
    "https://ifconfig.me/ip",
  ];

  for (const service of ipServices) {
    try {
      const response = await fetch(service, {
        headers: { "Accept": "application/json" },
      });

      if (service.includes("ipify")) {
        const data = await response.json();
        return data.ip;
      } else {
        return await response.text();
      }
    } catch (error) {
      console.error(`Failed to fetch from ${service}:`, error);
      continue;
    }
  }

  throw new Error("All IP detection services failed");
}

/**
 * 获取 IP 地理位置信息
 */
async function getIPGeolocation(ip: string) {
  try {
    // 使用免费的 IP 地理位置 API
    const response = await fetch(`http://ip-api.com/json/${ip}`);
    const data = await response.json();

    if (data.status === "success") {
      return {
        country: data.country,
        city: data.city,
        latitude: data.lat,
        longitude: data.lon,
        timezone: data.timezone,
      };
    }
  } catch (error) {
    console.error("Failed to get IP geolocation:", error);
  }

  return undefined;
}

/**
 * 主处理函数
 */
async function handleRequest(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const startTime = Date.now();

  // 路由：根路径 - 返回使用说明
  if (url.pathname === "/") {
    return new Response(
      `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Deno Deploy IP 测试工具</title>
  <style>
    body { font-family: monospace; max-width: 800px; margin: 50px auto; padding: 20px; }
    h1 { color: #333; }
    code { background: #f4f4f4; padding: 2px 6px; border-radius: 3px; }
    pre { background: #f4f4f4; padding: 15px; border-radius: 5px; overflow-x: auto; }
    .endpoint { margin: 20px 0; padding: 15px; border-left: 4px solid #4CAF50; background: #f9f9f9; }
  </style>
</head>
<body>
  <h1>🌍 Deno Deploy 出站 IP 验证工具</h1>

  <h2>可用端点：</h2>

  <div class="endpoint">
    <h3>GET /api/ip</h3>
    <p>获取当前边缘节点的出站 IP 和详细信息</p>
    <pre>curl https://your-project.deno.dev/api/ip</pre>
  </div>

  <div class="endpoint">
    <h3>GET /api/ip/simple</h3>
    <p>仅返回出站 IP 地址（纯文本）</p>
    <pre>curl https://your-project.deno.dev/api/ip/simple</pre>
  </div>

  <div class="endpoint">
    <h3>GET /api/batch?count=10</h3>
    <p>批量测试（连续请求 N 次，观察 IP 是否变化）</p>
    <pre>curl https://your-project.deno.dev/api/batch?count=10</pre>
  </div>

  <div class="endpoint">
    <h3>GET /api/test-external</h3>
    <p>测试向外部服务发起请求时的 IP</p>
    <pre>curl https://your-project.deno.dev/api/test-external</pre>
  </div>

  <h2>测试建议：</h2>
  <ul>
    <li>使用不同地区的 VPN/代理访问这些端点</li>
    <li>使用在线工具（如 <a href="https://www.whatismybrowser.com/detect/what-is-my-user-agent" target="_blank">多地区测试服务</a>）</li>
    <li>记录每次请求的 <code>edge_region</code> 和 <code>outbound_ip</code></li>
    <li>对比同一地区多次请求的 IP 稳定性</li>
  </ul>

  <h2>数据收集表格：</h2>
  <pre>
| 请求来源地区 | Edge Region | 出站 IP | IP 地理位置 | 延迟(ms) |
|-------------|-------------|---------|-------------|----------|
|             |             |         |             |          |
  </pre>
</body>
</html>
      `,
      {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      }
    );
  }

  // 路由：/api/ip - 完整信息
  if (url.pathname === "/api/ip") {
    try {
      const outboundIP = await getOutboundIP();
      const geolocation = await getIPGeolocation(outboundIP);
      const endTime = Date.now();

      const ipInfo: IPInfo = {
        outbound_ip: outboundIP,
        edge_region: Deno.env.get("DENO_REGION"),
        edge_datacenter: Deno.env.get("DENO_DEPLOYMENT_ID"),
        ip_geolocation: geolocation,
        timestamp: new Date().toISOString(),
        request_info: {
          user_agent: req.headers.get("user-agent") || undefined,
          cf_ray: req.headers.get("cf-ray") || undefined,
          cf_connecting_ip: req.headers.get("cf-connecting-ip") || undefined,
        },
        latency_ms: endTime - startTime,
      };

      return new Response(JSON.stringify(ipInfo, null, 2), {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      });
    } catch (error) {
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  }

  // 路由：/api/ip/simple - 仅返回 IP
  if (url.pathname === "/api/ip/simple") {
    try {
      const outboundIP = await getOutboundIP();
      return new Response(outboundIP, {
        headers: {
          "Content-Type": "text/plain",
          "Access-Control-Allow-Origin": "*",
        },
      });
    } catch (error) {
      return new Response(`Error: ${error.message}`, { status: 500 });
    }
  }

  // 路由：/api/batch - 批量测试
  if (url.pathname === "/api/batch") {
    const count = parseInt(url.searchParams.get("count") || "5");
    const maxCount = 20; // 限制最大请求次数
    const actualCount = Math.min(count, maxCount);

    const results = [];
    for (let i = 0; i < actualCount; i++) {
      try {
        const ip = await getOutboundIP();
        results.push({
          request_number: i + 1,
          outbound_ip: ip,
          edge_region: Deno.env.get("DENO_REGION"),
          timestamp: new Date().toISOString(),
        });

        // 短暂延迟，避免过快请求
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error) {
        results.push({
          request_number: i + 1,
          error: error.message,
        });
      }
    }

    // 统计分析
    const uniqueIPs = new Set(results.map(r => r.outbound_ip).filter(Boolean));
    const analysis = {
      total_requests: actualCount,
      unique_ips: uniqueIPs.size,
      ip_list: Array.from(uniqueIPs),
      ip_stable: uniqueIPs.size === 1,
    };

    return new Response(
      JSON.stringify({ results, analysis }, null, 2),
      {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }

  // 路由：/api/test-external - 测试外部请求
  if (url.pathname === "/api/test-external") {
    try {
      const testResults = [];

      // 测试 1：请求 httpbin.org
      const httpbinStart = Date.now();
      const httpbinRes = await fetch("https://httpbin.org/ip");
      const httpbinData = await httpbinRes.json();
      testResults.push({
        service: "httpbin.org",
        detected_ip: httpbinData.origin,
        latency_ms: Date.now() - httpbinStart,
      });

      // 测试 2：请求 ipify
      const ipifyStart = Date.now();
      const ipifyRes = await fetch("https://api.ipify.org?format=json");
      const ipifyData = await ipifyRes.json();
      testResults.push({
        service: "ipify.org",
        detected_ip: ipifyData.ip,
        latency_ms: Date.now() - ipifyStart,
      });

      // 检查一致性
      const ips = testResults.map(r => r.detected_ip);
      const allSame = ips.every(ip => ip === ips[0]);

      return new Response(
        JSON.stringify({
          edge_region: Deno.env.get("DENO_REGION"),
          test_results: testResults,
          consistency_check: {
            all_services_report_same_ip: allSame,
            detected_ips: ips,
          },
          timestamp: new Date().toISOString(),
        }, null, 2),
        {
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
        }
      );
    } catch (error) {
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  }

  // 404
  return new Response("Not Found", { status: 404 });
}

// 启动服务器
Deno.serve(handleRequest);
