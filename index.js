require('dotenv').config();
const TOKEN = process.env.TOKEN;
const {
    Client,
    GatewayIntentBits,
    PermissionsBitField,
    ChannelType,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    Events
} = require('discord.js');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

const TOKEN = process.env.TOKEN;

client.once(Events.ClientReady, () => {
    console.log(`✅ Connecté en tant que ${client.user.tag}`);
});

// ============================
// 📩 COMMANDE POUR ENVOYER LE MESSAGE TICKET
// ============================

client.on("messageCreate", async message => {
    if (message.content === "!ticket") {

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("create_ticket")
                .setLabel("🎫 Ouvrir un ticket")
                .setStyle(ButtonStyle.Primary)
        );

        await message.channel.send({
            content: "Clique sur le bouton pour contacter le staff 🎫",
            components: [row]
        });
    }
});

// ============================
// 🎫 INTERACTIONS (CRÉATION + FERMETURE)
// ============================

client.on(Events.InteractionCreate, async interaction => {

    if (!interaction.isButton()) return;

    // ============================
    // 🎫 CRÉATION TICKET
    // ============================

    if (interaction.customId === "create_ticket") {

        // Vérifie si l'utilisateur a déjà un ticket
        const existingChannel = interaction.guild.channels.cache.find(
            channel => channel.name === `ticket-${interaction.user.id}`
        );

        if (existingChannel) {
            return interaction.reply({
                content: "❌ Tu as déjà un ticket ouvert.",
                ephemeral: true
            });
        }

        const channel = await interaction.guild.channels.create({
            name: `ticket-${interaction.user.id}`,
            type: ChannelType.GuildText,
            permissionOverwrites: [
                {
                    id: interaction.guild.id,
                    deny: [PermissionsBitField.Flags.ViewChannel],
                },
                {
                    id: interaction.user.id,
                    allow: [
                        PermissionsBitField.Flags.ViewChannel,
                        PermissionsBitField.Flags.SendMessages,
                        PermissionsBitField.Flags.ReadMessageHistory
                    ],
                },
            ],
        });

        const closeButton = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId("close_ticket")
                .setLabel("🔒 Fermer le ticket")
                .setStyle(ButtonStyle.Danger)
        );

        await channel.send({
            content: `🎫 Bonjour ${interaction.user}, explique ton problème ici.\nUn membre du staff va te répondre.`,
            components: [closeButton]
        });

        await interaction.reply({
            content: `✅ Ton ticket a été créé : ${channel}`,
            ephemeral: true
        });
    }

    // ============================
    // 🔒 FERMETURE TICKET
    // ============================

    if (interaction.customId === "close_ticket") {

        await interaction.reply({
            content: "⏳ Fermeture du ticket dans 3 secondes...",
            ephemeral: true
        });

        setTimeout(() => {
            interaction.channel.delete().catch(() => {});
        }, 3000);
    }
});

client.login(TOKEN);