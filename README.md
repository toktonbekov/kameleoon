# A/B Test Statistics Chart

Interactive line chart for visualizing A/B test statistics with conversion rate display.

## 🚀 Demo

The project can be published on GitHub Pages. After deployment, it will be available at: `https://your-username.github.io/kameleoon/`

**What is GitHub Pages?** It's a free hosting service from GitHub that allows you to publish static websites directly from your repository. This creates a "live demo" - a working version of your application that anyone can access via a URL in their browser.

**Note:** Replace `your-username` with your GitHub username in `vite.config.ts` (the `base` parameter) and in the URL.

## 📋 Features

### Chosen Visualization Library
**Recharts 2.10.3** - A composable charting library built on React components. Chosen for its:
- Easy integration with React
- Rich set of chart components
- Customizable styling
- Built-in interactivity (tooltips, animations)
- TypeScript support

### Implemented Features:
- ✅ Conversion rate (conversionRate) chart for all variations as percentages
- ✅ Interactive tooltip with vertical line on hover
- ✅ At least one variation must always be selected
- ✅ Automatic X and Y axis adaptation when toggling variations
- ✅ All values displayed as percentages
- ✅ Responsive design for screens from 671px to 1300px
- ✅ Variation selector (checkboxes)
- ✅ Toggle between daily and weekly periods (Day / Week selector)

### Bonus Features:
- ✅ Zoom / Reset zoom (works only when Period = Day)
  - Zoom in/out buttons
  - Mouse wheel zoom
  - Pan (drag left-right after zooming)
- ✅ Line style selector (Line, Smooth, Area)
- ✅ Light / Dark theme toggle
- ✅ Export chart to PNG

## 🛠 Tech Stack

- **React 18** - UI library
- **TypeScript** - type safety
- **Recharts 2.10.3** - chart visualization library
- **Tailwind CSS 3.3.6** - component styling
- **Vite 5** - build tool
- **date-fns 2.30.0** - date manipulation

## 📦 Local Setup Instructions

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation Steps

1. Clone the repository:
```bash
git clone https://github.com/your-username/kameleoon.git
cd kameleoon
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Additional Commands

**Build for production:**
```bash
npm run build
```
Built files will be in the `dist/` folder

**Preview production build:**
```bash
npm run preview
```

**Deploy to GitHub Pages:**
```bash
npm run deploy
```
This will build the project and publish it to GitHub Pages at `https://your-username.github.io/kameleoon/`

## 📁 Project Structure

```
kameleoon/
├── data.json              # Chart data
├── src/
│   ├── components/
│   │   ├── Chart.tsx      # Chart component
│   │   ├── Controls.tsx   # Controls component
│   │   └── CustomTooltip.tsx # Custom tooltip
│   ├── utils/
│   │   └── dataProcessor.ts # Data processing
│   ├── types.ts           # TypeScript types
│   ├── App.tsx            # Main component
│   ├── main.tsx           # Entry point
│   └── index.css          # Global styles
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

## 🎨 Usage

### Variation Selection
Use checkboxes to select variations you want to display on the chart. At least one variation must be selected.

### Period Toggle
Select "Day" or "Week" to aggregate data.

### Line Styles
- **Line** - straight lines
- **Smooth** - curved smooth lines
- **Area** - filled areas under lines

### Zoom
- **Works only when Period = Day**
- Use ➕ and ➖ buttons to zoom in/out
- 🔄 button resets zoom
- Mouse wheel scrolling for zoom (scroll up - zoom in, scroll down - zoom out)
- After zooming, you can pan the chart left-right by holding left mouse button and dragging

### Theme
Toggle between light and dark theme using the 🌙/☀️ button

### Export
Click "📥 Export PNG" to save the current chart as PNG.

## 📊 Data Format

Data should be in JSON format:

```json
{
  "variations": [
    { "name": "Original" },
    { "id": 10001, "name": "Variation A" },
    { "id": 10002, "name": "Variation B" }
  ],
  "data": [
    {
      "date": "2025-01-01",
      "visits": { "0": 1866, "10001": 1240 },
      "conversions": { "0": 158, "10001": 99 }
    }
  ]
}
```

Conversion rate is calculated using the formula:
```
conversionRate = (conversions / visits) * 100
```

## 🎯 Implemented Requirements

- ✅ React + TypeScript
- ✅ Recharts for visualization
- ✅ Tailwind CSS for styling
- ✅ Responsive design (671px - 1300px)
- ✅ All core features
- ✅ All bonus features
- ✅ GitHub Pages deployment

## 📝 License

MIT

## 👤 Author

Created for Kameleoon test assignment
