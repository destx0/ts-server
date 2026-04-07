import express from "express";
import { Request, Response, NextFunction } from "express";

const app = express();
app.use("/app", express.static("./src/app/"));
app.listen(8080, () => {
  console.log("server running");
});
app.get("/healthz", (_: Request, res: Response) => {
  res.contentType("text/plain; charset=utf-8");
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
