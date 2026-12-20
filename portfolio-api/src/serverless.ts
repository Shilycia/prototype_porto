import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import express from 'express';
import { AppModule } from './app.module.js';

const server = express();
let isInitialized = false;
let initPromise: Promise<void> | null = null;

async function ensureInitialized() {
  if (isInitialized) return;
  if (!initPromise) {
    initPromise = (async () => {
      const app = await NestFactory.create(AppModule, new ExpressAdapter(server));
      server.disable('x-powered-by');
      app.enableCors();

      app.useGlobalPipes(
        new ValidationPipe({
          whitelist: true,
          transform: true,
        })
      );

      app.use((req: any, res: any, next: () => void) => {
        if (
          req.method === 'GET' &&
          /^\/(works|profile|experience|certificates|contact|health)(\/|$)/.test(req.path)
        ) {
          res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
        }
        next();
      });

      await app.init();
      isInitialized = true;
    })();
  }
  await initPromise;
}

export default async function handler(req: any, res: any) {
  await ensureInitialized();
  return server(req, res);
}
