/**
 * ShadeRoute — Ahmedabad Metro Heat & Shade Sample Dataset
 * 
 * DISCLAIMER: This data is illustrative and developed for the Metro Hacks PS-11 prototype.
 * Coordinates reflect realistic Ahmedabad Metro corridors (Old High Court, Kalupur, Thaltej, Vastral Gam).
 * Shade fractions and exposure multipliers simulate Ahmedabad summer peak solar radiation (April-June, 12PM-4PM).
 */

export const AHMEDABAD_METRO_STATIONS = [
  {
    id: 'old-high-court',
    name: 'Old High Court',
    line: 'East-West & North-South Interchange',
    coordinates: [23.0371, 72.5714],
    description: 'Central transfer junction between East-West & North-South corridors on Ashram Road.',
    averageDailyFootfall: 42000,
    heatZone: 'Dense Urban Mixed',
  },
  {
    id: 'kalupur',
    name: 'Kalupur (Ahmedabad Junction)',
    line: 'East-West Line',
    coordinates: [23.0232, 72.6002],
    description: 'High-density transit hub connecting Indian Railways Main Station and historic walled city.',
    averageDailyFootfall: 68000,
    heatZone: 'High Thermal Mass / Concrete Heavy',
  },
  {
    id: 'thaltej',
    name: 'Thaltej',
    line: 'East-West Line (West Terminus)',
    coordinates: [23.0515, 72.5186],
    description: 'Western terminal near SG Highway with wide multi-lane asphalt feeder roads.',
    averageDailyFootfall: 29000,
    heatZone: 'Wide Asphalt / Low Canopy Corridor',
  },
  {
    id: 'vastral-gam',
    name: 'Vastral Gam',
    line: 'East-West Line (East Terminus)',
    coordinates: [23.0038, 72.6568],
    description: 'Eastern terminal serving dense residential and industrial workforce zones.',
    averageDailyFootfall: 34000,
    heatZone: 'Open Industrial Periphery',
  },
  {
    id: 'commerce-six-roads',
    name: 'Commerce Six Roads',
    line: 'North-South Line',
    coordinates: [23.0425, 72.5532],
    description: 'Key university and commercial district station in Navrangpura.',
    averageDailyFootfall: 26000,
    heatZone: 'Moderate Foliage / Commercial Fringe',
  }
];

export const COMMUTER_ORIGINS = [
  {
    id: 'gujarat-university',
    name: 'Gujarat University Library & Campus',
    nearStation: 'commerce-six-roads',
    targetStationId: 'commerce-six-roads',
    coordinates: [23.0375, 72.5458],
    description: 'Student & faculty pedestrian hub on University Road.',
  },
  {
    id: 'income-tax-circle',
    name: 'Income Tax Circle / Ashram Road Offices',
    nearStation: 'old-high-court',
    targetStationId: 'old-high-court',
    coordinates: [23.0428, 72.5702],
    description: 'High-density corporate & government office cluster north of the station.',
  },
  {
    id: 'relief-road-bazaar',
    name: 'Relief Road Wholesale Market',
    nearStation: 'kalupur',
    targetStationId: 'kalupur',
    coordinates: [23.0285, 72.5912],
    description: 'Historic commercial street with intense pedestrian and hand-cart traffic.',
  },
  {
    id: 'sg-highway-hub',
    name: 'SG Highway Titanium City Center',
    nearStation: 'thaltej',
    targetStationId: 'thaltej',
    coordinates: [23.0460, 72.5140],
    description: 'Tech parks & retail pedestrian origin southwest of Thaltej station.',
  },
  {
    id: 'vastral-residential',
    name: 'Vastral Ring Road Housing Clusters',
    nearStation: 'vastral-gam',
    targetStationId: 'vastral-gam',
    coordinates: [23.0095, 72.6510],
    description: 'Dense middle-income residential quarter accessing eastern metro terminus.',
  }
];

