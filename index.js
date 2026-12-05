require('dotenv').config();
const express = require('express');
const { Client, GatewayIntentBits, Partials } = require('discord.js');

const { BOT_TOKEN, OWNER_ID, NOTIFY_SECRET } = process.env;
const PORT = Number(process.env.PORT) || 3000;

if (!BOT_TOKEN) {
  console.error('Missing BOT_TOKEN in environment.');
  process.exit(1);
}
if (!OWNER_ID) {
  console.error('Missing OWNER_ID in environment.');
  process.exit(1);
}
if (!NOTIFY_SECRET) {
  console.warn('NOTIFY_SECRET missing; /notify will reject requests until it is set.');
}

const app = express();
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Channel, Partials.Message],
});

client.once('ready', (c) => {
  console.log(`${c.user.tag} is online!`);
});

// Ping command in DMs only
client.on('messageCreate', async (message) => {
  try {
    if (message.author.bot) return;
    if (!message.guild && message.content.trim() === '!ping') {
      await message.reply('Pong! CYPHER XXD is active and running.');
    }
  } catch (err) {
    console.error('messageCreate error:', err.message);
  }
});

// Selfbot -> official bot webhook endpoint
app.use(express.json({ limit: '32kb' }));

app.post('/notify', async (req, res) => {
  const secret = req.get('x-notify-secret');
  if (!NOTIFY_SECRET || secret !== NOTIFY_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { username, server, joinedAt, source } = req.body || {};
  if (typeof username !== 'string' || typeof server !== 'string' || !username.trim() || !server.trim()) {
    return res.status(400).json({ error: 'Missing username or server' });
  }

  console.log(`Notify: ${username} joined ${server}${source ? ` (${source})` : ''}`);

  const details = [
    joinedAt ? `joined: ${joinedAt}` : null,
    source ? `source: ${source}` : null,
  ].filter(Boolean).join(' | ');
  const content = `**${username}** just joined **${server}**${details ? `\n${details}` : ''}`;

  try {
    const owner = await client.users.fetch(OWNER_ID);
    await owner.send(content);
    console.log('DM sent to owner.');
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('Failed to DM owner:', err.message);
    return res.status(500).json({ error: 'DM failed' });
  }
});

app.get('/', (req, res) => {
  res.status(200).send('CYPHER XXD running');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

client.login(BOT_TOKEN).catch((err) => {
  console.error('Discord login failed:', err.message);
  process.exit(1);
});
