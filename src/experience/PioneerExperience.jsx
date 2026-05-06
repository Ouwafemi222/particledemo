import { useMemo, useState } from 'react'
import { archetypeFromAnswers } from './archetypes'
import heroSectionVideo from '../assett/main background.mp4'
import '../styles/experience.css'

const QUESTIONS = [
  {
    id: 'q0',
    prompt: 'Which frontier pulls you in first?',
    options: [
      { id: 'creative', label: 'Expression & story' },
      { id: 'technology', label: 'Systems & interfaces' },
      { id: 'strategy', label: 'Markets & motion' },
      { id: 'culture', label: 'People & rituals' },
    ],
  },
  {
    id: 'q1',
    prompt: 'How do you like to move when stakes are high?',
    options: [
      { id: 'fast', label: 'Fast iteration loops' },
      { id: 'steady', label: 'Measured, compounding' },
      { id: 'explore', label: 'Wide exploration, then focus' },
    ],
  },
  {
    id: 'q2',
    prompt: 'What do you trust when decisions get noisy?',
    options: [
      { id: 'data', label: 'Signals & measurement' },
      { id: 'intuition', label: 'Taste & pattern recognition' },
      { id: 'both', label: 'A dialectic of both' },
    ],
  },
]

const SHOWCASE = [
  {
    title: 'Spatial brand worlds',
    body: 'Immersive launch narratives built for attention that lingers.',
  },
  {
    title: 'Product intelligence',
    body: 'Interfaces that feel assistive — clear defaults, graceful depth.',
  },
  {
    title: 'Launch choreography',
    body: 'Campaign systems where motion, copy, and code share one tempo.',
  },
]

