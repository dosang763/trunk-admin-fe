FROM 616618033330.dkr.ecr.us-east-1.amazonaws.com/node:alpine3.18
# For bash
RUN apk update && apk add bash

RUN mkdir -p /usr/apps/toomic-admin
WORKDIR /usr/apps/toomic-admin

COPY package*.json /usr/apps/toomic-admin/
RUN npm install

COPY . /usr/apps/toomic-admin

# RUN chown -R node:node /usr/apps/toomic-admin/
# USER node

RUN npm run build

EXPOSE 3005

CMD [ "npm", "run", "start" ]
