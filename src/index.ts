import express from "express";
import { Request, Response, NextFunction } from "express";
import { config } from "./config.js";

const app = express();
app.use("/app", middlewareMetricsInc, express.static("./src/app/"));
app.listen(8080, () => {
  console.log("server running");
});
app.get("/api/healthz", (_: Request, res: Response) => {
  res.contentType("text/plain; charset=utf-8");
  res.send("OK");
});

app.get("/admin/metrics", (_, res) => {
  res.contentType("text/html; charset=utf-8");
  res.send(`<html>
            <body>
              <h1>Welcome, Chirpy Admin</h1>
              <p>Chirpy has been visited ${config.fileserverHits} times!</p>
            </body>
          </html>`);
});
app.post("/admin/reset", (req, res) => {
  config.fileserverHits = 0;
  res.send("OK");
});
app.use(middlewareLogResponses);
function middlewareLogResponses(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  res.on("finish", () => {
    if (res.statusCode >= 400) {
      console.log(
        `[NON-OK] ${req.method} ${req.url} - Status: ${res.statusCode}`,
      );
    }
  });
  next();
}

function middlewareMetricsInc(req: Request, res: Response, next: NextFunction) {
  config.fileserverHits++;
  next();
}
