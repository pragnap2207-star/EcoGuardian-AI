import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/firebaseAdmin';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = 3000;

// Enable JSON body parsing with high limit for base64 image uploads
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Helper to seed database if empty
async function seedDatabaseIfEmpty() {
  try {
    console.log('[Database] Checking if "reports" collection is populated...');
    const reportsRef = db.collection('reports');
    const snapshot = await reportsRef.limit(1).get();

    if (snapshot.empty) {
      console.log('[Database] Firestore "reports" is empty. Seeding initial data...');
      
      const INITIAL_MOCK_REPORTS = [
        {
          id: 'rep-001',
          imageUrl: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80',
          reporterUid: 'user-771',
          latitude: 12.9784,
          longitude: 77.6408,
          landmark: 'Behind Indiranagar Metro Station, Lane 4',
          wardName: 'Indiranagar Ward (112)',
          userDescription: 'Some local commercial vendors are dumping plastics and setting them on fire late at night. The smoke is black and suffocating.',
          status: 'submitted',
          createdAt: '2026-07-05T22:30:00.000Z',
          updatedAt: '2026-07-05T22:30:00.000Z',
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
          imageUrl: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=800&q=80',
          reporterUid: 'user-882',
          latitude: 12.9610,
          longitude: 77.6387,
          landmark: 'Near Domlur Flyover, Underpass Corner',
          wardName: 'Domlur Ward (113)',
          userDescription: 'Enormous pile of household garbage, construction debris, and rotten food waste dumped right on the footpath. Pedestrians have to walk on the busy road.',
          status: 'dispatched',
          createdAt: '2026-07-05T09:15:00.000Z',
          updatedAt: '2026-07-05T14:20:00.000Z',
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
          imageUrl: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80',
          reporterUid: 'user-104',
          latitude: 12.9645,
          longitude: 77.6432,
          landmark: 'HAL Road, Adjacent to Elite Apartments construction site',
          wardName: 'HAL Ward (114)',
          userDescription: 'The apartment builders are storing fine sand and dry cement on the roadside without any wet covers. Windy conditions are blowing thick clouds of dust across the main traffic corridor.',
          status: 'resolved',
          createdAt: '2026-07-04T11:00:00.000Z',
          updatedAt: '2026-07-04T17:30:00.000Z',
          aiAnalysis: {
            category: 'dust_hazard',
            severity: 'medium',
            harmExplanation: 'Uncontrolled silica and cement dust elevate ambient PM10 concentrations, causing severe allergic reactions, bronchitis, and reducing visibility on active high-speed commuter routes.',
            recommendedAction: 'Issue fine to construction supervisor under NGT (National Green Tribunal) dust control guidelines. Apply water tankers to suppress dust and cover dry stockpiles with tarpaulin sheets.',
            confidenceScore: 0.91
          },
          resolutionDetails: {
            resolvedAt: '2026-07-04T17:30:00.000Z',
            resolvedBy: 'Officer Suresh Kumar (Zonal Health Inspector)',
            resolutionImageUrl: 'https://images.unsplash.com/photo-1618477388954-7852f32655ec?auto=format&fit=crop&w=800&q=80',
            comments: 'Site inspected. Builders fined Rs. 25,000 for non-compliance. All sand piles have been covered with green tarpaulin. Road watered down to suppress lingering dust particles.'
          }
        },
        {
          id: 'rep-004',
          imageUrl: 'https://images.unsplash.com/photo-1569163139599-0f4517e36f51?auto=format&fit=crop&w=800&q=80',
          reporterUid: 'user-309',
          latitude: 12.9352,
          longitude: 77.6244,
          landmark: 'Koramangala 4th Block, Industrial Extension Border',
          wardName: 'Koramangala Ward (151)',
          userDescription: 'A small-scale dyeing unit is venting dark yellow chemical smoke directly into the air at night. Extremely chemical smell.',
          status: 'submitted',
          createdAt: '2026-07-06T02:10:00.000Z',
          updatedAt: '2026-07-06T02:10:00.000Z',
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
          wardName: 'Indiranagar Ward (112)',
          userDescription: 'Huge commercial dumping of wooden crates and wet vegetable waste outside the market. Fumes are terrible and stray cattle are scattering it.',
          status: 'submitted',
          createdAt: '2026-07-06T01:45:00.000Z',
          updatedAt: '2026-07-06T01:45:00.000Z',
          aiAnalysis: {
            category: 'illegal_dumping',
            severity: 'medium',
            harmExplanation: 'Accumulation of organic waste creates a foul odor and sanitary risks, drawing feral animals and pests while causing aesthetic blight.',
            recommendedAction: 'Clear piles. Setup no-littering barricades.',
            confidenceScore: 0.90
          }
        }
      ];

      for (const report of INITIAL_MOCK_REPORTS) {
        await reportsRef.doc(report.id).set(report);
      }
      console.log('[Database] Seeding complete! Added 5 mock reports.');
    } else {
      console.log('[Database] "reports" collection already has data. Skipping seeding.');
    }
  } catch (error) {
    console.error('[Database] Seeding check/execution failed:', error);
  }
}

