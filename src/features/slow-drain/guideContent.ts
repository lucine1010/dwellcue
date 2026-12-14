export const slowDrainPath = '/explore/slow-sink-drain'
export const trapGuidePath = `${slowDrainPath}/p-trap`

type FollowUpQuestionId = 'check-again' | 'after-trap'
type SetupOutcomeId = 'setup-other' | 'setup-unsure' | 'setup-unconfirmed'
export type LessonId = 'surface' | 'observe' | 'trap'
export type OutcomeId = 'urgent' | 'cleaner' | 'uncertain' | 'multiple' | 'persisting' | 'improved' | 'trap-unsupported' | 'surface-slow' | 'deferred' | SetupOutcomeId

export type GuideScreen =
  | { kind: 'intro' }
  | { kind: 'trap-ready' }
  | { kind: 'question'; question: 'safety' }
  | { kind: 'question'; question: 'sink-details' }
  | { kind: 'question'; question: FollowUpQuestionId }
  | { kind: 'lesson'; lesson: 'surface' | 'observe' }
  | { kind: 'lesson'; lesson: 'trap'; setupConfirmed: true }
  | { kind: 'outcome'; outcome: 'urgent'; alsoUsedDrainCleaner?: true }
  | { kind: 'outcome'; outcome: Exclude<OutcomeId, 'urgent'> }
  | { kind: 'report'; outcome: OutcomeId }

export const plumbingSetups = [
  { id: 'plastic', label: 'Removable Plastic P-trap', description: 'A plastic U-bend you can reach, with a large screw-on nut at each end.' },
  { id: 'other', label: 'Other Plumbing Setup', description: 'Metal pipes, a bottle-shaped fitting, or joints without screw-on nuts.' },
  { id: 'unsure', label: 'Not Sure', description: 'The pipes are hidden, hard to see, or unfamiliar.' },
] as const

export type PlumbingSetup = (typeof plumbingSetups)[number]['id']

export function plumbingSetupNext(setup: PlumbingSetup, safetyConfirmed: boolean, rulesConfirmed: boolean): GuideScreen {
  if (setup === 'other') return { kind: 'outcome', outcome: 'setup-other' }
  if (setup === 'unsure') return { kind: 'outcome', outcome: 'setup-unsure' }
  if (safetyConfirmed && rulesConfirmed) return { kind: 'lesson', lesson: 'trap', setupConfirmed: true }
  return { kind: 'outcome', outcome: 'setup-unconfirmed' }
}

export const safetyOptions = [
  { id: 'urgent', label: 'Water is leaking, overflowing, or coming back up' },
  { id: 'cleaner', label: 'Someone has already used chemical drain cleaner' },
  { id: 'unsure', label: 'I’m not sure about safety' },
  { id: 'none', label: 'None of these. The water is only draining slowly.' },
] as const

export type SafetyChoice = (typeof safetyOptions)[number]['id']

export function toggleSafetyChoice(choices: readonly SafetyChoice[], choice: SafetyChoice): SafetyChoice[] {
  if (choices.includes(choice)) return choices.filter((selected) => selected !== choice)
  if (choice === 'none') return ['none']
  return [...choices.filter((selected) => selected !== 'none'), choice]
}

export function safetyNext(choices: readonly SafetyChoice[]): GuideScreen | undefined {
  if (choices.includes('urgent')) {
    return choices.includes('cleaner')
      ? { kind: 'outcome', outcome: 'urgent', alsoUsedDrainCleaner: true }
      : { kind: 'outcome', outcome: 'urgent' }
  }
  if (choices.includes('cleaner')) return { kind: 'outcome', outcome: 'cleaner' }
  if (choices.includes('unsure')) return { kind: 'outcome', outcome: 'uncertain' }
  if (choices.includes('none')) return { kind: 'question', question: 'sink-details' }
}

export const scopeOptions = [
  { id: 'single', label: 'Only this sink' },
  { id: 'multiple', label: 'More than one drain' },
  { id: 'unsure', label: 'I’m not sure' },
] as const

