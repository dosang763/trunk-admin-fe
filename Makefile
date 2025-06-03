deploy:
	rsync -vazh -e "ssh -p 22" --delete --exclude .git \
	--exclude .vscode \
	--exclude .idea \
	--exclude .env \
	--exclude node_modules \
	--exclude .next \
	. sotatek@211.110.64.88:/home/sotatek/trunk/fe-admin/
	ssh sotatek@211.110.64.88 "cd /home/sotatek/trunk/fe-admin/ && docker compose up --build -d"

build: 
	git pull
	docker compose build
	docker compose up -d