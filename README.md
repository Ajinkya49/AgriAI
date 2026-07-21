<div align="center">

![AgriAI Banner](https://capsule-render.vercel.app/api?type=waving&color=0:16261F,100:2F5233&height=220&section=header&text=AgriAI&fontSize=72&fontColor=FFFFFF&animation=fadeIn&fontAlignY=38&desc=AI%20That%20Helps%20Farmers%20Grow%20Smarter&descAlignY=58&descSize=20&descColor=F4762B)

[![Typing SVG](https://readme-typing-svg.demolab.com/api?font=Calibri&size=20&duration=3000&pause=1000&color=2F5233&center=true&vCenter=true&width=650&lines=Snap+a+leaf%2C+get+a+diagnosis+in+seconds;Confidence-scored+%7C+Bilingual+%7C+Built+for+smallholder+farmers;Powered+by+Google+Gemini+Vision)](https://git.io/typing-svg)

AgriAI diagnoses crop leaf diseases from a photo in seconds and walks farmers through the right treatment — powered by a vision-capable AI model and a bilingual conversational advisor.

[![Live Demo](https://img.shields.io/badge/demo-live-2F5233?style=for-the-badge)](https://agriai-chatbot.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

**Live demo:** [agriai-chatbot.vercel.app](https://agriai-chatbot.vercel.app/)

</div>

---

## The Problem

Plant disease often goes undiagnosed until damage is already visible — by which point yield loss is hard to reverse. Smallholder farmers rarely have same-day access to an agronomist, so a sick crop can go untreated for days. Globally, an estimated **30% of crop yield is lost to pests and disease every year** (FAO, 2024), causing roughly **$220B in annual economic damage** (Plantwise+). Early detection, within the first 48 hours of symptoms appearing, can flip that outcome.

AgriAI puts a fast, low-cost first opinion in every farmer's pocket.

## Key Features

- 🔬 **Photo-based disease detection** — upload or snap a leaf photo and get a diagnosis in seconds
- 📊 **Confidence-scored results** — every diagnosis ships with a confidence percentage, not a bare guess
- ⚠️ **Severity flagging** — high-severity cases are flagged for urgent action
- 💊 **Treatment plans** — organic and chemical options, each with approximate cost per acre
- 💬 **Chatbot advisor** — ask follow-up questions in plain language, 24/7
- 🌐 **Bilingual support** — English and Hindi, with more languages planned
- 🧭 **Honest uncertainty** — low-confidence results route to a "consult a local expert" recommendation instead of a risky guess

## How It Works

```
Photo Upload → AI Diagnosis → Confidence Check → Severity Flag → Treatment Plan → Chatbot Follow-up
```

1. **Scan** — Farmer uploads (or takes) a photo of a crop leaf.
2. **Diagnose** — A vision-capable AI model examines visible symptoms and returns a probable disease with a confidence score.
3. **Assess** — Results are flagged by severity to help prioritize urgent cases.
4. **Treat** — The farmer receives organic and chemical treatment options with estimated costs.
5. **Ask** — A built-in chatbot answers follow-up questions in plain English or Hindi.

## Demo

<div align="center">
  <img src="docs/demo.gif" alt="AgriAI demo — upload a leaf photo and get a diagnosis" width="700" />
</div>

> Record a short screen capture of the upload → diagnosis → chatbot flow, save it as `docs/demo.gif`, and it'll render automatically here once pushed. Tools like [ScreenToGif](https://www.screentogif.com/) or [Kap](https://getkap.co/) work well for this.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, Tailwind CSS |
| Backend | FastAPI |
| AI / Diagnosis | Google Gemini Vision (multimodal image analysis) |
| Chatbot | LLM-based conversational advisor |
| Deployment | Vercel |
| Training / Evaluation Reference | [PlantVillage](https://plantvillage.psu.edu/) leaf-disease image dataset |

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.10+
- A Google Gemini API key

### Installation

```bash
# clone the repo
git clone https://github.com/Ajinkya49/AgriAI.git
cd AgriAI

# install frontend dependencies
cd frontend
npm install

# install backend dependencies
cd ../backend
pip install -r requirements.txt
```

### Environment Variables

Create a `.env.local` file in `frontend/` and a `.env` file in `backend/` — **never commit these files**, they're already covered by `.gitignore`:

```env
# backend/.env
GEMINI_API_KEY=your_api_key_here

# frontend/.env.local
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

All calls to the Gemini API are made **server-side only** — the API key is never exposed to the browser.

### Run locally

```bash
# start the backend (from /backend)
uvicorn main:app --reload

# start the frontend (from /frontend)
npm run dev
```

Visit `http://localhost:3000` to view the app.

## Project Structure

```
AgriAI/
├── frontend/           # Next.js app — UI, upload flow, chatbot widget
├── backend/            # FastAPI server — diagnosis & chat endpoints
│   ├── main.py
│   └── requirements.txt
├── docs/                # Assets, diagrams, submission materials
└── README.md
```

## Pilot Results

Early field testing with local farms in India:

| Metric | Result |
|---|---|
| Leaf scans performed | 150+ |
| Farms in pilot | 12 |
| Countries | 1 (India) |
| Pilot accuracy | ~78% (in progress) |

The model performs well on textbook symptoms but is still improving on overlapping or ambiguous damage — this is why low-confidence results are routed to a human-expert recommendation rather than a forced guess.

## Roadmap

- [ ] Expand beyond tomato & wheat to more regionally significant crops
- [ ] Improve low-confidence handling with a larger, more diverse training set
- [ ] Add more Indian languages beyond English and Hindi
- [ ] Publish an honest, third-party-reviewed accuracy evaluation
- [ ] Partner with local agricultural extension programs to reach farmers without smartphone access

## Contributing

This started as a student project built for the **1M1B Green Skills & Applied AI for Climate Action Internship**. Suggestions, issue reports, and pull requests are welcome — open an issue to discuss a change before submitting a PR.

## License

Distributed under the MIT License. See `LICENSE` for details.

## Acknowledgments

- Built as part of the **1M1B Green Skills & Applied AI for Climate Action** internship
- Disease reference data from the [PlantVillage dataset](https://plantvillage.psu.edu/)
- Diagnosis powered by **Google Gemini Vision**

## Contact

**Ajinkya** — [GitHub](https://github.com/Ajinkya49) · Project: [AgriAI](https://github.com/Ajinkya49/AgriAI)

<div align="center">

![Footer](https://capsule-render.vercel.app/api?type=waving&color=0:2F5233,100:16261F&height=120&section=footer)

</div>
