const { Router } = require("express");
const { authenticate } = require("../middleware/auth.middleware");

const {
  createProject,
  getMyProjects,
} = require("../controllers/project.controller");

const router = Router();

router.post("/", authenticate, createProject);
router.get("/", authenticate, getMyProjects);

module.exports = router;
