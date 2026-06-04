// FIX: associations were defined in BOTH associations.js and index.js,
// causing Sequelize to register duplicate relations. Consolidated here.

const User = require("./User");
const Blog = require("./Blog");
const Comment = require("./Comment");

// User → Blog
User.hasMany(Blog, { foreignKey: "userId", onDelete: "CASCADE" });
Blog.belongsTo(User, { foreignKey: "userId" });

// Blog → Comment
Blog.hasMany(Comment, { foreignKey: "blogId", onDelete: "CASCADE" });
Comment.belongsTo(Blog, { foreignKey: "blogId" });

// User → Comment
User.hasMany(Comment, { foreignKey: "userId", onDelete: "CASCADE" });
Comment.belongsTo(User, { foreignKey: "userId" });

module.exports = { User, Blog, Comment };
