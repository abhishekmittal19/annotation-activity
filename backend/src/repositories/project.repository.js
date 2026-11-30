const { Project } = require("../models/project.model");

class ProjectRepository {
  async create(data) {
    return Project.create(data);
  }

  async findById(id) {
    return Project.findById(id);
  }

  async findByCreator(createdBy) {
    return Project.find({ createdBy }).sort({ createdAt: -1 });
  }

  async findAll() {
    return Project.find().sort({ createdAt: -1 });
  }
}

module.exports = { ProjectRepository };
