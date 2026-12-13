import { createClient } from '@supabase/supabase-js'
import { ApiError } from '../middlewares/errorHandler.js'
import logger from '../utils/logger.js'

const supabaseUrl = process.env.SUPABASE_URL as string
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY as string

if (!supabaseUrl || !supabaseKey) {
  logger.error('Supabase URL and key are required.')
  throw new ApiError(500, 'Não foi possível conectar ao banco de dados. Tente novamente mais tarde.')
}

export const supabase = createClient(supabaseUrl, supabaseKey)
