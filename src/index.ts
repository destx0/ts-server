import express from "express";
import { Request, Response, NextFunction } from "express";
import { config } from "./config.js";
import { db } from "./db/index.js";
import { users } from "./db/schema.js";

const app = express();
const PORT = 8080;
app.use("/app", middlewareMetricsInc, express.static("./src/app/"));
app.use(express.json());
app.use(middlewareLogResponses);

app.get("/api/healthz", (_: Request, res: Response) => {
  res.contentType("text/plain; charset=utf-8");
  res.send("OK");
});

app.post("/api/validate_chirp", async (req, res, next) => {
  try {
    await validate_chirp(req, res);
  } catch (err) {
    next(err);
  }
});
app.post("/api/users", async (req, res, next) => {
  try {
    const result = await db
      .insert(users)
      .values({ email: req.body.email })
      .returning();
    res.status(201).json(result[0]);
  } catch (err) {
    next(err);
  }
});
app.get("/admin/metrics", (_, res) => {
  res.contentType("text/html; charset=utf-8");
  res.send(
    `<html>
        <body>
          <h1>Welcome, Chirpy Admin</h1>
          <p>Chirpy has been visited ${config.fileserverHits} times!</p>
        </body>
      </html>`,
  );
});

app.post("/admin/reset", async (req, res) => {
  config.fileserverHits = 0;
  await db.delete(users);
  res.send("OK");
});

app.use(errorMiddleware);

app.listen(PORT, () => {
  console.log("server running at", PORT);
});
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
    throw new BadRequestError("Chirp is too long. Max length is 140");
  } else {
    filterWords(parsedBody.body);
    res.status(200).send(
      JSON.stringify({
        cleanedBody: filterWords(parsedBody.body),
      }),
    );
  }
}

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

async function createusers(req: Request, res: Response) {
  const email = req.body.email;
  console.log("Creating user with email:", email);
  const msg = await db.insert(users).values({ email }).returning().execute();
  return res.status(200).send(msg);
}
class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
  }
}
class BadRequestError extends Error {
  statusCode = 400;
  constructor(message: string) {
    super(message);
  }
}
function errorMiddleware(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (err instanceof NotFoundError) {
    res.status(404).send({ error: "Not Found" });
  } else if (err instanceof BadRequestError) {
    res.status(err.statusCode).send({ error: err.message });
  } else {
    res.status(500).send({
      error: "Something went wrong on our end",
    });
  }
}

function middlewareMetricsInc(req: Request, res: Response, next: NextFunction) {
  config.fileserverHits++;
  next();
}
