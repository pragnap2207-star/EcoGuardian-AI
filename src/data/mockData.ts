import { PollutionReport, HotspotPrediction } from '../types';

export const INITIAL_REPORTS: PollutionReport[] = [
  {
    id: 'rep-001',
    imageUrl: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80', // burning refuse
    reporterUid: 'user-771',
    latitude: 12.9784,
    longitude: 77.6408,
    landmark: 'Behind Indiranagar Metro Station, Lane 4',
    wardName: 'Indiranagar Ward (112)',
    userDescription: 'Some local commercial vendors are dumping plastics and setting them on fire late at night. The smoke is black and suffocating.',
    status: 'submitted',
    createdAt: '2026-07-05T22:30:00-07:00',
    updatedAt: '2026-07-05T22:30:00-07:00',
    aiAnalysis: {
      category: 'garbage_burning',
      severity: 'high',
      harmExplanation: 'Plastic combustion releases toxic dioxins, furans, and highly hazardous particulate matter (PM2.5) directly into residential airways, severely threatening citizens with respiratory conditions.',
      recommendedAction: 'Deploy Solid Waste Enforcement Team. Immediate dispatch of municipal water sprinkler or small chemical fire extinguisher. Equipment needed: SCBA respirators and heavy-duty disposal bags.',
      confidenceScore: 0.96
    }
  },
  {
    id: 'rep-002',
    imageUrl: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=800&q=80', // waste dump
    reporterUid: 'user-882',
    latitude: 12.9610,
    longitude: 77.6387,
    landmark: 'Near Domlur Flyover, Underpass Corner',
    wardName: 'Domlur Ward (113)',
    userDescription: 'Enormous pile of household garbage, construction debris, and rotten food waste dumped right on the footpath. Pedestrians have to walk on the busy road.',
    status: 'dispatched',
    createdAt: '2026-07-05T09:15:00-07:00',
    updatedAt: '2026-07-05T14:20:00-07:00',
    aiAnalysis: {
      category: 'illegal_dumping',
      severity: 'medium',
      harmExplanation: 'Accumulation of organic and non-biodegradable waste leads to leachate formation, which can contaminate local shallow groundwater aquifers. It also acts as an active breeding ground for mosquitoes (dengue vector) and rodents.',
      recommendedAction: 'Dispatch Ward Level Sanitation Crew (Bobcat loader and dumper truck). Notify the Zonal Health Inspector. Set up CCTV deterrent signage.',
      confidenceScore: 0.94
    }
  },
  {
    id: 'rep-003',
    imageUrl: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80', // construction dust
    reporterUid: 'user-104',
    latitude: 12.9645,
    longitude: 77.6432,
    landmark: 'HAL Road, Adjacent to Elite Apartments construction site',
    wardName: 'HAL Ward (114)',
    userDescription: 'The apartment builders are storing fine sand and dry cement on the roadside without any wet covers. Windy conditions are blowing thick clouds of dust across the main traffic corridor.',
    status: 'resolved',
    createdAt: '2026-07-04T11:00:00-07:00',
    updatedAt: '2026-07-04T17:30:00-07:00',
    aiAnalysis: {
      category: 'dust_hazard',
      severity: 'medium',
      harmExplanation: 'Uncontrolled silica and cement dust elevate ambient PM10 concentrations, causing severe allergic reactions, bronchitis, and reducing visibility on active high-speed commuter routes.',
      recommendedAction: 'Issue fine to construction supervisor under NGT (National Green Tribunal) dust control guidelines. Apply water tankers to suppress dust and cover dry stockpiles with tarpaulin sheets.',
      confidenceScore: 0.91
    },
    resolutionDetails: {
      resolvedAt: '2026-07-04T17:30:00-07:00',
      resolvedBy: 'Officer Suresh Kumar (Zonal Health Inspector)',
      resolutionImageUrl: 'https://images.unsplash.com/photo-1618477388954-7852f32655ec?auto=format&fit=crop&w=800&q=80', // clean street
      comments: 'Site inspected. Builders fined Rs. 25,000 for non-compliance. All sand piles have been covered with green tarpaulin. Road watered down to suppress lingering dust particles.'
    }
  },
  {
    id: 'rep-004',
    imageUrl: 'https://images.unsplash.com/photo-1569163139599-0f4517e36f51?auto=format&fit=crop&w=800&q=80', // industrial smoke
    reporterUid: 'user-309',
    latitude: 12.9352,
    longitude: 77.6244,
    landmark: 'Koramangala 4th Block, Industrial Extension Border',
    userDescription: 'A small-scale dyeing unit is venting dark yellow chemical smoke directly into the air at night. Extremely chemical smell.',
    status: 'submitted',
    createdAt: '2026-07-06T02:10:00-07:00',
    updatedAt: '2026-07-06T02:10:00-07:00',
    wardName: 'Koramangala Ward (151)',
    aiAnalysis: {
      category: 'industrial_smoke',
      severity: 'high',
      harmExplanation: 'Yellow smoke suggests the presence of nitrogen oxides (NOx) or sulphur dioxide (SO2), which can cause acid rain precursors, severe chemical pneumonitis, and throat irritation for sensitive populations.',
      recommendedAction: 'Alert Karnataka State Pollution Control Board (KSPCB). Request immediate environmental audit. Deploy inspectors to verify emission scrubber functionality.',
      confidenceScore: 0.98
    }
  },
  {
    id: 'rep-005',
    imageUrl: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=800&q=80',
    reporterUid: 'user-119',
    latitude: 12.9655,
    longitude: 77.6534,
    landmark: 'Jeevan Bhima Nagar Main Road, opposite Post Office',
    userDescription: 'Huge commercial dumping of wooden crates and wet vegetable waste outside the market. Fumes are terrible and stray cattle are scattering it.',
    status: 'submitted',
    createdAt: '2026-07-06T01:45:00-07:00',
    updatedAt: '2026-07-06T01:45:00-07:00',
    wardName: 'Jeevan Bhima Nagar Ward (115)',
    aiAnalysis: {
      category: 'illegal_dumping',
      severity: 'medium',
      harmExplanation: 'Decaying organic matter attracts vectors, generates foul odor (hydrogen sulfide/methane emissions), and causes general public nuisance in heavily pedestrianized commercial zones.',
      recommendedAction: 'Dispatch garbage compactor and 4 sanitary workers. Clean with eco-friendly chemical disinfectants to eliminate biological odor.',
      confidenceScore: 0.93
    }
  }
];

