const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

class JsonInfluencerRepository {
  constructor(filePath) {
    this.filePath = filePath;
    this.writeQueue = Promise.resolve();
  }

  async init() {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    try {
      await fs.access(this.filePath);
    } catch {
      await fs.writeFile(this.filePath, "[]\n", "utf8");
    }
  }

  async readAll() {
    await this.init();
    const raw = await fs.readFile(this.filePath, "utf8");
    const records = JSON.parse(raw || "[]");
    if (!Array.isArray(records)) {
      throw new Error("JSON data file must contain an array");
    }
    return records;
  }

  async writeAll(records) {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    const tempPath = `${this.filePath}.${crypto.randomUUID()}.tmp`;
    await fs.writeFile(tempPath, `${JSON.stringify(records, null, 2)}\n`, "utf8");
    await fs.rename(tempPath, this.filePath);
  }

  // Serialize writes so simultaneous local requests don't overwrite one another.
  async mutate(mutator) {
    const operation = this.writeQueue.then(async () => {
      const records = await this.readAll();
      const result = await mutator(records);
      await this.writeAll(records);
      return result;
    });
    this.writeQueue = operation.catch(() => {});
    return operation;
  }

  async listByShop(shopDomain) {
    const records = await this.readAll();
    return records
      .filter((item) => item.shopDomain === shopDomain)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  async findById(id, shopDomain) {
    const records = await this.readAll();
    return records.find((item) => item.id === id && item.shopDomain === shopDomain) || null;
  }

  async create(data) {
    return this.mutate((records) => {
      const item = {
        id: crypto.randomUUID(),
        ...data,
        status: "pending",
        displayOnStorefront: false,
        sortOrder: 0,
        reviewedAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      records.push(item);
      return item;
    });
  }

  async update(id, shopDomain, changes) {
    return this.mutate((records) => {
      const item = records.find((record) => record.id === id && record.shopDomain === shopDomain);
      if (!item) return null;
      Object.assign(item, changes, { updatedAt: new Date().toISOString() });
      return item;
    });
  }

  async remove(id, shopDomain) {
    return this.mutate((records) => {
      const index = records.findIndex((record) => record.id === id && record.shopDomain === shopDomain);
      if (index === -1) return null;
      return records.splice(index, 1)[0];
    });
  }
}

module.exports = JsonInfluencerRepository;
