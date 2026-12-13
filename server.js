import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

const app = express();
const PORT = process.env.PORT || 3000
const router = express.Router();
app.use(cors());
app.use(express.json());


// Middleware

// TODO: add your logger middleware

// Test route
app.get('api/health', (req, res) => {
  res.json({ success: true, data: 'API is running' })
});

// TODO: import your routers from ./routes and use them here
// import driverRoutes from './routes/driverRoutes.js'

// const driverRoutes = require('./routes/driverRoutes');
// const menuItemRoutes = require('./routes/menuItemRoutes.route');
// const orderRoutes = require('./routes/orderRoutes.route');
// const restaurantRotues = require('./routes/restaurantRoutes.route');
// const reviewRoutes = require('./routes/reviewRoutes.route')



// TODO: add the "Route not found" handler
// if (!driverRoutes || !menuItemRoutes || !orderRoutes || !restaurantRotues || !reviewRoutes) {
//   console.error("Route not found")
// }

// TODO: add your error handler (it must be last)


// Connect to MongoDB, then start the server
try {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected');
  app.listen(PORT, () => console.log(`Server: http://localhost:${PORT}`));
} catch (error) {
  console.error('MongoDB connection failed:', error.message);
  process.exit(1);
}
