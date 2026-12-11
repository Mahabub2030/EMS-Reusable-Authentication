import app from "./app";
import pool from "./config";
import config from "./config/config";
import { initDatabase } from "./config/initDB";
import { seedSuperAdmin } from "./utils/seedSuperAdmin";

const startServer = async () => {
  try {
    const time = await pool.query("SELECT NOW()");
    console.log("Database connected:", time.rows[0].now);
    await initDatabase(pool);
    await seedSuperAdmin();
    app.listen(config.port, () => {
      console.log(`Server Listening on PORT: ${config.port}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
};

startServer();
