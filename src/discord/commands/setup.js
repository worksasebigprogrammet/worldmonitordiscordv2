// src/discord/commands/setup.js
// Commande /setup — Configure WorldMonitor sur un serveur Discord
// Crée les catégories, channels et rôles selon le preset choisi
// Fix natif Bug 1 : canaux triés par continent/pays

'use strict';

const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType,
    EmbedBuilder,
} = require('discord.js');
const logger = require('../../utils/logger');
const ServerConfig = require('../../database/models/ServerConfig');
const { PRESETS, COUNTRY_CHANNEL_MAP } = require('../../config/presets');
const { EMBED_COLORS } = require('../../config/constants');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup')
        .setDescription('⚙️ Configure WorldMonitor sur ce serveur')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addStringOption(opt =>
            opt.setName('preset')
                .setDescription('Niveau de configuration')
                .setRequired(true)
                .addChoices(
                    { name: '🟢 Débutant — Canaux essentiels uniquement', value: 'beginner' },
                    { name: '🟡 Medium — Configuration standard', value: 'medium' },
                    { name: '🟠 Expérimenté — Configuration avancée', value: 'experienced' },
                    { name: '🔴 Expert — Configuration complète', value: 'expert' }
                )
        )
        .addStringOption(opt =>
            opt.setName('langue')
                .setDescription('Langue des embeds')
                .setRequired(false)
                .addChoices(
                    { name: '🇫🇷 Français', value: 'fr' },
                    { name: '🇬🇧 Anglais', value: 'en' },
                    { name: '🇪🇸 Espagnol', value: 'es' },
                    { name: '🇩🇪 Allemand', value: 'de' },
                    { name: '🇸🇦 Arabe', value: 'ar' }
                )
        ),

    /**
     * @param {ChatInputCommandInteraction} interaction
     */
    async execute(interaction) {
        await interaction.deferReply({ ephemeral: false });

        const preset = interaction.options.getString('preset');
        const lang = interaction.options.getString('langue') || 'fr';
        const guild = interaction.guild;

        // Vérifications
        if (!guild) {
            return interaction.editReply({ content: '❌ Commande disponible uniquement sur un serveur.' });
        }

        const botMember = guild.members.me;
        if (!botMember.permissions.has(PermissionFlagsBits.ManageChannels)) {
            return interaction.editReply({ content: '❌ Le bot n\'a pas la permission de gérer les canaux.' });
        }

        const presetConfig = PRESETS.WORLD[preset];
        if (!presetConfig) {
            return interaction.editReply({ content: `❌ Preset "${preset}" inconnu.` });
        }

        // Embed d'avancement
        const progressEmbed = new EmbedBuilder()
            .setTitle('⚙️ Configuration WorldMonitor en cours...')
            .setDescription(`Preset : **${presetConfig.name}** · Langue : **${lang.toUpperCase()}**\n\n⏳ Création des catégories et canaux...`)
            .setColor(EMBED_COLORS.info);

        await interaction.editReply({ embeds: [progressEmbed] });

        // Maps pour stocker les IDs créés
        const channelIds = {};
        const webhookUrls = {};
        const roleIds = {};

        try {
            // ── 1. Créer les rôles ─────────────────────────────────────────────
            progressEmbed.setDescription('⏳ Création des rôles...');
            await interaction.editReply({ embeds: [progressEmbed] });

            for (const roleDef of (presetConfig.roles || [])) {
                try {
                    const existingRole = guild.roles.cache.find(r => r.name === roleDef.name);
                    let role;
                    if (existingRole) {
                        role = existingRole;
                    } else {
                        role = await guild.roles.create({
                            name: roleDef.name,
                            color: roleDef.color || '#5865F2',
                            mentionable: roleDef.mentionable ?? true,
                            reason: 'WorldMonitor setup',
                        });
                    }
                    roleIds[roleDef.name] = role.id;
                    logger.debug(`[Setup] Rôle : ${roleDef.name} (${role.id})`);
                } catch (roleErr) {
                    logger.warn(`[Setup] Erreur rôle ${roleDef.name} :`, roleErr.message);
                }
            }

            // ── 2. Créer les catégories et canaux ────────────────────────────
            progressEmbed.setDescription('⏳ Création des canaux et catégories...');
            await interaction.editReply({ embeds: [progressEmbed] });

            for (const categoryDef of (presetConfig.categories || [])) {
                let discordCategory;

                // Chercher ou créer la catégorie Discord
                try {
                    discordCategory = guild.channels.cache.find(
                        c => c.type === ChannelType.GuildCategory && c.name === categoryDef.name
                    );
                    if (!discordCategory) {
                        discordCategory = await guild.channels.create({
                            name: categoryDef.name,
                            type: ChannelType.GuildCategory,
                            reason: 'WorldMonitor setup',
                        });
                    }
                } catch (catErr) {
                    logger.warn(`[Setup] Erreur catégorie ${categoryDef.name} :`, catErr.message);
                    continue;
                }

                // Créer les canaux texte+voice dans cette catégorie
                for (const channelDef of (categoryDef.channels || [])) {
                    try {
                        // Vérifier si le canal existe déjà
                        const existing = guild.channels.cache.find(
                            c => c.parentId === discordCategory.id && c.name === channelDef.name
                        );

                        let channel;
                        if (existing) {
                            channel = existing;
                        } else {
                            channel = await guild.channels.create({
                                name: channelDef.name,
                                type: ChannelType.GuildText,
                                parent: discordCategory.id,
                                topic: channelDef.topic || `WorldMonitor — ${channelDef.name}`,
                                reason: 'WorldMonitor setup',
                            });
                        }

                        // Stocker l'ID
                        const key = channelDef.key || channelDef.name;
                        channelIds[key] = channel.id;
                        logger.debug(`[Setup] Canal : #${channelDef.name} (${channel.id})`);

                        // Créer un webhook pour ce canal
                        if (!existing) {
                            try {
                                const webhook = await channel.createWebhook({
                                    name: 'WorldMonitor',
                                    reason: 'WorldMonitor news delivery',
                                });
                                webhookUrls[key] = webhook.url;
                                logger.debug(`[Setup] Webhook créé pour #${channelDef.name}`);
                            } catch (wErr) {
                                logger.debug(`[Setup] Webhook ignoré pour #${channelDef.name} :`, wErr.message);
                            }
                        }

                    } catch (chanErr) {
                        logger.warn(`[Setup] Erreur canal ${channelDef.name} :`, chanErr.message);
                    }
                }
            }

            // ── 3. Sauvegarder la configuration dans MongoDB ──────────────────
            progressEmbed.setDescription('⏳ Sauvegarde de la configuration...');
            await interaction.editReply({ embeds: [progressEmbed] });

            let config = await ServerConfig.findOne({ guildId: guild.id });
            if (!config) {
                config = new ServerConfig({ guildId: guild.id });
            }

            config.preset = preset;
            config.language = lang;
            config.channels = new Map(Object.entries(channelIds));
            config.webhooks = new Map(Object.entries(webhookUrls));
            config.roles = new Map(Object.entries(roleIds));
            config.active = true;

            // Catégories actives selon le preset
            config.activeCategories = presetConfig.defaultCategories || ['conflicts', 'military', 'disasters'];

            await config.save();

            // ── 4. Confirmation ───────────────────────────────────────────────
            const channelCount = Object.keys(channelIds).length;
            const roleCount = Object.keys(roleIds).length;
            const webhookCount = Object.keys(webhookUrls).length;

            const successEmbed = new EmbedBuilder()
                .setTitle('✅ WorldMonitor configuré avec succès !')
                .setColor(EMBED_COLORS.success)
                .setDescription([
                    `**Preset :** ${presetConfig.name}`,
                    `**Langue :** ${lang.toUpperCase()}`,
                    '',
                    `📁 **${channelCount}** canaux créés`,
                    `🔗 **${webhookCount}** webhooks créés`,
                    `🎭 **${roleCount}** rôles créés`,
                    '',
                    `> Utilisez **/status** pour voir l'état du bot`,
                    `> Utilisez **/help** pour voir toutes les commandes`,
                ].join('\n'))
                .setTimestamp()
                .setFooter({ text: `Configuré par ${interaction.user.tag}` });

            return interaction.editReply({ embeds: [successEmbed] });

        } catch (error) {
            logger.error('[Setup] Erreur critique :', error.message);
            return interaction.editReply({
                embeds: [
                    new EmbedBuilder()
                        .setTitle('❌ Erreur lors de la configuration')
                        .setDescription(`${error.message}\n\nVérifiez que le bot a les permissions nécessaires.`)
                        .setColor(EMBED_COLORS.error),
                ],
            });
        }
    },
};
