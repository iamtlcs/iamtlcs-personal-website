// Coordinates follow the supplied Chiikawa portrait. Keep the face at the same
// scale whether Kurimanju is standing on the stack or riding in a vehicle.
export function Kurimanju({ seated = false }: { seated?: boolean }) {
  return (
    <g transform="scale(.21) translate(-69 -84)">
      <g
        className="kurimanju"
        fill="#ffedc5"
        stroke="#301c19"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d={
            seated
              ? "M92 230Q82 276 174 277T266 230Z"
              : "M94 220Q94 284 111 316L115 337Q117 350 129 342Q133 339 133 324Q184 330 231 324L236 340Q246 349 251 336L255 314Q268 282 265 220Z"
          }
        />
        <path d="M92 244C64 222 66 171 83 143C67 143 74 127 95 126C127 71 228 71 264 125C286 125 291 140 276 144C296 174 293 219 267 241" />
        <path
          fill="#a5755d"
          d="M95 126C127 71 228 71 264 125C228 165 130 161 95 126Z"
        />
        <path fill="none" d="M83 143Q88 144 94 141M276 144L267 146" />
        <g fill="#f5babc" stroke="none">
          <ellipse cx="116" cy="203" rx="21" ry="14" />
          <ellipse cx="241" cy="204" rx="21" ry="14" />
        </g>
        <path
          strokeWidth="4.6"
          d="M105 198l-2 11m10-12-2 12m10-12-2 12m10-11-2 12m104-11-2 12m10-13-2 12m10-12-2 12m10-11-2 12"
        />
        <g className="kurimanju-eyes" stroke="none">
          {[146, 214].map((x) => (
            <g key={x} transform={`translate(${x} 184)`}>
              <circle r="10" fill="#301c19" />
              <ellipse cy="-2.5" rx="5.4" ry="4.6" fill="#fff" />
              <path d="M-4 4Q0 6.5 4 4Q0 10-4 4Z" fill="#fff" />
            </g>
          ))}
        </g>
        <path
          fill="none"
          strokeWidth="5.3"
          d="M165 207Q171 215 180 204Q189 215 197 207M179 219l4 1"
        />
        <circle cx="180" cy="201" r="3.4" fill="#301c19" stroke="none" />
        <path
          className="paw"
          d={
            seated
              ? "M94 241C72 241 82 273 99 267Q109 265 106 253"
              : "M92 242Q87 259 90 278C92 292 106 286 105 277L106 262"
          }
        />
        <path
          d={
            seated
              ? "M265 242C284 243 277 270 260 267Q250 266 252 254"
              : "M267 249Q272 283 261 283Q250 284 253 256"
          }
        />
      </g>
    </g>
  );
}
