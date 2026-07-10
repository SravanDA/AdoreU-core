const fs = require('fs');
let css = fs.readFileSync('./src/app/globals.css', 'utf8');

// Replace black with 14151D
css = css.replace(/#000000/g, '#14151D');

// Add global color overrides to @theme
css = css.replace(
  /@theme \{/,
  `@theme {
  /* GLOBAL OVERRIDES */
  --color-black: #14151D;
  --color-white: #EEE8CE;
`
);

// Add the gradient/noise to body
css = css.replace(
  /body \{\n    @apply bg-background text-foreground;\n  \}/,
  `body {
    @apply bg-background text-foreground;
    background: 
      radial-gradient(circle at 80% 20%, rgba(61, 55, 150, 0.25) 0%, transparent 50%),
      radial-gradient(circle at 20% 80%, rgba(61, 55, 150, 0.15) 0%, transparent 50%),
      url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.08'/%3E%3C/svg%3E"),
      #14151D;
    background-attachment: fixed;
    background-size: cover;
  }`
);

fs.writeFileSync('./src/app/globals.css', css);
console.log("Updated globals.css with new background and grain texture!");
