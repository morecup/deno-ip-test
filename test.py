"""
Deno Deploy IP 测试脚本（Python 版本）
用法: python test.py <your-deno-deploy-url>
"""

import sys
import requests
import time
import json
from collections import Counter
from datetime import datetime


def print_header(title):
    """打印测试标题"""
    print("\n" + "=" * 60)
    print(title)
    print("=" * 60 + "\n")


def test_simple_ip(base_url, iterations=20):
    """测试 1: 简单 IP 检测"""
    print_header(f"【测试 1】简单 IP 检测（连续 {iterations} 次）")

    ips = []
    for i in range(1, iterations + 1):
        try:
            response = requests.get(f"{base_url}/api/ip/simple", timeout=10)
            ip = response.text.strip()
            ips.append(ip)
            print(f"[{i}] IP: {ip}")
            time.sleep(0.5)
        except Exception as e:
            print(f"[{i}] 错误: {e}")

    print("\n统计结果:")
    ip_counts = Counter(ips)
    for ip, count in ip_counts.items():
        print(f"  {ip}: {count} 次")
    print(f"唯一 IP 数量: {len(ip_counts)}")

    return ips, ip_counts


def test_full_info(base_url):
    """测试 2: 完整信息检测"""
    print_header("【测试 2】完整信息检测（单次）")

    try:
        response = requests.get(f"{base_url}/api/ip", timeout=10)
        data = response.json()
        print(json.dumps(data, indent=2, ensure_ascii=False))
        return data
    except Exception as e:
        print(f"错误: {e}")
        return None


def test_batch(base_url, count=10):
    """测试 3: 批量测试"""
    print_header(f"【测试 3】批量测试（API 内部连续请求 {count} 次）")

    try:
        response = requests.get(f"{base_url}/api/batch?count={count}", timeout=30)
        data = response.json()
        print(json.dumps(data, indent=2, ensure_ascii=False))
        return data
    except Exception as e:
        print(f"错误: {e}")
        return None


def test_external(base_url):
    """测试 4: 外部服务验证"""
    print_header("【测试 4】外部服务验证")

    try:
        response = requests.get(f"{base_url}/api/test-external", timeout=30)
        data = response.json()
        print(json.dumps(data, indent=2, ensure_ascii=False))
        return data
    except Exception as e:
        print(f"错误: {e}")
        return None


def generate_report(base_url, test_results):
    """生成测试报告"""
    print_header("【测试报告】")

    report = {
        "test_url": base_url,
        "test_time": datetime.now().isoformat(),
        "results": test_results
    }

    # 保存到文件
    filename = f"test_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
    with open(filename, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2, ensure_ascii=False)

    print(f"✅ 测试报告已保存到: {filename}")

    # 打印摘要
    print("\n摘要:")
    if "simple_ip" in test_results:
        ip_counts = test_results["simple_ip"]["ip_counts"]
        print(f"  - 简单 IP 测试: {len(ip_counts)} 个唯一 IP")
        if len(ip_counts) == 1:
            print(f"    ✅ IP 稳定（所有请求使用同一 IP）")
        else:
            print(f"    ⚠️  IP 不稳定（检测到多个不同 IP）")

    if "full_info" in test_results and test_results["full_info"]:
        edge_region = test_results["full_info"].get("edge_region", "未知")
        outbound_ip = test_results["full_info"].get("outbound_ip", "未知")
        ip_geo = test_results["full_info"].get("ip_geolocation", {})
        ip_location = f"{ip_geo.get('country', '未知')}/{ip_geo.get('city', '未知')}"
        print(f"  - 边缘节点: {edge_region}")
        print(f"  - 出站 IP: {outbound_ip}")
        print(f"  - IP 位置: {ip_location}")

    if "batch" in test_results and test_results["batch"]:
        analysis = test_results["batch"].get("analysis", {})
        if analysis.get("ip_stable"):
            print(f"  - 批量测试: ✅ IP 稳定")
        else:
            print(f"  - 批量测试: ⚠️  检测到 {analysis.get('unique_ips', 0)} 个不同 IP")

    if "external" in test_results and test_results["external"]:
        consistency = test_results["external"].get("consistency_check", {})
        if consistency.get("all_services_report_same_ip"):
            print(f"  - 外部验证: ✅ 所有服务报告相同 IP")
        else:
            print(f"  - 外部验证: ⚠️  不同服务报告不同 IP")


def main():
    """主函数"""
    if len(sys.argv) < 2:
        print("用法: python test.py <your-deno-deploy-url>")
        print("示例: python test.py https://your-project.deno.dev")
        sys.exit(1)

    base_url = sys.argv[1].rstrip("/")

    print("=" * 60)
    print("Deno Deploy 出站 IP 行为验证测试")
    print("=" * 60)
    print(f"URL: {base_url}")
    print(f"开始时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 60)

    test_results = {}

    # 执行测试
    ips, ip_counts = test_simple_ip(base_url, iterations=20)
    test_results["simple_ip"] = {
        "ips": ips,
        "ip_counts": dict(ip_counts)
    }

    full_info = test_full_info(base_url)
    test_results["full_info"] = full_info

    batch_result = test_batch(base_url, count=10)
    test_results["batch"] = batch_result

    external_result = test_external(base_url)
    test_results["external"] = external_result

    # 生成报告
    generate_report(base_url, test_results)

    print("\n" + "=" * 60)
    print(f"测试完成: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 60)


if __name__ == "__main__":
    main()