// Ensure both /api/* and direct /* paths map cleanly to satisfy all integration patterns

// 1. GET /reports or /api/reports
const handleGetReports = async (req: express.Request, res: express.Response) => {
  try {
    const snapshot = await db.collection('reports').orderBy('createdAt', 'desc').get();
    const reports: any[] = [];
    snapshot.forEach(docSnap => {
      reports.push({ ...docSnap.data() });
    });
    res.status(200).json(reports);
  } catch (error: any) {
    console.error('[API] Error getting reports:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch reports' });
  }
};

app.get('/reports', handleGetReports);
app.get('/api/reports', handleGetReports);


// 2. POST /reports or /api/reports
const handlePostReport = async (req: express.Request, res: express.Response) => {
  try {
    const {
      imageUrl,
      reporterUid,
      latitude,
      longitude,
      landmark,
      wardName,
      userDescription,
      aiAnalysis
    } = req.body;

    if (!imageUrl || latitude === undefined || longitude === undefined || !landmark) {
      return res.status(400).json({ error: 'Missing required parameters: imageUrl, latitude, longitude, and landmark are required.' });
    }

    const reportId = 'rep-' + Math.floor(100 + Math.random() * 900);
    const createdAt = new Date().toISOString();

    // Default high-quality fallback AI Analysis if none is supplied
    const defaultAiAnalysis = aiAnalysis || {
      category: 'illegal_dumping',
      severity: 'medium',
      harmExplanation: 'Accumulation of organic and non-biodegradable waste reported on landmark street.',
      recommendedAction: 'Dispatch Ward Level Sanitation Crew to inspect coordinates.',
      confidenceScore: 0.85
    };

    const newReport = {
      id: reportId,
      imageUrl,
      reporterUid: reporterUid || 'citizen-anon',
      latitude: Number(latitude),
      longitude: Number(longitude),
      landmark,
      wardName: wardName || (Number(latitude) > 12.965 ? 'Indiranagar Ward (112)' : 'Domlur Ward (113)'),
      userDescription: userDescription || '',
      status: 'submitted',
      createdAt,
      updatedAt: createdAt,
      aiAnalysis: defaultAiAnalysis
    };

    await db.collection('reports').doc(reportId).set(newReport);
    console.log(`[API] Report ${reportId} created successfully.`);
    res.status(201).json(newReport);
  } catch (error: any) {
    console.error('[API] Error creating report:', error);
    res.status(500).json({ error: error.message || 'Failed to create report' });
  }
};

app.post('/reports', handlePostReport);
app.post('/api/reports', handlePostReport);


