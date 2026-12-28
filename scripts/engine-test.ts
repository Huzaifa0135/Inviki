import { generatePlan, runEngineSelfTest, CLIP_CATALOG } from "../lib/engine";

const self = runEngineSelfTest();
console.log(`Engine regression: ${self.pass}/${self.total}`);
if (self.failures?.length) {
  console.error("Failures:", JSON.stringify(self.failures, null, 2));
  process.exit(1);
}
console.log(`Clip catalog: ${CLIP_CATALOG.length} clips`);

const prompts = [
  "a man is walking in the garden and thinking about his future",
  "A hacker is developing a website on his computer in a dark room, writing code on multiple screens",
  "House for sale, 4 bedroom, price 2 crore, call on WhatsApp",
  "Ek aadmi bagh mein chal raha hai aur apne mustaqbil ke baare mein soch raha hai",
  "A lion is walking in the jungle",
];
for (const prompt of prompts) {
  const plan = generatePlan(prompt, { duration: 30 });
  console.log(
    `- [${plan.type}] ${plan.understood.main} :: ${plan.scenes.map((s) => s.clipId).join(", ")}`
  );
  if (plan.scenes.length !== 5) throw new Error(`Expected 5 scenes for: ${prompt}`);
}
console.log("Engine smoke test passed.");
