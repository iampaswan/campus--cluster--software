import 'reflect-metadata';
import { DataSource } from 'typeorm';

import { Campus } from '../entities/campus.entity';


export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME ?? 'postgres',
  password: process.env.DB_PASSWORD ?? 'postgres',
  database: process.env.DB_NAME ?? 'campuscluster',

  entities: [
    Campus,
  ],

  // Production schema changes must be applied through reviewed migrations.
  synchronize: process.env.NODE_ENV !== 'production',
});
