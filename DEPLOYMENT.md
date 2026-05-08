# 📦 Hướng dẫn Deploy - Trunk Admin Frontend

## 🚀 Các bước deploy nhanh

### 1. Deploy Development
```bash
# Kiểm tra nhánh hiện tại
git branch

# Chuyển sang nhánh develop (nếu chưa ở đúng nhánh)
git checkout develop

# Deploy
make deploy
```

### 2. Deploy Staging
```bash
# Chuyển sang nhánh staging
git checkout staging

# Deploy
make deploy-stg
```

### 3. Deploy Production
```bash
# Chuyển sang nhánh production  
git checkout production

# Deploy
make deploy-prod
```

### 4. Build local (Development)
```bash
make build
```

## 🔄 Cập nhật biến môi trường

### Bước 1: SSH vào server
```bash
ssh sotatek@211.110.64.88
```

### Bước 2: Sửa file env tương ứng
```bash
# Development
cd /home/sotatek/trunk/fe-admin/ && nano .env.dev

# Staging
cd /home/sotatek/trunk/fe-admin-stg/ && nano .env.stg

# Production  
cd /home/sotatek/trunk/fe-admin-prod/ && nano .env.prod
```

### Bước 3: Restart container
```bash
# Development
cd /home/sotatek/trunk/fe-admin/ && docker compose restart

# Staging
cd /home/sotatek/trunk/fe-admin-stg/ && docker compose -f docker-compose-stg.yaml restart

# Production
cd /home/sotatek/trunk/fe-admin-prod/ && docker compose -f docker-compose-prod.yaml restart
```

### Bước 4: Kiểm tra container
```bash
docker ps | grep fe-admin
```

---

## 📋 Chi tiết cấu hình

### Cấu trúc môi trường
| Môi trường | Nhánh bắt buộc | File env | Docker compose | Port | Thư mục server |
|------------|----------------|----------|----------------|------|----------------|
| Development | `develop` | `.env.dev` | `docker-compose.yaml` | 3002 | `/home/sotatek/trunk/fe-admin/` |
| Staging | `staging` | `.env.stg` | `docker-compose-stg.yaml` | 3003 | `/home/sotatek/trunk/fe-admin-stg/` |
| Production | `production` | `.env.prod` | `docker-compose-prod.yaml` | 3004 | `/home/sotatek/trunk/fe-admin-prod/` |

### Quy trình tự động khi deploy
Mỗi lệnh `make deploy-*` sẽ thực hiện:

1. **Kiểm tra nhánh** - Xác nhận đang ở đúng nhánh theo môi trường
2. **Pull code mới** - Tự động pull từ nhánh tương ứng  
3. **Sync code** - Upload code lên server (exclude: .git, node_modules, .next, .env*)
4. **Build & restart** - Build Docker image và restart container

### Thông tin server
- **IP**: 211.110.64.88
- **User**: sotatek
- **Port mapping**: 
  - Dev: 3002 → 3005
  - Staging: 3003 → 3005
  - Production: 3004 → 3005

## ⚠️ Lưu ý quan trọng

### Yêu cầu nhánh
- **Development**: Chỉ deploy từ nhánh `develop`
- **Staging**: Chỉ deploy từ nhánh `staging`  
- **Production**: Chỉ deploy từ nhánh `production`

Nếu sai nhánh, hệ thống sẽ báo lỗi:
```
❌ Error: Deploy [env] chỉ được phép từ nhánh [required_branch].
   Nhánh hiện tại: [current_branch]
   Để deploy, hãy checkout sang nhánh [required_branch]
```

### Quản lý biến môi trường
- File `.env*` **không được sync** từ local lên server
- Phải chỉnh sửa trực tiếp trên server
- **Backup** trước khi sửa: `cp .env.dev .env.dev.backup`
- **Restart container** sau khi sửa env
- **Test** ứng dụng sau khi thay đổi

### Cấu hình linh hoạt (Makefile)
Override nhánh bắt buộc nếu cần:
```bash
# Deploy dev từ nhánh main
make deploy DEV_BRANCH=main

# Deploy staging từ nhánh release  
make deploy-stg STG_BRANCH=release
```

## 🔧 Troubleshooting

### Kiểm tra log container
```bash
# Xem log real-time
docker logs -f [container_name]

# Xem 100 dòng log cuối
docker logs --tail 100 [container_name]
```

### Kiểm tra trạng thái
```bash
# Xem tất cả container
docker ps -a

# Xem chỉ container fe-admin
docker ps | grep fe-admin
```

### Build lại nếu có lỗi
```bash
# Force rebuild không cache
docker compose build --no-cache
docker compose up -d
```