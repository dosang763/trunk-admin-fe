deploy:
	rsync -vazh -e "ssh -p 22" --delete --exclude .git \
	--exclude .vscode \
	--exclude .idea \
	--exclude .env \
	--exclude node_modules \
	--exclude .next \
	. sotatek@211.110.64.88:/home/sotatek/trunk/fe-admin/
	ssh sotatek@211.110.64.88 "cd /home/sotatek/trunk/fe-admin/ && docker compose up --build -d"

deploy-stg:
	rsync -vazh -e "ssh -p 22" --delete --exclude .git \
	--exclude .vscode \
	--exclude .idea \
	--exclude .env \
	--exclude node_modules \
	--exclude .next \
	. sotatek@211.110.64.88:/home/sotatek/trunk/fe-admin-stg/
	ssh sotatek@211.110.64.88 "cd /home/sotatek/trunk/fe-admin-stg/ && docker compose -f docker-compose-stg.yaml up --build -d"

deploy-prod:
	rsync -vazh -e "ssh -p 22" --delete --exclude .git \
	--exclude .vscode \
	--exclude .idea \
	--exclude .env \
	--exclude node_modules \
	--exclude .next \
	. sotatek@211.110.64.88:/home/sotatek/trunk/fe-admin-prod/
	ssh sotatek@211.110.64.88 "cd /home/sotatek/trunk/fe-admin-prod/ && docker compose -f docker-compose-prod.yaml up --build -d"

build: 
	git pull
	docker compose build
	docker compose up -d