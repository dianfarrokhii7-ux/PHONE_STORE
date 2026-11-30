# Phone Tycoon Online
Local: `npm install && npm start` then open http://localhost:3000
GitHub: create a repo, upload these files (or `git init && git add . && git commit -m init && git push`).
Render: New + > Web Service > connect the repo. Build `npm install`, Start `npm start` (render.yaml does this for you).
Note: leaderboard is in memory; it resets when the free Render server restarts. Scores are reported by the client, so it is not cheat-proof.


Online features: live rival leaderboard, competitor phone showcases, and in-memory direct messages using Socket.IO. The free Render instance may sleep/restart; online presence and direct-message history are currently held in server memory and reset on restart.
