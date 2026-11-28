import "server-only";
import { getFeatures, getLocations, getMakes, getModels } from "@/lib/data/reference";

/** Reference lists the listing form needs, trimmed to what the client uses. */
export async function getListingFormOptions() {
  const [makes, models, locations, features] = await Promise.all([getMakes(), getModels(), getLocations(), getFeatures()]);
  return {
    makes: makes.map(({ id, name }) => ({ id, name })),
    models: models.map(({ id, name, make_id }) => ({ id, name, make_id })),
    emirates: locations.filter((l) => l.parent_id === null).map(({ id, name }) => ({ id, name })),
    areas: locations.filter((l) => l.parent_id !== null).map(({ id, name, parent_id }) => ({ id, name, parent_id: parent_id! })),
    features: features.map(({ id, name, category }) => ({ id, name, category })),
  };
}
