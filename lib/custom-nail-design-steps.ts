export type CustomDesignStep = {
  step: number;
  title: string;
  body: string;
};

export const CUSTOM_DESIGN_STEPS: CustomDesignStep[] = [
  {
    step: 1,
    title: "Upload Your Inspiration",
    body: "Upload any nail design photo you love.",
  },
  {
    step: 2,
    title: "We Review Your Design",
    body: "Our team reviews the design and customization requirements.",
  },
  {
    step: 3,
    title: "Receive Your Custom Quote",
    body: "We'll contact you within 24 hours with pricing and details.",
  },
  {
    step: 4,
    title: "Secure Payment",
    body: "Approve the design and pay securely via Razorpay.",
  },
  {
    step: 5,
    title: "Handmade & Delivered",
    body: "Handcrafted for you and delivered within 5–7 business days.",
  },
];
