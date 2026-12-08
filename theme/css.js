// Styles for the resume theme. Dark on screen, light on paper: a recruiter who
// prints the PDF should not get a page of ink, so @media print re-points the
// same custom properties at a white palette instead of restyling every rule.
export const css = `
:root{
  color-scheme:dark;
  --bg:#0b0d11;--bg-2:#11141a;--bg-3:#161a21;
  --line:#222733;--line-2:#2d3341;
  --ink:#e9edf3;--ink-2:#a8b2c1;--ink-3:#737f91;
  /* The accent is the favicon's #0073aa lifted until it passes contrast on #0b0d11. */
  --accent:#3fb6e8;--accent-bg:rgba(63,182,232,.10);--accent-line:rgba(63,182,232,.34);
  --sans:"Inter Tight",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
  --mono:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace;
  --rail:20rem;--gap:clamp(2rem,4.5vw,4.5rem);
}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--sans);
  font-size:1rem;line-height:1.55;-webkit-font-smoothing:antialiased}
h1,h2,h3,h4,p,ul,ol,dl,dd{margin:0}
ul,ol{padding:0;list-style:none}
a{color:var(--accent);text-decoration:none}
a:hover{text-decoration:underline;text-underline-offset:.2em;text-decoration-thickness:1px}
a:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:3px}
::selection{background:var(--accent);color:#04161f}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.skip{position:absolute;top:.75rem;left:1rem;z-index:9;padding:.5rem 1rem;border-radius:.35rem;
  background:var(--accent);color:#04161f;font-weight:600;font-size:.85rem;transform:translateY(-250%)}
.skip:focus{transform:none}

/* ---- shell: a sticky identity rail beside a scrolling document ---- */
.shell{max-width:78rem;margin:0 auto;padding:0 clamp(1.25rem,3vw,2.5rem);
  display:grid;grid-template-columns:var(--rail) minmax(0,1fr);gap:var(--gap);align-items:start}
.rail{position:sticky;top:0;max-height:100dvh;overflow-y:auto;overscroll-behavior:contain;
  padding:clamp(2.25rem,5vw,3.5rem) 0 2rem;scrollbar-width:thin;scrollbar-color:var(--line-2) transparent}
.doc{padding:clamp(2.25rem,5vw,3.5rem) 0 5rem;min-width:0}

/* ---- rail ---- */
.eyebrow{font-family:var(--mono);font-size:.7rem;letter-spacing:.2em;text-transform:uppercase;color:var(--accent)}
.rail h1{margin-top:.85rem;font-size:clamp(1.9rem,3.4vw,2.45rem);font-weight:800;
  letter-spacing:-.035em;line-height:1.03}
.job{margin-top:.55rem;color:var(--ink-2);font-size:1rem}
.rows{margin-top:1.6rem;border-top:1px solid var(--line)}
.rows+.rows{margin-top:1.1rem;border-top:none}
.rows>div{display:flex;align-items:baseline;justify-content:space-between;gap:1rem;
  padding:.55rem 0;border-bottom:1px solid var(--line)}
.rows dt,.rows .k{flex:none;font-family:var(--mono);font-size:.67rem;letter-spacing:.13em;
  text-transform:uppercase;color:var(--ink-3)}
.rows dd,.rows .v{margin:0;font-size:.875rem;text-align:right;min-width:0;overflow-wrap:anywhere}
.actions{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:1.5rem}
.btn{font-family:var(--mono);font-size:.72rem;letter-spacing:.03em;padding:.55rem .85rem;
  border-radius:.35rem;border:1px solid var(--accent-line);background:var(--accent-bg);color:var(--accent)}
.btn:hover{text-decoration:none;border-color:var(--accent)}
.btn.primary{background:var(--accent);border-color:var(--accent);color:#04161f;font-weight:600}
.blk{margin-top:2rem}
.blk>h2{font-family:var(--mono);font-size:.67rem;letter-spacing:.14em;text-transform:uppercase;
  color:var(--ink-3);padding-bottom:.5rem;border-bottom:1px solid var(--line)}
.blk li{padding:.7rem 0;border-bottom:1px solid var(--line)}
/* A rule under an entry separates it from the next entry's detail lines. An
   entry that is only a name has none, so the rule would hang under nothing. */
.blk li.bare{padding:.3rem 0;border-bottom:0}
.nb{white-space:nowrap}
.blk .t{font-size:.9rem;font-weight:600}
.blk .s{font-family:var(--mono);font-size:.7rem;color:var(--ink-3);margin-top:.15rem}

/* ---- document sections ---- */
.sec+.sec{margin-top:clamp(2.75rem,5vw,4rem)}
.sec[id],.role[id],.item[id],.co[id]{scroll-margin-top:1rem}
.sec-h{display:flex;align-items:baseline;gap:.85rem;padding-bottom:.7rem;
  margin-bottom:1.6rem;border-bottom:1px solid var(--line-2)}
.sec-h .num{font-family:var(--mono);font-size:.72rem;letter-spacing:.08em;color:var(--accent)}
.sec-h h2{font-size:clamp(1.25rem,2.2vw,1.6rem);font-weight:700;letter-spacing:-.02em}
.lead{font-size:clamp(1rem,1.4vw,1.1rem);line-height:1.7;color:var(--ink-2);max-width:68ch}

/* ---- experience ---- */
.co+.co{margin-top:2.6rem}
.co-h h3{font-size:1.2rem;font-weight:700;letter-spacing:-.015em}
.co-meta{margin-top:.3rem;font-family:var(--mono);font-size:.71rem;color:var(--ink-3);letter-spacing:.02em}
.roles{margin-top:1.15rem;border-left:1px solid var(--line-2)}
.role{position:relative;padding-left:1.45rem}
.role+.role{margin-top:1.6rem}
.role::before{content:"";position:absolute;left:-4px;top:.5rem;width:7px;height:7px;border-radius:50%;
  background:var(--bg);border:1.5px solid var(--line-2)}
.role.now::before{background:var(--accent);border-color:var(--accent)}
.when{font-family:var(--mono);font-size:.7rem;letter-spacing:.04em;color:var(--ink-3)}
.role h4{margin-top:.1rem;font-size:1.02rem;font-weight:650;letter-spacing:-.01em}
.lede{margin-top:.45rem;color:var(--ink-2);max-width:64ch}
.hl{margin-top:.65rem}
.hl li{position:relative;padding-left:1.05rem;color:var(--ink-2);max-width:68ch}
.hl li+li{margin-top:.4rem}
.hl li::before{content:"";position:absolute;left:0;top:.68em;width:6px;height:1px;background:var(--accent);opacity:.7}
.tags{display:flex;flex-wrap:wrap;gap:.35rem;margin-top:.8rem}
.tags li{font-family:var(--mono);font-size:.67rem;letter-spacing:.02em;color:var(--ink-2);
  padding:.2rem .48rem;border:1px solid var(--line-2);border-radius:.3rem;background:var(--bg-2)}

/* ---- at a glance: one row per role, employers above their own projects ---- */
.gl{--gl-label:14.25rem}
.gl figcaption{font-family:var(--mono);font-size:.68rem;color:var(--ink-3);margin-bottom:.9rem}
/* The shadows ride on background-attachment:local, so each one shows only while
   there is more chart to scroll to on that side. Narrow screens need the hint. */
.gl-scroll{overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin;
  scrollbar-color:var(--line-2) transparent;
  background:
    linear-gradient(to right,var(--bg),transparent) 0 0/2rem 100% no-repeat local,
    linear-gradient(to left,var(--bg),transparent) 100% 0/2rem 100% no-repeat local,
    radial-gradient(farthest-side at 0 50%,var(--accent-bg),transparent) 0 0/.9rem 100% no-repeat scroll,
    radial-gradient(farthest-side at 100% 50%,var(--accent-bg),transparent) 100% 0/.9rem 100% no-repeat scroll}
.gl-inner{min-width:33rem}
.gl-head,.gl-row{display:grid;grid-template-columns:var(--gl-label) minmax(0,1fr);
  gap:.8rem;align-items:center}
.gl-head{padding-bottom:.35rem;border-bottom:1px solid var(--line-2)}
.gl-scale{position:relative;height:1.1rem}
.gl-yr{position:absolute;bottom:0;transform:translateX(-50%);font-family:var(--mono);
  font-size:.65rem;color:var(--ink-3)}
/* The last year label and the "now" label would collide on the right edge. */
.gl-yr.is-now{transform:translateX(-100%);color:var(--accent)}
.gl-body{position:relative;padding-top:.6rem}
.gl-lines{position:absolute;top:0;bottom:0;left:calc(var(--gl-label) + .8rem);right:0;pointer-events:none}
.gl-lines i{position:absolute;top:0;bottom:0;width:1px;background:var(--line)}
.gl-lines i.is-now{background:var(--accent);opacity:.4}
.gl-grp+.gl-grp{margin-top:.75rem}
.gl-cap{font-family:var(--mono);font-size:.67rem;letter-spacing:.13em;text-transform:uppercase;
  color:var(--ink-3);margin:.35rem 0 .2rem}
.gl-row{padding:.17rem 0;border-radius:.25rem;color:inherit}
.gl-row:hover,.gl-row:focus-visible{background:rgba(255,255,255,.045);text-decoration:none}
.gl-label{font-size:.73rem;color:var(--ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gl-track{position:relative;height:.95rem}
.gl-track i{position:absolute;top:50%;translate:0 -50%;height:.4rem;border-radius:.2rem;
  background:var(--accent);opacity:.5;min-width:3px}
/* An employer carries the block; its projects sit under it, lighter and indented. */
.gl-row.emp .gl-label{font-size:.79rem;font-weight:650;color:var(--ink)}
.gl-row.emp .gl-track i{height:.6rem;border-radius:.3rem;opacity:1}
.gl-row.sub .gl-label{padding-left:.75rem}
.gl-row.side .gl-track i{background:none;border:1px solid var(--accent);opacity:.85;height:.46rem}
.gl-row:hover .gl-track i{opacity:1}
.co:target>.co-h h3,.role:target h4,.item:target h3{color:var(--accent)}

/* ---- projects and awards ---- */
.item+.item{margin-top:2rem;padding-top:2rem;border-top:1px solid var(--line)}
.item h3{font-size:1.1rem;font-weight:650;letter-spacing:-.015em}
.item .when{display:block;margin-bottom:.15rem}
.award{border:1px solid var(--accent-line);border-radius:.6rem;background:var(--accent-bg);
  padding:clamp(1.1rem,2.5vw,1.6rem)}
.award h3{font-size:1.12rem}

/* ---- skills ---- */
.sk{display:grid;grid-template-columns:10.5rem minmax(0,1fr);gap:1.1rem 1.5rem;align-items:start}
.sk>dt{font-family:var(--mono);font-size:.71rem;letter-spacing:.05em;color:var(--ink-3);padding-top:.25rem}
.sk>dd{margin:0}
.sk .tags{margin-top:0}

@media (max-width:62em){
  .shell{display:block;max-width:46rem}
  .rail{position:static;max-height:none;overflow:visible;padding-bottom:0;border-bottom:1px solid var(--line)}
  .doc{padding-top:2.25rem}
}
@media (max-width:40em){
  .gl{--gl-label:7.5rem}
  .gl-inner{min-width:27rem}
  .sk{grid-template-columns:1fr;gap:.45rem}
  .sk>dt{padding-top:0}
  .rows>div{flex-direction:column;align-items:flex-start;gap:.1rem}
  .rows dd,.rows .v{text-align:left}
}

/* ---- paper ---- */
@media print{
  :root{
    color-scheme:light;
    --bg:#fff;--bg-2:#fff;--bg-3:#fff;--line:#d9dee6;--line-2:#b9c2cf;
    --ink:#10141b;--ink-2:#39414f;--ink-3:#69738a;--accent:#0073aa;
    --accent-bg:transparent;--accent-line:#9fc9dd;
  }
  body{background:#fff;font-size:9.5pt;line-height:1.4}
  .skip,.actions{display:none}
  .shell{display:flex;flex-direction:column;max-width:none;padding:0}
  .rail{display:contents}
  .rail-top{order:1;padding:0 0 9pt;border-bottom:1.3pt solid var(--ink)}
  .doc{order:2;padding:0}
  .rail-bot{order:3;margin-top:14pt;padding-top:9pt;border-top:1pt solid var(--line-2)}
  .rail h1{margin-top:5pt;font-size:21pt}
  .job{margin-top:2pt;font-size:10.5pt}
  .meta{display:grid;grid-template-columns:1fr 1fr;gap:0 20pt;margin-top:8pt}
  .rows,.rows+.rows{margin-top:0;border-top:1px solid var(--line)}
  .rows>div{padding:2.2pt 0}
  .rows dd,.rows .v{font-size:8.6pt}
  .rail-bot{display:grid;grid-template-columns:repeat(3,1fr);gap:0 18pt;align-items:start}
  .blk{margin-top:0}
  .sec+.sec{margin-top:13pt}
  .sec-h{margin-bottom:7pt;padding-bottom:3pt}
  .lead{font-size:9.5pt;line-height:1.45;max-width:none}
  .co+.co{margin-top:11pt}
  .role+.role{margin-top:8pt}
  .item+.item{margin-top:9pt;padding-top:9pt}
  .award{border-radius:0;border:none;border-left:2pt solid var(--accent);padding:0 0 0 9pt}
  .hl li,.lede,.tags li{max-width:none}
  .sk{gap:5pt 14pt}
  /* Narrower than on screen, but wider than it used to be: the column was cutting
     row labels off mid-word. Measured as the least that fits them all whole. */
  .gl{--gl-label:13.5rem}
  .gl-label{font-size:.66rem}
  /* The caption is what says a hollow bar is freelance work, so paper needs it
     as much as the screen does; it was only hidden here to save a line. */
  .gl figcaption{font-size:.62rem;margin-bottom:7pt}
  .gl-scroll{overflow:visible;background:none}
  .gl-inner{min-width:0}
  .gl,.gl-grp{break-inside:avoid}
  .gl-row{padding:.08rem 0}
  .gl-track{height:.72rem}
  .gl-track i{opacity:.4}
  .gl-row.emp .gl-track i{opacity:1}
  .gl-row.side .gl-track i{opacity:.9}
  /* The rule and dots are a screen device: on paper the rule would run on
     through a page break and down the blank space above one. */
  .roles{margin-top:7pt;border-left:none}
  .role{padding-left:0}
  .role::before{display:none}
  /* A long role may split between its bullets. Keeping whole roles together
     instead would push each one that does not fit onto the next page and leave
     a quarter of the page before it empty. */
  .blk li,.co-h,.tags,.hl li,.sk>dt,.sk>dd{break-inside:avoid}
  h1,h2,h3,h4,.co-h,.when,.sec-h{break-after:avoid}
  .tags{break-before:avoid}
  p{orphans:2;widows:2}
  a{color:var(--ink)}
  .lead a,.hl a,.lede a{color:var(--accent)}
}
`
