#!/bin/bash

# Deno Deploy IP 测试脚本
# 用法: ./test.sh <your-deno-deploy-url>

if [ -z "$1" ]; then
  echo "用法: ./test.sh <your-deno-deploy-url>"
  echo "示例: ./test.sh https://your-project.deno.dev"
  exit 1
fi

BASE_URL=$1
ITERATIONS=20

echo "========================================="
echo "Deno Deploy 出站 IP 稳定性测试"
echo "========================================="
echo "URL: $BASE_URL"
echo "测试次数: $ITERATIONS"
echo "开始时间: $(date)"
echo "========================================="
echo ""

# 测试 1: 简单 IP 检测
echo "【测试 1】简单 IP 检测（连续 $ITERATIONS 次）"
echo "---"

IPS_FILE=$(mktemp)
for i in $(seq 1 $ITERATIONS); do
  IP=$(curl -s "$BASE_URL/api/ip/simple")
  echo "[$i] IP: $IP"
  echo "$IP" >> "$IPS_FILE"
  sleep 0.5
done

echo ""
echo "统计结果:"
sort "$IPS_FILE" | uniq -c | while read count ip; do
  echo "  $ip: $count 次"
done

UNIQUE_COUNT=$(sort "$IPS_FILE" | uniq | wc -l)
echo "唯一 IP 数量: $UNIQUE_COUNT"
rm "$IPS_FILE"

echo ""
echo "========================================="
echo ""

# 测试 2: 完整信息检测
echo "【测试 2】完整信息检测（单次）"
echo "---"

curl -s "$BASE_URL/api/ip" | python3 -m json.tool 2>/dev/null || curl -s "$BASE_URL/api/ip"

echo ""
echo "========================================="
echo ""

# 测试 3: 批量测试
echo "【测试 3】批量测试（API 内部连续请求）"
echo "---"

curl -s "$BASE_URL/api/batch?count=10" | python3 -m json.tool 2>/dev/null || curl -s "$BASE_URL/api/batch?count=10"

echo ""
echo "========================================="
echo ""

# 测试 4: 外部服务验证
echo "【测试 4】外部服务验证"
echo "---"

curl -s "$BASE_URL/api/test-external" | python3 -m json.tool 2>/dev/null || curl -s "$BASE_URL/api/test-external"

echo ""
echo "========================================="
echo "测试完成: $(date)"
echo "========================================="
