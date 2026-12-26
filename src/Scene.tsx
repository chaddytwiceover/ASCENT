function noise(i: number) {
  const n = Math.sin(i * 78.233 + 43) * 43758.545;
  return n - Math.floor(n);
}
const stars = Array.from({ length: 180 }, (_, i) => (
  <circle
    key={i}
    cx={noise(i) * 1000}
    cy={noise(i + 310) * 290}
    r={noise(i + 610) * 1.2}
    fill="white"
    opacity={noise(i + 240) + 0.12}
  />
));
function ridge(layer: number, color: string) {
  let y = 0;
  const path = Array.from({ length: 501 }, (_, i) => {
    y = y * 0.92 + (noise(i + layer * 200) - 0.5) * 12;
    return [
      i * 2,
      292 +
        layer * 27 +
        Math.sin(i / 29 + layer) * 21 +
        Math.cos(i / 10) * 6 +
        y,
    ].join(",");
  });
  return (
    <polygon points={"0,440 " + path.join(" ") + " 1000,440"} fill={color} />
  );
}
const hills = (
  <>
    {ridge(0, "#696382")}
    {ridge(1, "#394665")}
    {ridge(2, "#20334e")}
    {ridge(3, "#101f35")}
  </>
);
export function Scene({ height, lit }: { height: number; lit: boolean }) {
  const offset = Math.min(225, height * 4);
  return (
    <svg
      className="scene"
      viewBox="0 0 1000 440"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#081329" />
          <stop offset=".38" stopColor="#214879" />
          <stop offset=".59" stopColor="#587ca6" />
          <stop offset=".73" stopColor="#f3a98e" />
          <stop offset="1" stopColor="#ffcc89" />
        </linearGradient>
        <linearGradient id="metal">
          <stop stopColor="#edb593" />
          <stop offset=".12" stopColor="white" />
          <stop offset=".38" stopColor="#f7fafc" />
          <stop offset=".8" stopColor="#a5b5cc" />
          <stop offset="1" stopColor="#576781" />
        </linearGradient>
        <linearGradient id="fire" x2="0" y2="1">
          <stop stopColor="white" />
          <stop offset=".22" stopColor="#fff69e" />
          <stop offset=".7" stopColor="#ff7b29" />
          <stop offset="1" stopColor="#fb512400" />
        </linearGradient>
        <pattern
          id="truss"
          width="32"
          height="30"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 0L32 30V0L0 30V0H32"
            fill="none"
            stroke="#172338"
            strokeWidth="4"
          />
        </pattern>
        <filter id="grain">
          <feTurbulence
            baseFrequency=".7"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <rect width="1000" height="440" fill="#081329" />
      <g transform={"translate(0 " + offset / 2 + ")"}>
        <rect width="1000" height="440" fill="url(#sky)" />
        {stars}
        {Array.from({ length: 44 }, (_, i) => (
          <path
            key={i}
            transform={
              "translate(" +
              noise(i) * 1050 +
              " " +
              (228 + noise(i + 120) * 76) +
              ")"
            }
            d="M-140 3L-30 -1 -20 -4 30 0 135 2Z"
            fill="#ffd8c2"
            opacity=".13"
          />
        ))}
      </g>
      <g transform={"translate(0 " + offset + ")"}>
        {hills}
        {Array.from({ length: 100 }, (_, i) => (
          <g
            key={i}
            transform={
              "translate(" +
              noise(i) * 1000 +
              " " +
              (395 - noise(i + 125) * 25) +
              ")"
            }
          >
            <rect width="21" height="45" fill="#0a1728" />
            <rect
              y="4"
              width="3"
              height="2"
              fill={i % 2 ? "#ffb56e" : "#aadaff"}
            />
          </g>
        ))}
        {[235, 745, 840].map((x) => (
          <g key={x} transform={"translate(" + x + " 308)"} stroke="#0e1b2d">
            <path d="M0 90V0M-6 90L0 20 6 90" strokeWidth="2" />
            <circle r="2" fill="red" />
          </g>
        ))}
        <g transform="translate(384 0)">
          <rect y="150" width="32" height="240" fill="url(#truss)" />
          <path
            d="M0 390V140H32V390M10 140V78"
            stroke="#101c2e"
            strokeWidth="5"
            fill="none"
          />
          <circle cx="10" cy="78" r="3" fill="#ff6248" />
          {[145, 205, 265, 325].map((y) => (
            <g key={y} transform={"translate(-8 " + y + ")"}>
              <path d="M0 0H94V7H0ZM44 7L74 7 44 25Z" fill="#172438" />
              <rect width="42" height="2" fill="#f9b376" />
            </g>
          ))}
        </g>
        <path
          fill="#08111e"
          d="M0 395H320L355 375H445V354H555V375H660L710 395H1000V440H0Z"
        />
        <path stroke="#334359" strokeWidth="5" d="M430 359H570M310 389H690" />
        {[340, 372, 404, 585, 617, 649].map((x) => (
          <rect key={x} x={x} y="381" width="8" height="3" fill="#ffa35c" />
        ))}
      </g>
      <g
        className="vehicle"
        transform={
          "translate(500 " + (offset - Math.min(height * 4, 260)) + ")"
        }
      >
        {lit && <path d="M-14 350L0 490 14 350Z" fill="url(#fire)" />}
        <path fill="#142238" d="M-15 354L-10 337H10L15 354Z" />
        <path
          fill="url(#metal)"
          d="M-21 334V144Q-20 101 0 76Q20 101 21 144V334L15 341H-15Z"
        />
        <path
          fill="#142235"
          d="M-21 147H21V161H-21ZM-21 277H21V302H-21ZM-21 307L-41 337V349L-18 339V307ZM21 307L41 337V349L18 339V307Z"
        />
        <path fill="#ec6535" d="M-21 162H21V168H-21ZM-21 303H21V309H-21Z" />
        <path fill="#1f405b" d="M0 182L-10 202 0 196 10 202Z" />
        <text
          transform="translate(-4 211) rotate(90)"
          fontSize="12"
          fontWeight="bold"
          letterSpacing="2"
          fill="#142235"
        >
          ASCENT
        </text>
      </g>
      <rect width="100%" height="100%" filter="url(#grain)" opacity=".055" />
    </svg>
  );
}
