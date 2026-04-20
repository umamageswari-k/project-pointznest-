import dotenv from 'dotenv';
dotenv.config();

import express, { Request, Response } from 'express';
import cors from 'cors';

import authRoutes from './routes/auth';
import hotelAuthRoutes from './routes/hotelAuth';
import customerRoutes from './routes/customer';
import feedbackRoutes from './routes/feedback';
import hotelRoutes from './routes/hotel';
import billRoutes from './routes/bill';
import reportsRoutes from './routes/reports';
import menuRoutes from './routes/menu';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/hotelAuth', hotelAuthRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/bill', billRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/menu', menuRoutes);

app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'Server Running',
    timestamp: new Date().toISOString(),
  });
});

app.get('/', (req: Request, res: Response) => {
  res.json({ message: 'Welcome to PointzNest API. The server is successfully running.' });
});

app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' });
});

export default app;
