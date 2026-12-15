import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChefHat, Circle, Clock3, Copy, Flame, Leaf, Printer, RotateCcw, Sparkles } from 'lucide-react';

export default function RecipeCard({ recipe, onClose, onCookAnother }) {
  const [completedSteps, setCompletedSteps] = useState([]);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const toggleStep = (number) => {
    setCompletedSteps((current) => (
      current.includes(number) ? current.filter((step) => step !== number) : [...current, number]
    ));
  };

  const recipeText = [
    recipe.recipeTitle,
    recipe.tagline,
    `Cuisine: ${recipe.cuisineType} | Total: ${recipe.totalTime} | Difficulty: ${recipe.difficulty} | ${recipe.dietaryFit}`,
    `Ingredients: ${recipe.matchedIngredients.join(', ')}`,
    `Pantry staples: ${recipe.assumedPantryStaples.join(', ')}`,
    '',
    ...recipe.stepByStepInstructions.map((step) => `${step.number}. ${step.title} (${step.minutes} min): ${step.detail}`),
    '',
    `Chef tips: ${recipe.chefTips.join(' ')}`,
  ].join('\n');

  const copyRecipe = async () => {
    try {
      await navigator.clipboard.writeText(recipeText);
      setCopied(true);
      setCopyError('');
      window.setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.error('Unable to copy the recipe to the clipboard.', error);
      setCopied(false);
      setCopyError('Clipboard access is unavailable here. You can still print or save this recipe.');
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-30 flex items-end justify-center bg-black/65 p-3 backdrop-blur-md sm:items-center sm:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
        role="presentation"
      >
        <motion.article
          initial={{ opacity: 0, y: 32, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ type: 'spring', damping: 26, stiffness: 260 }}
          className="glass w-full max-w-[760px] overflow-hidden rounded-[26px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="recipe-title"
        >
          <div className="max-h-[min(90vh,900px)] overflow-y-auto ingredient-scroll">
            <header className="relative overflow-hidden border-b border-white/[0.1] px-6 pb-6 pt-7 sm:px-9 sm:pt-9">
              <div className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full bg-[#e7a74f]/10 blur-[65px]" />
              <div className="relative">
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#bdc6a5]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#d6dec1]">
                    <Sparkles size={12} /> Your kitchen, reimagined
                  </span>
                  <span className="rounded-full border border-white/10 px-3 py-1.5 text-[10px] font-semibold text-[#aaa99d]">{recipe.cuisineType}</span>
                </div>
                <h2 id="recipe-title" className="serif max-w-[620px] text-3xl leading-tight text-[#f4f0e4] sm:text-[2.55rem]">{recipe.recipeTitle}</h2>
                <p className="mt-3 max-w-[560px] text-sm leading-6 text-[#b7b7aa]">{recipe.tagline}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Badge icon={<Clock3 size={13} />} text={`${recipe.totalTime} total`} />
                  <Badge icon={<ChefHat size={13} />} text={recipe.difficulty} />
                  <Badge icon={<Leaf size={13} />} text={recipe.dietaryFit} />
                </div>
              </div>
            </header>

            <div className="grid gap-7 px-6 py-6 sm:grid-cols-[1fr_190px] sm:px-9">
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#eeecdf]">Let’s make it</h3>
                  <span className="text-[11px] text-[#929388]">{completedSteps.length}/{recipe.stepByStepInstructions.length} steps done</span>
                </div>
                <div className="space-y-2">
                  {recipe.stepByStepInstructions.map((step) => {
                    const complete = completedSteps.includes(step.number);
                    return (
                      <button
                        key={step.number}
                        type="button"
                        onClick={() => toggleStep(step.number)}
                        className={`flex w-full gap-3 rounded-xl border px-3.5 py-3 text-left transition ${
                          complete ? 'border-[#bdc6a5]/20 bg-[#bdc6a5]/[0.07]' : 'border-white/[0.08] bg-black/10 hover:border-white/20 hover:bg-white/[0.035]'
                        }`}
                        aria-pressed={complete}
                      >
                        <span className={`mt-0.5 shrink-0 ${complete ? 'text-[#bdc6a5]' : 'text-[#77796e]'}`}>
                          {complete ? <Check size={17} /> : <Circle size={17} />}
                        </span>
                        <span className="min-w-0">
                          <span className={`flex flex-wrap items-center gap-2 text-xs font-bold ${complete ? 'text-[#bdc6a5]' : 'text-[#e7e5d9]'}`}>
                            <span>{step.number.toString().padStart(2, '0')} · {step.title}</span>
                            <span className="text-[10px] font-medium text-[#919286]">{step.minutes} min</span>
                          </span>
                          <span className={`mt-1.5 block text-[11px] leading-[1.65] ${complete ? 'text-[#999d8b]' : 'text-[#aaa99e]'}`}>{step.detail}</span>
                          <span className="mt-2 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#a7ae8f]">
                            <Flame size={10} /> {step.technique}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              <aside className="space-y-3">
                <div className="rounded-2xl border border-white/[0.09] bg-black/15 p-4">
                  <p className="eyebrow mb-3">The quick read</p>
                  <div className="space-y-3">
                    <Nutrition label="Prep" value={recipe.prepTime} />
                    <Nutrition label="Cook" value={recipe.cookTime} />
                    <Nutrition label="Energy" value={`~${recipe.caloriesEstimate} kcal`} />
                  </div>
                </div>
                <div className="rounded-2xl border border-[#e7a74f]/20 bg-[#e7a74f]/[0.07] p-4">
                  <p className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-[#e9bc74]"><Sparkles size={12} /> Chef’s note</p>
                  <p className="text-[11px] leading-[1.7] text-[#c6bdab]">{recipe.chefTips[0]}</p>
                </div>
                <div className="rounded-2xl border border-white/[0.08] bg-black/10 p-4">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.13em] text-[#919286]">From your kitchen</p>
                  <p className="text-[11px] font-semibold text-[#d9d7ca]">{recipe.servings} servings</p>
                  <ul className="mt-2 space-y-1.5">
                    {recipe.ingredientAmounts.map(({ ingredient, amount }) => (
                      <li key={ingredient} className="flex justify-between gap-2 text-[10px] leading-4 text-[#c7c5b9]">
                        <span>{ingredient}</span><span className="shrink-0 text-[#9b9b8e]">{amount}</span>
                      </li>
                    ))}
                  </ul>
                  {recipe.excludedIngredients.length > 0 && (
                    <p className="mt-2 text-[10px] leading-5 text-[#d9ae77]">Skipped for dietary fit: {recipe.excludedIngredients.join(', ')}</p>
                  )}
                  <p className="mt-2 text-[10px] leading-5 text-[#8f9085]">Pantry: {recipe.assumedPantryStaples.join(', ')}</p>
                </div>
              </aside>
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.1] px-6 py-4 sm:px-9">
              <button type="button" onClick={onCookAnother} className="inline-flex items-center gap-2 rounded-full px-2 py-2 text-xs font-semibold text-[#b5b5a9] transition hover:text-white">
                <RotateCcw size={14} /> Cook another
              </button>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={copyRecipe} className="inline-flex items-center gap-2 rounded-full border border-white/[0.13] px-3.5 py-2.5 text-xs font-semibold text-[#d1d0c4] transition hover:bg-white/[0.07]">
                  {copied ? <Check size={14} /> : <Copy size={14} />}{copied ? 'Copied' : 'Copy recipe'}
                </button>
                <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-full bg-[#e7a74f] px-4 py-2.5 text-xs font-bold text-[#21190d] transition hover:bg-[#f1bd70]">
                  <Printer size={14} /> Print / Save PDF
                </button>
              </div>
            </footer>
            {copyError && <p role="status" className="px-6 pb-4 text-right text-[11px] text-[#e4ba83] sm:px-9">{copyError}</p>}
          </div>
        </motion.article>
      </motion.div>
    </AnimatePresence>
  );
}

function Badge({ icon, text }) {
  return <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.11] bg-white/[0.035] px-3 py-1.5 text-[10px] font-semibold capitalize text-[#d4d2c7]">{icon}{text}</span>;
}

function Nutrition({ label, value }) {
  return <div className="flex items-center justify-between gap-2 text-xs"><span className="text-[#929388]">{label}</span><span className="text-right font-semibold text-[#e8e5d8]">{value}</span></div>;
}