/**
 * Sample Walking Routes between origins and metro stations.
 * Each route contains:
 * - fastest: direct route (often high solar exposure, wide roads)
 * - shaded: optimized route (utilizing tree-lined side streets, colonnades, building shadows)
 * 
 * Segment properties:
 * - id: unique string
 * - name: descriptive street name
 * - length: in meters
 * - shadeFraction: 0.0 (no shade) to 1.0 (complete canopy)
 * - exposureMultiplier: 1.0 (normal) to 1.8 (severe reflected heat from dark asphalt/glass)
 * - pathCoords: array of [lat, lng]
 * - surface: 'asphalt', 'paver', 'shaded_walkway'
 */
export const SAMPLE_ROUTES = [
  {
    id: 'route-old-high-court',
    originId: 'income-tax-circle',
    destinationStationId: 'old-high-court',
    title: 'Income Tax Circle → Old High Court Metro',
    context: 'Dense corporate corridor connecting Ashram Road business hubs to the interchange.',
    routes: {
      fastest: {
        id: 'fastest-ohc',
        type: 'fastest',
        label: 'Fastest Route (Ashram Road Arterial)',
        description: 'Direct walk down Ashram Road main carriageway. Wide 4-lane black asphalt with minimal tree canopy and harsh midday reflective glare.',
        segments: [
          {
            id: 'ohc-f-1',
            name: 'Ashram Road North Crossing',
            length: 220,
            shadeFraction: 0.15,
            exposureMultiplier: 1.7, // High asphalt albedo absorption
            surface: 'Dark Asphalt',
            pathCoords: [[23.0428, 72.5702], [23.0410, 72.5707]]
          },
          {
            id: 'ohc-f-2',
            name: 'Income Tax Flyover Under-Brim & Footpath',
            length: 280,
            shadeFraction: 0.25,
            exposureMultiplier: 1.5,
            surface: 'Concrete Curb',
            pathCoords: [[23.0410, 72.5707], [23.0390, 72.5710]]
          },
          {
            id: 'ohc-f-3',
            name: 'Ashram Road Metro Entry Plaza Approach',
            length: 190,
            shadeFraction: 0.10,
            exposureMultiplier: 1.8, // Open concrete apron with no cover
            surface: 'Interlocking Paver',
            pathCoords: [[23.0390, 72.5710], [23.0371, 72.5714]]
          }
        ]
      },
      shaded: {
        id: 'shaded-ohc',
        type: 'shaded',
        label: 'More Shade Route (Sabarmati Bank Tree Corridor)',
        description: 'Slightly indirect path winding through the Sabarmati Riverfront green buffer lane and mature neem trees along the Old High Court heritage perimeter.',
        segments: [
          {
            id: 'ohc-s-1',
            name: 'Income Tax West Lane (Neem Alley)',
            length: 240,
            shadeFraction: 0.78,
            exposureMultiplier: 1.05,
            surface: 'Tree-lined Brick Pavement',
            pathCoords: [[23.0428, 72.5702], [23.0412, 72.5694]]
          },
          {
            id: 'ohc-s-2',
            name: 'High Court Garden Boundary Covered Way',
            length: 310,
            shadeFraction: 0.85,
            exposureMultiplier: 0.95,
            surface: 'Dense Peepal & Banyan Canopy',
            pathCoords: [[23.0412, 72.5694], [23.0385, 72.5703]]
          },
          {
            id: 'ohc-s-3',
            name: 'Station West Canopy Arcade',
            length: 210,
            shadeFraction: 0.70,
            exposureMultiplier: 1.1,
            surface: 'Shaded Covered Walkway',
            pathCoords: [[23.0385, 72.5703], [23.0371, 72.5714]]
          }
        ]
      }
    }
  },
  {
    id: 'route-kalupur',
    originId: 'relief-road-bazaar',
    destinationStationId: 'kalupur',
    title: 'Relief Road Bazaar → Kalupur Metro Hub',
    context: 'Heavy pedestrian transit link in Ahmedabad’s historic commercial center.',
    routes: {
      fastest: {
        id: 'fastest-kalupur',
        type: 'fastest',
        label: 'Fastest Route (Direct Relief Road Avenue)',
        description: 'Straight route cutting straight through Relief Road market. Severe traffic exhaust heat, unshaded concrete pavement, and intense solar traps.',
        segments: [
          {
            id: 'klp-f-1',
            name: 'Relief Road Electronic Market Stretch',
            length: 340,
            shadeFraction: 0.18,
            exposureMultiplier: 1.65,
            surface: 'Hot Bitumen',
            pathCoords: [[23.0285, 72.5912], [23.0265, 72.5945]]
          },
          {
            id: 'klp-f-2',
            name: 'Kalupur Circle Traffic Bottleneck',
            length: 270,
            shadeFraction: 0.12,
            exposureMultiplier: 1.85, // Direct unbuffered sun plus vehicle heat
            surface: 'Asphalt Crossing',
            pathCoords: [[23.0265, 72.5945], [23.0245, 72.5975]]
          },
          {
            id: 'klp-f-3',
            name: 'Railway Forecourt Metro Concourse Link',
            length: 220,
            shadeFraction: 0.20,
            exposureMultiplier: 1.6,
            surface: 'Open Paver Forecourt',
            pathCoords: [[23.0245, 72.5975], [23.0232, 72.6002]]
          }
        ]
      },
      shaded: {
        id: 'shaded-kalupur',
        type: 'shaded',
        label: 'More Shade Route (Heritage Pol Colonnade & Archway Walk)',
        description: 'Routed through historic pol alleyways with multi-storey wooden haveli overhangs providing natural architectural solar shielding and passive draft cooling.',
        segments: [
          {
            id: 'klp-s-1',
            name: 'Zaveri Pol North Archway Lane',
            length: 360,
            shadeFraction: 0.82,
            exposureMultiplier: 0.9, // Haveli shadow & narrow canyon cooling
            surface: 'Flagstone Pol Lane',
            pathCoords: [[23.0285, 72.5912], [23.0268, 72.5938]]
          },
          {
            id: 'klp-s-2',
            name: 'Doshiwada Heritage Covered Bypath',
            length: 290,
            shadeFraction: 0.75,
            exposureMultiplier: 1.0,
            surface: 'Shaded Bazaar Arcade',
            pathCoords: [[23.0268, 72.5938], [23.0248, 72.5970]]
          },
          {
            id: 'klp-s-3',
            name: 'Station Sub-Terminal Shaded Verandah',
            length: 240,
            shadeFraction: 0.68,
            exposureMultiplier: 1.15,
            surface: 'Covered Transit Walkway',
            pathCoords: [[23.0248, 72.5970], [23.0232, 72.6002]]
          }
        ]
      }
    }
  },
  {
    id: 'route-thaltej',
    originId: 'sg-highway-hub',
    destinationStationId: 'thaltej',
    title: 'SG Highway Commercial Hub → Thaltej Metro',
    context: 'Suburban pedestrian feeder where commuters walk across broad multi-lane expressways.',
    routes: {
      fastest: {
        id: 'fastest-thaltej',
        type: 'fastest',
        label: 'Fastest Route (SG Highway Service Cut)',
        description: 'Direct walk alongside SG Highway service road. Zero vegetative cover, wide concrete barriers radiating thermal heat, and 100% afternoon sky exposure.',
        segments: [
          {
            id: 'thl-f-1',
            name: 'Titanium City Service Road Straight',
            length: 310,
            shadeFraction: 0.10,
            exposureMultiplier: 1.75,
            surface: 'Concrete Service Lane',
            pathCoords: [[23.0460, 72.5140], [23.0482, 72.5158]]
          },
          {
            id: 'thl-f-2',
            name: 'Thaltej Underpass Feeder Junction',
            length: 330,
            shadeFraction: 0.15,
            exposureMultiplier: 1.8,
            surface: 'Wide Asphalt Intersection',
            pathCoords: [[23.0482, 72.5158], [23.0502, 72.5175]]
          },
          {
            id: 'thl-f-3',
            name: 'Metro Pier 42 Open Footpath',
            length: 210,
            shadeFraction: 0.08,
            exposureMultiplier: 1.9,
            surface: 'Cracked Tile Walkway',
            pathCoords: [[23.0502, 72.5175], [23.0515, 72.5186]]
          }
        ]
      },
      shaded: {
        id: 'shaded-thaltej',
        type: 'shaded',
        label: 'More Shade Route (Hebatpur Residential Green Way)',
        description: 'Follows the quieter municipal garden perimeter of Hebatpur with planted bougainvillea trellises and Gulmohar canopy buffers.',
        segments: [
          {
            id: 'thl-s-1',
            name: 'Hebatpur Garden Western Fence Track',
            length: 340,
            shadeFraction: 0.72,
            exposureMultiplier: 1.05,
            surface: 'Tree-bordered Brick Trail',
            pathCoords: [[23.0460, 72.5140], [23.0480, 72.5145]]
          },
          {
            id: 'thl-s-2',
            name: 'Gulmohar Tree Residential Avenue',
            length: 350,
            shadeFraction: 0.65,
            exposureMultiplier: 1.15,
            surface: 'Perimeter Shaded Sidewalk',
            pathCoords: [[23.0480, 72.5145], [23.0508, 72.5168]]
          },
          {
            id: 'thl-s-3',
            name: 'Thaltej Station South Green Approach',
            length: 230,
            shadeFraction: 0.58,
            exposureMultiplier: 1.25,
            surface: 'Canopy Sheltered Path',
            pathCoords: [[23.0508, 72.5168], [23.0515, 72.5186]]
          }
        ]
      }
    }
  },
  {
    id: 'route-commerce',
    originId: 'gujarat-university',
    destinationStationId: 'commerce-six-roads',
    title: 'Gujarat University → Commerce Six Roads Metro',
    context: 'Academic last-mile pathway heavily traveled by students, faculty, and research scholars.',
    routes: {
      fastest: {
        id: 'fastest-comm',
        type: 'fastest',
        label: 'Fastest Route (University Main Road Direct)',
        description: 'Direct transit corridor along broad asphalt campus roadway with bare medians.',
        segments: [
          {
            id: 'com-f-1',
            name: 'University Circle Arterial Walk',
            length: 380,
            shadeFraction: 0.22,
            exposureMultiplier: 1.55,
            surface: 'Asphalt Pavement',
            pathCoords: [[23.0375, 72.5458], [23.0395, 72.5490]]
          },
          {
            id: 'com-f-2',
            name: 'Commerce Six Roads Commercial Strip',
            length: 360,
            shadeFraction: 0.18,
            exposureMultiplier: 1.65,
            surface: 'Concrete Pedestrian Walk',
            pathCoords: [[23.0395, 72.5490], [23.0425, 72.5532]]
          }
        ]
      },
      shaded: {
        id: 'shaded-comm',
        type: 'shaded',
        label: 'More Shade Route (Campus Botanical Buffer Path)',
        description: 'Takes the shaded internal pedestrian lane through Gujarat College arboretum and library green promenade.',
        segments: [
          {
            id: 'com-s-1',
            name: 'Campus Arboretum Walkway',
            length: 420,
            shadeFraction: 0.88,
            exposureMultiplier: 0.85,
            surface: 'Earthen Shaded Trail',
            pathCoords: [[23.0375, 72.5458], [23.0402, 72.5485]]
          },
          {
            id: 'com-s-2',
            name: 'Navrangpura Tree Canopy Backstreet',
            length: 390,
            shadeFraction: 0.74,
            exposureMultiplier: 1.05,
            surface: 'Tree Covered Sidewalk',
            pathCoords: [[23.0402, 72.5485], [23.0425, 72.5532]]
          }
        ]
      }
    }
  },
  {
    id: 'route-vastral',
    originId: 'vastral-residential',
    destinationStationId: 'vastral-gam',
    title: 'Vastral Residential Clusters → Vastral Gam Metro',
    context: 'Perimeter workforce feeder connecting eastern housing colonies to the metro terminal.',
    routes: {
      fastest: {
        id: 'fastest-vastral',
        type: 'fastest',
        label: 'Fastest Route (Direct 100ft Ring Arterial)',
        description: 'Direct walk along open multi-lane asphalt highway approach with high vehicular heat reflection.',
        segments: [
          {
            id: 'vas-f-1',
            name: 'Vastral Ring Feeder Straight',
            length: 330,
            shadeFraction: 0.12,
            exposureMultiplier: 1.70,
            surface: 'Open Asphalt Corridor',
            pathCoords: [[23.0095, 72.6510], [23.0070, 72.6535]]
          },
          {
            id: 'vas-f-2',
            name: 'Terminal Apron Intersection Cross',
            length: 310,
            shadeFraction: 0.16,
            exposureMultiplier: 1.80,
            surface: 'Concrete Crossing',
            pathCoords: [[23.0070, 72.6535], [23.0038, 72.6568]]
          }
        ]
      },
      shaded: {
        id: 'shaded-vastral',
        type: 'shaded',
        label: 'More Shade Route (Municipal Green Belt & School Lane)',
        description: 'Walks through tree-bordered society internal avenue and municipal school green plantation strip.',
        segments: [
          {
            id: 'vas-s-1',
            name: 'Vastral Nagar Tree Promenade',
            length: 370,
            shadeFraction: 0.80,
            exposureMultiplier: 0.95,
            surface: 'Neem & Peepal Shaded Pavement',
            pathCoords: [[23.0095, 72.6510], [23.0065, 72.6542]]
          },
          {
            id: 'vas-s-2',
            name: 'East Metro Park Covered Approach',
            length: 320,
            shadeFraction: 0.72,
            exposureMultiplier: 1.10,
            surface: 'Canopy Sheltered Footway',
            pathCoords: [[23.0065, 72.6542], [23.0038, 72.6568]]
          }
        ]
      }
    }
  }
];

