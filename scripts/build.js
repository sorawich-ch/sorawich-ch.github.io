// Builds the site into site/: the English resume at the root and the Thai one in
// site/th/, each with its page, PDF and resume.json.
//
// The theme in theme/ renders both languages itself, so there is nothing to
// patch or translate here.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pdf, render } from 'resumed'
import { createTheme } from '../theme/index.js'

const OUT = 'site'

// The two versions don't link to each other: the Thai one is for personal reading,
// so it also asks crawlers to leave it and its PDF and JSON alone.
await buildVersion({ file: 'resume.json', dir: OUT, lang: 'en', pdfSuffix: '' })
await buildVersion({ file: 'resume.th.json', dir: `${OUT}/th`, lang: 'th', pdfSuffix: '-TH', noindex: true })

async function buildVersion({ file, dir, lang, pdfSuffix, noindex = false }) {
  const resume = JSON.parse(readFileSync(file, 'utf8'))
  const pdfName = `${resume.basics.name.replace(/\s+/g, '-')}-CV${pdfSuffix}.pdf`
  const theme = createTheme({ lang, pdfName, noindex })

  const html = await render(resume, theme)

  mkdirSync(dir, { recursive: true })
  writeFileSync(`${dir}/index.html`, html)
  copyFileSync(file, `${dir}/resume.json`)
  for (const icon of ['favicon.svg', 'apple-touch-icon.png']) copyFileSync(`assets/${icon}`, `${dir}/${icon}`)

  if (process.env.SKIP_PDF) {
    console.log(`Skipped PDF for ${dir} (SKIP_PDF is set)`)
  } else {
    writeFileSync(`${dir}/${pdfName}`, await pdf(html, resume, theme))
  }
  console.log(`Built ${dir}/`)
}
