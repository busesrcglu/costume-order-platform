#!/usr/bin/env bash
# YENİ bir Ubuntu 24.04 VPS'in ilk kurulumu. root olarak, BİR KEZ çalıştır:
#
#   sudo bash scripts/server-setup.sh
#
# Yaptıkları:
#   - sistem güncellemesi + otomatik güvenlik güncellemeleri
#   - Docker (Ubuntu paketleri)
#   - "deploy" kullanıcısı (docker grubunda, root'un SSH anahtarıyla)
#   - güvenlik duvarı: sadece 22, 80, 443
#   - SSH: şifreyle giriş kapalı, sadece anahtar (önce anahtarın çalıştığı kontrol edilir)
set -euo pipefail

if [[ $EUID -ne 0 ]]; then
  echo "root olarak çalıştır: sudo bash $0" >&2
  exit 1
fi

echo "==> Sistem güncelleniyor"
apt-get update
DEBIAN_FRONTEND=noninteractive apt-get -y upgrade
DEBIAN_FRONTEND=noninteractive apt-get -y install \
  ca-certificates curl git rsync ufw unattended-upgrades docker.io docker-compose-v2 docker-buildx

echo "==> Otomatik güvenlik güncellemeleri"
dpkg-reconfigure -f noninteractive unattended-upgrades

echo "==> Docker"
systemctl enable --now docker

echo "==> deploy kullanıcısı"
if ! id deploy &>/dev/null; then
  adduser --disabled-password --gecos '' deploy
fi
usermod -aG docker deploy
install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
if [[ -s /root/.ssh/authorized_keys && ! -s /home/deploy/.ssh/authorized_keys ]]; then
  install -m 600 -o deploy -g deploy /root/.ssh/authorized_keys /home/deploy/.ssh/authorized_keys
fi

echo "==> Güvenlik duvarı (22, 80, 443)"
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 443/udp
ufw --force enable

echo "==> SSH: sadece anahtarla giriş"
if [[ -s /home/deploy/.ssh/authorized_keys ]]; then
  cat > /etc/ssh/sshd_config.d/99-kostum.conf <<'CONF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin prohibit-password
CONF
  sshd -t && systemctl reload ssh
  echo "Şifreyle giriş kapatıldı. Bu oturumu KAPATMADAN yeni bir terminalde 'ssh deploy@<sunucu>' ile girişi dene."
else
  echo "UYARI: SSH anahtarı bulunamadı; şifreyle giriş AÇIK bırakıldı. Anahtarı ekleyip betiği tekrar çalıştır." >&2
fi

echo "Bitti. Sıradaki adım: docs/yayin.md > 'Siteyi kurma'"