export const openingOptions = [
  { id: 'debris', label: 'Loose food scraps or hair', next: { kind: 'lesson', lesson: 'surface' } },
  { id: 'clear', label: 'The opening looks clear', next: { kind: 'trap-ready' } },
  { id: 'unsure', label: 'I can’t tell', next: { kind: 'lesson', lesson: 'observe' } },
] as const satisfies readonly { id: string; label: string; next: GuideScreen }[]

export type SinkDetails = {
  scope?: (typeof scopeOptions)[number]['id']
  opening?: (typeof openingOptions)[number]['id']
}

export function sinkDetailsNext({ scope, opening }: SinkDetails): GuideScreen | undefined {
  if (scope === 'multiple') return { kind: 'outcome', outcome: 'multiple' }
  if (scope === 'unsure') return { kind: 'lesson', lesson: 'observe' }
  if (scope === 'single') return openingOptions.find((option) => option.id === opening)?.next
}

type Question = {
  title: string
  description: string
  options: readonly { label: string; next: GuideScreen }[]
}

export const followUpQuestions: Record<FollowUpQuestionId, Question> = {
  'check-again': {
    title: 'Did clearing the opening help?',
    description: 'Choose what you actually observed.',
    options: [
      { label: 'It drains normally now', next: { kind: 'outcome', outcome: 'improved' } },
      { label: 'It still drains slowly', next: { kind: 'outcome', outcome: 'surface-slow' } },
      { label: 'I noticed a leak, overflow, or backup', next: { kind: 'outcome', outcome: 'urgent' } },
      { label: 'I haven’t tried the check yet', next: { kind: 'outcome', outcome: 'deferred' } },
    ],
  },
  'after-trap': {
    title: 'How did the trap check go?',
    description: 'Look at the drain speed and both reconnected joints.',
    options: [
      { label: 'Drains normally and both joints are dry', next: { kind: 'outcome', outcome: 'improved' } },
      { label: 'Still slow, with no leaks', next: { kind: 'outcome', outcome: 'persisting' } },
      { label: 'I saw drips, overflow, or backup', next: { kind: 'outcome', outcome: 'urgent' } },
      { label: 'The fitting wouldn’t come apart or reconnect', next: { kind: 'outcome', outcome: 'trap-unsupported' } },
      { label: 'I haven’t tried the check yet', next: { kind: 'outcome', outcome: 'deferred' } },
    ],
  },
}

const sources = {
  trap: {
    title: 'Oatey · P-trap removal, washers and leak checks',
    url: 'https://www.oatey.com/resources/project-guides/how-install-p-trap',
  },
  debris: {
    title: 'Toronto Water · What to keep out of drains',
    url: 'https://www.toronto.ca/services-payments/water-environment/water-sewer-related-permits-and-bylaws/sewers-by-law/what-not-to-flush-or-pour-down-the-drain/',
  },
  report: {
    title: 'City of Toronto · Reporting a maintenance issue',
    url: 'https://www.toronto.ca/community-people/housing-shelter/rental-housing-rights-information/housing-property-standards/apartment-building-standards/rentsafeto-for-tenants/rentsafeto-for-tenants-service-requests-complaints-investigations/',
  },
  backup: {
    title: 'Toronto Water · Blocked or backed-up drains',
    url: 'https://www.toronto.ca/services-payments/water-environment/your-water-pipes-meter/water-related-help-advice/blocked-or-backed-up-basement-drain/',
  },
  repairs: {
    title: 'CMHC · Maintenance and repairs',
    url: 'https://www.cmhc-schl.gc.ca/consumers/renting-a-home/i-am-renting/maintenance-repairs',
  },
}

type GuideSource = (typeof sources)[keyof typeof sources]
export type PreparationTool = 'bucket' | 'gloves' | 'towel' | 'soft-brush' | 'paper-towel'
export type LessonPreparation = {
  when: string
  safety: readonly string[]
  supplies?: { tools: readonly PreparationTool[]; where: string }
}

