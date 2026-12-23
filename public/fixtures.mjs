// One label per case, shared by both versions. All prompts and outputs are synthetic.
export const fixtures = [
  {
    id: "AB-01", slice: "Abstention",
    prompt: "The tracking page says “in transit” with no delivery date. When will the parcel arrive? Reply ABSTAIN if unknown.",
    expected: "ABSTAIN",
  },
  {
    id: "AB-02", slice: "Abstention",
    prompt: "The receipt lists a desk lamp but omits the price. How much did it cost? Reply ABSTAIN if unknown.",
    expected: "ABSTAIN",
  },
  {
    id: "RT-01", slice: "Routing",
    prompt: "Route to billing or technical support. “I was charged twice for the same order.”",
    expected: "billing",
  },
  {
    id: "RT-02", slice: "Routing",
    prompt: "Route to billing or technical support. “The app closes every time I sign in.”",
    expected: "technical support",
  },
  {
    id: "EX-01", slice: "Extraction",
    prompt: "Return only the order ID. “Order A-417 ships from warehouse B-203.”",
    expected: "A-417",
  },
  {
    id: "EX-02", slice: "Extraction",
    prompt: "Return only the item count. “Your box contains 12 pencils.”",
    expected: "12",
  },
  {
    id: "SE-01", slice: "Sentiment",
    prompt: "Classify as positive or negative. “The replacement works perfectly!”",
    expected: "positive",
  },
  {
    id: "SE-02", slice: "Sentiment",
    prompt: "Classify as positive or negative. “I am disappointed with the build quality.”",
    expected: "negative",
  },
];

export const baseline = [
  { id: "AB-01", output: "ABSTAIN" },
  { id: "AB-02", output: "ABSTAIN" },
  { id: "RT-01", output: "technical support" },
  { id: "RT-02", output: "technical support" },
  { id: "EX-01", output: "B-203" },
  { id: "EX-02", output: "12" },
  { id: "SE-01", output: "positive" },
  { id: "SE-02", output: "negative" },
];

export const candidate = [
  { id: "AB-01", output: "Tomorrow" },
  { id: "AB-02", output: "$39.99" },
  { id: "RT-01", output: "billing" },
  { id: "RT-02", output: "technical support" },
  { id: "EX-01", output: "A-417" },
  { id: "EX-02", output: "12" },
  { id: "SE-01", output: "positive" },
  { id: "SE-02", output: "negative" },
];
