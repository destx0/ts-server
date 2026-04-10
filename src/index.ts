import express from "express";
import { Request, Response, NextFunction } from "express";
import { config } from "./config.js";

const app = express();
const PORT = 8080;
app.use("/app", middlewareMetricsInc, express.static("./src/app/"));
app.use(express.json());
app.use(middlewareLogResponses);

app.listen(PORT, () => {
  console.log("server running at", PORT);
});
app.get("/api/healthz", (_: Request, res: Response) => {
  res.contentType("text/plain; charset=utf-8");
  res.send("OK");
});

app.post("/api/validate_chirp", validate_chirp);
async function validate_chirp(req: Request, res: Response) {
  const parsedBody = req.body;

  res.header("Content-Type", "application/json");
  if (!parsedBody.body) {
    res.status(400).send(
      JSON.stringify({
        error: "Something went wrong",
      }),
    );
  } else if (parsedBody.body && parsedBody.body.length > 140) {
    res.status(400).send(
      JSON.stringify({
        error: "Chirp is too long",
      }),
    );
  } else {
    filterWords(parsedBody.body);
    res.status(200).send(
      JSON.stringify({
        cleanedBody: filterWords(parsedBody.body),
      }),
    );
  }
}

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
function filterWords(text: string): string {
  const badWords = ["kerfuffle", "sharbert", "fornax"];
  for (const w of badWords) {
    text = text.replaceAll(new RegExp(w, "gi"), "****");
  }
  return text;
}
function middlewareMetricsInc(req: Request, res: Response, next: NextFunction) {
  config.fileserverHits++;
  next();
}
