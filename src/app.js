require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const swaggerUi = require("swagger-ui-express");

const { initDatabase } = require("./config/db");
const routes = require("./routes");
const errorHandler = require("./middleware/errorHandler");
const swaggerSpec = require("./config/swagger");

initDatabase();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api", routes);

app.use(errorHandler);

module.exports = app;
