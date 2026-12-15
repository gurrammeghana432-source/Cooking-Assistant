import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChefHat, CircleHelp, Leaf, LoaderCircle, Sparkles, WifiOff } from 'lucide-react';
import confetti from 'canvas-confetti';
import IngredientInput from './components/IngredientInput.jsx';
import KitchenScene from './components/KitchenScene.jsx';
import RecipeCard from './components/RecipeCard.jsx';
import { generateLocalAIInsight, generateRecipe } from './utils/recipeEngine.js';

const DIETS = ['None', 'Vegan', 'Vegetarian', 'Keto', 'High-Protein'];
const TIME_OPTIONS = [
  { label: '15 minutes', value: '15m' },
  { label: '30 minutes', value: '30m' },
  { label: '60 minutes', value: '60m' },
];
const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Master'];

export default function App() {
  const [ingredients, setIngredients] = useState([]);
  const [dietaryRestriction, setDietaryRestriction] = useState('None');
  const [maxTime, setMaxTime] = useState('30m');
  const [skillLevel, setSkillLevel] = useState('Beginner');
  const [isGenerating, setIsGenerating] = useState(false);
  const [recipe, setRecipe] = useState(null);
  const [useLocalAI, setUseLocalAI] = useState(false);
  const [modelStatus, setModelStatus] = useState('idle');
  const [error, setError] = useState('');

  const generate = async () => {
    if (!ingredients.length || isGenerating) return;
    setError('');
    setIsGenerating(true);
    setRecipe(null);
    try {
      const nextRecipe = generateRecipe({ selectedIngredients: ingredients, dietaryRestriction, maxTime, skillLevel });
      await new Promise((resolve) => window.setTimeout(resolve, 650));
      setRecipe(nextRecipe);
      confetti({
        particleCount: 85,
        spread: 72,
        startVelocity: 29,
        origin: { x: 0.72, y: 0.56 },
        colors: ['#e7a74f', '#bdc6a5', '#f3f0e7', '#b86b4a'],
        disableForReducedMotion: true,
      });
      if (useLocalAI) {
        void generateLocalAIInsight({
          ingredients,
          dietaryRestriction,
          maxTime,
          onStatus: setModelStatus,
        }).then((tagline) => {
          if (tagline) setRecipe((current) => current && ({ ...current, tagline }));
        });
      }
    } catch (generationError) {
      console.error('Recipe generation failed.', generationError);
      setError(generationError instanceof Error ? generationError.message : 'Something went wrong while creating your recipe.');
    } finally {
      setIsGenerating(false);
    }
  };

  const closeRecipe = () => setRecipe(null);
  const cookAnother = () => {
    setRecipe(null);
    setError('');
  };

  return (
    <>
      <KitchenScene isGenerating={isGenerating} hasRecipe={Boolean(recipe)} />
      <main className="app-shell">
        <div className="mx-auto flex min-h-screen w-full max-w-[1380px] flex-col px-5 pb-9 pt-6 sm:px-8 lg:px-14">
          <header className="flex items-center justify-between gap-4">
            <a href="#" className="inline-flex items-center gap-3 text-inherit no-underline" aria-label="Gather and Simmer home">
              <span className="grid h-10 w-10 place-items-center rounded-[13px] border border-[#e7a74f]/30 bg-[#e7a74f]/10 text-[#edbd73]">
                <ChefHat size={20} />
              </span>
              <span>
                <span className="serif block text-[17px] font-semibold tracking-[0.01em] text-[#f3f0e7]">gather &amp; simmer</span>
                <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.19em] text-[#9ea095]">your kitchen companion</span>
              </span>
            </a>
            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-1.5 rounded-full border border-[#bdc6a5]/15 bg-[#bdc6a5]/[0.06] px-3 py-2 text-[10px] font-medium text-[#bec5a9] sm:inline-flex">
                <Leaf size={12} /> Works with what you have
              </span>
              <button
                type="button"
                onClick={() => setUseLocalAI((current) => !current)}
                aria-pressed={useLocalAI}
                title="Use a locally downloaded Flan-T5 model for an optional recipe tagline. Recipe generation works offline without it."
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-[10px] font-semibold transition ${
                  useLocalAI ? 'border-[#e7a74f]/35 bg-[#e7a74f]/10 text-[#e9bc74]' : 'border-white/[0.12] bg-white/[0.035] text-[#aaa99d] hover:bg-white/[0.08]'
                }`}
              >
                <Sparkles size={12} /> Local AI {useLocalAI ? 'on' : 'off'}
              </button>
            </div>
          </header>

          <div className="grid flex-1 grid-cols-1 items-center gap-9 pb-8 pt-12 lg:grid-cols-[minmax(430px,560px)_minmax(0,1fr)] lg:gap-16 lg:pb-12 lg:pt-8">
            <section className="relative z-10 max-w-[580px]">
              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-black/20 px-3 py-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#bdc6a5] shadow-[0_0_10px_#bdc6a5]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.17em] text-[#c6c7b9]">A little inspiration, served warm</span>
                </div>
                <h1 className="serif max-w-[570px] text-[clamp(2.7rem,5.1vw,4.7rem)] leading-[1.04] tracking-[-0.035em] text-[#f3f0e7]">
                  Good food starts with <span className="text-[#e7b46b]">what you have.</span>
                </h1>
                <p className="mt-5 max-w-[450px] text-[15px] leading-7 text-[#b2b2a7]">
                  Tell us what’s in your kitchen. We’ll turn those odds and ends into a dinner worth sitting down for.
                </p>
              </motion.div>

              <motion.div
                className="mt-8"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.14 }}
              >
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <label htmlFor="diet" className="sr-only">Dietary preference</label>
                  <select id="diet" value={dietaryRestriction} onChange={(event) => setDietaryRestriction(event.target.value)} className="select-dark rounded-full px-3.5 py-2 text-[11px] font-semibold">
                    {DIETS.map((diet) => <option key={diet} value={diet}>{diet === 'None' ? 'Any diet' : diet}</option>)}
                  </select>
                  <label htmlFor="time" className="sr-only">Maximum cooking time</label>
                  <select id="time" value={maxTime} onChange={(event) => setMaxTime(event.target.value)} className="select-dark rounded-full px-3.5 py-2 text-[11px] font-semibold">
                    {TIME_OPTIONS.map((time) => <option key={time.value} value={time.value}>{time.label}</option>)}
                  </select>
                  <label htmlFor="skill" className="sr-only">Cooking skill</label>
                  <select id="skill" value={skillLevel} onChange={(event) => setSkillLevel(event.target.value)} className="select-dark rounded-full px-3.5 py-2 text-[11px] font-semibold">
                    {SKILL_LEVELS.map((skill) => <option key={skill} value={skill}>{skill}</option>)}
                  </select>
                  <span className="group relative ml-auto hidden sm:inline-flex">
                    <CircleHelp size={15} className="text-[#85877c]" />
                    <span className="pointer-events-none absolute bottom-6 right-0 w-52 rounded-lg border border-white/10 bg-[#20221c] p-2.5 text-[10px] leading-5 text-[#c5c4b8] opacity-0 shadow-xl transition group-hover:opacity-100">
                      This recipe is generated in your browser. Local AI is optional; the culinary rules always work without a network or API key.
                    </span>
                  </span>
                </div>
                <IngredientInput ingredients={ingredients} onChange={setIngredients} onGenerate={generate} isGenerating={isGenerating} />
                <AnimatePresence>
                  {error && (
                    <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="mt-3 rounded-xl border border-red-300/20 bg-red-950/30 px-4 py-3 text-xs text-red-200">
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>
                {useLocalAI && modelStatus !== 'idle' && (
                  <p className="mt-3 flex items-center gap-2 text-[11px] text-[#a8aa9d]" aria-live="polite">
                    {modelStatus === 'loading' ? <LoaderCircle size={13} className="animate-spin" /> : <WifiOff size={13} />}
                    {modelStatus === 'loading' ? 'Preparing the optional local model…' : modelStatus === 'ready' ? 'Local model ready' : 'Using the instant recipe engine; local model unavailable'}
                  </p>
                )}
              </motion.div>
            </section>

            <aside className="relative hidden min-h-[430px] flex-col justify-end lg:flex" aria-hidden="true">
              <AnimatePresence mode="wait">
                {isGenerating ? (
                  <motion.div key="generating" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="glass relative mb-8 ml-auto max-w-[285px] rounded-2xl p-4">
                    <div className="flex items-center gap-3">
                      <LoaderCircle size={17} className="animate-spin text-[#e7b46b]" />
                      <div><p className="text-xs font-semibold text-[#eeeadd]">Finding the delicious in your ingredients</p><p className="mt-1 text-[10px] text-[#9ea095]">One moment, chef.</p></div>
                    </div>
                  </motion.div>
                ) : recipe ? (
                  <motion.div key="ready" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="glass relative mb-8 ml-auto max-w-[280px] rounded-2xl p-4">
                    <div className="flex items-center gap-2 text-[#d1d9bc]"><Sparkles size={15} /><span className="text-xs font-semibold">A new favorite, perhaps?</span></div>
                    <p className="serif mt-2 text-lg leading-snug text-[#f1ebdb]">{recipe.recipeTitle}</p>
                    <p className="mt-2 text-[10px] text-[#aaa99d]">{recipe.totalTime} · {recipe.cuisineType}</p>
                  </motion.div>
                ) : (
                  <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mb-8 ml-auto max-w-[235px] rounded-2xl border border-white/[0.1] bg-black/15 p-4">
                    <div className="flex items-center gap-2 text-[#d5cfbc]"><span className="text-lg">✦</span><span className="text-xs font-semibold">Your next meal is in here.</span></div>
                    <p className="mt-2 text-[11px] leading-5 text-[#999a90]">A handful of ingredients. A little imagination. Something lovely on the table.</p>
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="ml-auto flex items-center gap-2 pr-1 text-[10px] font-medium text-[#777a6e]">
                <span className="h-px w-8 bg-white/15" /> Your virtual kitchen <span className="h-px w-8 bg-white/15" />
              </div>
            </aside>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-4 text-[10px] text-[#77796f]">
            <span>Made for curious cooks &amp; nearly-empty fridges.</span>
            <span className="inline-flex items-center gap-1.5"><Leaf size={11} /> Your ingredients stay right here in your browser.</span>
          </footer>
        </div>
      </main>
      {recipe && <RecipeCard recipe={recipe} onClose={closeRecipe} onCookAnother={cookAnother} />}
    </>
  );
}
