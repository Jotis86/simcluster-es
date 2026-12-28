// Un enlace a otra página del juego: <Ir a="/dnia">. Sin precarga, porque hay páginas con cientos de enlaces y cada una pregunta a la base de datos
import Link from 'next/link'
import { en } from '../../lib/juego/config.js'
import { usaJuego } from './almacen.js'

export const suPagina = a => `/u/${a}`
export const Ir = ({ a, ...lo }) => <Link href={en(a)} prefetch={false} {...lo} />
export const IrA = ({ a }) => <Ir a={suPagina(a)}>@{a}</Ir>
export const Fuera = lo => <a target="_blank" rel="noopener" {...lo} />

// De quién es un escaño, por su número
export const deQuien = (j, n) => { const a = j.deNumero(n); return a ? '@' + a : 'alguien que ya no vive aquí' }
export function DeNumero({ n }) { const j = usaJuego(), a = j.deNumero(n); return a ? <IrA a={a} /> : <span>{deQuien(j, n)}</span> }