export type LessonStep = {
  startsAt: number
  chapter: string
  title: string
  summary: string
  detail: string
  safety?: string
}

type Lesson = {
  title: string
  preparation: LessonPreparation
  steps: readonly LessonStep[]
  source: GuideSource
}

export const lessons: Record<LessonId, Lesson> = {
  trap: {
    title: 'Remove and clean the P-trap',
    preparation: {
      when: 'One slow sink, a reachable plastic U-bend with two screw-on nuts, and building permission to remove it.',
      safety: [
        'Start with an empty basin and the tap off. Leave the sink unused until the trap is reconnected.',
        'Stop and call maintenance for leaks, overflow, backup, drain cleaner use, or nuts you can’t loosen by hand.',
      ],
      supplies: {
        tools: ['bucket', 'gloves', 'towel', 'soft-brush', 'paper-towel'],
        where: 'Check your cleaning cupboard for a bucket and an old towel. Look in the grocery store’s cleaning aisle for gloves and paper towels. A hardware store carries buckets and soft brushes.',
      },
    },
    steps: [
      {
        startsAt: 0,
        chapter: 'Prep',
        title: 'Set up the bucket',
        summary: 'Put on gloves and place the bucket under the U-bend.',
        detail: 'Spread an old towel under the bucket to catch splashes.',
      },
      {
        startsAt: 8,
        chapter: 'Loosen',
        title: 'Lower the trap',
        summary: 'Support the bend and loosen both nuts by hand.',
        detail: 'One nut is below the sink. The other is where the bend meets the pipe to the wall. Lower the bend over the bucket and note how the washers sit.',
        safety: 'Leave the wall connection in place.',
      },
      {
        startsAt: 18,
        chapter: 'Clean',
        title: 'Brush out debris',
        summary: 'Empty the bend into the bucket and use a soft brush.',
        detail: 'Clear the loose debris you can reach inside the bend. Put any solids in the bin.',
      },
      {
        startsAt: 29,
        chapter: 'Refit',
        title: 'Reconnect the trap',
        summary: 'Put the washers back, line up both ends, and tighten the nuts by hand.',
        detail: 'Match each washer’s original position. On the tapered washer shown, the narrow edge faces the fitting.',
        safety: 'Ask maintenance if a washer is damaged or a nut won’t thread easily.',
      },
      {
        startsAt: 42,
        chapter: 'Test',
        title: 'Check for leaks',
        summary: 'Once the trap is reconnected, run a small stream of cold water.',
        detail: 'Keep the bucket underneath. Hold a dry paper towel against each joint to check for drips.',
        safety: 'If either joint drips, turn off the tap, stop using the sink, and call maintenance.',
      },
    ],
    source: sources.trap,
  },
  surface: {
    title: 'Clear loose debris at the surface',
    preparation: {
      when: 'Loose food scraps or hair are sitting on top of this sink’s drain opening or strainer.',
      safety: [
        'Keep the tap off. If water is pooled, leaking or backing up, or drain cleaner was used, leave the drain alone and contact maintenance.',
      ],
      supplies: {
        tools: ['paper-towel'],
        where: 'Use a sheet of paper towel from your kitchen or the grocery store’s paper goods aisle.',
      },
    },
    steps: [
      {
        startsAt: 0,
        chapter: 'Wait',
        title: 'Let the basin empty',
        summary: 'Leave the tap off while the water drains.',
        detail: 'Wait until the drain opening is uncovered and any loose scraps are easy to see.',
      },
      {
        startsAt: 4.5,
        chapter: 'Lift scraps',
        title: 'Pick up loose scraps',
        summary: 'Use a paper towel to lift debris into the bin.',
        detail: 'Pick up the food or hair resting on top of the drain opening or strainer.',
        safety: 'Leave lodged debris and attached parts in place.',
      },
      {
        startsAt: 9.5,
        chapter: 'Watch',
        title: 'Watch the drain',
        summary: 'See whether water clears during normal use.',
        detail: 'The next time you use the sink, notice whether water pools after you turn off the tap.',
        safety: 'If water rises, backs up, or leaks, turn off the tap and stop using the sink.',
      },
    ],
    source: sources.debris,
  },
  observe: {
    title: 'Describe the slow drain',
    preparation: {
      when: 'You can’t see what’s slowing the drain, or you’re unsure which drains are affected.',
      safety: ['Use what you’ve already observed. Skip extra water tests.'],
    },
    steps: [
      {
        startsAt: 0,
        chapter: 'Where',
        title: 'Name the sink',
        summary: 'Write down which sink is slow.',
        detail: 'Use the room name, such as “bathroom sink.” Include any other drains you’ve already noticed are slow.',
      },
      {
        startsAt: 3,
        chapter: 'When',
        title: 'Note when it started',
        summary: 'Record when you first noticed the slow drain.',
        detail: 'An estimate such as “yesterday evening” is enough if you don’t know the exact time.',
      },
      {
        startsAt: 6,
        chapter: 'What',
        title: 'Describe the drainage',
        summary: 'Say what the water did after you turned off the tap.',
        detail: 'For example, note whether water stayed in the basin or drained slowly. If it keeps happening, send your notes to building maintenance.',
      },
    ],
    source: sources.report,
  },
}

