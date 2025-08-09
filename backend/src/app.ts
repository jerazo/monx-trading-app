import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import { router as apiRouter } from "./routes";
import { errorHandler } from "./middleware/errorHandler";

dotenv.config();

export const createApp = () => {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: "2mb" }));
  app.use(morgan("dev"));

  app.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/api", apiRouter);

  app.use(errorHandler);

  return app;
};
