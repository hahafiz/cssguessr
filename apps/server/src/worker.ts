import express from "express";
import { httpServerHandler } from "cloudflare:node";
import roomRoutes from "./routes/rooms.ts";
import scoreRoutes from "./routes/scores.ts";
import { runCleanup } from "./utils/cleanup.ts";

const app = express();
app.use(express.json());
app.use("/api/room", roomRoutes);
app.use("/api/room", scoreRoutes);
app.listen(3000);

const server = httpServerHandler({ port: 3000 });

export default {
  fetch: server.fetch,
  async scheduled() {
    await runCleanup();
  },
} satisfies ExportedHandler<Env>;
