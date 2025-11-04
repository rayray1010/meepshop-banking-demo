# 銀行系統 API (Banking System API)

一個使用 TypeScript 和 NestJS 框架構建的簡單銀行系統，提供完整的帳戶管理和交易功能。

## 功能特性

- 創建帳戶（帳戶名稱和初始餘額）
- 查詢帳戶資訊
- 存款功能
- 提款功能（餘額不可為負）
- 轉帳功能（支援原子性）
- 交易記錄查詢（包含時間、金額、來源/目標帳戶）
- RESTful API 設計
- Swagger API 文檔
- 單元測試和集成測試
- Docker 容器化部署
- In-memory 存儲

## 技術棧

- **框架**: NestJS 10.x
- **語言**: TypeScript 5.x
- **API 文檔**: Swagger/OpenAPI
- **測試**: Jest
- **容器化**: Docker & Docker Compose
- **驗證**: class-validator

## 系統需求

- Node.js 18+ 或 Docker

## 快速開始

### 方式一：使用 Docker（推薦）

1. 確保已安裝 Docker 和 Docker Compose

2. 構建並啟動容器：
```bash
docker-compose up --build
```

3. 應用程序將在 `http://localhost:3000` 上運行

4. 訪問 Swagger API 文檔：`http://localhost:3000/api`

### 方式二：本地運行

1. 安裝依賴：
```bash
npm install
```

2. 啟動開發服務器：
```bash
npm run start:dev
```

3. app 將在 `http://localhost:3000` 上運行

4. 查看 Swagger API 文檔：`http://localhost:3000/api`

## API

### 帳戶管理

| 方法 | url | 說明 |
|------|------|------|
| POST | `/accounts` | 創建新帳戶 |
| GET | `/accounts` | 獲取所有帳戶 |
| GET | `/accounts/:id` | 獲取特定帳戶 |
| POST | `/accounts/:id/deposit` | 存款 |
| POST | `/accounts/:id/withdraw` | 提款 |
| POST | `/accounts/transfer` | 轉帳 |

### 交易記錄

| 方法 | url | 說明 |
|------|------|------|
| GET | `/transactions` | 獲取所有交易記錄 |
| GET | `/transactions/:accountId` | 獲取特定帳戶的交易記錄 |

## API 使用範例

### 1. 創建帳戶

```bash
curl -X POST http://localhost:3000/accounts \
  -H "Content-Type: application/json" \
  -d '{
    "name": "張三",
    "balance": 1000
  }'
```

回應：
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "張三",
  "balance": 1000,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### 2. 存款

```bash
curl -X POST http://localhost:3000/accounts/{accountId}/deposit \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 500
  }'
```

### 3. 提款

```bash
curl -X POST http://localhost:3000/accounts/{accountId}/withdraw \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 200
  }'
```

### 4. 轉帳

```bash
curl -X POST http://localhost:3000/accounts/transfer \
  -H "Content-Type: application/json" \
  -d '{
    "fromAccountId": "550e8400-e29b-41d4-a716-446655440000",
    "toAccountId": "550e8400-e29b-41d4-a716-446655440001",
    "amount": 300
  }'
```

### 5. 查詢交易記錄

```bash
curl http://localhost:3000/transactions/{accountId}
```

## 測試

### 運行所有測試
```bash
npm test
```

### 運行單元測試
```bash
npm run test
```

### 運行集成測試
```bash
npm run test:e2e
```

### 生成測試覆蓋率報告
```bash
npm run test:cov
```

## 核心功能說明

### 原子性事務處理

系統使用互斥鎖（Mutex）機制確保轉帳操作的原子性：
- 轉帳時會鎖定兩個帳戶
- 按帳戶 ID 排序後加鎖，避免死鎖

### 餘額驗證

- 提款和轉帳前會檢查餘額是否充足
- 使用 class-validator 進行輸入驗證
- 確保金額必須為正數
- 帳戶餘額永遠不會為負數

### 交易記錄

每次存款、提款、轉帳都會自動生成交易記錄，包含：
- 交易 ID
- 交易類型（存款/提款/轉帳）
- 來源帳戶 ID
- 目標帳戶 ID
- 交易金額
- 時間戳
- 交易描述

### In-Memory 存儲

data 存儲在記憶體中，使用 Map 資料結構：
- 快速查詢和更新
- 應用重啟後 data 會清空

## 錯誤處理

系統提供清晰的錯誤訊息：

- **400 Bad Request**: 無效的請求參數
- **404 Not Found**: 帳戶不存在
- **400 Insufficient Balance**: 餘額不足

範例錯誤回應：
```json
{
  "statusCode": 400,
  "message": "Insufficient balance in account xxx. Current: 100, Required: 200",
  "error": "Insufficient Balance"
}
```

## 開發命令

```bash
# 開發模式
npm run start:dev

# 生產模式構建
npm run build
npm run start:prod

# 代碼格式化
npm run format

# Linting
npm run lint
```

## Docker 命令

```bash
# 構建並啟動
docker-compose up --build

# 後台運行
docker-compose up -d

# 停止容器
docker-compose down

# 查看日誌
docker-compose logs -f

# 重新構建
docker-compose build --no-cache
```

## 注意事項

1. 此系統使用 in-memory 存儲，重啟後數據會丟失
2. 未實現持久化存儲（按需求設計）
3. 未實現身份驗證和授權機制


