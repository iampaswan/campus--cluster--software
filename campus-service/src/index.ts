import 'reflect-metadata';
import express, { Request, Response } from "express";
import { AppDataSource } from "./configuration/data-source";
import campusRouter from "./routes/campus.route";

import "dotenv/config";

import dotenv from 'dotenv'
dotenv.config()

const PORT = Number(process.env.PORT ?? 3003)

const app = express();
app.get('/health', (_req, res) => res.status(AppDataSource.isInitialized ? 200 : 503).json({ status: AppDataSource.isInitialized ? 'ok' : 'starting' }));

// Middleware
app.use(express.json());


app.use(express.json());

app.use('/campus', campusRouter)


AppDataSource.initialize().catch((error) => {
  console.error('Failed to initialize the database:', error);
  process.exit(1);
})

app.get("/", (req: Request, res: Response) => {
  res.send("campus service is running")
})

app.listen(PORT, '0.0.0.0', () => {
  console.log('Campus service started')
})



// Home route
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Node TS server is running",
  });
});




export default app;
