import { supabase } from '../../../lib/supabase'

export default async function handler(req, res) {
  if (req.method !== 'PATCH') return res.status(405).json({ error: 'Método no permitido' })

  const { id } = req.query
  const { password, estado } = req.body

  if (password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Contraseña incorrecta' })
  }

  const estadosValidos = ['pendiente', 'ganada', 'perdida', 'nula']
  if (!estadosValidos.includes(estado)) {
    return res.status(400).json({ error: 'Estado no válido' })
  }

  const { data, error } = await supabase
    .from('apuestas')
    .update({ estado })
    .eq('id', id)
    .select()

  if (error) return res.status(500).json({ error: error.message })
  return res.status(200).json(data[0])
}
