# One Word Story

> Build a story together, one word at a time, while secretly completing missions.

**Play now:** [one-word-story-web-ru9d.onrender.com](https://one-word-story-web-ru9d.onrender.com)

One Word Story is a real-time multiplayer party game. Create a room, invite friends with its four-character alphanumeric room code, and take turns adding exactly one word to a shared story. Optional bots can fill open seats, and secret missions give every turn an extra goal.

## Features

- **Four-character room-code multiplayer:** Host a room and let real players join with its four-character alphanumeric code.
- **Optional bots:** The host can add bots to the lobby when more players are needed.
- **Secret objectives:** Complete your main mission for **+50 points**.
- **Sudden missions:** Completing your main objective unlocks a bonus mission worth **+30 points**.
- **Unique hidden missions:** After the sudden mission, complete hidden missions for **+5 points each**. A player won't receive the same hidden mission twice in one game.
- **Three difficulty levels:** Easy, Moderate, and Difficult change hidden-mission progression and how quickly turn timers shorten.
- **Configurable timer:** Choose **10–120 seconds** per turn. The timer can shorten as the story progresses, with a 10-second minimum.
- **Story options:** Choose a 30-, 40-, or 50-word limit, add twists, skip a turn, and review the story.
- **Game stats:** Check missions, scores, and the leaderboard; review the final story and mission results at the end.

## How to play

1. Open the [live game](https://one-word-story-web-ru9d.onrender.com).
2. Enter your name, choose the room size, story limit, turn timer, and difficulty, then select **Create Room**.
3. Give the four-character room code to friends. They open the same game, enter their name and the code, and choose **Join Room**.
4. Add bots if you want, then start the game.
5. On your turn, add **one word** to the story before the timer expires. Use your secret missions to earn bonus points without revealing them.

### Scoring

| Action | Points |
| --- | ---: |
| Complete your main mission | +50 |
| Complete your sudden mission | +30 |
| Complete a hidden mission | +5 |
| Leave an active mission unfinished when the game ends | -2 per mission |

## Run locally

You need [Node.js](https://nodejs.org/) and npm.

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser. To use a different port, set the `PORT` environment variable before starting the server.

## Deploy on Render

This project runs as a Node.js web service and uses WebSockets for multiplayer.

1. Create a **Web Service** in [Render](https://render.com/) and connect this GitHub repository.
2. Set the runtime to **Node**.
3. Set the build command to `npm install`.
4. Set the start command to `npm start`.
5. Deploy. Render supplies the `PORT` environment variable; the server listens on that port and supports secure WebSocket connections through the HTTPS site.

The server exposes `GET /health`, which responds with `{"status":"ok"}` and can be used as a health check path.

## Technology

- HTML, CSS, and browser JavaScript
- Node.js HTTP server
- [ws](https://github.com/websockets/ws) for real-time WebSocket communication

## Important note about rooms

Room state is kept in server memory. Rooms are temporary and are cleared if the server restarts or redeploys. Players should finish their game before a restart.

## Repository

[View the source on GitHub](https://github.com/tanmay20050304-oss/one-word-story-web)
