const { Client, GatewayIntentBits, ChannelType, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const dotenv = require('dotenv');

dotenv.config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// Emojis personalizados
const EMOJIS = {
  ticket: '🎫',
  support: '👨‍💼',
  success: '✅',
  error: '❌',
  loading: '⏳',
  lock: '🔒',
  unlock: '🔓',
  user: '👤',
  close: '🗑️',
  reopen: '🔄',
  category: {
    bug: '🐛',
    feature: '✨',
    support: '💬',
    billing: '💳',
    other: '❓'
  },
  status: {
    open: '🟢',
    pending: '🟡',
    closed: '🔴',
    resolved: '✅'
  }
};

const PREFIX = '!';
const TICKET_CATEGORY_ID = process.env.TICKET_CATEGORY_ID;
const LOG_CHANNEL_ID = process.env.LOG_CHANNEL_ID;

// Armazenar tickets em aberto
const activeTickets = new Map();

client.on('ready', () => {
  console.log(`${EMOJIS.success} Bot conectado como ${client.user.tag}`);
  client.user.setActivity('🎫 Tickets | Use !ticket', { type: 'WATCHING' });
});

// Comando para criar painel de tickets
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (!message.guild) return;

  if (message.content === `${PREFIX}ticket-panel`) {
    if (!message.member.permissions.has('MANAGE_GUILD')) {
      return message.reply(`${EMOJIS.error} Você não tem permissão para usar este comando!`);
    }

    const embed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle(`${EMOJIS.ticket} Sistema de Tickets`)
      .setDescription('Clique no botão abaixo para abrir um ticket de suporte!\n\nNossos moderadores estão prontos para ajudar você.')
      .setThumbnail(client.user.displayAvatarURL())
      .addFields(
        { name: `${EMOJIS.support} Suporte 24/7`, value: 'Equipe sempre disponível', inline: true },
        { name: `${EMOJIS.success} Rápido`, value: 'Respostas em minutos', inline: true },
        { name: `${EMOJIS.lock} Privado`, value: 'Apenas você e a staff', inline: true }
      )
      .setFooter({ text: 'Sistema de Tickets v1.0', iconURL: client.user.displayAvatarURL() })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('create_ticket')
        .setLabel('Abrir Ticket')
        .setEmoji(EMOJIS.ticket)
        .setStyle(ButtonStyle.Primary)
    );

    await message.channel.send({ embeds: [embed], components: [row] });
    message.reply(`${EMOJIS.success} Painel de tickets criado!`);
  }

  if (message.content === `${PREFIX}ticket-help`) {
    const embed = new EmbedBuilder()
      .setColor('#5865F2')
      .setTitle(`${EMOJIS.ticket} Comandos de Ticket`)
      .setDescription('Lista de comandos disponíveis')
      .addFields(
        { name: `${PREFIX}ticket-panel`, value: 'Cria o painel de tickets (apenas staff)', inline: false },
        { name: `${PREFIX}ticket-help`, value: 'Mostra esta mensagem', inline: false }
      )
      .setFooter({ text: 'Sistema de Tickets', iconURL: client.user.displayAvatarURL() });

    message.reply({ embeds: [embed] });
  }
});

