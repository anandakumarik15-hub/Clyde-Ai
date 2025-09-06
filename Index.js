import { Client, GatewayIntentBits, REST, Routes } from "discord.js";
import OpenAI from "openai";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
  ],
});

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Slash command
const commands = [
  {
    name: "ask",
    description: "Ask Clyde a question",
    options: [{ name: "question", type: 3, description: "Your question", required: true }],
  },
];

// Register slash command
client.once("ready", async () => {
  console.log(`🤖 Logged in as ${client.user.tag}`);
  const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_BOT_TOKEN);
  await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
});

// Slash command handler
client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName === "ask") {
    const question = interaction.options.getString("question");
    await interaction.deferReply();
    const reply = await getClydeResponse(question);
    await interaction.editReply(reply);
  }
});

// Mention handler
client.on("messageCreate", async (message) => {
  if (message.author.bot) return;
  if (message.mentions.has(client.user)) {
    const reply = await getClydeResponse(message.content);
    await message.reply(reply);
  }
});

// Clyde-like response
async function getClydeResponse(userMessage) {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are Clyde, Discord’s AI assistant. Be witty, friendly, safe, and only reply when mentioned or via slash commands.",
        },
        { role: "user", content: userMessage },
      ],
    });
    return response.choices[0].message.content;
  } catch (e) {
    console.error(e);
    return "⚠️ Oops, I hit an error!";
  }
}

client.login(process.env.DISCORD_BOT_TOKEN);
