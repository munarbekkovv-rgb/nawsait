FROM caddy:2.10-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY index.html 404.html favicon.svg apple-touch-icon.png robots.txt sitemap.xml /srv/
COPY privacy /srv/privacy
COPY amocrm /srv/amocrm
COPY bitrix24 /srv/bitrix24
COPY crm /srv/crm
COPY whatsapp-crm /srv/whatsapp-crm
COPY amocrm-ili-bitrix24 /srv/amocrm-ili-bitrix24
COPY almaty /srv/almaty
COPY astana /srv/astana
COPY assets /srv/assets
