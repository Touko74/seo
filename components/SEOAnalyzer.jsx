import { useState } from 'react'
import styles from '../styles/SEOAnalyzer.module.css'

const Check = ({ ok, label, detail, warning }) => (
  <div className={`${styles.check} ${ok ? styles.ok : warning ? styles.warn : styles.fail}`}>
    <span className={styles.checkIcon}>
      {ok ? '✓' : warning ? '⚠' : '✗'}
    </span>
    <div className={styles.checkContent}>
      <span className={styles.checkLabel}>{label}</span>
      {detail && <span className={styles.checkDetail}>{detail}</span>}
    </div>
  </div>
)

const ScoreRing = ({ score }) => {
  const color = score >= 80 ? '#22c55e' : score >= 50 ? '#f59e0b' : '#ef4444'
  const r = 44
  const circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ

  return (
    <div className={styles.scoreRing}>
      <svg width="110" height="110" viewBox="0 0 110 110">
        <circle cx="55" cy="55" r={r} fill="none" stroke="#e5e7eb" strokeWidth="8" />
        <circle
          cx="55" cy="55" r={r} fill="none"
          stroke={color} strokeWidth="8"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 55 55)"
          style={{ transition: 'stroke-dashoffset 0.8s ease' }}
        />
      </svg>
      <div className={styles.scoreText}>
        <span className={styles.scoreNumber} style={{ color }}>{score}</span>
        <span className={styles.scoreLabel}>/100</span>
      </div>
    </div>
  )
}

export default function SEOAnalyzer() {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const analyze = async () => {
    if (!url.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur inconnue')
      setResult(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter') analyze()
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <h1 className={styles.title}>SEO Analyzer</h1>
        <p className={styles.subtitle}>Analysez les métriques SEO de n'importe quelle URL en quelques secondes.</p>
      </div>

      <div className={styles.inputRow}>
        <input
          type="text"
          className={styles.input}
          placeholder="https://example.com"
          value={url}
          onChange={e => setUrl(e.target.value)}
          onKeyDown={handleKey}
        />
        <button className={styles.btn} onClick={analyze} disabled={loading}>
          {loading ? <span className={styles.spinner} /> : 'Analyser'}
        </button>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {result && (
        <div className={styles.results}>
          <div className={styles.summary}>
            <ScoreRing score={result.score} />
            <div className={styles.summaryMeta}>
              <p className={styles.analyzedUrl}>{result.url}</p>
              <p className={styles.responseTime}>
                Temps de réponse : <strong>{result.responseTime} ms</strong>
              </p>
              <p className={styles.scoreVerdict}>
                {result.score >= 80 ? '🟢 Bon score SEO' : result.score >= 50 ? '🟡 Score moyen — des améliorations possibles' : '🔴 Score faible — action requise'}
              </p>
            </div>
          </div>

          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Contenu</h2>
            <Check
              ok={!!result.title}
              label="Balise <title>"
              detail={result.title
                ? `"${result.title}" — ${result.titleLength} caractères ${result.titleLength < 30 ? '(trop court)' : result.titleLength > 60 ? '(trop long)' : '(optimal)'}`
                : 'Absente'}
              warning={result.title && (result.titleLength < 30 || result.titleLength > 60)}
            />
            <Check
              ok={!!result.metaDescription}
              label="Meta description"
              detail={result.metaDescription
                ? `${result.metaDescriptionLength} caractères ${result.metaDescriptionLength < 120 ? '(trop court)' : result.metaDescriptionLength > 160 ? '(trop long)' : '(optimal)'}`
                : 'Absente'}
              warning={result.metaDescription && (result.metaDescriptionLength < 120 || result.metaDescriptionLength > 160)}
            />
            <Check
              ok={result.h1s.length === 1}
              label="Balise H1"
              detail={result.h1s.length === 0 ? 'Aucune H1 trouvée' : result.h1s.length > 1 ? `${result.h1s.length} H1 détectées (une seule recommandée)` : `"${result.h1s[0]}"`}
              warning={result.h1s.length > 1}
            />
            <Check
              ok={result.h2Count > 0}
              label="Balises H2"
              detail={result.h2Count > 0 ? `${result.h2Count} H2 détectée(s)` : 'Aucune H2 trouvée'}
            />
          </div>

          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Technique</h2>
            <Check
              ok={!!result.canonical}
              label="URL canonique"
              detail={result.canonical || 'Absente'}
            />
            <Check ok={result.hasRobots} label="robots.txt" detail={result.hasRobots ? 'Présent' : 'Introuvable'} />
            <Check ok={result.hasSitemap} label="sitemap.xml" detail={result.hasSitemap ? 'Présent' : 'Introuvable'} />
            <Check
              ok={result.responseTime < 1000}
              label="Temps de réponse"
              detail={`${result.responseTime} ms ${result.responseTime < 1000 ? '(excellent)' : result.responseTime < 3000 ? '(acceptable)' : '(lent)'}`}
              warning={result.responseTime >= 1000 && result.responseTime < 3000}
            />
          </div>

          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Open Graph</h2>
            <Check ok={!!result.ogTitle} label="og:title" detail={result.ogTitle || 'Absent'} />
            <Check ok={!!result.ogDescription} label="og:description" detail={result.ogDescription || 'Absente'} />
            <Check ok={!!result.ogImage} label="og:image" detail={result.ogImage ? 'Image définie' : 'Absente'} />
          </div>

          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Images</h2>
            <Check
              ok={result.imagesWithoutAlt === 0}
              label="Attribut alt"
              detail={result.totalImages === 0
                ? 'Aucune image détectée'
                : result.imagesWithoutAlt === 0
                  ? `Toutes les ${result.totalImages} images ont un attribut alt`
                  : `${result.imagesWithoutAlt} image(s) sur ${result.totalImages} sans alt`}
              warning={false}
            />
          </div>
        </div>
      )}
    </div>
  )
}