// 3. GET /dashboard or /api/dashboard
const handleGetDashboard = async (req: express.Request, res: express.Response) => {
  try {
    const snapshot = await db.collection('reports').get();
    const reports: any[] = [];
    snapshot.forEach(docSnap => {
      reports.push(docSnap.data());
    });

    const totalReports = reports.length;
    const resolvedCount = reports.filter(r => r.status === 'resolved').length;
    const activeComplaints = totalReports - resolvedCount;
    const highSeverityCount = reports.filter(r => r.aiAnalysis?.severity === 'high' && r.status !== 'resolved').length;
    
    const resolutionRate = totalReports > 0 ? Math.round((resolvedCount / totalReports) * 100) : 0;

    // Categories counter
    const categoryCounts: Record<string, number> = {
      garbage_burning: 0,
      illegal_dumping: 0,
      industrial_smoke: 0,
      dust_hazard: 0
    };

    reports.forEach(r => {
      const cat = r.aiAnalysis?.category;
      if (cat && cat in categoryCounts) {
        categoryCounts[cat]++;
      }
    });

    res.status(200).json({
      totalReports,
      resolvedCount,
      activeComplaints,
      highSeverityCount,
      resolutionRate,
      categoryCounts,
      refreshedAt: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('[API] Error computing dashboard:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch dashboard metrics' });
  }
};

app.get('/dashboard', handleGetDashboard);
app.get('/api/dashboard', handleGetDashboard);


// 4. PATCH /reports/:id or /api/reports/:id (Bonus to support status flow persistence)
const handlePatchReport = async (req: express.Request, res: express.Response) => {
  try {
    const { id } = req.params;
    const { status, comments, resolutionImageUrl } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status parameter is required.' });
    }

    const docRef = db.collection('reports').doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const updateData: any = {
      status,
      updatedAt: new Date().toISOString()
    };

    if (status === 'resolved') {
      updateData.resolutionDetails = {
        resolvedAt: new Date().toISOString(),
        resolvedBy: 'Officer Lakshmi (Zonal Health Inspector)',
        comments: comments || 'Sanitized and inspected.',
        resolutionImageUrl: resolutionImageUrl || 'https://images.unsplash.com/photo-1618477388954-7852f32655ec?auto=format&fit=crop&w=800&q=80'
      };
    }

    await docRef.update(updateData);
    const updatedDocSnap = await docRef.get();
    res.status(200).json(updatedDocSnap.data());
  } catch (error: any) {
    console.error('[API] Error updating report:', error);
    res.status(500).json({ error: error.message || 'Failed to update report' });
  }
};

app.patch('/reports/:id', handlePatchReport);
app.patch('/api/reports/:id', handlePatchReport);
app.put('/reports/:id', handlePatchReport);
app.put('/api/reports/:id', handlePatchReport);


