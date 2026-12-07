function e(e,t=15){let n=e;return`
${n} { font-size:${t}px; }
${n} *:not(svg):not(path):not(circle):not(rect) { font-weight:400 !important; }
${n} button, ${n} a, ${n} label, ${n} th, ${n} select, ${n} b, ${n} strong, ${n} summary { font-weight:500 !important; }
${n} h1, ${n} h2, ${n} h3, ${n} h4 { font-weight:600 !important; letter-spacing:-.01em; }
${n} h1 { font-size:clamp(1.3rem,3.2vw,1.7rem) !important; }
${n} h2 { font-size:1.25rem !important; }
${n} input, ${n} textarea, ${n} select { font-weight:400 !important; }
`}export{e as t};