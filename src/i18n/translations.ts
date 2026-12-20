import { ARTIFACT_HASHES, AUTHOR, c, type Locale, REPOS } from '../data/evidence';

export interface ObservatoryCopy {
  readonly meta: {
    readonly documentTitle: string;
    readonly orgSubtitle: string;
  };
  readonly nav: {
    readonly experiments: string;
    readonly proofs: string;
    readonly monograph: string;
    readonly provenance: string;
    readonly lightTheme: string;
    readonly darkTheme: string;
    readonly langSwitchLabel: string;
    readonly installAppLabel: string;
  };
  readonly hero: {
    readonly eyebrow: string;
    readonly title: string;
    readonly lead: string;
    readonly creedTitle: string;
    readonly creedBody: string;
    readonly readPaperCta: string;
    readonly exploreLabsCta: string;
    readonly inspectProofsCta: string;
    readonly metrics: readonly {
      readonly value: string;
      readonly label: string;
      readonly detail: string;
      readonly repoUrl: string;
    }[];
  };
  readonly exp1: {
    readonly stepBadge: string;
    readonly title: string;
    readonly subtitle: string;
    readonly proseP1: string;
    readonly proseP2: string;
    readonly proseBenchmark: string;
    readonly releaseBtn: string;
    readonly pauseBtn: string;
    readonly reverseBtn: string;
    readonly butterflyBtn: string;
    readonly butterflyDoneBtn: string;
    readonly resetBtn: string;
    readonly directionForward: string;
    readonly directionBackward: string;
    readonly leftChamberLabel: string;
    readonly vacuumChamberLabel: string;
    readonly statStep: string;
    readonly statConserved: string;
    readonly statVacuum: string;
    readonly statEntropy: string;
    readonly statDivergence: string;
    readonly entropyChartTitle: string;
    readonly landauerNote: string;
  };
  readonly exp2: {
    readonly stepBadge: string;
    readonly title: string;
    readonly subtitle: string;
    readonly proseP1: string;
    readonly proseP2: string;
    readonly proseBenchmark: string;
    readonly canvasHint: string;
    readonly naivePanelTitle: string;
    readonly naivePanelSub: string;
    readonly shiftedPanelTitle: string;
    readonly shiftedPanelSub: string;
    readonly ampWhisperLabel: string;
    readonly ampThresholdLabel: string;
    readonly ampClapLabel: string;
    readonly dropCenterBtn: string;
    readonly resetFieldBtn: string;
    readonly statAmbient: string;
    readonly statNaiveLoss: string;
    readonly statShiftedErr: string;
    readonly statBitsErased: string;
    readonly statLandauerHeat: string;
  };
  readonly exp3: {
    readonly stepBadge: string;
    readonly title: string;
    readonly subtitle: string;
    readonly proseP1: string;
    readonly proseP2: string;
    readonly proseBenchmark: string;
    readonly thicknessSliderLabel: string;
    readonly mouldTempSliderLabel: string;
    readonly gateSurrogateBadge: string;
    readonly gateFallbackBadge: string;
    readonly chartTitle: string;
    readonly trainingBoxLabel: string;
    readonly legendExact: string;
    readonly legendNaive: string;
    readonly legendPi: string;
    readonly statExactTime: string;
    readonly statNaiveTime: string;
    readonly statPiTime: string;
    readonly statCertifiedOut: string;
    readonly rrefToggleShow: string;
    readonly rrefToggleHide: string;
    readonly rrefCaption: string;
  };
  readonly exp4: {
    readonly stepBadge: string;
    readonly title: string;
    readonly subtitle: string;
    readonly proseP1: string;
    readonly proseP2: string;
    readonly proseBenchmark: string;
    readonly opticsHeading: string;
    readonly bit64Btn: string;
    readonly bit8Btn: string;
    readonly bit4Btn: string;
    readonly bit2Btn: string;
    readonly planetToggleLabel: string;
    readonly pupilMapLabel: string;
    readonly focalPsfLabel: string;
    readonly statDarkContrast: string;
    readonly statRmsPhase: string;
    readonly statPlanetSnr: string;
    readonly powerHeading: string;
    readonly sampleSliderLabel: string;
    readonly presetN30: string;
    readonly presetN200: string;
    readonly presetN668: string;
    readonly presetN1034: string;
    readonly presetZeroLoss: string;
    readonly verdictShip: string;
    readonly verdictHold: string;
    readonly verdictCannotTell: string;
    readonly statPower: string;
    readonly statTangoCi: string;
    readonly statCounts: string;
    readonly powerCurveCaption: string;
  };
  readonly theorems: {
    readonly eyebrow: string;
    readonly title: string;
    readonly lead: string;
    readonly allModulesBtn: string;
    readonly expandLabel: string;
    readonly collapseLabel: string;
    readonly constructiveBadge: string;
    readonly jumpToLab: string;
    readonly viewInRepo: string;
  };
  readonly monograph: {
    readonly eyebrow: string;
    readonly title: string;
    readonly subtitle: string;
    readonly body: string;
    readonly openPdfBtn: string;
    readonly viewTexSourceNote: string;
    readonly chapters: readonly {
      readonly num: string;
      readonly title: string;
      readonly summary: string;
    }[];
  };
  readonly footer: {
    readonly provenanceTitle: string;
    readonly provenanceIntro: string;
    readonly authorLine: string;
    readonly licenseNote: string;
    readonly artifacts: readonly {
      readonly name: string;
      readonly hardware: string;
      readonly sha256: string;
      readonly jsonUrl: string;
      readonly repoUrl: string;
    }[];
  };
}

