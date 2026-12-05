# CYPHER XXD Receiver Bot

Receives join notifications from the selfbot and DMs the owner.

## Env
- `BOT_TOKEN` - Discord bot token (official bot)
- `OWNER_ID` - Discord user ID to DM
- `NOTIFY_SECRET` - shared secret; selfbot must send `x-notify-secret` header
- `PORT` - provided by Render

## Endpoint
`POST /notify`
JSON body: `{ "username": "...", "server": "...", "joinedAt?": "...", "source?": "..." }`
Header: `x-notify-secret: <NOTIFY_SECRET>`
