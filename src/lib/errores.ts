// En producción, el visitante ve un mensaje genérico; el detalle queda en el registro del servidor
export function textoError(mensaje: string) {
  console.error('[error]', mensaje)
  return process.env.NODE_ENV === 'development'
    ? mensaje
    : 'No se pudo cargar esta información. Inténtalo de nuevo más tarde.'
}