function buildCopy(locale: Locale): ObservatoryCopy {
  if (locale === 'en') {
    return {
      meta: {
        documentTitle:
          'Scientia Finita: Constructive Physics, Machine-Checked Proofs, and Honest Computation | Zuhal Karadavut',
        orgSubtitle: 'Constructive Physics Observatory',
      },
      nav: {
        experiments: 'Experiments',
        proofs: 'Lean 4 Proofs',
        monograph: 'Monograph',
        provenance: 'Provenance',
        lightTheme: 'Paper',
        darkTheme: 'Observatory',
        langSwitchLabel: 'Switch language',
        installAppLabel: 'Install offline app',
      },
      hero: {
        eyebrow: `${AUTHOR.organization} · By ${AUTHOR.name}`,
        title: 'Honest Computation Without Synthetic Infinities',
        lead:
          'Every real laboratory instrument, silicon register, and benchmark dataset is finite. When equations pretend to have infinite decimal places or infinite test samples, software quietly loses energy, erases small signals, and mistakes statistical luck for truth. Here you can touch four physical systems directly in your browser and inspect every proof behind them.',
        creedTitle: 'No Number Without Proof',
        creedBody: `Every empirical figure on this page and in the companion monograph is bound to a SHA-256 hardware artifact or a constructive Lean ${c('leanVersion', 'en')} theorem (${c('leanTheoremCount', 'en')} theorems across ${c('leanModuleCount', 'en')} modules, ${c('leanSorryCount', 'en')} sorry placeholders, and ${c('leanChoiceCount', 'en')} Classical.choice axioms).`,
        readPaperCta: 'Read 8-Page Monograph (PDF)',
        exploreLabsCta: 'Start at Experiment 1',
        inspectProofsCta: 'Inspect Lean 4 Theorems',
        metrics: [
          {
            value: `${c('leanTheoremCount', 'en')} Theorems`,
            label: `Lean ${c('leanVersion', 'en')} Kernel Verified`,
            detail: `${c('leanModuleCount', 'en')} modules, ${c('leanSorryCount', 'en')} sorry, ${c('leanChoiceCount', 'en')} Classical.choice`,
            repoUrl: REPOS.proofs,
          },
          {
            value: `${c('rule30SwarGcells', 'en')} Gcells/s`,
            label: `${c('swarWordBits', 'en')}-Bit SWAR Automata`,
            detail: `${c('rule30SwarSpeedup', 'en')}x vs scalar (${c('rule30ScalarGcells', 'en')} Gcells/s), ${c('lightConeViolations', 'en')} causal violations`,
            repoUrl: REPOS.automata,
          },
          {
            value: `${c('l4Int470bSpeedup', 'en')}x INT4 · ${c('l4Stencil1kSpeedup', 'en')}x FP32`,
            label: `L4 ${c('l4VramGb', 'en')}GB · T4 ${c('t4VramGb', 'en')}GB · RTX ${c('gpuRtxModelNumber', 'en')}`,
            detail: `${c('l4Int470bBw', 'en')} GB/s on ${c('llama70bParams', 'en')}B gate; ${c('l4CgRelErr', 'en')} CG error`,
            repoUrl: REPOS.physics,
          },
          {
            value: `N = ${c('spiderRequiredN80', 'en')}`,
            label: `For ${c('spiderTargetPowerPct', 'en')}% Detection Power`,
            detail: `N = ${c('spiderSmallSampleN', 'en')} gives ${c('spiderPowerAt200', 'en')}%; ${c('gateUntrustedEscapes', 'en')} untrusted escapes`,
            repoUrl: REPOS.gate,
          },
        ],
      },
      exp1: {
        stepBadge: 'Experiment 1 · Time & Heat',
        title: 'Perfume in a Room: Why Reversible Laws Still Grow Entropy',
        subtitle: '2D Margolus HppGas lattice gas on an exact integer grid (zero floating-point operations)',
        proseP1:
          'Uncork a bottle of perfume in the left half of a quiet, sealed room. Within moments, molecules wander into the empty right half until the scent spreads evenly. Nobody ever sees the scent gather itself back into the bottle, yet every individual molecular collision is completely reversible.',
        proseP2: `Click Release below to let ${c('hppConservedParticles', 'en')} lattice particles expand across a ${c('hppWidth', 'en')} x ${c('hppHeight', 'en')} room using ${c('hppFloatsUsed', 'en')} floating-point numbers. Coarse-grained Boltzmann entropy climbs steadily while exact microscopic information loss stays ${c('hppMicroBitsLost', 'en')} bits. Click Reverse Time without touching anything, and every single particle marches straight back into the bottle (${c('hppUnperturbedStranded', 'en')} stranded). Now repeat, click Flip 1 Bit at peak mixing, and reverse: one tiny nudge spoils the delicate collision chain and strands particles across the room.`,
        proseBenchmark: `Verified Rust kernel (AMD Ryzen 7 5800HS, rustc 1.100.1): ${c('hppGsites', 'en')} Gsites/s on 2D HppGas (${c('hppBoltzmannInit', 'en')} to ${c('hppBoltzmannEq', 'en')} bits/macrocell over ${c('hppForwardSteps', 'en')} steps, ${c('hppVacuumFilled', 'en')} particles entering vacuum; 1-bit flip strands ${c('hppButterflyStranded', 'en')} particles with ${c('hppButterflyDivergence', 'en')} bit divergences). In 1D reversible Rule 30R (${c('rule30rSteps', 'en')} steps out and back at ${c('rule30rGcells', 'en')} Gcells/s), entropy rises from ${c('rule30rEntropyInit', 'en')} to ${c('rule30rEntropyPeak', 'en')} bits/macrocell with ${c('rule30rRoundtripErrors', 'en')} roundtrip bit errors, or ${c('rule30rButterflyBits', 'en')} bit divergences after a 1-bit flip.`,
        releaseBtn: 'Release Perfume',
        pauseBtn: 'Pause',
        reverseBtn: 'Reverse Time',
        butterflyBtn: 'Flip 1 Bit (Butterfly)',
        butterflyDoneBtn: '1-Bit Perturbation Active',
        resetBtn: 'Reset Bottle',
        directionForward: 'Forward (+t)',
        directionBackward: 'Reversed (-t)',
        leftChamberLabel: 'Left Bottle Chamber',
        vacuumChamberLabel: 'Right Vacuum Chamber',
        statStep: 'Clock Step t',
        statConserved: 'Conserved Particles',
        statVacuum: 'In Right Chamber',
        statEntropy: 'Boltzmann Entropy',
        statDivergence: 'Diff vs t=0 Bits',
        entropyChartTitle: 'Coarse-Grained Boltzmann Entropy Curve (bits per 8x8 macrocell)',
        landauerNote: `Landauer audit across ${c('landauerStates', 'en')} exact 16-bit states at ${c('landauerTempK', 'en')} K (${c('landauerZjPerBit', 'en')} zJ/bit): reversible HppGas and Rule 30R erase ${c('landauerReversibleBits', 'en')} bits/step, irreversible Rule 30 erases ${c('landauerRule30Bits', 'en')} bits/step (${c('landauerRule30Zj', 'en')} zJ), and Rule 90 erases ${c('landauerRule90Bits', 'en')} bits/step (${c('landauerRule90Zj', 'en')} zJ).`,
      },
      exp2: {
        stepBadge: 'Experiment 2 · Numbers on Silicon',
        title: 'A Whisper in Warm Air: The Floating-Point Stagnation Dead-Zone',
        subtitle: 'Standard IEEE-754 float32 at 288 K versus Constructive Shifted float32 (u = T - T0)',
        proseP1: `Imagine a room sitting comfortably at ${c('gpuAmbientK', 'en')} K (about 15 C). You whisper, nudging the air temperature by ${c('gpuWhisperDeltaK', 'en')} K. Air molecules carry that gentle wave effortlessly, yet a naive 32-bit GPU simulation goes stone deaf. Why? Near ${c('gpuAmbientK', 'en')} K, IEEE-754 float32 numbers are spaced 1/32,768 K apart, creating a rounding dead-zone of half an ulp: 1/${c('gpuHalfUlpDenom', 'en')} K (about 0.0000153 K).`,
        proseP2: `When a standard solver adds ${c('gpuWhisperDeltaK', 'en')} K directly to ${c('gpuAmbientK', 'en')} K, hardware rounding snaps the sum straight back to ${c('gpuAmbientK', 'en')} K, erasing ${c('gpuNaiveLossPct', 'en')}% of the whisper on the very first step (relative error ${c('gpuNaiveRelError', 'en')}). By subtracting the constant baseline first and evolving only the shifted perturbation u = T - ${c('gpuAmbientK', 'en')} K in float32, all 24 mantissa bits work where the physics actually lives. Click or drag on either canvas below to test it live.`,
        proseBenchmark: `Verified across 3 NVIDIA GPU generations (CUDA ${c('gpuCudaVersion', 'en')}): on RTX ${c('gpuRtxModelNumber', 'en')} (${c('gpuGridSize', 'en')} x ${c('gpuGridSize', 'en')}, ${c('gpuIterations', 'en')} steps), naive float32 loses ${c('gpuNaiveLossPct', 'en')}% of a ${c('gpuWhisperDeltaK', 'en')} K signal while shifted float32 keeps ${c('gpuShiftedRelError', 'en')} error at ${c('gpuShiftedSpeedup', 'en')}x speedup (${c('gpuShiftedMs', 'en')} ms vs ${c('gpuFp64Ms', 'en')} ms). On datacenter NVIDIA L4 (${c('l4VramGb', 'en')} GB, ${c('l4L2CacheMb', 'en')} MB L2) and Tesla T4 (${c('t4VramGb', 'en')} GB), shifted float32 reaches ${c('l4Stencil1kGsites', 'en')} Gsites/s (${c('l4Stencil1kSpeedup', 'en')}x), mixed-precision CG hits ${c('l4CgRelErr', 'en')} error (${c('t4CgSpeedup', 'en')}x on T4), and cold-L2 int4 tinygemm executes the ${c('l4Llama70bRows', 'en')} x ${c('l4Llama70bCols', 'en')} Llama-${c('llama70bParams', 'en')}B gate in ${c('l4Int470bUs', 'en')} us (${c('l4Int470bBw', 'en')} GB/s, ${c('l4Int470bSpeedup', 'en')}x vs fp16; ${c('t4Fp1670bBw', 'en')} GB/s fp16 on T4).`,
        canvasHint: 'Click or drag across either panel to drop a thermal-acoustic ripple',
        naivePanelTitle: 'Naive Standard float32 (T = 288 K + dT)',
        naivePanelSub: 'Sub-half-ulp whispers round identically back to 288.0f32',
        shiftedPanelTitle: 'Constructive Shifted float32 (u = T - 288 K)',
        shiftedPanelSub: 'Full 24-bit mantissa resolves micro-kelvin ripples smoothly',
        ampWhisperLabel: '0.00001 K Whisper (Inside Dead-Zone)',
        ampThresholdLabel: '0.00002 K Edge (Blocky Quantization)',
        ampClapLabel: '0.001 K Loud Pulse (Above ULP)',
        dropCenterBtn: 'Drop Whisper Pulse',
        resetFieldBtn: 'Calm Air',
        statAmbient: 'Half-ULP at 288 K',
        statNaiveLoss: 'Naive Signal Lost',
        statShiftedErr: 'Shifted vs float64 Err',
        statBitsErased: 'Mantissa Bits Discarded',
        statLandauerHeat: 'Min Erasure Heat (300 K)',
      },
      exp3: {
        stepBadge: 'Experiment 3 · Scale & Honest AI',
        title: 'Double the Thickness, Four Times the Wait: Dimensional Truth & Safety Gates',
        subtitle: 'Exact rational (Q) Buckingham Pi reduction and CertifiedPredictor out-of-box fallback',
        proseP1:
          'Bake a loaf or cool a moulded polymer wall that is twice as thick, and you do not wait twice as long: you wait four times as long, because heat escapes by diffusion. When a black-box curve or neural surrogate is fit directly to raw millimetres and degrees inside a narrow factory dataset, it memorizes local slopes instead of physical scaling.',
        proseP2: `Using exact rational Gauss-Jordan elimination over Q with ${c('rrefRoundingError', 'en')} rounding error, we extract the exact dimensionless Fourier (Fo = alpha * t / s^2) and Biot (Bi = h * s / k) groups before fitting anything. Drag the wall thickness slider from the ${c('scalingTrainMinMm', 'en')} to ${c('scalingTrainMaxMm', 'en')} mm training box out to ${c('scalingMaxWallMm', 'en')} mm: the naive dimensional fit diverges past ${c('scalingNaiveErrBound', 'en')}%, the dimensionless Pi-model stays under ${c('scalingPiErrBound', 'en')}%, and the CertifiedPredictor gate automatically hands control back to the exact Robin-Fourier solver outside ${c('scalingTrainMaxMm', 'en')} mm (${c('gateUntrustedEscapes', 'en')} untrusted surrogate escapes).`,
        proseBenchmark: `Verified symbolic and analytical scaling audit: ${c('rrefRoundingError', 'en')} rational RREF error on SI exponent matrices; out-of-box thick-wall error drops from >${c('scalingNaiveErrBound', 'en')}% (naive fit) to <${c('scalingPiErrBound', 'en')}% (dimensionless Pi-law), with ${c('gateUntrustedEscapes', 'en')} uncertified predictions permitted through CertifiedPredictor.`,
        thicknessSliderLabel: 'Wall Thickness s (mm)',
        mouldTempSliderLabel: 'Mould Temperature T_mould (C)',
        gateSurrogateBadge: 'Certified Surrogate Active (Inside 1..3 mm Training Box)',
        gateFallbackBadge: 'Exact Solver Fallback (Out of Training Box)',
        chartTitle: 'Cooling Time vs Wall Thickness (1 mm to 8 mm)',
        trainingBoxLabel: 'Training Box (1..3 mm)',
        legendExact: 'Exact Robin-Fourier Physics',
        legendNaive: 'Naive Dimensional Fit (1..3 mm)',
        legendPi: 'Dimensionless Pi-Model',
        statExactTime: 'Exact Physics Wait',
        statNaiveTime: 'Naive Fit Estimate',
        statPiTime: 'Pi-Model Estimate',
        statCertifiedOut: 'CertifiedPredictor Output',
        rrefToggleShow: 'Show Exact Rational (Q) Dimensional Matrix & Nullspace',
        rrefToggleHide: 'Hide Exact Rational (Q) Dimensional Matrix',
        rrefCaption: 'Computed live in exact BigInt rational arithmetic (0 floating-point operations):',
      },
      exp4: {
        stepBadge: 'Experiment 4 · Light & Proof',
        title: 'Hiding a Star & Flipping a Coin in the Dark: Finite Bits and Honest Power',
        subtitle: 'Quantized coronagraph phase masks paired with exact trinomial statistical power and Tango intervals',
        proseP1:
          'Imaging a faint planet beside a bright star is like spotting a firefly next to a searchlight. A coronagraph sculpts wave phase across the telescope pupil so starlight cancels itself inside a dark discovery zone. Real mirror actuators and lithographic masks have finite bit depth: stepping down from 64-bit ideal phase to 8-bit, 4-bit, or 2-bit steps scatters stray speckles across the dark zone until the planet disappears.',
        proseP2: `The same finite-resolution trap appears whenever we evaluate a compressed model or quantized solver on too few test cases. On ${c('spiderTotalQuestions', 'en')} paired Spider questions (${c('spiderDiffering', 'en')} differing answers, ${c('spiderNetLoss', 'en')} net losses), testing only N = ${c('spiderSmallSampleN', 'en')} questions yields just ${c('spiderPowerAt200', 'en')}% detection power: nearly three times out of four, a real regression slips past unnoticed. Exact trinomial calculation shows N = ${c('spiderRequiredN80', 'en')} paired questions are needed to reach ${c('spiderTargetPowerPct', 'en')}% power, and Tango score intervals cleanly distinguish Ship, Hold, and Cannot Tell.`,
        proseBenchmark: `Verified truth-gate certificate: across ${c('spiderTotalQuestions', 'en')} paired items (${c('spiderDiffering', 'en')} discordant, ${c('spiderNetLoss', 'en')} net loss), N = ${c('spiderSmallSampleN', 'en')} achieves ${c('spiderPowerAt200', 'en')}% power, N = ${c('spiderRequiredN80', 'en')} achieves ${c('spiderTargetPowerPct', 'en')}% power, and runtime gating enforces ${c('gateUntrustedEscapes', 'en')} untrusted escapes.`,
        opticsHeading: 'Part A · Finite-Bit Coronagraph Pupil & Focal Dark Zone',
        bit64Btn: '64-Bit Ideal',
        bit8Btn: '8-Bit (256 Steps)',
        bit4Btn: '4-Bit (16 Steps)',
        bit2Btn: '2-Bit (4 Steps)',
        planetToggleLabel: 'Inject Companion Planet',
        pupilMapLabel: 'Quantized Pupil Phase [-pi, +pi]',
        focalPsfLabel: 'Focal-Plane Contrast log10(I / I0)',
        statDarkContrast: 'Mean Zone Contrast',
        statRmsPhase: 'RMS Phase Quantization',
        statPlanetSnr: 'Planet-to-Speckle SNR',
        powerHeading: 'Part B · Exact Trinomial Power & Tango Truth Gate',
        sampleSliderLabel: 'Paired Sample Size N',
        presetN30: 'N = 30 (Underpowered)',
        presetN200: 'N = 200 (26.9% Power)',
        presetN668: 'N = 668 (80.0% Power)',
        presetN1034: 'N = 1,034 (Full Benchmark)',
        presetZeroLoss: 'Zero-Loss Candidate (Ship)',
        verdictShip: 'Verdict: SHIP (Within Safety Margin)',
        verdictHold: 'Verdict: HOLD (Proven Regression)',
        verdictCannotTell: 'Verdict: CANNOT TELL (Underpowered Sample)',
        statPower: 'Exact Trinomial Power',
        statTangoCi: '95% Tango Net-Loss CI',
        statCounts: 'Observed (Lost / Gained)',
        powerCurveCaption: 'Exact unconditional trinomial McNemar detection power across N = 10..1,034',
      },
      theorems: {
        eyebrow: `Formal Kernel · Lean ${c('leanVersion', 'en')}`,
        title: `Interactive Theorem & Proof Inspector (${c('leanTheoremCount', 'en')} Constructive Theorems)`,
        lead: `Every core physical invariant in Scientia Finita is machine-checked across ${c('leanModuleCount', 'en')} Lean ${c('leanVersion', 'en')} modules with ${c('leanSorryCount', 'en')} sorry placeholders and ${c('leanChoiceCount', 'en')} Classical.choice axioms. Filter by module or expand any theorem below to read its formal signature alongside plain-language intuition.`,
        allModulesBtn: `All ${c('leanModuleCount', 'en')} Modules (${c('leanTheoremCount', 'en')})`,
        expandLabel: 'Inspect Lean 4 Signature',
        collapseLabel: 'Hide Signature',
        constructiveBadge: `${c('leanSorryCount', 'en')} sorry · ${c('leanChoiceCount', 'en')} Classical.choice`,
        jumpToLab: 'Jump to Interactive Experiment',
        viewInRepo: 'Open Scientia-finita/proofs',
      },
      monograph: {
        eyebrow: 'Companion 8-Page Executable Monograph',
        title: 'Scientia Finita: Constructive Physics, Machine-Checked Proofs, and Honest Computation Without Synthetic Infinities',
        subtitle: `Written by ${AUTHOR.name} · Self-contained LaTeX article & compiled PDF`,
        body: `Prefer calm, linear reading on paper or tablet? Every derivation, benchmark table, and Lean ${c('leanVersion', 'en')} certificate behind these four experiments is collected in the companion 8-page monograph. Every numerical value in paper/main.tex is verified against the exact same SHA-256 hardware artifacts used by this web observatory.`,
        openPdfBtn: 'Download 8-Page PDF Monograph',
        viewTexSourceNote: 'Source available at paper/main.tex and CITATION.cff',
        chapters: [
          {
            num: '01',
            title: 'Why Finite Computation Demands Constructive Physics',
            summary: `Replacing uncomputable continuum assumptions with ${c('leanTheoremCount', 'en')} constructive theorems (${c('leanSorryCount', 'en')} sorry, ${c('leanChoiceCount', 'en')} choice).`,
          },
          {
            num: '02',
            title: 'Time, Reversibility, and Landauer Heat on Discrete Lattices',
            summary: `Rule 30 SWAR at ${c('rule30SwarGcells', 'en')} Gcells/s, reversible Rule 30R, and 2D HppGas (${c('hppConservedParticles', 'en')} particles, ${c('landauerReversibleBits', 'en')} bits erased).`,
          },
          {
            num: '03',
            title: 'Floating-Point Stagnation and Shifted Coordinates on GPUs',
            summary: `Resolving ${c('gpuWhisperDeltaK', 'en')} K ripples at ${c('gpuAmbientK', 'en')} K with ${c('gpuShiftedRelError', 'en')} error and ${c('gpuShiftedSpeedup', 'en')}x speedup over float64.`,
          },
          {
            num: '04',
            title: 'Exact Rational Scaling and Certified Surrogate Gates',
            summary: `Zero-error (${c('rrefRoundingError', 'en')}) rational Buckingham Pi reduction cutting thick-wall error from >${c('scalingNaiveErrBound', 'en')}% to <${c('scalingPiErrBound', 'en')}%.`,
          },
          {
            num: '05',
            title: 'Quantized Wavefront Optics and Trinomial Statistical Power',
            summary: `Coronagraph bit-depth limits and why N = ${c('spiderSmallSampleN', 'en')} gives ${c('spiderPowerAt200', 'en')}% power while N = ${c('spiderRequiredN80', 'en')} reaches ${c('spiderTargetPowerPct', 'en')}%.`,
          },
        ],
      },
      footer: {
        provenanceTitle: 'Cryptographic Provenance & Reproducibility',
        provenanceIntro:
          'Zero third-party trackers, zero external font CDNs, and zero unverified claims. Inspect the raw benchmark JSON payloads and source repositories directly:',
        authorLine: `Authored by ${AUTHOR.name} (${AUTHOR.githubHandle}, ORCID ${AUTHOR.orcid}) and ${AUTHOR.coauthorName} (${AUTHOR.coauthorGithubHandle}) for ${AUTHOR.organization}.`,
        licenseNote: 'Code licensed under MIT; self-hosted Source Serif 4 and IBM Plex Mono under OFL-1.1.',
        artifacts: [
          {
            name: 'Scientia-finita/automata (Rust 1.100.1 · AMD Ryzen 7 5800HS)',
            hardware: `Rule 30 SWAR (${c('rule30SwarGcells', 'en')} Gcells/s), Rule 30R, 2D HppGas (${c('hppGsites', 'en')} Gsites/s), Landauer Audit`,
            sha256: ARTIFACT_HASHES.automata,
            jsonUrl: '/artifacts/automata_thermodynamics.json',
            repoUrl: REPOS.automata,
          },
          {
            name: `Scientia-finita/physics (NVIDIA RTX ${c('gpuRtxModelNumber', 'en')} · CUDA ${c('gpuCudaVersion', 'en')})`,
            hardware: `${c('gpuGridSize', 'en')}x${c('gpuGridSize', 'en')} thermal precision audit at ${c('gpuAmbientK', 'en')} K (${c('gpuShiftedMs', 'en')} ms vs ${c('gpuFp64Ms', 'en')} ms)`,
            sha256: ARTIFACT_HASHES.physics,
            jsonUrl: '/artifacts/rtx3050_gpu_profile.json',
            repoUrl: REPOS.physics,
          },
          {
            name: `Scientia-finita/physics (Datacenter NVIDIA L4 ${c('l4VramGb', 'en')}GB · CUDA ${c('gpuCudaVersion', 'en')})`,
            hardware: `Ada ${c('l4L2CacheMb', 'en')} MB L2 (${c('l4Stencil1kGsites', 'en')} Gsites/s), ${c('l4CgRelErr', 'en')} CG, ${c('llama70bParams', 'en')}B int4 (${c('l4Int470bUs', 'en')} us, ${c('l4Int470bBw', 'en')} GB/s, ${c('l4Int470bSpeedup', 'en')}x)`,
            sha256: ARTIFACT_HASHES.l4Gpu,
            jsonUrl: '/artifacts/l4_24gb_gpu_profile.json',
            repoUrl: REPOS.physics,
          },
          {
            name: `Scientia-finita/physics (Datacenter Tesla T4 ${c('t4VramGb', 'en')}GB · CUDA ${c('gpuCudaVersion', 'en')})`,
            hardware: `Turing ${c('gpuGridSize', 'en')}x${c('gpuGridSize', 'en')} mixed-precision CG (${c('t4CgSpeedup', 'en')}x) and ${c('llama70bParams', 'en')}B fp16 (${c('t4Fp1670bBw', 'en')} GB/s)`,
            sha256: ARTIFACT_HASHES.t4Gpu,
            jsonUrl: '/artifacts/t4_16gb_gpu_profile.json',
            repoUrl: REPOS.physics,
          },
          {
            name: 'Scientia-finita/gate & Scientia-finita/proofs',
            hardware: `Rational Pi discovery, Tango intervals, CertifiedPredictor (${c('gateUntrustedEscapes', 'en')} untrusted escapes), ${c('leanTheoremCount', 'en')} Lean ${c('leanVersion', 'en')} theorems`,
            sha256: ARTIFACT_HASHES.gate,
            jsonUrl: '/artifacts/discovery_run.json',
            repoUrl: REPOS.gate,
          },
        ],
      },
    };
  }

  // German ('de') translation with 100% claim parity, idiomatic German clarity, and zero em-dashes
  return {
    meta: {
      documentTitle:
        'Scientia Finita: Konstruktive Physik, maschinengeprüfte Beweise und ehrliches Rechnen | Zuhal Karadavut',
      orgSubtitle: 'Observatorium für konstruktive Physik',
    },
    nav: {
      experiments: 'Experimente',
      proofs: 'Lean-4-Beweise',
      monograph: 'Monografie',
      provenance: 'Provenienz',
      lightTheme: 'Papier',
      darkTheme: 'Observatorium',
      langSwitchLabel: 'Sprache wechseln',
      installAppLabel: 'Offline-App installieren',
    },
    hero: {
      eyebrow: `${AUTHOR.organization} · Von ${AUTHOR.name}`,
      title: 'Ehrliches Rechnen ohne künstliche Unendlichkeiten',
      lead:
        'Jedes reale Messgerät, jedes Siliziumregister und jeder Prüfdatensatz ist endlich. Tun Gleichungen so, als hätten wir unendlich viele Nachkommastellen oder unendlich große Stichproben, verliert Software stillschweigend Energie, verschluckt feine Signale und verwechselt Zufall mit Gewissheit. Hier können Sie vier physikalische Systeme direkt im Browser erproben und jeden Beweis dahinter prüfen.',
      creedTitle: 'Keine Zahl ohne Beweis',
      creedBody: `Jeder Zahlenwert auf dieser Seite und in der begleitenden Monografie ist an ein SHA-256-Hardware-Artefakt oder einen konstruktiven Satz in Lean ${c('leanVersion', 'de')} gebunden (${c('leanTheoremCount', 'de')} Sätze in ${c('leanModuleCount', 'de')} Modulen, ${c('leanSorryCount', 'de')} sorry-Lücken und ${c('leanChoiceCount', 'de')} Classical.choice-Axiome).`,
      readPaperCta: '8-seitige Monografie lesen (PDF)',
      exploreLabsCta: 'Start bei Experiment 1',
      inspectProofsCta: 'Lean-4-Sätze prüfen',
      metrics: [
        {
          value: `${c('leanTheoremCount', 'de')} Sätze`,
          label: `Lean ${c('leanVersion', 'de')} Kernel-geprüft`,
          detail: `${c('leanModuleCount', 'de')} Module, ${c('leanSorryCount', 'de')} sorry, ${c('leanChoiceCount', 'de')} Classical.choice`,
          repoUrl: REPOS.proofs,
        },
        {
          value: `${c('rule30SwarGcells', 'de')} Gcells/s`,
          label: `${c('swarWordBits', 'de')}-Bit-SWAR-Automaten`,
          detail: `${c('rule30SwarSpeedup', 'de')}x ggü. skalar (${c('rule30ScalarGcells', 'de')} Gcells/s), ${c('lightConeViolations', 'de')} Kausalitätsbrüche`,
          repoUrl: REPOS.automata,
        },
        {
          value: `${c('l4Int470bSpeedup', 'de')}x INT4 · ${c('l4Stencil1kSpeedup', 'de')}x FP32`,
          label: `L4 ${c('l4VramGb', 'de')}GB · T4 ${c('t4VramGb', 'de')}GB · RTX ${c('gpuRtxModelNumber', 'de')}`,
          detail: `${c('l4Int470bBw', 'de')} GB/s auf ${c('llama70bParams', 'de')}B-Gatter; ${c('l4CgRelErr', 'de')} CG-Fehler`,
          repoUrl: REPOS.physics,
        },
        {
          value: `N = ${c('spiderRequiredN80', 'de')}`,
          label: `Für ${c('spiderTargetPowerPct', 'de')} % Teststärke`,
          detail: `N = ${c('spiderSmallSampleN', 'de')} liefert ${c('spiderPowerAt200', 'de')} %; ${c('gateUntrustedEscapes', 'de')} ungesicherte Ausgaben`,
          repoUrl: REPOS.gate,
        },
      ],
    },
    exp1: {
      stepBadge: 'Experiment 1 · Zeit & Wärme',
      title: 'Parfüm im Zimmer: Warum umkehrbare Gesetze dennoch Entropie erzeugen',
      subtitle: '2D-Margolus-HppGas auf einem exakten Ganzzahlgitter (null Gleitkommaoperationen)',
      proseP1:
        'Öffnen Sie in der linken Hälfte eines stillen, geschlossenen Zimmers einen Flakon Parfüm. Binnen kurzem wandern die Moleküle in die leere rechte Hälfte, bis sich der Duft gleichmäßig verteilt. Niemand beobachtet je, wie sich der Duft von selbst wieder im Flakon versammelt, obwohl jeder einzelne Stoß streng umkehrbar ist.',
      proseP2: `Klicken Sie unten auf Freigeben, um ${c('hppConservedParticles', 'de')} Gitterteilchen in einem ${c('hppWidth', 'de')} x ${c('hppHeight', 'de')} großen Raum mit ${c('hppFloatsUsed', 'de')} Gleitkommazahlen strömen zu lassen. Die vergröberte Boltzmann-Entropie wächst stetig, während der mikroskopische Informationsverlust exakt ${c('hppMicroBitsLost', 'de')} Bits beträgt. Klicken Sie ohne Eingriff auf Zeit umkehren, kehrt jedes einzelne Teilchen in den Flakon zurück (${c('hppUnperturbedStranded', 'de')} verirrt). Kippen Sie jedoch auf dem Höhepunkt der Mischung mit 1-Bit kippen eine einzige Stelle und kehren dann um, bringt dieser winzige Anstoß die Stoßkette aus dem Takt und lässt Teilchen im Raum zurück.`,
      proseBenchmark: `Verifizierter Rust-Kern (AMD Ryzen 7 5800HS, rustc 1.100.1): ${c('hppGsites', 'de')} Gsites/s im 2D-HppGas (${c('hppBoltzmannInit', 'de')} bis ${c('hppBoltzmannEq', 'de')} Bits/Makrozelle über ${c('hppForwardSteps', 'de')} Schritte, ${c('hppVacuumFilled', 'de')} Teilchen strömen ins Vakuum; ein 1-Bit-Eingriff lässt ${c('hppButterflyStranded', 'de')} Teilchen bei ${c('hppButterflyDivergence', 'de')} Bitabweichungen zurück). In der reversiblen 1D-Regel 30R (${c('rule30rSteps', 'de')} Schritte hin und zurück mit ${c('rule30rGcells', 'de')} Gcells/s) steigt die Entropie von ${c('rule30rEntropyInit', 'de')} auf ${c('rule30rEntropyPeak', 'de')} Bits/Makrozelle bei ${c('rule30rRoundtripErrors', 'de')} Rückkehrfehlern bzw. ${c('rule30rButterflyBits', 'de')} Bitabweichungen nach einem 1-Bit-Kippen.`,
      releaseBtn: 'Parfüm freigeben',
      pauseBtn: 'Pause',
      reverseBtn: 'Zeit umkehren',
      butterflyBtn: '1-Bit kippen (Schmetterling)',
      butterflyDoneBtn: '1-Bit-Störung aktiv',
      resetBtn: 'Flakon zurücksetzen',
      directionForward: 'Vorwärts (+t)',
      directionBackward: 'Rückwärts (-t)',
      leftChamberLabel: 'Linke Flakonkammer',
      vacuumChamberLabel: 'Rechte Vakuumkammer',
      statStep: 'Zeitschritt t',
      statConserved: 'Erhaltene Teilchen',
      statVacuum: 'In rechter Kammer',
      statEntropy: 'Boltzmann-Entropie',
      statDivergence: 'Abweichung zu t=0',
      entropyChartTitle: 'Vergröberte Boltzmann-Entropiekurve (Bits pro 8x8-Makrozelle)',
      landauerNote: `Landauer-Prüfung über alle ${c('landauerStates', 'de')} exakten 16-Bit-Zustände bei ${c('landauerTempK', 'de')} K (${c('landauerZjPerBit', 'de')} zJ/Bit): reversibles HppGas und Regel 30R löschen ${c('landauerReversibleBits', 'de')} Bits/Schritt, irreversible Regel 30 löscht ${c('landauerRule30Bits', 'de')} Bits/Schritt (${c('landauerRule30Zj', 'de')} zJ) und Regel 90 löscht ${c('landauerRule90Bits', 'de')} Bits/Schritt (${c('landauerRule90Zj', 'de')} zJ).`,
    },
    exp2: {
      stepBadge: 'Experiment 2 · Zahlen auf Silizium',
      title: 'Ein Flüstern in warmer Luft: Die Totzone der Gleitkomma-Rundung',
      subtitle: 'Standard-IEEE-754-float32 bei 288 K gegenüber konstruktiv verschobenem float32 (u = T - T0)',
      proseP1: `Stellen Sie sich ein Zimmer bei angenehmen ${c('gpuAmbientK', 'de')} K (etwa 15 C) vor. Ein leises Flüstern verändert die Lufttemperatur um ${c('gpuWhisperDeltaK', 'de')} K. Luftmoleküle tragen diese feine Welle mühelos weiter, doch eine naive 32-Bit-GPU-Simulation ist völlig taub. Warum? Nahe ${c('gpuAmbientK', 'de')} K liegen benachbarte IEEE-754-float32-Zahlen 1/32.768 K auseinander; die Rundungs-Totzone eines halben ulp beträgt 1/${c('gpuHalfUlpDenom', 'de')} K (rund 0,0000153 K).`,
      proseP2: `Addiert ein gewöhnlicher Löser ${c('gpuWhisperDeltaK', 'de')} K direkt auf ${c('gpuAmbientK', 'de')} K, rundet die Hardware die Summe sofort wieder auf ${c('gpuAmbientK', 'de')} K zurück und löscht im ersten Schritt ${c('gpuNaiveLossPct', 'de')} % des Signals (relativer Fehler ${c('gpuNaiveRelError', 'de')}). Zieht man den konstanten Grundwert zuerst ab und berechnet nur die verschobene Störung u = T - ${c('gpuAmbientK', 'de')} K in float32, stehen alle 24 Mantissenbits dort bereit, wo sich die Physik abspielt. Klicken oder ziehen Sie über eine der Flächen unten.`,
      proseBenchmark: `Verifiziert über 3 NVIDIA-GPU-Generationen (CUDA ${c('gpuCudaVersion', 'de')}): auf RTX ${c('gpuRtxModelNumber', 'de')} (${c('gpuGridSize', 'de')} x ${c('gpuGridSize', 'de')}, ${c('gpuIterations', 'de')} Schritte) verliert naives float32 ${c('gpuNaiveLossPct', 'de')} % einer ${c('gpuWhisperDeltaK', 'de')} K feinen Störung, während verschobenes float32 ${c('gpuShiftedRelError', 'de')} Fehler bei ${c('gpuShiftedSpeedup', 'de')}x Tempo hält (${c('gpuShiftedMs', 'de')} ms statt ${c('gpuFp64Ms', 'de')} ms). Auf Rechenzentrums-GPUs NVIDIA L4 (${c('l4VramGb', 'de')} GB, ${c('l4L2CacheMb', 'de')} MB L2) und Tesla T4 (${c('t4VramGb', 'de')} GB) erreicht verschobenes float32 ${c('l4Stencil1kGsites', 'de')} Gsites/s (${c('l4Stencil1kSpeedup', 'de')}x), gemischtgenaues CG ${c('l4CgRelErr', 'de')} Fehler (${c('t4CgSpeedup', 'de')}x auf T4) und Cold-L2-int4-tinygemm berechnet das ${c('l4Llama70bRows', 'de')} x ${c('l4Llama70bCols', 'de')} Llama-${c('llama70bParams', 'de')}B-Gatter in ${c('l4Int470bUs', 'de')} us (${c('l4Int470bBw', 'de')} GB/s, ${c('l4Int470bSpeedup', 'de')}x ggü. fp16; ${c('t4Fp1670bBw', 'de')} GB/s fp16 auf T4).`,
      canvasHint: 'Klicken oder ziehen Sie über eine Fläche, um eine Welle auszulösen',
      naivePanelTitle: 'Naives Standard-float32 (T = 288 K + dT)',
      naivePanelSub: 'Wellen unterhalb des halben ulp runden exakt auf 288.0f32 zurück',
      shiftedPanelTitle: 'Konstruktiv verschobenes float32 (u = T - 288 K)',
      shiftedPanelSub: 'Volle 24-Bit-Mantisse löst Mikrokelvin-Wellen sauber auf',
      ampWhisperLabel: '0,00001 K Flüstern (in Totzone)',
      ampThresholdLabel: '0,00002 K Schwelle (Stufenartefakte)',
      ampClapLabel: '0,001 K Impuls (oberhalb ULP)',
      dropCenterBtn: 'Flüsterimpuls auslösen',
      resetFieldBtn: 'Luft beruhigen',
      statAmbient: 'Halbes ULP bei 288 K',
      statNaiveLoss: 'Naiver Signalverlust',
      statShiftedErr: 'Fehler ggü. float64',
      statBitsErased: 'Verworfene Mantissenbits',
      statLandauerHeat: 'Min. Löschwärme (300 K)',
    },
    exp3: {
      stepBadge: 'Experiment 3 · Maßstab & ehrliche KI',
      title: 'Doppelte Wandstärke, vierfache Wartezeit: Dimensionswahrheit & Sicherheitsgatter',
      subtitle: 'Exakte rationale Buckingham-Pi-Reduktion (Q) und CertifiedPredictor-Rückfallebene',
      proseP1:
        'Backen Sie ein Brot oder kühlen Sie ein Spritzgussteil mit doppelter Wandstärke, warten Sie nicht doppelt, sondern viermal so lange, weil Wärme durch Diffusion entweicht. Wird eine Kurve oder ein neuronales Netz direkt auf rohe Millimeter und Gradzahlen in einem engen Werksbereich angepasst, lernt es lokale Steigungen statt des physikalischen Gesetzes.',
      proseP2: `Mit exakter rationaler Gauß-Jordan-Elimination über Q und ${c('rrefRoundingError', 'de')} Rundungsfehler bestimmen wir vorab die dimensionslosen Kennzahlen Fourier (Fo = alpha * t / s^2) und Biot (Bi = h * s / k). Ziehen Sie den Regler für die Wandstärke aus dem Trainingsfenster von ${c('scalingTrainMinMm', 'de')} bis ${c('scalingTrainMaxMm', 'de')} mm hinaus bis auf ${c('scalingMaxWallMm', 'de')} mm: die naive Anpassung weicht um über ${c('scalingNaiveErrBound', 'de')} % ab, das dimensionslose Pi-Modell bleibt unter ${c('scalingPiErrBound', 'de')} %, und CertifiedPredictor schaltet jenseits von ${c('scalingTrainMaxMm', 'de')} mm automatisch auf den exakten Robin-Fourier-Löser um (${c('gateUntrustedEscapes', 'de')} ungesicherte Surrogat-Ausbrüche).`,
      proseBenchmark: `Verifizierte Skalierungsprüfung: ${c('rrefRoundingError', 'de')} rationaler RREF-Fehler auf SI-Exponentenmatrizen; der Fehler bei dicken Wänden außerhalb des Trainingsfensters sinkt von >${c('scalingNaiveErrBound', 'de')} % (naiv) auf <${c('scalingPiErrBound', 'de')} % (dimensionsloses Pi-Gesetz), bei ${c('gateUntrustedEscapes', 'de')} unzertifizierten Vorhersagen dank CertifiedPredictor.`,
      thicknessSliderLabel: 'Wandstärke s (mm)',
      mouldTempSliderLabel: 'Werkzeugtemperatur T_mould (C)',
      gateSurrogateBadge: 'Zertifiziertes Surrogat aktiv (im Trainingsfenster 1..3 mm)',
      gateFallbackBadge: 'Exact Solver Fallback (Out of Training Box / außerhalb Trainingsbox)',
      chartTitle: 'Kühlzeit über Wandstärke (1 mm bis 8 mm)',
      trainingBoxLabel: 'Trainingsfenster (1..3 mm)',
      legendExact: 'Exakte Robin-Fourier-Physik',
      legendNaive: 'Naive Maßanpassung (1..3 mm)',
      legendPi: 'Dimensionsloses Pi-Modell',
      statExactTime: 'Exakte Kühlzeit',
      statNaiveTime: 'Naive Schätzung',
      statPiTime: 'Pi-Modell-Schätzung',
      statCertifiedOut: 'CertifiedPredictor-Ausgabe',
      rrefToggleShow: 'Exakte rationale Dimensionsmatrix (Q) & Nullraum anzeigen',
      rrefToggleHide: 'Exakte rationale Dimensionsmatrix (Q) ausblenden',
      rrefCaption: 'Live in exakter BigInt-Bruchrechnung bestimmt (0 Gleitkommaoperationen):',
    },
    exp4: {
      stepBadge: 'Experiment 4 · Licht & Beweis',
      title: 'Einen Stern ausblenden & Münzwurf im Dunkeln: Endliche Bits und ehrliche Teststärke',
      subtitle: 'Quantisierte Koronografen-Phasenmasken sowie exakte trinomiale Teststärke und Tango-Intervalle',
      proseP1:
        'Einen schwachen Planeten neben einem hellen Stern abzubilden gleicht dem Versuch, ein Glühwürmchen neben einem Scheinwerfer zu erkennen. Ein Koronograf formt die Wellenphase in der Teleskoppupille so, dass sich das Sternlicht in einer dunklen Suchzone selbst auslöscht. Reale Spiegelaktoren und Masken besitzen jedoch endliche Bittiefe: der Abstieg von 64-Bit-Idealphase auf 8-Bit-, 4-Bit- oder 2-Bit-Stufen streut Lichtflecken in die dunkle Zone, bis der Planet verschwindet.',
      proseP2: `Dieselbe Auflösungsfalle begegnet uns, wenn wir ein komprimiertes Modell auf zu wenigen Beispielen prüfen. Auf ${c('spiderTotalQuestions', 'de')} gepaarten Spider-Fragen (${c('spiderDiffering', 'de')} abweichende Antworten, ${c('spiderNetLoss', 'de')} Nettoverluste) besitzt eine Stichprobe von N = ${c('spiderSmallSampleN', 'de')} Fragen nur ${c('spiderPowerAt200', 'de')} % Teststärke: fast dreimal von vier Malen bleibt ein echter Rückschritt unbemerkt. Die exakte trinomiale Rechnung zeigt, dass N = ${c('spiderRequiredN80', 'de')} gepaarte Fragen für ${c('spiderTargetPowerPct', 'de')} % Teststärke nötig sind, und Tango-Intervalle trennen sauber zwischen Freigabe (Ship), Stopp (Hold) und Unentscheidbar (Cannot Tell).`,
      proseBenchmark: `Verifiziertes Wahrheitsgatter: über ${c('spiderTotalQuestions', 'de')} gepaarte Aufgaben (${c('spiderDiffering', 'de')} verschieden, ${c('spiderNetLoss', 'de')} Nettoverlust) erreicht N = ${c('spiderSmallSampleN', 'de')} nur ${c('spiderPowerAt200', 'de')} % Teststärke, N = ${c('spiderRequiredN80', 'de')} erreicht ${c('spiderTargetPowerPct', 'de')} % Teststärke, und das Laufzeitgatter erzwingt ${c('gateUntrustedEscapes', 'de')} ungesicherte Ausbrüche.`,
      opticsHeading: 'Teil A · Koronografen-Pupille endlicher Bittiefe & dunkle Fokalzone',
      bit64Btn: '64-Bit-Ideal',
      bit8Btn: '8-Bit (256 Stufen)',
      bit4Btn: '4-Bit (16 Stufen)',
      bit2Btn: '2-Bit (4 Stufen)',
      planetToggleLabel: 'Begleitplaneten einblenden',
      pupilMapLabel: 'Quantisierte Pupillenphase [-pi, +pi]',
      focalPsfLabel: 'Fokalkontrast log10(I / I0)',
      statDarkContrast: 'Mittlerer Zonenkontrast',
      statRmsPhase: 'RMS-Phasenquantisierung',
      statPlanetSnr: 'Planet-zu-Speckle-SNR',
      powerHeading: 'Teil B · Exakte trinomiale Teststärke & Tango-Wahrheitsgatter',
      sampleSliderLabel: 'Gepaarter Stichprobenumfang N',
      presetN30: 'N = 30 (unterbestimmt)',
      presetN200: 'N = 200 (26,9 % Stärke)',
      presetN668: 'N = 668 (80,0 % Stärke)',
      presetN1034: 'N = 1.034 (Volltest)',
      presetZeroLoss: 'Null-Verlust-Kandidat (Ship)',
      verdictShip: 'Urteil: SHIP (innerhalb Sicherheitsgrenze)',
      verdictHold: 'Urteil: HOLD (nachgewiesener Rückschritt)',
      verdictCannotTell: 'Urteil: CANNOT TELL (zu kleine Stichprobe)',
      statPower: 'Exakte trinomiale Stärke',
      statTangoCi: '95-%-Tango-Intervall',
      statCounts: 'Beobachtet (Verlust / Gewinn)',
      powerCurveCaption: 'Exakte unbedingte trinomiale McNemar-Teststärke über N = 10..1.034',
    },
    theorems: {
      eyebrow: `Formaler Kern · Lean ${c('leanVersion', 'de')}`,
      title: `Interaktiver Satz- & Beweisinspektor (${c('leanTheoremCount', 'de')} konstruktive Sätze)`,
      lead: `Jede zentrale physikalische Invariante in Scientia Finita ist in ${c('leanModuleCount', 'de')} Modulen unter Lean ${c('leanVersion', 'de')} mit ${c('leanSorryCount', 'de')} sorry-Platzhaltern und ${c('leanChoiceCount', 'de')} Classical.choice-Axiomen maschinengeprüft. Filtern Sie nach Modul oder klappen Sie einen Satz auf, um seine formale Signatur und die anschauliche Erklärung zu lesen.`,
      allModulesBtn: `Alle ${c('leanModuleCount', 'de')} Module (${c('leanTheoremCount', 'de')})`,
      expandLabel: 'Lean-4-Signatur einblenden',
      collapseLabel: 'Signatur ausblenden',
      constructiveBadge: `${c('leanSorryCount', 'de')} sorry · ${c('leanChoiceCount', 'de')} Classical.choice`,
      jumpToLab: 'Zum interaktiven Experiment springen',
      viewInRepo: 'Scientia-finita/proofs öffnen',
    },
    monograph: {
      eyebrow: 'Begleitende 8-seitige ausführbare Monografie',
      title: 'Scientia Finita: Constructive Physics, Machine-Checked Proofs, and Honest Computation Without Synthetic Infinities',
      subtitle: `Verfasst von ${AUTHOR.name} · Eigenständiger LaTeX-Artikel & kompiliertes PDF`,
      body: `Lesen Sie lieber ruhig am Stück auf Papier oder Tablet? Alle Herleitungen, Messwerttabellen und Lean-${c('leanVersion', 'de')}-Zertifikate hinter diesen vier Experimenten sind in der 8-seitigen Begleitmonografie zusammengefasst. Jede Zahl in paper/main.tex wird gegen exakt dieselben SHA-256-Hardware-Artefakte geprüft wie dieses Observatorium.`,
      openPdfBtn: '8-seitige PDF-Monografie herunterladen',
      viewTexSourceNote: 'Quelltext unter paper/main.tex und CITATION.cff',
      chapters: [
        {
          num: '01',
          title: 'Warum endliches Rechnen konstruktive Physik verlangt',
          summary: `Ersatz unberechenbarer Kontinuumsannahmen durch ${c('leanTheoremCount', 'de')} konstruktive Sätze (${c('leanSorryCount', 'de')} sorry, ${c('leanChoiceCount', 'de')} choice).`,
        },
        {
          num: '02',
          title: 'Zeit, Umkehrbarkeit und Landauer-Wärme auf diskreten Gittern',
          summary: `Regel-30-SWAR mit ${c('rule30SwarGcells', 'de')} Gcells/s, reversible Regel 30R und 2D-HppGas (${c('hppConservedParticles', 'de')} Teilchen, ${c('landauerReversibleBits', 'de')} gelöschte Bits).`,
        },
        {
          num: '03',
          title: 'Gleitkomma-Stagnation und verschobene Koordinaten auf GPUs',
          summary: `Auflösung von ${c('gpuWhisperDeltaK', 'de')} K feinen Wellen bei ${c('gpuAmbientK', 'de')} K mit ${c('gpuShiftedRelError', 'de')} Fehler und ${c('gpuShiftedSpeedup', 'de')}x Tempo ggü. float64.`,
        },
        {
          num: '04',
          title: 'Exakte rationale Skalierung und zertifizierte Surrogat-Gatter',
          summary: `Fehlerfreie (${c('rrefRoundingError', 'de')}) rationale Buckingham-Pi-Reduktion senkt den Dickwandfehler von >${c('scalingNaiveErrBound', 'de')} % auf <${c('scalingPiErrBound', 'de')} %.`,
        },
        {
          num: '05',
          title: 'Quantisierte Wellenfrontoptik und trinomiale Teststärke',
          summary: `Bittiefengrenzen im Koronografen und warum N = ${c('spiderSmallSampleN', 'de')} nur ${c('spiderPowerAt200', 'de')} % Stärke hat, während N = ${c('spiderRequiredN80', 'de')} volle ${c('spiderTargetPowerPct', 'de')} % erreicht.`,
        },
      ],
    },
    footer: {
      provenanceTitle: 'Kryptografische Provenienz & Reproduzierbarkeit',
      provenanceIntro:
        'Null Tracker von Drittanbietern, null externe Schrift-CDNs und null ungeprüfte Behauptungen. Prüfen Sie die rohen JSON-Messartefakte und Quell-Repositories direkt:',
      authorLine: `Verfasst von ${AUTHOR.name} (${AUTHOR.githubHandle}, ORCID ${AUTHOR.orcid}) und ${AUTHOR.coauthorName} (${AUTHOR.coauthorGithubHandle}) für ${AUTHOR.organization}.`,
      licenseNote: 'Quellcode unter MIT-Lizenz; selbst gehostete Schriften Source Serif 4 und IBM Plex Mono unter OFL-1.1.',
      artifacts: [
        {
          name: 'Scientia-finita/automata (Rust 1.100.1 · AMD Ryzen 7 5800HS)',
          hardware: `Regel-30-SWAR (${c('rule30SwarGcells', 'de')} Gcells/s), Regel 30R, 2D-HppGas (${c('hppGsites', 'de')} Gsites/s), Landauer-Prüfung`,
          sha256: ARTIFACT_HASHES.automata,
          jsonUrl: '/artifacts/automata_thermodynamics.json',
          repoUrl: REPOS.automata,
        },
        {
          name: `Scientia-finita/physics (NVIDIA RTX ${c('gpuRtxModelNumber', 'de')} · CUDA ${c('gpuCudaVersion', 'de')})`,
          hardware: `${c('gpuGridSize', 'de')}x${c('gpuGridSize', 'de')} Wärmepräzisionstest bei ${c('gpuAmbientK', 'de')} K (${c('gpuShiftedMs', 'de')} ms statt ${c('gpuFp64Ms', 'de')} ms)`,
          sha256: ARTIFACT_HASHES.physics,
          jsonUrl: '/artifacts/rtx3050_gpu_profile.json',
          repoUrl: REPOS.physics,
        },
        {
          name: `Scientia-finita/physics (Rechenzentrum NVIDIA L4 ${c('l4VramGb', 'de')}GB · CUDA ${c('gpuCudaVersion', 'de')})`,
          hardware: `Ada ${c('l4L2CacheMb', 'de')} MB L2 (${c('l4Stencil1kGsites', 'de')} Gsites/s), ${c('l4CgRelErr', 'de')} CG, ${c('llama70bParams', 'de')}B int4 (${c('l4Int470bUs', 'de')} us, ${c('l4Int470bBw', 'de')} GB/s, ${c('l4Int470bSpeedup', 'de')}x)`,
          sha256: ARTIFACT_HASHES.l4Gpu,
          jsonUrl: '/artifacts/l4_24gb_gpu_profile.json',
          repoUrl: REPOS.physics,
        },
        {
          name: `Scientia-finita/physics (Rechenzentrum Tesla T4 ${c('t4VramGb', 'de')}GB · CUDA ${c('gpuCudaVersion', 'de')})`,
          hardware: `Turing ${c('gpuGridSize', 'de')}x${c('gpuGridSize', 'de')} gemischtgenaues CG (${c('t4CgSpeedup', 'de')}x) und ${c('llama70bParams', 'de')}B fp16 (${c('t4Fp1670bBw', 'de')} GB/s)`,
          sha256: ARTIFACT_HASHES.t4Gpu,
          jsonUrl: '/artifacts/t4_16gb_gpu_profile.json',
          repoUrl: REPOS.physics,
        },
        {
          name: 'Scientia-finita/gate & Scientia-finita/proofs',
          hardware: `Rationale Pi-Findung, Tango-Intervalle, CertifiedPredictor (${c('gateUntrustedEscapes', 'de')} ungesicherte Ausbrüche), ${c('leanTheoremCount', 'de')} Lean-${c('leanVersion', 'de')}-Sätze`,
          sha256: ARTIFACT_HASHES.gate,
          jsonUrl: '/artifacts/discovery_run.json',
          repoUrl: REPOS.gate,
        },
      ],
    },
  };
}

export const TRANSLATIONS: Readonly<Record<Locale, ObservatoryCopy>> = {
  en: buildCopy('en'),
  de: buildCopy('de'),
};
