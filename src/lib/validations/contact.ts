import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  email: z.string().trim().email("Valid email required").max(200),
  /** The original general-contact topics, plus one per dedicated enquiry form. */
  department: z.enum([
    "sales", "technical", "partnerships", "support", "press",
    "devops", "talent-hire", "talent-join", "templates",
  ]),
  message: z.string().trim().min(10, "Message too short").max(6000),
});

export type ContactInput = z.infer<typeof contactSchema>;

export const newsletterSchema = z.object({
  email: z.string().email("Valid email required"),
  tags: z.array(z.string()).optional(),
});

export type NewsletterInput = z.infer<typeof newsletterSchema>;
