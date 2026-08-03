import { createMembershipSchema } from "./src/domains/catalog/validators/membership.validators"

const formData = {
  name: "Test Frontend Membership",
  description: "",
  price: 0,
  billingCycle: "monthly",
  assetArtworkUrl: "/assets/templates/heart-dark.png",
  benefits: []
};

try {
  console.log("Submitting:", formData);
  const result = createMembershipSchema.parse(formData);
  console.log("Success:", result);
} catch (e) {
  console.error("Zod Error:", e);
}
