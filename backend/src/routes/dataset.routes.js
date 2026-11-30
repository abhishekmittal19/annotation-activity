const { Router } = require("express");
const multer = require("multer");
const { authenticate } = require("../middleware/auth.middleware");

const {
  uploadDataset,
  getProjectDatasets,
} = require("../controllers/dataset.controller");

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
});

router.post(
  "/projects/:projectId/datasets",
  authenticate,
  upload.single("file"),
  uploadDataset,
);

router.get("/projects/:projectId/datasets", authenticate, getProjectDatasets);

module.exports = router;
