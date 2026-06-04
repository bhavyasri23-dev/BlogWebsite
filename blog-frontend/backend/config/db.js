const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(
  "blogdb",
  "root",
  "23@#MySqlBhavya",
  {
    host: "localhost",
    dialect: "mysql",
    logging: false,
  }
);

module.exports = sequelize;