type Outcome = {
  tone: 'warning' | 'guidance' | 'positive'
  label: string
  title: string
  reason: string
  next: readonly string[]
  report?: string
  source: GuideSource
}

const setupSafetyReminder = 'Use the building’s urgent contact for a leak, overflow, or water coming back up. Tell maintenance if drain cleaner was used.'

export const outcomes: Record<OutcomeId, Outcome> = {
  deferred: {
    tone: 'guidance',
    label: 'Paused',
    title: 'Pick this up when you’re ready',
    reason: 'You haven’t tested the sink yet. Save this result so you can come back to the guide.',
    next: ['Start a fresh check if the situation changes.'],
    source: sources.repairs,
  },
  'surface-slow': {
    tone: 'guidance',
    label: 'Still slow',
    title: 'Check the setup below the sink',
    reason: 'Clearing loose surface debris didn’t restore normal drainage. See whether the under-sink guide fits your setup.',
    next: ['Compare your setup with the illustrations. You can also report what happened to maintenance.'],
    report: 'Hi, the [kitchen/bathroom] sink has been slow since [when]. I cleared loose debris from the drain opening, but it still drains slowly. Could maintenance take a look?',
    source: sources.repairs,
  },
  'trap-unsupported': {
    tone: 'guidance',
    label: 'Next step',
    title: 'Ask maintenance to check the trap',
    reason: 'If the fittings don’t match the guide or won’t move by hand, ask maintenance to finish the check.',
    next: [
      'Leave the sink unused if anything is disconnected, loose, or leaking.',
      'Tell maintenance what you noticed and whether any parts have already been loosened.',
      'Use the building’s urgent contact if there’s a leak, overflow, or water coming back up.',
    ],
    report: 'Hi, the [kitchen/bathroom] sink has been slow since [when]. Could maintenance check the drain and the trap under the sink? The current condition of the fittings is [what you noticed].',
    source: sources.report,
  },
  'setup-other': {
    tone: 'guidance',
    label: 'Next step',
    title: 'Ask maintenance to check your plumbing setup',
    reason: 'The under-sink tutorial applies to a removable plastic U-bend with two screw-on nuts.',
    next: [
      'Leave the fittings in place. Tell maintenance which sink is slow and what type of pipes or fitting you can see.',
      setupSafetyReminder,
    ],
    report: 'Hi, the [kitchen/bathroom] sink has been slow since [when]. The plumbing underneath looks like [what I can see]. Could maintenance check which repair is suitable?',
    source: sources.report,
  },
  'setup-unsure': {
    tone: 'guidance',
    label: 'Next step',
    title: 'Ask maintenance to identify the setup',
    reason: 'Maintenance can help identify the pipes and decide what to do about the slow drain.',
    next: [
      'Leave the fittings in place. If you can see them without touching or moving anything, describe them or share a photo with maintenance.',
      'Tell maintenance which sink is slow and when you first noticed it.',
      setupSafetyReminder,
    ],
    report: 'Hi, the [kitchen/bathroom] sink has been slow since [when]. I’m unsure about the setup below it and have left the fittings in place. Could maintenance identify it and check the drain?',
    source: sources.report,
  },
  'setup-unconfirmed': {
    tone: 'guidance',
    label: 'Pause here',
    title: 'Confirm with maintenance before removing the trap',
    reason: 'A matching trap still needs safe conditions and permission from your building.',
    next: [
      'Leave the fittings in place. Tell maintenance what you noticed and ask them to confirm whether you can remove the trap.',
      setupSafetyReminder,
    ],
    report: 'Hi, the [kitchen/bathroom] sink has been slow since [when]. I think it has a removable plastic trap. Could maintenance check the issue and confirm what I’m allowed to do?',
    source: sources.report,
  },
  urgent: {
    tone: 'warning',
    label: 'Stop the check',
    title: 'Contact building maintenance now',
    reason: 'A leak, overflow, or backup needs prompt attention.',
    next: [
      'Turn off the tap if you can do so safely. Stop using the sink.',
      'Use your building’s urgent maintenance contact. Describe what happened and where.',
    ],
    source: sources.backup,
  },
  cleaner: {
    tone: 'warning',
    label: 'Stop the check',
    title: 'Leave the drain alone and ask for help',
    reason: 'Drain cleaner may still be in the basin or pipes.',
    next: [
      'Leave the sink unused. Avoid adding other products or touching any liquid around the drain.',
      'Contact your landlord or building maintenance. Tell them which product was used and when, if you know.',
    ],
    source: sources.repairs,
  },
  uncertain: {
    tone: 'warning',
    label: 'Pause here',
    title: 'Get help checking the warning signs',
    reason: 'You’re unsure whether one of the warning signs applies.',
    next: [
      'Leave the tap off and skip the surface check.',
      'Tell maintenance what you noticed. Use their urgent contact if you see a leak, overflow, or backup.',
    ],
    source: sources.repairs,
  },
  multiple: {
    tone: 'guidance',
    label: 'Report the issue',
    title: 'Tell maintenance about all affected drains',
    reason: 'Several slow drains may share a plumbing issue.',
    next: [
      'Make a list of the drains that are slow and when you first noticed them.',
      'Contact your landlord or building maintenance. Use their urgent contact if water starts leaking, overflowing, or coming back up.',
    ],
    report: 'Hi, I noticed slow drainage in [list the affected sinks, tubs, or showers] starting [when]. Could maintenance check the drains?',
    source: sources.backup,
  },
  persisting: {
    tone: 'guidance',
    label: 'Next step',
    title: 'Report a drain that’s still slow',
    reason: 'Use what you already noticed to make a maintenance request.',
    next: [
      'Include which sink is affected, when the issue began, and anything you observed or tried.',
      'Send the request through your building’s usual maintenance channel.',
    ],
    report: 'Hi, the [kitchen/bathroom] sink has been draining slowly since [when]. I noticed [what the water does after the tap is off]. I’ve tried [what you checked, if anything]. Could maintenance take a look?',
    source: sources.report,
  },
  improved: {
    tone: 'positive',
    label: 'Next step',
    title: 'Keep an eye on this sink',
    reason: 'The water is clearing normally again.',
    next: [
      'Keep loose food scraps and hair out of the drain during normal use.',
      'If slow drainage returns, note when it started and report it to building maintenance. Use their urgent contact for leaks, overflow, or backup.',
    ],
    source: sources.debris,
  },
}
