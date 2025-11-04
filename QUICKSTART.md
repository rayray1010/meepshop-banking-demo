# 快速啟動指南

## 方式一：使用 Docker（最簡單）

```bash
# 1. 構建並啟動容器
docker-compose up --build

# 2. 在瀏覽器中訪問：
# - API 服務: http://localhost:3000
# - Swagger 文檔: http://localhost:3000/api
```

## 方式二：本地開發

```bash
# 1. 安裝依賴
npm install

# 2. 啟動開發服務器
npm run start:dev

# 3. 在瀏覽器中訪問：
# - API 服務: http://localhost:3000
# - Swagger 文檔: http://localhost:3000/api
```

## 快速測試

### 使用 Swagger UI（推薦）

1. 訪問 http://localhost:3000/api
2. 點擊 "Try it out" 按鈕
3. 填寫參數並執行請求

### 使用 cURL

```bash
# 1. 創建兩個帳戶
curl -X POST http://localhost:3000/accounts \
  -H "Content-Type: application/json" \
  -d '{"name": "張三", "balance": 1000}'

curl -X POST http://localhost:3000/accounts \
  -H "Content-Type: application/json" \
  -d '{"name": "李四", "balance": 500}'

# 2. 查看所有帳戶
curl http://localhost:3000/accounts

# 3. 存款（替換 {accountId} 為實際的帳戶 ID）
curl -X POST http://localhost:3000/accounts/{accountId}/deposit \
  -H "Content-Type: application/json" \
  -d '{"amount": 500}'

# 4. 提款
curl -X POST http://localhost:3000/accounts/{accountId}/withdraw \
  -H "Content-Type: application/json" \
  -d '{"amount": 200}'

# 5. 轉帳
curl -X POST http://localhost:3000/accounts/transfer \
  -H "Content-Type: application/json" \
  -d '{"fromAccountId": "{fromId}", "toAccountId": "{toId}", "amount": 300}'

# 6. 查看交易記錄
curl http://localhost:3000/transactions/{accountId}
```

## 運行測試

```bash
# 單元測試
npm test

# E2E 測試
npm run test:e2e

# 測試覆蓋率
npm run test:cov
```

## 常見問題

### Q: 如何停止服務？

**Docker**: 按 `Ctrl+C` 或運行 `docker-compose down`

**本地**: 按 `Ctrl+C`

### Q: 如何清空所有數據？

重啟應用即可（數據存儲在記憶體中）

### Q: 埠號被佔用怎麼辦？

修改 `docker-compose.yml` 中的端口映射：
```yaml
ports:
  - "3001:3000"  # 改成其他端口
```

或設置環境變數：
```bash
PORT=3001 npm run start:dev
```

## 下一步

查看完整文檔：[README.md](README.md)

