import express from "express";
import { Response, Request } from "express";


import { AppDataSource } from "./configuration/data-source";

import cookieParser from "cookie-parser";
import courseRouter from "./routes/courseRoute";

import "dotenv/config";

import dotenv from 'dotenv'
dotenv.config()

const PORT = Number(process.env.PORT ?? 3002)


const app = express();

app.get('/health', (_req, res) => res.status(AppDataSource.isInitialized ? 200 : 503).json({ status: AppDataSource.isInitialized ? 'ok' : 'starting' }));


app.use(express.json());
app.use(cookieParser());

app.use((req, res, next) => {
  const frontendUrl = process.env.FRONTEND_URL;

  if (frontendUrl) {
    res.header('Access-Control-Allow-Origin', frontendUrl);
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  }

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  return next();
});

app.use(express.json());

app.use('/course', courseRouter)



// connectDB()
AppDataSource.initialize().catch((error) => {
  console.error('Failed to initialize the database:', error);
  process.exit(1);
})

app.get("/", (req: Request, res: Response) => {
  res.send("Course service is running at port 3001")
})

app.listen(PORT, '0.0.0.0', () => {
  console.log('Course service started')
})


export default app;
