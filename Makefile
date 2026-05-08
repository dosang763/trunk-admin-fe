# Branch configuration for each environment
DEV_BRANCH ?= develop
STG_BRANCH ?= staging
PROD_BRANCH ?= production

# Check if current branch matches required branch
check-branch:
	@current_branch=$$(git branch --show-current); \
	required_branch=$(REQUIRED_BRANCH); \
	if [ "$$current_branch" != "$$required_branch" ]; then \
		echo "❌ Error: Deploy $(ENV) chỉ được phép từ nhánh $$required_branch."; \
		echo "   Nhánh hiện tại: $$current_branch"; \
		echo "   Để deploy, hãy checkout sang nhánh $$required_branch"; \
		exit 1; \
	fi; \
	echo "✅ Đang ở nhánh $$current_branch - OK để deploy $(ENV)"
	git pull origin $(REQUIRED_BRANCH)

deploy:
	$(MAKE) check-branch REQUIRED_BRANCH=$(DEV_BRANCH) ENV=dev
	rsync -vazh -e "ssh -p 22" --delete --exclude .git \
	--exclude .vscode \
	--exclude .idea \
	--exclude .env \
	--exclude .env.dev \
	--exclude .env.prod \
	--exclude .env.stg \
	--exclude node_modules \
	--exclude .next \
	. sotatek@211.110.64.88:/home/sotatek/trunk/fe-admin/
	ssh sotatek@211.110.64.88 "cd /home/sotatek/trunk/fe-admin/ && docker compose up --build -d"

deploy-stg:
	$(MAKE) check-branch REQUIRED_BRANCH=$(STG_BRANCH) ENV=staging
	rsync -vazh -e "ssh -p 22" --delete --exclude .git \
	--exclude .vscode \
	--exclude .idea \
	--exclude .env \
	--exclude .env.dev \
	--exclude .env.prod \
	--exclude .env.stg \
	--exclude node_modules \
	--exclude .next \
	. sotatek@211.110.64.88:/home/sotatek/trunk/fe-admin-stg/
	ssh sotatek@211.110.64.88 "cd /home/sotatek/trunk/fe-admin-stg/ && docker compose -f docker-compose-stg.yaml up --build -d"

deploy-prod:
	$(MAKE) check-branch REQUIRED_BRANCH=$(PROD_BRANCH) ENV=production
	rsync -vazh -e "ssh -p 22" --delete --exclude .git \
	--exclude .vscode \
	--exclude .idea \
	--exclude .env \
	--exclude .env.dev \
	--exclude .env.prod \
	--exclude .env.stg \
	--exclude node_modules \
	--exclude .next \
	. sotatek@211.110.64.88:/home/sotatek/trunk/fe-admin-prod/
	ssh sotatek@211.110.64.88 "cd /home/sotatek/trunk/fe-admin-prod/ && docker compose -f docker-compose-prod.yaml up --build -d"

build:
	git pull
	docker compose build
	docker compose up -d
