import 'dotenv/config';
import express, { Request, Response } from 'express'
import cookieParser from "cookie-parser";
import router from "./routes/authroutes";
import passport from 'passport';
import { AppDataSource } from './configuration/data-source';

const PORT = Number(process.env.PORT ?? 3001) 

import "./configuration/passport";

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());
app.get('/health', (_req, res) => res.status(AppDataSource.isInitialized ? 200 : 503).json({ status: AppDataSource.isInitialized ? 'ok' : 'starting' }));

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

app.use('/auth', router)

app.get("/", (req: Request, res: Response) => {
  res.send("Authentication service is running at port 3001")

})

const startServer = async () => {
  try {
    await AppDataSource.initialize();

    app.listen(PORT, '0.0.0.0', () => {
      console.log('Authentication service started');
    });
  } catch (error) {
    console.error('Failed to initialize the database:', error);
    process.exit(1);
  }
};

startServer();



