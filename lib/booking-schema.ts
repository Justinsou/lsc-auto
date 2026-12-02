import { z } from 'zod';
import { SERVICE_IDS } from './services';

const nextYear = new Date().getFullYear() + 1;

/** Validation partagée client / serveur. Les messages sont des clés de `booking.errors`. */
export const bookingSchema = z.object({
  serviceId: z.enum(SERVICE_IDS as [string, ...string[]]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  locale: z.enum(['fr', 'en']),
  customer: z.object({
    name: z.string().trim().min(2, 'name').max(120, 'name'),
    email: z.string().trim().email('email').max(200, 'email'),
    phone: z
      .string()
      .trim()
      .regex(/^[+()\d\s.-]{7,20}$/, 'phone'),
  }),
  vehicle: z.object({
    year: z
      .string()
      .trim()
      .regex(/^\d{4}$/, 'year')
      .refine((y) => +y >= 1980 && +y <= nextYear, 'year'),
    make: z.string().trim().min(2, 'make').max(60, 'make'),
    model: z.string().trim().min(1, 'model').max(60, 'model'),
    listingUrl: z
      .string()
      .trim()
      .max(500, 'listingUrl')
      .refine((v) => v === '' || /^https?:\/\/\S+$/i.test(v), 'listingUrl'),
    notes: z.string().trim().max(1000).default(''),
  }),
  consent: z.literal(true, 'consent'),
});

export type BookingInput = z.infer<typeof bookingSchema>;
