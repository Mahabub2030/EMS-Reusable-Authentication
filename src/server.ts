import app from "./app";
import config from "./config";

const startServer = async () => {
  try {
    // const time = await.pool
    app.listen(config.port, () => {
      console.log(`Server Listening on PORT: ${config.port}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
};

startServer();