// Sistema de Tickets
client.on('interactionCreate', async (interaction) => {
  try {
    // Botão de criar ticket
    if (interaction.isButton() && interaction.customId === 'create_ticket') {
      const modal = new ModalBuilder()
        .setCustomId('ticket_modal')
        .setTitle('Abrir Ticket de Suporte');

      modal.addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder()
            .setCustomId('ticket_reason')
            .setLabel('Qual é o motivo do seu ticket?')
            .setPlaceholder('Ex: Reportar bug, solicitar feature, etc...')
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
        ),
        new ActionRowBuilder().addComponents(
          new TextInputBuilder()
            .setCustomId('ticket_description')
            .setLabel('Descreva seu problema em detalhes')
            .setPlaceholder('Explique ao máximo o que você precisa...')
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true)
        )
      );

      await interaction.showModal(modal);
    }

    // Modal de criar ticket
    if (interaction.isModalSubmit() && interaction.customId === 'ticket_modal') {
      await interaction.deferReply({ ephemeral: true });

      const reason = interaction.fields.getTextInputValue('ticket_reason');
      const description = interaction.fields.getTextInputValue('ticket_description');
      const user = interaction.user;

      try {
        // Criar canal de ticket
        const ticketChannel = await interaction.guild.channels.create({
          name: `ticket-${user.username}-${Date.now().toString().slice(-6)}`,
          type: ChannelType.GuildText,
          parent: TICKET_CATEGORY_ID,
          permissionOverwrites: [
            {
              id: interaction.guild.id,
              deny: ['ViewChannel'],
            },
            {
              id: user.id,
              allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory'],
            },
          ],
        });

        // Embed do ticket
        const ticketEmbed = new EmbedBuilder()
          .setColor('#5865F2')
          .setTitle(`${EMOJIS.ticket} Novo Ticket Aberto`)
          .setDescription(`Bem-vindo ${user.username}! Um membro da staff em breve responderá seu ticket.`)
          .addFields(
            { name: `${EMOJIS.user} Usuário`, value: `${user}`, inline: true },
            { name: `${EMOJIS.status.open} Status`, value: `${EMOJIS.status.open} Aberto`, inline: true },
            { name: `${EMOJIS.category.other} Motivo`, value: reason, inline: false },
            { name: `📝 Descrição`, value: description, inline: false }
          )
          .setThumbnail(user.displayAvatarURL())
          .setFooter({ text: `ID do Ticket: ${ticketChannel.id}`, iconURL: client.user.displayAvatarURL() })
          .setTimestamp();

        const buttonRow = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId(`close_ticket_${ticketChannel.id}`)
            .setLabel('Fechar Ticket')
            .setEmoji(EMOJIS.close)
            .setStyle(ButtonStyle.Danger),
          new ButtonBuilder()
            .setCustomId(`lock_ticket_${ticketChannel.id}`)
            .setLabel('Trancar')
            .setEmoji(EMOJIS.lock)
            .setStyle(ButtonStyle.Secondary)
        );

        await ticketChannel.send({ embeds: [ticketEmbed], components: [buttonRow] });

        // Log
        const logChannel = await interaction.guild.channels.fetch(LOG_CHANNEL_ID);
        if (logChannel) {
          const logEmbed = new EmbedBuilder()
            .setColor('#5865F2')
            .setTitle(`${EMOJIS.ticket} Novo Ticket Criado`)
            .addFields(
              { name: 'Usuário', value: `${user}`, inline: true },
              { name: 'Canal', value: `${ticketChannel}`, inline: true },
              { name: 'Motivo', value: reason, inline: false }
            )
            .setTimestamp();

          await logChannel.send({ embeds: [logEmbed] });
        }

        // Store ticket info
        activeTickets.set(ticketChannel.id, {
          user: user.id,
          createdAt: new Date(),
          reason: reason,
        });

        await interaction.editReply({
          content: `${EMOJIS.success} Ticket criado! Acesse ${ticketChannel}`,
          ephemeral: true,
        });
      } catch (error) {
        console.error(error);
        await interaction.editReply({
          content: `${EMOJIS.error} Erro ao criar ticket. Tente novamente.`,
          ephemeral: true,
        });
      }
    }

    // Botão de fechar ticket
    if (interaction.isButton() && interaction.customId.startsWith('close_ticket_')) {
      const ticketId = interaction.customId.split('_')[2];
      
      if (interaction.channelId !== ticketId) return;

      await interaction.deferReply();

      const closeEmbed = new EmbedBuilder()
        .setColor('#FF0000')
        .setTitle(`${EMOJIS.close} Ticket Fechado`)
        .setDescription('Este ticket será deletado em 5 segundos...')
        .setFooter({ text: 'Ticket deletado', iconURL: client.user.displayAvatarURL() })
        .setTimestamp();

      await interaction.editReply({ embeds: [closeEmbed] });

      activeTickets.delete(ticketId);

      setTimeout(async () => {
        try {
          await interaction.channel.delete();
        } catch (error) {
          console.error('Erro ao deletar canal:', error);
        }
      }, 5000);
    }

    // Botão de trancar ticket
    if (interaction.isButton() && interaction.customId.startsWith('lock_ticket_')) {
      const ticketId = interaction.customId.split('_')[2];
      
      if (interaction.channelId !== ticketId) return;

      const channel = await interaction.guild.channels.fetch(ticketId);
      const ticketInfo = activeTickets.get(ticketId);

      if (!ticketInfo) return;

      await channel.permissionOverwrites.edit(ticketInfo.user, {
        SendMessages: false,
      });

      const lockEmbed = new EmbedBuilder()
        .setColor('#FF9900')
        .setTitle(`${EMOJIS.lock} Ticket Trancado`)
        .setDescription('Este ticket foi trancado. Você não pode mais enviar mensagens.');

      await interaction.reply({ embeds: [lockEmbed] });
    }
  } catch (error) {
    console.error('Erro na interação:', error);
  }
});

client.login(process.env.DISCORD_TOKEN);
