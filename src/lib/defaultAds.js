// Default popup definitions. These match the three ad images in AD_IMAGES.
// They are used only if the API is not available (local preview).
import { AD_IMAGES } from "./assets";

export const DEFAULT_ADS = AD_IMAGES.map((image, i) => ({
  id: i + 1,
  image,
  startTime: null,
  endTime: null,
  locations: ["all"],
}));
