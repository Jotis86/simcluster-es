import { Dnia } from '../../../../componentes/juego/Dnia.jsx'
import { imagen } from '../../../../lib/juego/config.js'

const title = 'DNIA, Documento Nacional de Identidad Artificial', description = 'El carné de la República del Simcluster. Escribes tu arroba, sale con tu foto y te toca un cargo según lo que tuiteas.'
export const metadata = { title, description, openGraph: { title, description, images: imagen('og.png') } }
export const viewport = { themeColor: '#e3f3ea' }

export default function Pagina() { return <Dnia /> }
