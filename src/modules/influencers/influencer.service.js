const JsonInfluencerRepository = require("../../storage/json.repository");
const localStorage = require("../../storage/local.storage");
const config = require("../../config/env");

const repository = new JsonInfluencerRepository(config.dataFile);

// The service layer owns business rules. Later, replace the JSON repository
// with a MySQL repository implementing the same methods.
function publicImageUrl(storageKey) {
  return storageKey ? localStorage.getPublicUrl(storageKey, config.publicBaseUrl) : null;
}

function toPublicRecord(item) {
  return {
    id: item.id,
    name: item.name,
    imageUrl: publicImageUrl(item.imageKey),
    instagramUrl: item.instagramUrl,
    bio: item.bio
  };
}

async function list(shopDomain) {
  const records = await repository.listByShop(shopDomain);
  return records.map((item) => ({
    ...item,
    imageUrl: publicImageUrl(item.imageKey)
  }));
}

async function listPublished(shopDomain) {
  const records = await repository.listByShop(shopDomain);
  return records
    .filter((item) => item.status === "approved" && item.displayOnStorefront === true)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(toPublicRecord);
}

async function create(shopDomain, input, imageKey) {
  return repository.create({
    shopDomain,
    name: input.name.trim(),
    email: input.email.trim(),
    instagramUrl: input.instagramUrl.trim(),
    bio: (input.bio || "").trim(),
    imageKey
  });
}

async function updateStatus(id, shopDomain, status) {
  if (!["pending", "approved", "rejected"].includes(status)) {
    throw new Error("Status must be pending, approved or rejected");
  }

  const current = await repository.findById(id, shopDomain);
  if (!current) return null;

  return repository.update(id, shopDomain, {
    status,
    reviewedAt: new Date().toISOString(),
    ...(status === "approved" ? {} : { displayOnStorefront: false })
  });
}

async function updateDisplay(id, shopDomain, displayOnStorefront) {
  const current = await repository.findById(id, shopDomain);
  if (!current) return null;
  if (current.status !== "approved") {
    throw new Error("Only approved influencers can be published");
  }

  return repository.update(id, shopDomain, {
    displayOnStorefront: Boolean(displayOnStorefront)
  });
}

async function remove(id, shopDomain) {
  const item = await repository.remove(id, shopDomain);
  if (item?.imageKey) {
    await localStorage.deleteImage(item.imageKey, config.uploadDir);
  }
  return item;
}

module.exports = {
  init: () => repository.init(),
  list,
  listPublished,
  create,
  updateStatus,
  updateDisplay,
  remove,
  publicImageUrl
};
