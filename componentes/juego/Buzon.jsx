// El buzón, que es la bandera con dos bocas: por la de arriba se quita y por la de abajo se añade. carta: { id, signo }, la última que se ha echado
import { useEffect, useRef } from 'react'

export function Buzon({ carta }) {
  const buzon = useRef(null), y = carta?.signo === '-' ? 100 : 300
  useEffect(() => { if (carta) buzon.current.scrollIntoView({ block: 'nearest' }) }, [carta])
  return (
    <svg className="correo" viewBox="0 0 720 400" aria-hidden="true" ref={buzon}>
      <clipPath id="boca"><rect width="720" height={y} /></clipPath>
      <path fill="#cf2232" d="M0 0H720V200H0Z" /><path fill="#1a8f5a" d="M0 200H720V400H0Z" />
      <path stroke="#fff" strokeWidth="28" d="M66 100H146M66 300H146M106 260V340" />
      <g transform="translate(184 44) scale(1.56)">
        <path d="M50 40C32 40 40 64 40 80C40 93 34 99 22 101C34 103 40 109 40 122C40 138 32 162 50 162M150 40C168 40 160 64 160 80C160 93 166 99 178 101C166 103 160 109 160 122C160 138 168 162 150 162" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
        <path fill="#fff" d="M68 50V32H79V40H91V26H109V40H121V32H132V50ZM66 58H134V108C134 136 116 152 100 160C84 152 66 136 66 108Z" />
        <path fill="none" stroke="#17141f" strokeWidth="3" strokeLinejoin="round" d="M100 106L100 76M100 106L79 88M100 106L121 88M100 106L84 126M100 106L117 124M79 88L100 76L121 88M84 126L100 143L117 124" />
        <g fill="#17141f"><circle cx="100" cy="106" r="9" /><circle cx="100" cy="76" r="5.5" /><circle cx="79" cy="88" r="5.5" /><circle cx="121" cy="88" r="5.5" /><circle cx="84" cy="126" r="5.5" /><circle cx="117" cy="124" r="5.5" /><circle cx="100" cy="143" r="4.5" /></g>
      </g>
      <path fill="#062b1e" stroke="#fff" strokeWidth="3" d="M513 90H687V110H513ZM513 290H687V310H513Z" />
      <g clipPath="url(#boca)">
        <g key={carta?.id} className={`carta${carta ? ' cae' : ''}`} style={{ '--y': `${y}px` }}>
          <path d="M-66 -92H66V0H-66Z" fill="#fff" /><path d="M-66 -92L0 -40L66 -92" fill="none" stroke="#9bb5a8" strokeWidth="3" />
        </g>
      </g>
    </svg>
  )
}
