import dotenv from "dotenv";
dotenv.config();

const env = {
  PORT: parseInt(process.env.PORT ?? "3000", 10),
  MONGODB_URI: process.env.MONGODB_URI ?? "mongodb://localhost:27017/pratyogita",
  BOT_BASE_URL: process.env.BOT_BASE_URL ?? "http://localhost:8000",
};

export default env;
