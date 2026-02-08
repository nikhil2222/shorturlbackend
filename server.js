const express = require("express");
const path = require("path");
const cors = require("cors");
const connectDb = require("./utils/dbconnect");
const errorHandler = require("./middlewares/error");
const viewsHandler = require("./routes/views");
require("dotenv").config();
const os = require("os");

const app = express();
const port = process.env.PORT || 8080;
const protocol = process.env.PROTOCOL || (process.env.NODE_ENV === "production" ? "https" : "http");

const getNetworkAddress = () => {
  const interfaces = os.networkInterfaces();
  for (const iface of Object.values(interfaces)) {
    const validInterface = iface.find(config => config.family === "IPv4" && !config.internal);
    if (validInterface) return validInterface.address;
  }
  return "localhost";
};

const initializeServer = async () => {
  try {
    await connectDb();

    app.use(cors({
      origin: true,
      credentials: true
    }));

    app.use(express.json({ limit: "10mb" }));
    app.use(express.urlencoded({ extended: true }));

    app.use("/api/auth", require("./routes/auth"));
    app.use("/api/link", require("./routes/link"));

    app.use(express.static(path.join(__dirname, "dist")));
    app.use(viewsHandler);
    app.use(errorHandler);

    const server = app.listen(port, () => {
      const local = `${protocol}://localhost:${port}`;
      const network = `${protocol}://${getNetworkAddress()}:${port}`;
      console.log(`Server running\n${local}\n${network}`);
    });

    process.on("SIGTERM", () => {
      server.close(() => process.exit(0));
    });

  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
};

initializeServer();