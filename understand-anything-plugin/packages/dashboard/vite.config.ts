import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import fs from "fs";
import { execFile } from "child_process";
import { randomUUID } from "crypto";
import os from "os";

export default defineConfig({
  server: {
    port: 5299,
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "tts-api",
      configureServer(server) {
        server.middlewares.use("/api/tts", async (req, res) => {
          if (req.method !== "POST") {
            res.statusCode = 405;
            res.end("Method not allowed");
            return;
          }
          let body = "";
          for await (const chunk of req) {
            body += chunk;
          }
          try {
            const { text, style } = JSON.parse(body);
            if (!text) {
              res.statusCode = 400;
              res.end("Missing text");
              return;
            }
            const outFile = path.join(os.tmpdir(), `tts-${randomUUID()}.mp3`);
            const ttsScript = path.join(os.homedir(), ".claude/skills/mimo-tts/scripts/tts.py");
            const args = [ttsScript, text, "-s", style || "温柔", "-o", outFile];

            await new Promise<void>((resolve, reject) => {
              execFile("python3", args, { timeout: 30000 }, (err) => {
                if (err) reject(err);
                else resolve();
              });
            });

            if (!fs.existsSync(outFile)) {
              res.statusCode = 500;
              res.end("TTS output not found");
              return;
            }
            res.setHeader("Content-Type", "audio/mpeg");
            const stream = fs.createReadStream(outFile);
            stream.pipe(res);
            stream.on("end", () => {
              fs.unlink(outFile, () => {});
            });
          } catch (e: unknown) {
            res.statusCode = 500;
            res.end(`TTS error: ${e instanceof Error ? e.message : String(e)}`);
          }
        });
      },
    },
  ],
});
