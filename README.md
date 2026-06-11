# 🎫 Discord Bot Ticket

Um bot de sistema de tickets elegante e funcional para Discord, com pack completo de emojis e design lindo!

## ✨ Recursos

- 🎫 Sistema de tickets automático
- 👨‍💼 Interface amigável com botões e modals
- 🎨 Design lindo com embeds coloridos
- 📝 Rastreamento de logs
- 🔒 Controle de permissões automático
- 🏷️ Categorização de tickets
- ✅ Fechar e trancar tickets
- 🚀 Totalmente customizável

## 🚀 Como Usar

### 1. Pré-requisitos

- Node.js 16+
- Um bot Discord criado no [Discord Developer Portal](https://discord.com/developers/applications)
- Token do bot
- IDs do servidor, categoria e canal de logs

### 2. Instalação

```bash
# Clonar repositório
git clone https://github.com/tutug6804-cell/discord-bot-ticket.git
cd discord-bot-ticket

# Instalar dependências
npm install
```

### 3. Configuração

Renomeie `.env.example` para `.env` e adicione suas informações:

```env
DISCORD_TOKEN=seu_token_aqui
CLIENT_ID=seu_client_id_aqui
GUILD_ID=seu_server_id_aqui
TICKET_CATEGORY_ID=id_da_categoria
LOG_CHANNEL_ID=id_do_canal_de_logs
```

### 4. Executar

```bash
npm start
```

Para desenvolvimento com auto-reload:
```bash
npm run dev
```

## 📝 Comandos

| Comando | Descrição | Permissão |
|---------|-----------|-----------|
| `!ticket-panel` | Cria o painel de tickets | Gerenciar Servidor |
| `!ticket-help` | Mostra lista de comandos | Todos |

## 🎮 Como Usar

1. Execute `!ticket-panel` em um canal
2. Clique no botão "Abrir Ticket"
3. Preencha o modal com seu motivo e descrição
4. Um novo canal privado será criado
5. A staff pode fechar ou trancar o ticket quando necessário

## 🎨 Emojis Inclusos

- 🎫 Tickets
- 👨‍💼 Suporte
- ✅ Sucesso
- ❌ Erro
- ⏳ Carregando
- 🔒 Trancar
- 🐛 Bug
- ✨ Feature
- 💬 Suporte
- 💳 Billing

## 📋 Estrutura

```
discord-bot-ticket/
├── index.js           # Arquivo principal
├── package.json       # Dependências
├── .env.example       # Exemplo de variáveis
├── .gitignore        # Arquivos ignorados
├── LICENSE           # Licença MIT
└── README.md         # Este arquivo
```

## 🔧 Customização

Você pode customizar:
- Cores dos embeds
- Mensagens
- Emojis
- Permissões
- Comportamento dos botões

Edite o arquivo `index.js` para suas preferências!

## 📄 Licença

MIT © tutug6804-cell

## 🤝 Suporte

Se encontrar problemas, abra uma issue no GitHub!

---

Feito com ❤️ para a comunidade Discord