// 5. GET /predictions or /api/predictions
const handleGetPredictions = async (req: express.Request, res: express.Response) => {
  try {
    // Fetch current reports from DB
    const snapshot = await db.collection('reports').get();
    const reports: any[] = [];
    snapshot.forEach(docSnap => {
      reports.push(docSnap.data());
    });

    // We can simulate historical counts and scores based on existing reports!
    const indiranagarCount = reports.filter(r => r.wardName?.includes('112') || r.latitude > 12.97).length;
    const domlurCount = reports.filter(r => r.wardName?.includes('113') || (r.latitude > 12.95 && r.latitude <= 12.97)).length;
    const koramangalaCount = reports.filter(r => r.wardName?.includes('151') || r.latitude <= 12.94).length;
    const halCount = reports.filter(r => r.wardName?.includes('114') || r.wardName?.includes('115') || (r.latitude > 12.94 && r.latitude <= 12.95)).length;

    const baseHotspots = [
      {
        id: 'pred-hot-001',
        geohash: 'tdr1vu',
        latitude: 12.9780,
        longitude: 77.6430,
        locationName: 'Indiranagar Double Road (Restaurant Hub)',
        baseCount: 14,
        matchingReportsCount: indiranagarCount,
        predictedCategory: 'garbage_burning' as const,
        baseScore: 0.88,
        confidenceReasons: [
          'High rate of illegal trash accumulation over the last 72 hours.',
          'Socio-temporal pattern: Commercial vendors burn refuse between 11:00 PM and 2:00 AM to avoid fines.',
          'Calm wind speeds and temperature inversion predicted for the next 24 hours, magnifying smoke trap risk.'
        ]
      },
      {
        id: 'pred-hot-002',
        geohash: 'tdr1vs',
        latitude: 12.9595,
        longitude: 77.6350,
        locationName: 'Domlur Inner Ring Road (Transit Corridor)',
        baseCount: 8,
        matchingReportsCount: domlurCount,
        predictedCategory: 'dust_hazard' as const,
        baseScore: 0.72,
        confidenceReasons: [
          'Unpaved shoulder work and active subway utility excavations.',
          'Heavy truck traffic at night stirring up particulate silt.',
          'Lack of compliance with mist-sprinkling routines at active construction shafts.'
        ]
      },
      {
        id: 'pred-hot-003',
        geohash: 'tdr1vk',
        latitude: 12.9390,
        longitude: 77.6210,
        locationName: 'Koramangala 1st Block (Sewerage Canal Bank)',
        baseCount: 11,
        matchingReportsCount: koramangalaCount,
        predictedCategory: 'illegal_dumping' as const,
        baseScore: 0.82,
        confidenceReasons: [
          'Chronic unmonitored blind spot next to the primary drainage canal.',
          'Incremental household dumping spotted by civic cameras in consecutive morning periods.',
          'High seasonal rainfall likely to wash loose waste pile directly into canal, causing toxic overflow risks.'
        ]
      },
      {
        id: 'pred-hot-004',
        geohash: 'tdr1ve',
        latitude: 12.9690,
        longitude: 77.6590,
        locationName: 'HAL Industrial Area Substation Perimeter',
        baseCount: 4,
        matchingReportsCount: halCount,
        predictedCategory: 'industrial_smoke' as const,
        baseScore: 0.45,
        confidenceReasons: [
          'Routine maintenance cycle completed for local small boiler units.',
          'Enhanced scrubbers activated under recent municipal directives.',
          'High ventilation index forecast reducing local smog concentrations.'
        ]
      }
    ];

    let hotspots = baseHotspots.map(bh => {
      const incidentCount = bh.baseCount + bh.matchingReportsCount;
      const predictionScore = Math.min(0.99, bh.baseScore + (bh.matchingReportsCount * 0.04));
      
      let riskStatus: 'low' | 'medium' | 'high' | 'critical' = 'low';
      if (predictionScore >= 0.90) riskStatus = 'critical';
      else if (predictionScore >= 0.75) riskStatus = 'high';
      else if (predictionScore >= 0.50) riskStatus = 'medium';

      return {
        id: bh.id,
        geohash: bh.geohash,
        latitude: bh.latitude,
        longitude: bh.longitude,
        locationName: bh.locationName,
        incidentCount,
        lastReportedAt: reports.length > 0 ? reports[0].createdAt : new Date().toISOString(),
        predictionScore,
        predictedCategory: bh.predictedCategory,
        riskStatus,
        confidenceReasons: bh.confidenceReasons
      };
    });

    // Find the absolute highest score hotspot as the predicted overall peak
    let peakHotspot = [...hotspots].sort((a, b) => b.predictionScore - a.predictionScore)[0];

    // Compute dynamic trends
    const totalCount = reports.length;
    const basePm25 = 120 + (totalCount * 8);

    let trends = [
      { time: '08:00 AM', pm25: Math.round(basePm25 * 0.85), historicalIncidents: 4, predictedIncidents: 5 },
      { time: '12:00 PM', pm25: Math.round(basePm25 * 0.70), historicalIncidents: 6, predictedIncidents: 7 },
      { time: '04:00 PM', pm25: Math.round(basePm25 * 0.95), historicalIncidents: 9, predictedIncidents: 11 },
      { time: '08:00 PM', pm25: Math.round(basePm25 * 1.25), historicalIncidents: 15, predictedIncidents: 18 },
      { time: '12:00 AM', pm25: Math.round(basePm25 * 1.45), historicalIncidents: 22, predictedIncidents: 26 },
      { time: '04:00 AM', pm25: Math.round(basePm25 * 1.10), historicalIncidents: 11, predictedIncidents: 14 }
    ];

    let overallRiskValue = Math.round(peakHotspot.predictionScore * 100);
    let overallRiskStatus: 'low' | 'medium' | 'high' | 'critical' = 'low';
    if (overallRiskValue >= 90) overallRiskStatus = 'critical';
    else if (overallRiskValue >= 75) overallRiskStatus = 'high';
    else if (overallRiskValue >= 50) overallRiskStatus = 'medium';

    let overallRiskGauge = {
      value: overallRiskValue,
      label: overallRiskStatus.toUpperCase(),
      status: overallRiskStatus,
      description: `Risk model indicates elevated vector indices. Area: ${peakHotspot.locationName}`
    };

    // If API key is present, let's optionally synthesize / enrich predictions using Gemini
    if (process.env.GEMINI_API_KEY) {
      try {
        console.log('[API] GEMINI_API_KEY detected. Prompting Gemini for predictive context...');
        const ai = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build'
            }
          }
        });

        const prompt = `Analyze these raw complaints data: ${JSON.stringify(reports.slice(0, 5))}. Forecast pollution risk metrics. Return only a valid JSON with this format:
        {
          "summary": {
            "hotspotName": "prediction location",
            "riskLevel": "critical" or "high" or "medium" or "low",
            "expectedCategory": "garbage_burning" or "illegal_dumping" or "industrial_smoke" or "dust_hazard",
            "confidencePercentage": 94
          }
        }`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json'
          }
        });

        if (response.text) {
          const parsed = JSON.parse(response.text.trim());
          if (parsed?.summary) {
            console.log('[API] Gemini custom summary loaded:', parsed.summary);
            overallRiskValue = parsed.summary.confidencePercentage || overallRiskValue;
            overallRiskStatus = parsed.summary.riskLevel || overallRiskStatus;
            
            // Sync overall peak details
            peakHotspot = {
              ...peakHotspot,
              locationName: parsed.summary.hotspotName || peakHotspot.locationName,
              predictedCategory: parsed.summary.expectedCategory || peakHotspot.predictedCategory,
              predictionScore: overallRiskValue / 100,
              riskStatus: overallRiskStatus
            };

            overallRiskGauge = {
              value: overallRiskValue,
              label: overallRiskStatus.toUpperCase(),
              status: overallRiskStatus,
              description: `Gemini AI analysis forecasts ${overallRiskStatus} risk of ${peakHotspot.predictedCategory.replace('_', ' ')} in ${peakHotspot.locationName}.`
            };
          }
        }
      } catch (geminiErr) {
        console.warn('[API] Gemini enrichment skipped or timed out. Using standard mathematical forecast model.', geminiErr);
      }
    }

    res.status(200).json({
      hotspots,
      trends,
      overallRiskGauge,
      summary: {
        hotspotName: peakHotspot.locationName,
        riskLevel: peakHotspot.riskStatus,
        expectedCategory: peakHotspot.predictedCategory,
        confidencePercentage: overallRiskValue
      },
      lastUpdated: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('[API] Predictions generation failed:', error);
    res.status(500).json({ error: error.message || 'Failed to generate predictions' });
  }
};

app.get('/predictions', handleGetPredictions);
app.get('/api/predictions', handleGetPredictions);


// Setup Dev / Production server environment
async function startServer() {
  // Seed the database
  await seedDatabaseIfEmpty();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('[Environment] Mounted Vite Middleware in Dev Mode.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('[Environment] Serving production static files from dist/');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] EcoGuardian AI Server running at http://localhost:${PORT}`);
  });
}

startServer();
