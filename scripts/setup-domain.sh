#!/bin/bash
# Configure Nginx + Certbot for one domain. Run with sudo.
# Does not edit other sites in sites-enabled.
# Usage: sudo bash scripts/setup-domain.sh exemple.com admin@exemple.com

set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then
  echo "Lancez ce script avec sudo."
  exit 1
fi

DOMAIN="${1:-}"
EMAIL="${2:-}"

if [ -z "$DOMAIN" ] || [ -z "$EMAIL" ]; then
  echo "Usage: sudo bash scripts/setup-domain.sh DOMAIN EMAIL"
  exit 1
fi

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TEMPLATE="$ROOT/deploy/nginx.conf.template"
AVAILABLE="/etc/nginx/sites-available/$DOMAIN"
ENABLED="/etc/nginx/sites-enabled/$DOMAIN"

if [ ! -f "$TEMPLATE" ]; then
  echo "Modèle introuvable : $TEMPLATE"
  exit 1
fi

sed "s/\${DOMAIN}/$DOMAIN/g" "$TEMPLATE" > "$AVAILABLE"
ln -sfn "$AVAILABLE" "$ENABLED"
nginx -t
systemctl reload nginx

certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos -m "$EMAIL"
echo "https://$DOMAIN pointe vers le port 3020."