export function PioneerExperience() {
  const [phase, setPhase] = useState('landing')
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({})
  const [visitorName, setVisitorName] = useState('')

  const profile = useMemo(() => archetypeFromAnswers(answers), [answers])

  const question = QUESTIONS[step]

  const journeyProgressPct = useMemo(() => {
    if (phase !== 'journey') return null
    return Math.round(((step + 1) / QUESTIONS.length) * 100)
  }, [phase, step])

  function selectOption(questionId, optionId) {
    setAnswers((a) => ({ ...a, [questionId]: optionId }))
  }

  function goNext() {
    if (!question) return
    const v = answers[question.id]
    if (!v) return
    if (step < QUESTIONS.length - 1) setStep((s) => s + 1)
    else setPhase('result')
  }

  function restart() {
    setPhase('landing')
    setStep(0)
    setAnswers({})
    setVisitorName('')
  }

  function submitAcquaint() {
    if (!visitorName.trim()) return
    setPhase('fork')
  }

  const heroChrome = phase === 'acquaint'
  const showFixedHeader = phase !== 'acquaint'
  const isPureHero = phase === 'landing' || phase === 'acquaint'
  return (
    <div className={`exp${phase === 'acquaint' ? ' exp--acquaint' : ''}`}>
      <div className="exp__bg" aria-hidden>
        <div className="exp__bg-video-wrap">
          <video
            className="exp__bg-video"
            src={heroSectionVideo}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          />
          <div className="exp__video-grade" />
        </div>
      </div>

      {isPureHero ? (
        <p className="exp__hero-face-credit">Demo sample built by logan</p>
      ) : null}

      <div className="exp__shell">
        {!isPureHero && (showFixedHeader ? (
          <header className={`exp__header ${heroChrome ? 'exp__header--hero' : ''}`}>
            <div className="exp__brand-box">
              <span className="exp__brand-text">DEPT.</span>
            </div>
            {heroChrome ? (
              <p className="exp__header-center">Pioneers at heart</p>
            ) : (
              <span className="exp__header-center exp__header-center--placeholder" aria-hidden />
            )}
            <div className="exp__header-actions exp__header-actions--hero">
              {heroChrome ? (
                <>
                  <button type="button" className="exp__chrome-btn">
                    Sound on
                  </button>
                </>
              ) : (
                <button type="button" className="exp__menu-word">
                  MENU
                </button>
              )}
            </div>
          </header>
        ) : null)}

        {!isPureHero ? (
        <main className="exp__main">
          <div className="exp__stage">
            {phase === 'landing' ? (
              <div className="exp__fade exp__landing-copy">
                <p className="exp__kicker">Interactive prelude</p>
                <h1 className="exp__title exp__title--compact">Prepare to pioneer</h1>
                <p className="exp__lede exp__lede--compact">
                  Step into a dense particle field and continue into the acquaintance flow.
                </p>
                <div className="exp__actions exp__actions--compact">
                  <button
                    type="button"
                    className="exp__btn exp__btn--primary"
                    onClick={() => setPhase('acquaint')}
                  >
                    Enter the experience
                  </button>
                  <button type="button" className="exp__btn exp__btn--ghost" onClick={restart}>
                    Reset
                  </button>
                </div>
              </div>
            ) : null}

            {phase === 'acquaint' ? (
              <div className="exp__acquaint exp__fade">
                <p className="exp__acquaint-line">But first, let&apos;s get acquainted.</p>
              </div>
            ) : null}

            {phase === 'fork' ? (
              <div className="exp__fade">
                <p className="exp__kicker">
                  {visitorName.trim() ? `Welcome, ${visitorName.trim()}` : 'Choose a route'}
                </p>
                <h1 className="exp__title">Two doors in</h1>
                <p className="exp__lede">
                  Follow a short dialogue to surface a pioneer profile — or skip ahead into a
                  curated set of showcase themes.
                </p>
                <div className="exp__fork-grid" style={{ marginTop: '1.5rem' }}>
                  <button
                    type="button"
                    className="exp__fork-card"
                    onClick={() => {
                      setPhase('journey')
                      setStep(0)
                      setAnswers({})
                    }}
                  >
                    <h3>Guided conversation</h3>
                    <p>Three prompts — then a tailored readout over the same particle field.</p>
                  </button>
                  <button
                    type="button"
                    className="exp__fork-card"
                    onClick={() => setPhase('showcase')}
                  >
                    <h3>Showcase mode</h3>
                    <p>Skip the prompts and explore positioning tiles.</p>
                  </button>
                </div>
                <div className="exp__actions" style={{ marginTop: '1.5rem' }}>
                  <button
                    type="button"
                    className="exp__btn exp__btn--ghost"
                    onClick={() => setPhase('acquaint')}
                  >
                    Back
                  </button>
                </div>
              </div>
            ) : null}

            {phase === 'journey' && question ? (
              <div className="exp__fade" style={{ maxWidth: 560, margin: '0 auto' }}>
                <div className="exp__panel">
                  <div className="exp__progress" aria-hidden>
                    {QUESTIONS.map((q, i) => (
                      <span
                        key={q.id}
                        className={`exp__dot ${i <= step ? 'exp__dot--on' : ''}`}
                      />
                    ))}
                  </div>
                  <h2>{question.prompt}</h2>
                  <p style={{ marginBottom: '1rem' }}>Select one to continue.</p>
                  <div className="exp__choices exp__choices--2">
                    {question.options.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`exp__choice ${answers[question.id] === opt.id ? 'exp__choice--selected' : ''}`}
                        onClick={() => selectOption(question.id, opt.id)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <div className="exp__actions" style={{ marginTop: '1.25rem' }}>
                    <button
                      type="button"
                      className="exp__btn exp__btn--primary"
                      onClick={goNext}
                      disabled={!answers[question.id]}
                    >
                      {step < QUESTIONS.length - 1 ? 'Continue' : 'Reveal profile'}
                    </button>
                    <button
                      type="button"
                      className="exp__btn exp__btn--ghost"
                      onClick={() => setPhase('fork')}
                    >
                      Exit
                    </button>
                  </div>
                </div>
              </div>
            ) : null}

            {phase === 'showcase' ? (
              <div className="exp__fade">
                <p className="exp__kicker">Direct path</p>
                <h1 className="exp__title">Showcase</h1>
                <p className="exp__lede">
                  A compact grid of narrative hooks beneath the live particle field.
                </p>
                <div className="exp__showcase" style={{ marginTop: '1.5rem' }}>
                  {SHOWCASE.map((item) => (
                    <div key={item.title} className="exp__card">
                      <h4>{item.title}</h4>
                      <p>{item.body}</p>
                    </div>
                  ))}
                </div>
                <div className="exp__actions" style={{ marginTop: '1.75rem' }}>
                  <button
                    type="button"
                    className="exp__btn exp__btn--primary"
                    onClick={() => setPhase('fork')}
                  >
                    Choose another route
                  </button>
                </div>
              </div>
            ) : null}

            {phase === 'result' ? (
              <div className="exp__fade" style={{ maxWidth: 560, margin: '0 auto' }}>
                <div className="exp__panel">
                  <p className="exp__kicker">Your pioneer readout</p>
                  <h2 style={{ fontFamily: 'var(--exp-font-display)', fontSize: '1.75rem' }}>
                    {profile.title}
                  </h2>
                  <p style={{ color: 'var(--exp-purple-soft)', fontWeight: 600, marginTop: 0 }}>
                    {profile.tagline}
                  </p>
                  <p>{profile.body}</p>
                  <div className="exp__actions">
                    <button type="button" className="exp__btn exp__btn--primary" onClick={restart}>
                      Start again
                    </button>
                    <button
                      type="button"
                      className="exp__btn exp__btn--ghost"
                      onClick={() => setPhase('showcase')}
                    >
                      View showcase
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </main>
        ) : null}

        {!isPureHero ? (
        <footer className="exp__footer">
          Cinematic hero · light grey grade · original build
        </footer>
        ) : null}
      </div>

      {phase === 'acquaint' && !isPureHero ? (
        <>
          <div className="exp__progress-fixed">Progress 0%</div>
          <p className="exp__disclaimer">
            This experience leverages artificial intelligence to define your unique aura and deliver
            personalized content.
          </p>
          <div className="exp__dock">
            <div className="exp__dock-inner exp__dock-inner--cinema">
              <span className="exp__dock-corner exp__dock-corner--tl" aria-hidden />
              <span className="exp__dock-corner exp__dock-corner--tr" aria-hidden />
              <span className="exp__dock-corner exp__dock-corner--bl" aria-hidden />
              <span className="exp__dock-corner exp__dock-corner--br" aria-hidden />
              <input
                className="exp__dock-input"
                type="text"
                autoComplete="name"
                placeholder="Enter your full name"
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submitAcquaint()
                }}
              />
              <button type="button" className="exp__dock-go" onClick={submitAcquaint}>
                Press enter
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M9 10h8v4H9v3l-4-5 4-5v3z"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        </>
      ) : null}

      {phase === 'journey' && journeyProgressPct !== null && !isPureHero ? (
        <div className="exp__progress-fixed">Progress {journeyProgressPct}%</div>
      ) : null}
    </div>
  )
}
