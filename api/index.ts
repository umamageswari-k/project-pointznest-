import type { VercelRequest, VercelResponse } from '@vercel/node';
import serverless from 'serverless-http';
import mongoose from 'mongoose';

import app from '../server/src/app';
import connectDB from '../server/src/db';

const handler = serverless(app);

const ensureDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return;
  }
  await connectDB();
};

export default async function (req: VercelRequest, res: VercelResponse) {
  await ensureDB();
  return handler(req, res);
}