export const INITIAL_HOTSPOTS: HotspotPrediction[] = [
  {
    id: 'hot-001',
    geohash: 'tdr1vu',
    latitude: 12.9780,
    longitude: 77.6430,
    locationName: 'Indiranagar Double Road (Near Restaurant Hub)',
    incidentCount: 14,
    lastReportedAt: '2026-07-06T03:00:00-07:00',
    predictionScore: 0.92,
    predictedCategory: 'garbage_burning',
    riskStatus: 'critical',
    confidenceReasons: [
      'High rate of illegal trash accumulation over the last 72 hours.',
      'Socio-temporal pattern: Commercial vendors burn refuse between 11:00 PM and 2:00 AM to avoid fines.',
      'Calm wind speeds and temperature inversion predicted for the next 24 hours, magnifying smoke trap risk.'
    ]
  },
  {
    id: 'hot-002',
    geohash: 'tdr1vs',
    latitude: 12.9595,
    longitude: 77.6350,
    locationName: 'Domlur Inner Ring Road (Transit Corridor)',
    incidentCount: 8,
    lastReportedAt: '2026-07-05T18:30:00-07:00',
    predictionScore: 0.78,
    predictedCategory: 'dust_hazard',
    riskStatus: 'monitoring',
    confidenceReasons: [
      'Unpaved shoulder work and active subway utility excavations.',
      'Heavy truck traffic at night stirring up particulate silt.',
      'Lack of compliance with mist-sprinkling routines at active construction shafts.'
    ]
  },
  {
    id: 'hot-003',
    geohash: 'tdr1vk',
    latitude: 12.9390,
    longitude: 77.6210,
    locationName: 'Koramangala 1st Block (Sewerage Canal Bank)',
    incidentCount: 11,
    lastReportedAt: '2026-07-06T01:15:00-07:00',
    predictionScore: 0.85,
    predictedCategory: 'illegal_dumping',
    riskStatus: 'critical',
    confidenceReasons: [
      'Chronic unmonitored blind spot next to the primary drainage canal.',
      'Incremental household dumping spotted by civic cameras in consecutive morning periods.',
      'High seasonal rainfall likely to wash loose waste pile directly into canal, causing toxic overflow risks.'
    ]
  },
  {
    id: 'hot-004',
    geohash: 'tdr1ve',
    latitude: 12.9690,
    longitude: 77.6590,
    locationName: 'HAL Industrial Area Substation Perimeter',
    incidentCount: 4,
    lastReportedAt: '2026-07-04T08:00:00-07:00',
    predictionScore: 0.42,
    predictedCategory: 'industrial_smoke',
    riskStatus: 'clear',
    confidenceReasons: [
      'Routine maintenance cycle completed for local small boiler units.',
      'Enhanced scrubbers activated under recent municipal directives.',
      'High ventilation index forecast reducing local smog concentrations.'
    ]
  }
];
