# Guia de Deploy - EduAI 🚀

Este documento explica o passo a passo para colocar o EduAI no ar em um servidor Linux (Ubuntu recomendado).

## 1. Preparação do Servidor do Zero

### Requisitos Mínimos
- Servidor Linux (VPS como DigitalOcean, AWS EC2, Linode, etc)
- Pelo menos 1GB de RAM

### Atualização do Sistema
Conecte-se ao seu servidor via SSH e rode:
```bash
sudo apt update && sudo apt upgrade -y
```

## 2. Instalações Necessárias

### Node.js e NPM
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### Git
```bash
sudo apt install git -y
```

### PM2 (Para manter o sistema rodando sempre)
```bash
sudo npm install -pm2 -g
```

### Nginx (Para servir o frontend e fazer proxy do backend)
```bash
sudo apt install nginx -y
```

## 3. Colocando o Projeto no Servidor

Navegue até a pasta web:
```bash
cd /var/www
```

Clone seu repositório (substitua pelo seu link):
```bash
sudo git clone https://github.com/seu-usuario/edu-ai.git
sudo chown -R $USER:$USER /var/www/edu-ai
cd edu-ai
```

## 4. Configuração e Build

### Configurando o Backend
```bash
cd server
npm install
```
Crie o arquivo `.env`:
```bash
nano .env
```
Cole as configurações (ajuste as chaves):
```env
JWT_SECRET=sua_chave_secreta_aqui
N8N_WEBHOOK_URL=https://seu-n8n.cloud/webhook/86bb...
PORT=5000
```

Inicie o servidor com PM2:
```bash
pm2 start server.js --name "edu-ai-api"
```

### Configurando o Frontend
Vá para a pasta do cliente:
```bash
cd ../client
npm install
```
Ajuste as URLs de API no código se necessário (de `localhost:5000` para seu IP ou domínio) e rode o build:
```bash
npm run build
```

## 5. Configurando o Nginx

Crie um arquivo de configuração para o site:
```bash
sudo nano /etc/nginx/sites-available/edu-ai
```

Cole o conteúdo abaixo (substitua `seu-dominio.com` ou use seu IP):
```nginx
server {
    listen 80;
    server_name seu-dominio.com;

    # Frontend (Arquivos estáticos do Vite)
    root /var/www/edu-ai/client/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Backend Proxy (Redireciona chamadas /api para o Node)
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Ative o site e reinicie o Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/edu-ai /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 6. Comandos Úteis para Manutenção

- **Ver logs do servidor**: `pm2 logs edu-ai-api`
- **Reiniciar o servidor**: `pm2 restart edu-ai-api`
- **Verificar status**: `pm2 status`
- **Atualizar o código**: 
  ```bash
  git pull
  cd client && npm run build
  cd ../server && npm install && pm2 restart edu-ai-api
  ```

---
EduAI - Pronto para decolar! 🚀
