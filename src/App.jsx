import { useEffect, useMemo, useState } from 'react'
import { Medal, NotebookPen, Trophy } from 'lucide-react'
import MainMenu from './components/MainMenu'
import Modal from './components/Modal'
import ResultsTable from './components/ResultsTable'
import {
  CaseSelectionGrid,
  CaseSummary,
  LeaderboardPanel,
} from './components/OptionalViews'
import SidebarPanel from './components/SidebarPanel'
import SqlWorkspace from './components/SqlWorkspace'
import TopNav from './components/TopNav'
import {
  loadAppDataFromSupabase,
  loadTablePreviewFromSupabase,
  resolveScenarioIdForScenario,
  resolveSchemaForScenario,
} from './lib/supabaseData'
import { scenario1Definition } from './lib/scenarios/scenario1'

function App() {
  const [query, setQuery] = useState('')
  const [currentView, setCurrentView] = useState('menu')
  const [hasStarted, setHasStarted] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [score, setScore] = useState(0)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [openModal, setOpenModal] = useState('')
  const [feedback, setFeedback] = useState({
    type: 'info',
    message: 'Welcome! Start writing your SQL queries.',
  })
  const [isLoadingData, setIsLoadingData] = useState(true)

  const [tables, setTables] = useState([])
  const [clues, setClues] = useState([])
  const [hints, setHints] = useState([])
  const [newlyUnlocked, setNewlyUnlocked] = useState('')
  const [caseData, setCaseData] = useState({ title: '', narrative: '', objective: '', totalSteps: 0, currentCaseName: '' })
  const [resultColumns, setResultColumns] = useState([])
  const [resultRows, setResultRows] = useState([])
  const [caseCards, setCaseCards] = useState([])
  const [leaderboardPlayers, setLeaderboardPlayers] = useState([])
  const [objectives, setObjectives] = useState([])
  const [selectedCaseId, setSelectedCaseId] = useState(scenario1Definition.scenarioId)
  const [selectedSchema, setSelectedSchema] = useState(scenario1Definition.schema)
  const [selectedScenarioId, setSelectedScenarioId] = useState(scenario1Definition.scenarioId)
  const [tablePreview, setTablePreview] = useState({
    isOpen: false,
    isLoading: false,
    tableName: '',
    columns: [],
    rows: [],
    error: '',
  })

  useEffect(() => {
    let isMounted = true

    const hydrateFromSupabase = async () => {
      setIsLoadingData(true)
      const { data, error } = await loadAppDataFromSupabase(selectedSchema, selectedScenarioId)

      if (!isMounted) return

      if (data) {
        setCaseData(data.caseData)
        setTables(data.tables)
        setClues(data.clues)
        setHints(data.hints)
        setCaseCards(data.caseCards)
        setLeaderboardPlayers(data.leaderboardPlayers)
        setResultRows(data.resultRows)
        setResultColumns(data.resultColumns)
        setObjectives(data.objectives?.length ? data.objectives : [data.caseData.objective].filter(Boolean))
        setQuery('')
        setCurrentStep(1)
        setScore(0)
        setElapsedSeconds(0)
      }

      setFeedback(
        error
          ? {
              type: 'error',
              message: `Supabase data partially unavailable: ${error}.`,
            }
          : {
              type: 'info',
              message: `Supabase connected. Loaded from schema: ${selectedSchema}.`,
            },
      )
      setIsLoadingData(false)
    }

    hydrateFromSupabase()

    return () => {
      isMounted = false
    }
  }, [selectedSchema, selectedScenarioId])

  const handleSelectCase = (scenario) => {
    if (!scenario) return

    const nextSchema = resolveSchemaForScenario(scenario)
    const nextScenarioId = resolveScenarioIdForScenario(scenario)
    setSelectedCaseId(scenario.id ?? null)
    setSelectedSchema(nextSchema)
    setSelectedScenarioId(nextScenarioId)
    setHasStarted(true)
    setCurrentView('workspace')
    setOpenModal('')
  }

  const handlePreviewTable = async (tableItem) => {
    const tableName = String(tableItem?.id ?? tableItem?.label ?? '').trim()
    if (!tableName) return

    setTablePreview({
      isOpen: true,
      isLoading: true,
      tableName,
      columns: [],
      rows: [],
      error: '',
    })

    const { data, error } = await loadTablePreviewFromSupabase(tableName, selectedScenarioId)

    setTablePreview({
      isOpen: true,
      isLoading: false,
      tableName,
      columns: data?.columns ?? [],
      rows: data?.rows ?? [],
      error: error || '',
    })
  }

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1)
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [])

  useEffect(() => {
    if (!newlyUnlocked) return
    const timeoutId = window.setTimeout(() => setNewlyUnlocked(''), 1400)
    return () => window.clearTimeout(timeoutId)
  }, [newlyUnlocked])

  const elapsed = useMemo(() => {
    const mins = Math.floor(elapsedSeconds / 60)
      .toString()
      .padStart(2, '0')
    const secs = (elapsedSeconds % 60).toString().padStart(2, '0')
    return `${mins}:${secs}`
  }, [elapsedSeconds])

  const runQuery = () => {
    if (isRunning) return

    if (!query.trim()) {
      setFeedback({
        type: 'error',
        message: 'The city stays silent until you write a query. Start with a SELECT statement and press Run Query.',
      })
      return
    }

    if (/\bscenario_id\b/i.test(query)) {
      setFeedback({
        type: 'error',
        message: 'scenario_id is applied automatically based on your selected case. Remove it and focus on SQL logic.',
      })
      return
    }

    setIsRunning(true)

    window.setTimeout(() => {
      setScore((prev) => prev + 25)
      setFeedback({
        type: 'success',
        message: 'Evidence updated. Keep pushing this lead.',
      })
      setIsRunning(false)
    }, 1200)
  }

  const handleLoadStarter = () => {
    const currentObjective = objectives[currentStep - 1] || caseData.objective || 'Start by exploring the data.'
    const starterQuery =
      currentStep === 1
        ? '-- Mission warm-up\nSELECT *\nFROM cases\nORDER BY case_id ASC;'
        : `-- ${currentObjective}\nSELECT\n  *\nFROM\n  victims\nWHERE\n  -- add your conditions here\n  1 = 1;`

    setQuery(starterQuery)
    setFeedback({
      type: 'info',
      message: 'Starter SQL loaded. Tailor the filters to match your objective.',
    })
  }

  const handleAppendNoirNote = () => {
    const note = '-- Detective note: motive hides in repetition. Track what repeats, then ask why.'
    setQuery((prev) => (prev.trim() ? `${prev}\n\n${note}` : note))
    setFeedback({
      type: 'info',
      message: 'Detective note added to your editor. Use comments to map your thought process.',
    })
  }

  const handleAdvanceObjective = () => {
    const maxSteps = Math.max(1, caseData.totalSteps || objectives.length || 1)
    setCurrentStep((prev) => {
      if (prev >= maxSteps) {
        setFeedback({
          type: 'success',
          message: 'Final objective reached. Open End Summary when you are ready to close the case.',
        })
        return prev
      }

      const nextStep = prev + 1
      setFeedback({
        type: 'info',
        message: `Objective advanced to step ${nextStep}. New lead unlocked.`,
      })
      return nextStep
    })
  }

  if (currentView === 'menu') {
    return (
      <>
        <MainMenu
          hasStarted={hasStarted}
          onStartSolving={() => setHasStarted(true)}
          onEnterWorkspace={() => setCurrentView('workspace')}
          onOpenLeaderboard={() => setOpenModal('leaderboard')}
          cases={caseCards}
          onSelectCase={handleSelectCase}
          selectedCaseId={selectedCaseId}
        />

        <Modal
          isOpen={openModal === 'leaderboard'}
          title="Top Investigators"
          onClose={() => setOpenModal('')}
        >
          <LeaderboardPanel players={leaderboardPlayers} />
        </Modal>
      </>
    )
  }

  return (
    <div className="min-h-screen text-slate-100">
      <TopNav caseName={caseData.currentCaseName || 'Case'} score={score} elapsed={elapsed} />

      <main className="mx-auto flex w-full max-w-[1500px] flex-col gap-4 px-4 py-4 md:px-6 md:py-6">
        <section className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-800/90 bg-slate-900/40 p-2">
          <button
            type="button"
            onClick={() => setCurrentView('menu')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold tracking-wide text-slate-200 transition hover:border-cyan-400"
          >
            Main Menu
          </button>
          <button
            type="button"
            onClick={() => setOpenModal('leaderboard')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold tracking-wide text-slate-200 transition hover:border-cyan-400"
          >
            <Trophy size={15} className="text-cyan-300" />
            Leaderboard
          </button>
          <button
            type="button"
            onClick={() => setOpenModal('cases')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold tracking-wide text-slate-200 transition hover:border-cyan-400"
          >
            <NotebookPen size={15} className="text-cyan-300" />
            Select Case
          </button>
          <button
            type="button"
            onClick={() => setOpenModal('summary')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold tracking-wide text-slate-200 transition hover:border-cyan-400"
          >
            <Medal size={15} className="text-cyan-300" />
            End Summary
          </button>
        </section>

        <section className="grid gap-4 lg:grid-cols-[minmax(330px,420px)_1fr]">
          <div className="motion-slice-left">
            <SidebarPanel
              caseTitle={caseData.title}
              narrative={caseData.narrative}
              objective={objectives[currentStep - 1] || ''}
              objectives={objectives}
              step={currentStep}
              totalSteps={caseData.totalSteps}
              tables={tables}
              clues={clues}
              hints={hints}
              newlyUnlocked={newlyUnlocked}
              onLoadStarter={handleLoadStarter}
              onAppendNoirNote={handleAppendNoirNote}
              onAdvanceObjective={handleAdvanceObjective}
              onPreviewTable={handlePreviewTable}
            />
          </div>
          <div className="motion-slice-right">
            <SqlWorkspace
              query={query}
              onQueryChange={setQuery}
              onRun={runQuery}
              isRunning={isRunning || isLoadingData}
              resultColumns={resultColumns}
              resultRows={resultRows}
              feedback={feedback}
            />
          </div>
        </section>
      </main>

      <Modal
        isOpen={openModal === 'leaderboard'}
        title="Top Investigators"
        onClose={() => setOpenModal('')}
      >
        <LeaderboardPanel players={leaderboardPlayers} />
      </Modal>

      <Modal
        isOpen={openModal === 'cases'}
        title="Case Selection"
        onClose={() => setOpenModal('')}
      >
        <CaseSelectionGrid
          cases={caseCards}
          onSelectCase={handleSelectCase}
          selectedCaseId={selectedCaseId}
        />
      </Modal>

      <Modal
        isOpen={openModal === 'summary'}
        title="Case Summary"
        onClose={() => setOpenModal('')}
      >
        <CaseSummary score={score} elapsed={elapsed} />
      </Modal>

      <Modal
        isOpen={tablePreview.isOpen}
        title={tablePreview.tableName ? `Preview: ${tablePreview.tableName}` : 'Table Preview'}
        onClose={() => setTablePreview((prev) => ({ ...prev, isOpen: false }))}
      >
        {tablePreview.isLoading ? (
          <p className="text-sm text-slate-300">Loading first 5 rows...</p>
        ) : tablePreview.error ? (
          <p className="text-sm text-rose-200">{tablePreview.error}</p>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-slate-300">Showing the first 5 rows from the selected public table for the current scenario.</p>
            <ResultsTable columns={tablePreview.columns} rows={tablePreview.rows} />
          </div>
        )}
      </Modal>
    </div>
  )
}

export default App
