# 📦 Hướng dẫn Deploy

## 🗂️ Cấu trúc môi trường

| Môi trường | Nhánh bắt buộc | File env | File docker-compose | Port | Thư mục trên server |
|------------|----------------|----------|-------------------|------|-------------------|
| Development | `develop` | `.env.dev` | `docker-compose.yaml` | 3002 | `/home/sotatek/trunk/fe-admin/` |
| Staging | `staging` | `.env.stg` | `docker-compose-stg.yaml` | 3003 | `/home/sotatek/trunk/fe-admin-stg/` |
| Production | `production` | `.env.prod` | `docker-compose-prod.yaml` | 3004 | `/home/sotatek/trunk/fe-admin-prod/` |

## 🚀 Deploy nhanh

### Development
```bash
make deploy
```

### Staging
```bash
make deploy-stg
```

### Production
```bash
make deploy-prod
```

## 📝 Chi tiết quá trình deploy

Mỗi lệnh `make deploy-*` thực hiện theo thứ tự:
1. **Kiểm tra nhánh** (check-branch)
   - Xác nhận đang ở nhánh đúng với môi trường
   - Hiển thị lỗi nếu sai nhánh và yêu cầu checkout
2. **Pull code mới nhất** từ nhánh tương ứng
3. **Sync code** lên server (rsync)
   - Exclude: .git, .vscode, .idea, .env, .env.prod, .env.stg, node_modules, .next
4. **Build Docker image** với docker-compose tương ứng
5. **Restart container** 

## 🔧 Build local

```bash
make build
```
Lệnh này sẽ:
- Pull code mới nhất
- Build Docker image (môi trường dev)
- Start container

## ⚠️ Yêu cầu trước khi deploy

### Kiểm tra nhánh
- **Development**: Phải ở nhánh `develop`
- **Staging**: Phải ở nhánh `staging`  
- **Production**: Phải ở nhánh `production`

Nếu đang ở sai nhánh, hệ thống sẽ hiển thị lỗi:
```
❌ Error: Deploy [env] chỉ được phép từ nhánh [required_branch].
   Nhánh hiện tại: [current_branch]
   Để deploy, hãy checkout sang nhánh [required_branch]
```

### Cách chuyển nhánh
```bash
# Chuyển sang nhánh develop để deploy dev
git checkout develop

# Chuyển sang nhánh staging để deploy staging  
git checkout staging

# Chuyển sang nhánh production để deploy production
git checkout production
```

## 📌 Thông tin server

- **Server**: 211.110.64.88
- **User SSH**: sotatek
- **Mỗi môi trường** build với file `.env` riêng
- **Port mapping**: 
  - Dev: 3002 → 3005
  - Staging: 3003 → 3005  
  - Production: 3004 → 3005

## 🔧 Cấu hình nhánh (Makefile)

Có thể thay đổi nhánh bắt buộc bằng cách override biến trong Makefile:
```bash
# Deploy dev từ nhánh main thay vì develop
make deploy DEV_BRANCH=main

# Deploy staging từ nhánh release thay vì staging
make deploy-stg STG_BRANCH=release
```

## 🔄 Cập nhật biến môi trường

Do rsync exclude tất cả file `.env*` từ local, cần cập nhật env trực tiếp trên server:

### 1. SSH vào server
```bash
ssh sotatek@211.110.64.88
```

### 2. Chỉnh sửa file env theo môi trường

#### Development
```bash
cd /home/sotatek/trunk/fe-admin/
nano .env.dev
```

#### Staging  
```bash
cd /home/sotatek/trunk/fe-admin-stg/
nano .env.stg
```

#### Production
```bash
cd /home/sotatek/trunk/fe-admin-prod/
nano .env.prod
```

### 3. Restart container sau khi sửa env

#### Development
```bash
cd /home/sotatek/trunk/fe-admin/
docker compose restart
```

#### Staging
```bash
cd /home/sotatek/trunk/fe-admin-stg/
docker compose -f docker-compose-stg.yaml restart
```

#### Production  
```bash
cd /home/sotatek/trunk/fe-admin-prod/
docker compose -f docker-compose-prod.yaml restart
```

### 4. Kiểm tra container đang chạy
```bash
docker ps | grep fe-admin
```

### 📝 Lưu ý khi sửa env
- **Backup** file env trước khi sửa: 
  - Dev: `cp .env.dev .env.dev.backup`
  - Staging: `cp .env.stg .env.stg.backup` 
  - Prod: `cp .env.prod .env.prod.backup`
- **Kiểm tra syntax** sau khi sửa
- **Test** ứng dụng sau khi restart
- **Không commit** file env vào git (đã được exclude)