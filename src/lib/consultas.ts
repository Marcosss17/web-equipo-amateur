import { supabase } from '@/lib/supabase'

export async function temporadaActual() {
  const { data } = await supabase
    .from('temporadas')
    .select('id, nombre')
    .eq('actual', true)
    .maybeSingle()
  return data
}

export async function miEquipo() {
  const { data } = await supabase
    .from('equipos')
    .select('id, nombre, escudo_url')
    .eq('es_mi_equipo', true)
    .maybeSingle()
  return data
}

// Supabase a veces devuelve una relación como objeto y otras como lista
export function uno<T>(valor: T | T[] | null): T | null {
  return Array.isArray(valor) ? (valor[0] ?? null) : valor
}