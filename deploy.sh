#!/bin/bash

# Thông tin server
SERVER_USER="sotatek"
SERVER_IP="211.110.64.88"
SERVER_PORT="22"
REMOTE_DIR="/home/sotatek/trunk/fe-admin"

# Thư mục chứa file nén tạm thời
TEMP_DIR=".deploy"
ARCHIVE_NAME="deploy.tar.gz"
ARCHIVE_PATH="$TEMP_DIR/$ARCHIVE_NAME"

# Tạo thư mục tạm nếu chưa có
mkdir -p "$TEMP_DIR"

echo "🔄 Đang tạo file nén: $ARCHIVE_PATH ..."

# Bước 1: Nén source, loại trừ các thư mục không cần thiết
tar --exclude='.git' \
    --exclude='.vscode' \
    --exclude='.idea' \
    --exclude='.env' \
    --exclude='node_modules' \
    --exclude='.next' \
    --exclude="$TEMP_DIR" \
    -czf "$ARCHIVE_PATH" .

if [ $? -ne 0 ]; then
    echo "❌ Lỗi khi tạo file nén."
    exit 1
fi

echo "✅ Đã tạo file nén: $ARCHIVE_PATH"

# Bước 2: Upload file nén lên server
echo "🚀 Đang upload $ARCHIVE_NAME lên server..."
scp -P "$SERVER_PORT" "$ARCHIVE_PATH" "$SERVER_USER@$SERVER_IP:$REMOTE_DIR/"

if [ $? -ne 0 ]; then
    echo "❌ Upload thất bại."
    exit 1
fi

echo "✅ Upload thành công."

# Bước 3: SSH vào server để giải nén và chạy Docker
echo "🔧 Đang giải nén và triển khai trên server..."
ssh -p "$SERVER_PORT" "$SERVER_USER@$SERVER_IP" << EOF
    cd "$REMOTE_DIR" || exit 1

    rm -rf /home/sotatek/trunk/fe-admin/app
    rm -rf /home/sotatek/trunk/fe-admin/pages

    echo "📦 Giải nén file $ARCHIVE_NAME..."
    tar --overwrite --remove-files -xzf "$ARCHIVE_NAME"

    echo "🐳 Khởi chạy Docker Compose..."
    docker compose up --build -d

    echo "✅ Triển khai hoàn tất."
EOF

echo "🏁 Quá trình deploy hoàn tất."
