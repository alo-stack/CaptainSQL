import { supabase } from './supabaseClient'
import { scenario1Definition } from './scenarios/scenario1'

const SCHEMA_IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_$]*$/

function normalizeSchemaName(schemaValue) {
  const raw = String(schemaValue ?? '').trim()
  if (!raw) return 'public'

  const withoutWrappingQuotes = raw.replace(/^[`'\"]+|[`'\"]+$/g, '').trim()

  // Recover from malformed values like "scenario1}" or "{schema: scenario1}".
  if (/scenario\s*1|scenario1/i.test(withoutWrappingQuotes)) {
    return scenario1Definition.schema
  }

  if (SCHEMA_IDENTIFIER.test(withoutWrappingQuotes)) {
    return withoutWrappingQuotes
  }

  const identifierMatches = withoutWrappingQuotes.match(/[A-Za-z_][A-Za-z0-9_$]*/g) ?? []
  const firstValid = identifierMatches.find((token) => SCHEMA_IDENTIFIER.test(token))

  return firstValid ?? 'public'
}

function stripAnswerSql(text) {
  if (!text) return ''

  const withoutCodeBlocks = String(text).replace(/```[\s\S]*?```/g, '').trim()
  const sqlStart = withoutCodeBlocks.search(/\b(SELECT|WITH|INSERT|UPDATE|DELETE)\b/i)
  if (sqlStart === -1) {
    return withoutCodeBlocks
  }

  return withoutCodeBlocks.slice(0, sqlStart).trim()
}

function isMissingTableError(error) {
  const code = String(error?.code ?? '').toUpperCase()
  const message = String(error?.message ?? '').toLowerCase()
  const details = String(error?.details ?? '').toLowerCase()
  const hint = String(error?.hint ?? '').toLowerCase()
  const payloadText = (() => {
    try {
      return JSON.stringify(error ?? {}).toLowerCase()
    } catch {
      return ''
    }
  })()

  return (
    code === '42P01' ||
    code === 'PGRST204' ||
    code === 'PGRST205' ||
    message.includes('could not find the table') ||
    details.includes('could not find the table') ||
    hint.includes('could not find the table') ||
    payloadText.includes('could not find the table') ||
    payloadText.includes('schema cache') ||
    (message.includes('relation') && message.includes('does not exist'))
  )
}

function isInvalidSchemaError(error) {
  const message = String(error?.message ?? '').toLowerCase()
  const details = String(error?.details ?? '').toLowerCase()
  return message.includes('invalid schema') || details.includes('invalid schema')
}

function isPermissionDeniedError(error) {
  const code = String(error?.code ?? '').toUpperCase()
  const message = String(error?.message ?? '').toLowerCase()
  const details = String(error?.details ?? '').toLowerCase()

  return (
    code === '42501' ||
    message.includes('permission denied') ||
    details.includes('permission denied')
  )
}

function normalizeCaseData(row) {
  if (!row) {
    return {
      title: '',
      currentCaseName: '',
      narrative: '',
      objective: '',
      totalSteps: 1,
    }
  }

  return {
    title: row.title ?? '',
    currentCaseName: row.current_case_name ?? row.title ?? '',
    narrative: row.narrative ?? '',
    objective: stripAnswerSql(row.objective ?? ''),
    totalSteps: row.total_steps ?? 1,
  }
}

function parseScenarioId(value) {
  const text = String(value ?? '').trim()
  if (!text) return null

  const directNumber = Number(text)
  if (Number.isInteger(directNumber) && directNumber > 0) {
    return directNumber
  }

  const match = text.match(/(\d+)/)
  if (!match) return null

  const parsed = Number(match[1])
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

function normalizeTableName(tableName) {
  const raw = String(tableName ?? '').trim()
  return /^[A-Za-z_][A-Za-z0-9_]*$/.test(raw) ? raw : ''
}

export async function loadTablePreviewFromSupabase(tableName, scenarioId = scenario1Definition.scenarioId) {
  const normalizedTableName = normalizeTableName(tableName)
  const normalizedScenarioId = parseScenarioId(scenarioId)

  if (!normalizedTableName) {
    return {
      data: { columns: [], rows: [] },
      error: 'Invalid table name.',
    }
  }

  const db = supabase.schema('public')
  let query = db.from(normalizedTableName).select('*').limit(5)

  if (normalizedScenarioId) {
    query = query.eq('scenario_id', normalizedScenarioId)
  }

  const { data, error } = await query

  if (error) {
    return {
      data: { columns: [], rows: [] },
      error: error.message || 'Unable to load table preview.',
    }
  }

  const rows = Array.isArray(data) ? data : []
  const columns = rows.length > 0 ? Object.keys(rows[0]) : []

  return {
    data: { columns, rows },
    error: null,
  }
}

async function loadLiveScenarioTableNames() {
  const { data, error } = await supabase
    .schema('information_schema')
    .from('columns')
    .select('table_name')
    .eq('table_schema', 'public')
    .eq('column_name', 'scenario_id')

  if (error) {
    return { tables: [], error }
  }

  const tables = [...new Set((data ?? []).map((row) => row.table_name).filter(Boolean))].sort((left, right) =>
    left.localeCompare(right),
  )

  return { tables, error: null }
}

async function loadLiveScenarioCards() {
  const { data, error } = await supabase
    .schema('public')
    .from('scenarios')
    .select('*')
    .order('scenario_id', { ascending: true })

  if (error) {
    return { cards: [], error }
  }

  return {
    cards: (data ?? []).map((row) => ({
      id: row.scenario_id ?? row.id ?? row.scenario_key ?? row.title,
      title: row.title ?? row.scenario_name ?? '',
      difficulty: row.difficulty ?? row.level ?? '',
      status: row.status ?? '',
      scenario_id: row.scenario_id ?? row.id ?? null,
    })),
    error: null,
  }
}

export function resolveSchemaForScenario(scenario) {
  if (!scenario) return 'public'

  if (scenario.schema_name) {
    return normalizeSchemaName(scenario.schema_name)
  }

  const idText = String(scenario.id ?? '')
  const idMatch = idText.match(/(\d+)/)
  if (idMatch) {
    return normalizeSchemaName(`scenario${idMatch[1]}`)
  }

  const titleText = String(scenario.title ?? '').toLowerCase()
  const titleMatch = titleText.match(/scenario\s*(\d+)/)
  if (titleMatch) {
    return normalizeSchemaName(`scenario${titleMatch[1]}`)
  }

  return 'public'
}

export function resolveScenarioIdForScenario(scenario) {
  if (!scenario) return null

  const fromScenarioId = parseScenarioId(scenario.scenario_id)
  if (fromScenarioId) return fromScenarioId

  const fromId = parseScenarioId(scenario.id)
  if (fromId) return fromId

  const fromSchema = parseScenarioId(scenario.schema_name)
  if (fromSchema) return fromSchema

  return parseScenarioId(scenario.title)
}

export async function loadAppDataFromSupabase(schema = 'public', scenarioId = null) {
  const normalizedSchema = normalizeSchemaName(schema)
  const normalizedScenarioId = parseScenarioId(scenarioId)
  const isScenario1 =
    normalizedSchema === scenario1Definition.schema ||
    normalizedScenarioId === scenario1Definition.scenarioId

  // Scenario data tables now live in public, but must still be scoped to scenario_id.
  const db = supabase.schema(isScenario1 ? 'public' : normalizedSchema)
  const scenarioScopeId = isScenario1 ? scenario1Definition.scenarioId : normalizedScenarioId

  if (isScenario1) {
    const [scenarioCardsRes, tableNamesRes, scenarioProfileRes] = await Promise.all([
      loadLiveScenarioCards(),
      loadLiveScenarioTableNames(),
      db
        .from('scenarios')
        .select('scenario_id,title,description,difficulty,is_active')
        .eq('scenario_id', scenarioScopeId)
        .limit(1)
        .maybeSingle(),
    ])

    const profileError = scenarioProfileRes.error
    const tablesError = tableNamesRes.error
    const cardsError = scenarioCardsRes.error
    const tableCount = tableNamesRes.tables.length
    const recoverableErrors = [profileError, tablesError, cardsError].filter(Boolean).every((error) => {
      return isMissingTableError(error) || isInvalidSchemaError(error) || isPermissionDeniedError(error)
    })

    const caseData = scenarioProfileRes.data
      ? {
          title: scenarioProfileRes.data.title ?? '',
          currentCaseName: scenarioProfileRes.data.title ?? '',
          narrative: scenarioProfileRes.data.description ?? '',
          objective: '',
          totalSteps: 0,
        }
      : { title: '', currentCaseName: '', narrative: '', objective: '', totalSteps: 0 }

    return {
      data: {
        caseData,
        objectives: [],
        tables: tableNamesRes.tables,
        clues: [],
        hints: [],
        caseCards: scenarioCardsRes.cards,
        leaderboardPlayers: [],
        resultColumns: [],
        resultRows: [],
      },
      error: recoverableErrors
        ? tableCount > 0
          ? null
          : 'No public tables with a scenario_id column were returned from Supabase.'
        : `${(profileError || tablesError || cardsError).message} (schema: public)`,
    }
  }

  let activeScenarioQuery = db
    .from('active_scenario')
    .select('title,current_case_name,narrative,objective,total_steps,sample_query')
    .limit(1)

  let scenarioCardsQuery = db
    .from('scenario_cards')
    .select('id,title,difficulty,status,schema_name,scenario_id')
    .order('id', { ascending: true })

  let scenarioProfileQuery = db
    .from('scenarios')
    .select('scenario_id,scenario_name,difficulty')
    .limit(1)

  if (scenarioScopeId) {
    activeScenarioQuery = activeScenarioQuery.eq('scenario_id', scenarioScopeId)
    scenarioCardsQuery = scenarioCardsQuery.eq('scenario_id', scenarioScopeId)
    scenarioProfileQuery = scenarioProfileQuery.eq('scenario_id', scenarioScopeId)
  }

  const [
    activeScenarioRes,
    scenarioCardsRes,
    scenarioProfileRes,
    leaderboardRes,
    tablesRes,
    cluesRes,
    hintsRes,
    resultsRes,
  ] = await Promise.all([
    activeScenarioQuery.maybeSingle(),
    scenarioCardsQuery,
    scenarioProfileQuery.maybeSingle(),
    db
      .from('leaderboard_players')
      .select('rank,name,score,time')
      .order('rank', { ascending: true }),
    db
      .from('scenario_tables')
      .select('label')
      .order('id', { ascending: true }),
    db
      .from('scenario_clues')
      .select('label')
      .order('id', { ascending: true }),
    db
      .from('scenario_hints')
      .select('id,text,locked')
      .order('id', { ascending: true }),
    db
      .from('scenario_results')
      .select('result_columns,result_rows')
      .limit(1)
      .maybeSingle(),
  ])

  const errors = [
    activeScenarioRes.error,
    scenarioCardsRes.error,
    scenarioProfileRes.error,
    leaderboardRes.error,
    tablesRes.error,
    cluesRes.error,
    hintsRes.error,
    resultsRes.error,
  ].filter(Boolean)

  const blockingErrors = errors.filter((error) => {
    if (isMissingTableError(error)) return false
    if (isScenario1 && isInvalidSchemaError(error)) return false
    return true
  })

  const caseData = normalizeCaseData(activeScenarioRes.data)
  const caseCards = scenarioCardsRes.error ? [] : scenarioCardsRes.data ?? []

  const tableLabels = (tablesRes.error ? [] : tablesRes.data ?? []).map((row) => row.label).filter(Boolean)
  const scenarioTables = tableLabels

  return {
    data: {
      caseData,
      objectives: [],
      tables: scenarioTables,
      clues: (cluesRes.error ? [] : cluesRes.data ?? []).map((row) => row.label).filter(Boolean),
      hints: (hintsRes.error ? [] : hintsRes.data ?? []).map((row) => ({
        id: row.id,
        text: stripAnswerSql(row.text),
        locked: Boolean(row.locked),
      })),
      caseCards,
      leaderboardPlayers: leaderboardRes.error ? [] : leaderboardRes.data ?? [],
      resultColumns: resultsRes.error ? [] : resultsRes.data?.result_columns ?? [],
      resultRows: resultsRes.error ? [] : resultsRes.data?.result_rows ?? [],
    },
    error:
      blockingErrors.length > 0
        ? `${blockingErrors[0].message} (schema: ${normalizedSchema})`
        : null,
  }
}
