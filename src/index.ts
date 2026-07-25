import app from './app';
import { env } from './config/env';
import { prisma } from './services/prisma.service';

const PORT = parseInt(env.PORT, 10);

async function startServer() {
  try {
    // Verify DB Connection
    await prisma.$connect();
    console.log('✅ Connected to PostgreSQL Database via Prisma');

    app.listen(PORT, () => {
      console.log(`🚀 Jordan Pharmacy REST API Server running on port ${PORT}`);
      console.log(`📡 Healthcheck: http://localhost:${PORT}/health`);
      console.log(`🔗 API Root: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

startServer();