/**
 * Hotspots Dataset for City Heat & Shade Dashboard
 * At least 8-10 records with complete evaluation metrics.
 * 
 * Transparent Scoring Formula:
 * Priority = 0.40 * exposureScore + 0.30 * footfallScore + 0.20 * vulnerabilityScore + 0.10 * feasibilityScore
 * 
 * exposureScore = 100 - shadePercentage
 * All metrics 0-100 normalized.
 */
export const INITIAL_HOTSPOTS = [
  {
    id: 'hs-kalupur-forecourt',
    name: 'Kalupur Railway Forecourt & Transit Link',
    metroStationId: 'kalupur',
    metroStationName: 'Kalupur (Ahmedabad Junction)',
    coordinates: [23.0245, 72.5985],
    segmentLength: 420, // meters
    shadePercentage: 14, // 14% shade (86% exposed)
    pedestrianFootfall: 92, // 0-100 index (representing ~28,000 daily walkers)
    vulnerabilityScore: 88, // high elderly, heavy luggage, intercity transit
    feasibilityScore: 78, // open plaza allows modular tension fabric & tensile structures
    recommendedIntervention: 'Shade Canopy / Tension Shelter',
    interventionsSupported: ['shelter', 'trees', 'both'],
    notes: 'Major multi-modal choke point with zero trees. Afternoon pavement temperatures exceed 56°C.',
    defaultBudgetEstimate: 480000,
    expectedExpectedPedestriansDaily: 28500
  },
  {
    id: 'hs-ashram-road-junction',
    name: 'Ashram Road North Pedestrian Crosswalk',
    metroStationId: 'old-high-court',
    metroStationName: 'Old High Court',
    coordinates: [23.0415, 72.5705],
    segmentLength: 380,
    shadePercentage: 18,
    pedestrianFootfall: 85,
    vulnerabilityScore: 82,
    feasibilityScore: 65, // dense subterranean utilities need above-ground cantilever canopies
    recommendedIntervention: 'Both (Hybrid Urban Canopy)',
    interventionsSupported: ['trees', 'shelter', 'both'],
    notes: 'Crucial interchange connection between BRTS and Metro line 1. Long signal waiting times in direct sun.',
    defaultBudgetEstimate: 520000,
    expectedExpectedPedestriansDaily: 22000
  },
  {
    id: 'hs-thaltej-service-feeder',
    name: 'SG Highway Thaltej Underpass Access',
    metroStationId: 'thaltej',
    metroStationName: 'Thaltej',
    coordinates: [23.0490, 72.5165],
    segmentLength: 510,
    shadePercentage: 12,
    pedestrianFootfall: 74,
    vulnerabilityScore: 76,
    feasibilityScore: 84, // wide verge allows deep soil tree planting pits
    recommendedIntervention: 'Tree Planting (Native Neem/Peepal)',
    interventionsSupported: ['trees', 'shelter', 'both'],
    notes: 'Wide 40m right-of-way creates extreme heat island effect with dark asphalt radiating continuous thermal flux.',
    defaultBudgetEstimate: 350000,
    expectedExpectedPedestriansDaily: 16500
  },
  {
    id: 'hs-vastral-ring-approach',
    name: 'Vastral Gam East Terminal Ring Approach',
    metroStationId: 'vastral-gam',
    metroStationName: 'Vastral Gam',
    coordinates: [23.0065, 72.6540],
    segmentLength: 460,
    shadePercentage: 16,
    pedestrianFootfall: 78,
    vulnerabilityScore: 80, // industrial shift workers, early afternoon exposure
    feasibilityScore: 90, // very wide sidewalks, zero underground gas pipes
    recommendedIntervention: 'Both (Hybrid Urban Canopy)',
    interventionsSupported: ['trees', 'shelter', 'both'],
    notes: 'Unsheltered eastern residential corridor with high concentration of factory workers walking at 2 PM shift change.',
    defaultBudgetEstimate: 420000,
    expectedExpectedPedestriansDaily: 19000
  },
  {
    id: 'hs-relief-road-chawk',
    name: 'Relief Road Wholesale Market Chawk',
    metroStationId: 'kalupur',
    metroStationName: 'Kalupur',
    coordinates: [23.0272, 72.5930],
    segmentLength: 320,
    shadePercentage: 22,
    pedestrianFootfall: 88,
    vulnerabilityScore: 84, // street vendors and porters with prolonged standing hours
    feasibilityScore: 52, // narrow heritage street requires building-mounted retractable shades
    recommendedIntervention: 'Shade Canopy / Tension Shelter',
    interventionsSupported: ['shelter', 'both'],
    notes: 'Severe urban canyon heat trapping. High heat stroke risks among manual load-carrying workers.',
    defaultBudgetEstimate: 310000,
    expectedExpectedPedestriansDaily: 24000
  },
  {
    id: 'hs-commerce-junction',
    name: 'Commerce Six Roads University Gateway',
    metroStationId: 'commerce-six-roads',
    metroStationName: 'Commerce Six Roads',
    coordinates: [23.0405, 72.5510],
    segmentLength: 340,
    shadePercentage: 24,
    pedestrianFootfall: 70,
    vulnerabilityScore: 68,
    feasibilityScore: 86, // university campus boundary has ample verge for rapid tree planting
    recommendedIntervention: 'Tree Planting (Native Neem/Peepal)',
    interventionsSupported: ['trees', 'shelter', 'both'],
    notes: 'Student commuter feeder with open bus interchange waiting spots lacking overhead shelter.',
    defaultBudgetEstimate: 260000,
    expectedExpectedPedestriansDaily: 14000
  },
  {
    id: 'hs-income-tax-plaza',
    name: 'Income Tax Circle Pedestrian Subway Exit',
    metroStationId: 'old-high-court',
    metroStationName: 'Old High Court',
    coordinates: [23.0430, 72.5695],
    segmentLength: 290,
    shadePercentage: 20,
    pedestrianFootfall: 76,
    vulnerabilityScore: 74,
    feasibilityScore: 72,
    recommendedIntervention: 'Shade Canopy / Tension Shelter',
    interventionsSupported: ['shelter', 'trees', 'both'],
    notes: 'Pedestrians exiting dark cool underpass hit sudden blast of 44°C radiant sun with no transition canopy.',
    defaultBudgetEstimate: 290000,
    expectedExpectedPedestriansDaily: 15500
  },
  {
    id: 'hs-vastral-market-road',
    name: 'Vastral Gam Friday Bazaar Connector',
    metroStationId: 'vastral-gam',
    metroStationName: 'Vastral Gam',
    coordinates: [23.0020, 72.6590],
    segmentLength: 370,
    shadePercentage: 19,
    pedestrianFootfall: 64,
    vulnerabilityScore: 72,
    feasibilityScore: 82,
    recommendedIntervention: 'Tree Planting (Native Neem/Peepal)',
    interventionsSupported: ['trees', 'shelter', 'both'],
    notes: 'Local market feeder road with completely open sky exposure during peak vegetable trade hours.',
    defaultBudgetEstimate: 280000,
    expectedExpectedPedestriansDaily: 11500
  },
  {
    id: 'hs-thaltej-drive-in',
    name: 'Drive-In Cinema Road Feeder Corridor',
    metroStationId: 'thaltej',
    metroStationName: 'Thaltej',
    coordinates: [23.0535, 72.5220],
    segmentLength: 410,
    shadePercentage: 26,
    pedestrianFootfall: 60,
    vulnerabilityScore: 64,
    feasibilityScore: 88,
    recommendedIntervention: 'Tree Planting (Native Neem/Peepal)',
    interventionsSupported: ['trees', 'shelter', 'both'],
    notes: 'Wide divided avenue with wide medians capable of accommodating continuous bioswale tree rows.',
    defaultBudgetEstimate: 320000,
    expectedExpectedPedestriansDaily: 9800
  }
];

