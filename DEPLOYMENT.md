# 📦 Hướng dẫn Deploy

## 🗂️ Cấu trúc môi trường

| Môi trường | File env | File docker-compose | Port | Thư mục trên server |
|------------|----------|-------------------|------|-------------------|
| Development | `.env.dev` | `docker-compose.yaml` | 3002 | `/home/sotatek/trunk/fe-admin/` |
| Staging | `.env.stg` | `docker-compose-stg.yaml` | 3003 | `/home/sotatek/trunk/fe-admin-stg/` |
| Production | `.env.prod` | `docker-compose-prod.yaml` | 3004 | `/home/sotatek/trunk/fe-admin-prod/` |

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

Mỗi lệnh `make deploy-*` thực hiện:
1. **Sync code** lên server (rsync)
   - Exclude: .git, node_modules, .next, .env
2. **Build Docker image** với env tương ứng
3. **Restart container** 

## 🔧 Build local

```bash
make build
```
Lệnh này sẽ:
- Pull code mới nhất
- Build Docker image (môi trường dev)
- Start container

## 📌 Lưu ý

- **Server**: 211.110.64.88
- **User SSH**: sotatek
- **Mỗi môi trường** build với file `.env` riêng
- **Port mapping**: 
  - Dev: 3002 → 3005
  - Staging: 3003 → 3005  
  - Production: 3004 → 3005

## 🔄 Cập nhật biến môi trường

1. Sửa file `.env.{env}` tương ứng
2. Deploy lại với `make deploy-{env}`