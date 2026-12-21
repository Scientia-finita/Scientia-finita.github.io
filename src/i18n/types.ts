// Copyright 2026 Zuhal Karadavut
// SPDX-License-Identifier: Apache-2.0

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
