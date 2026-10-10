# ShadeRoute — Beat the Heat (Ahmedabad Metro)
> **Tagline:** Walk cooler. Travel smarter.  
> **Hackathon:** Metro Hacks | Problem Statement PS-11: Beat the Heat  
> **Focus Region:** Ahmedabad, Gujarat (Gujarat Metro Rail Corporation - GMRC Corridor)

---

## 🌟 Executive Summary

**ShadeRoute** is a heat-aware last-mile walking planner and municipal climate infrastructure dashboard designed for metro commuters in Ahmedabad, Gujarat. During peak summer heatwaves, ambient temperatures in Ahmedabad frequently surpass 44°C (with surface asphalt exceeding 56°C), turning even an 800m last-mile walking connection into a dangerous cardiovascular and heat-exhaustion hazard.

ShadeRoute solves this by:
1. **Recommending walking routes with verified canopy and building shade coverage.**
2. **Quantifying unshaded exposure distance and physiological heat burden.**
3. **Transparently ranking urban street segments for municipal shade investments (tree planting & tension shelters).**
4. **Providing a dynamic What-If Investment Simulator with LocalStorage persistence.**
5. **Operating with 100% offline resilience via schematic topological network rendering if map tiles fail.**

---

## 🚀 How to Run the Project Locally

```bash
# 1. Navigate to the project root directory
cd "d:\Hackathons Project\metro hacks"

# 2. Install dependencies (if not already installed)
npm install

# 3. Start the local development server
npm run dev

# 4. Open your browser at:
http://localhost:5173/
```

To validate production compilation:
```bash
npm run build
```

---

## 📂 Key Files & Architecture

| File Path | Role & Contents |
|:---|:---|
| [`src/utils/heatCalculations.js`](file:///d:/Hackathons%20Project/metro%20hacks/src/utils/heatCalculations.js) | **Core Mathematical Engine**: Implements `exposedDistance`, `heatBurden`, `calculateRouteScore`, `calculateHotspotPriority`, and `calculateProjectedScenario`. |
| [`src/data/ahmedabadData.js`](file:///d:/Hackathons%20Project/metro%20hacks/src/data/ahmedabadData.js) | **Sample Ahmedabad Dataset**: Stations (Old High Court, Kalupur, Thaltej, Vastral Gam, Commerce Six Roads), origin hubs, segmented routes, and 9 evaluated hotspot corridors. |
| [`src/components/CommuterPlanner.jsx`](file:///d:/Hackathons%20Project/metro%20hacks/src/components/CommuterPlanner.jsx) | **Module A (Commuter Planner)**: Interactive origin/destination switcher, Fastest vs More Shade comparison, segment breakdown, and AMC Heat Action Plan advisory panel. |
| [`src/components/CityDashboard.jsx`](file:///d:/Hackathons%20Project/metro%20hacks/src/components/CityDashboard.jsx) | **Module B (City Dashboard & Investment Simulator)**: 4 KPI metric cards, Leaflet hotspot map, What-If scenario sliders (budget & shade boost) with LocalStorage persistence, and ranked multi-criteria infrastructure table. |
| [`src/components/ProjectInsights.jsx`](file:///d:/Hackathons%20Project/metro%20hacks/src/components/ProjectInsights.jsx) | **Module C (Project Insights)**: #1 Hotspot spotlight deep dive (Kalupur Forecourt), root cause breakdown, 3-phase roadmap, CSV export generator, and printable planner brief. |
| [`src/components/MapViewer.jsx`](file:///d:/Hackathons%20Project/metro%20hacks/src/components/MapViewer.jsx) | **Map Component**: Leaflet rendering with color-coded polylines (Green >65%, Amber 35-65%, Red <35%), custom HTML markers, and instant SVG schematic fallback for offline resilience. |
| [`src/components/Sidebar.jsx`](file:///d:/Hackathons%20Project/metro%20hacks/src/components/Sidebar.jsx) | **Persistent Navigation**: Responsive sidebar for desktop with real-time Ahmedabad microclimate index, and mobile collapsible drawer. |

---

## 🧮 Mathematical Scoring Formulas

### 1. Commuter Heat Burden & Route Scoring
* **Exposed Distance:**
  $$\text{exposedDistance} = \sum (\text{segment.length} \times (1 - \text{segment.shadeFraction}))$$
* **Cumulative Heat Burden:**
  $$\text{heatBurden} = \sum (\text{segment.length} \times (1 - \text{segment.shadeFraction}) \times \text{segment.exposureMultiplier})$$
* **Route Score (Preference-Weighted):**
  - **More Shade Preference:** $20\% \times \text{Walking Time} + 80\% \times \text{Heat Burden}$
  - **Fastest Route Preference:** $75\% \times \text{Walking Time} + 25\% \times \text{Heat Burden}$

### 2. Transparent Municipal Priority Model
$$\text{Priority Score} = 0.40 \times \text{Exposure} + 0.30 \times \text{Footfall} + 0.20 \times \text{Vulnerability} + 0.10 \times \text{Feasibility}$$
Where:
- $\text{Exposure} = 100 - \text{shadePercentage}$
- All variables normalized to $0 - 100$ scale.
- **High Priority Tier:** $\text{Score} \ge 75$
- **Medium Priority Tier:** $55 \le \text{Score} < 75$
- **Low Priority Tier:** $\text{Score} < 55$

---

## 🛡️ Offline Reliability & Transparency Notice
- **Schematic Visualization**: If map tiles cannot load due to network drops, users can click **"Schematic View"** to render a clean SVG topological map of Ahmedabad's transit network.
- **Illustrative Model**: All sample coordinates and shade percentages are designed for demonstration of Metro Hacks PS-11 and clearly labeled to maintain scientific integrity.
