# One Word Story Web Game

## Run locally

Install Node.js, then run:

```powershell
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). Create a room and give its room code to the players you want to join. They enter the code on their own device. The host can optionally add bots from the lobby.

## Share with players on other devices

The room server must be deployed to a public host that supports Node.js and WebSocket connections. Players need the deployed app address to open the game, then join with the room code; `localhost` only works on the computer running the server. Use HTTPS on a public deployment so the browser uses secure WebSockets.

Rooms are held in server memory and are cleared when the server restarts. The room server currently supports up to six players, including bots.

## Features

Room codes, real-time multiplayer turns, host controls, optional bots, and three game difficulty settings. Easy starts hidden missions at level 1 and reduces turn time by 3 seconds every 12 words; Moderate starts at level 2 and reduces it by 5 seconds every 8 words; Difficult starts at level 3 and reduces it by 5 seconds every 5 words. All modes have a 10-second timer floor, and hidden missions get harder at a mode-specific pace. Each player receives a different hidden mission every time, with no repeats during that game; the chain ends when all available hidden missions have been used. Players can earn +50 for their main objective, +30 for a sudden bonus mission, and +5 for each hidden mission; each active unfinished mission costs 2 points at game end. Hosts can choose a starting turn timer from 10–120 seconds. Includes 30/40/50-word limits, twists, hints, skip, story view, stats, leaderboard and final mission reveal.
