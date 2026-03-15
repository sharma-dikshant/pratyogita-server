import app from "./app";
import { connectDB } from "./config/db";
import env from "./config/env";

const bootstrap = async () => {
  await connectDB();

  app.listen(env.PORT, () => {
    console.log(`🚀  Server running on http://localhost:${env.PORT}`);
    console.log(`📋  Health:      GET  http://localhost:${env.PORT}/api/health`);
    console.log(`📝  Create test: POST http://localhost:${env.PORT}/api/tests`);
    console.log(`📚  All tests:   GET  http://localhost:${env.PORT}/api/tests`);
    console.log(`🔍  Get test:    GET  http://localhost:${env.PORT}/api/tests/:id`);
  });
};

bootstrap();
