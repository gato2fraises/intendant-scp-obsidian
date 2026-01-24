import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Schema de validation pour les variables d'environnement
 */
const envSchema = z.object({
  DISCORD_TOKEN: z.string().min(1, 'DISCORD_TOKEN is required'),
  GUILD_ID: z.string().min(1, 'GUILD_ID is required'),
  TICKETS_CATEGORY_ID: z.string().min(1, 'TICKETS_CATEGORY_ID is required'),
  TICKET_OPENER_CHANNEL_ID: z.string().min(1, 'TICKET_OPENER_CHANNEL_ID is required'),
  ROLE_DEV_ID: z.string().min(1, 'ROLE_DEV_ID is required'),
  ROLE_MOD_ID: z.string().min(1, 'ROLE_MOD_ID is required'),
  ROLE_ADMIN_ID: z.string().min(1, 'ROLE_ADMIN_ID is required'),
  ROLE_SUPPORT_ID: z.string().optional().default(''),
  ROLE_RESPONSABLE_DEV_ID: z.string().optional().default(''),
  ROLE_RESPONSABLE_ANIMATION_ID: z.string().optional().default(''),
  ROLE_RESPONSABLE_ROLEPLAY_ID: z.string().optional().default(''),
  ROLE_RESPONSABLE_STAFF_ID: z.string().optional().default(''),
});

/**
 * Parse et valide les variables d'environnement
 */
function validateEnv() {
  const result = envSchema.safeParse(process.env);
  
  if (!result.success) {
    console.error('❌ Configuration invalide:');
    result.error.issues.forEach((issue) => {
      console.error(`   - ${issue.path.join('.')}: ${issue.message}`);
    });
    process.exit(1);
  }
  
  return result.data;
}

export const config = validateEnv();

export type Config = typeof config;
