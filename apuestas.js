import { supabase } from '../../lib/supabase'

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('apuestas')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) return res.status(500).json({ error: error.message })
    return res.status(200).json(data)
  }

  if (req.method === 'POST') {
    const { password, ...bet } = req.body
    if (password !== process.env.ADMIN_PASSWORD) {
      return res.status(401).json({ error: 'Contraseña incorrecta' })
    }

    const { data, error } = await supabase
      .from('apuestas')
      .insert([{
        partido: bet.partido,
        apuesta: bet.apuesta,
        cuota: parseFloat(bet.cuota),
        unidades: parseFloat(bet.unidades),
        deporte: bet.deporte || null,
        casa: bet.casa || null,
        fecha: bet.fecha,
        nota: bet.nota || null,
        estado: 'pendiente',
      }])
      .select()

    if (error) return res.status(500).json({ error: error.message })
    return res.status(200).json(data[0])
  }

  res.status(405).json({ error: 'Método no permitido' })
}
