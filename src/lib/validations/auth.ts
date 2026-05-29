import { z } from "zod";

export const signInSchema = z.object({
  email: z.email("Введите корректный email"),
  password: z.string().min(6, "Минимум 6 символов"),
});

export const signUpSchema = signInSchema.extend({
  shopName: z.string().trim().max(80).optional().default(""),
});

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