export const AHMEDABAD_HEAT_ADVISORY = {
  city: 'Ahmedabad, Gujarat',
  currentSeason: 'Summer Peak Simulation (May Heatwave Index)',
  ambientTempC: 43.8,
  heatIndexC: 48.2,
  uvIndex: 11,
  uvLevel: 'Extreme (Purple Alert)',
  surfaceAsphaltTempC: 57.5,
  advisoryAlert: 'High Heat Hazard Warning in effect between 11:30 AM and 4:30 PM.',
  guidelines: [
    {
      title: 'Active Hydration Routine',
      tip: 'Drink at least 250ml water or oral rehydration solution (ORS / lemon water) before departing the air-conditioned metro concourse.',
      icon: 'droplet'
    },
    {
      title: 'Mandatory Shade Breaks',
      tip: 'Pause every 4 to 5 minutes under tree canopies or shaded awnings to allow core body heat dissipation.',
      icon: 'shield'
    },
    {
      title: 'Surface Albedo Caution',
      tip: 'Dark asphalt carriageways radiate up to 14°C higher heat than shaded pavers. Avoid walking along unshaded vehicular lanes.',
      icon: 'sun'
    },
    {
      title: 'Protective Headwear',
      tip: 'Carry an umbrella, broad-brimmed cotton cap, or light cotton scarf (gamcha) to buffer direct solar head radiation.',
      icon: 'umbrella'
    }
  ]
};
