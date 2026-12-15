import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Lightbulb, Plus, RotateCcw, Sparkles, X } from 'lucide-react';

const PANTRY_GROUPS = [
  { title: 'Proteins', items: ['Chicken', 'Eggs', 'Tofu', 'Chickpeas'] },
  { title: 'Vegetables', items: ['Spinach', 'Tomatoes', 'Mushrooms', 'Zucchini'] },
  { title: 'Carbs / grains', items: ['Rice', 'Pasta', 'Potatoes', 'Quinoa'] },
  { title: 'Dairy / oils', items: ['Parmesan', 'Butter', 'Olive oil', 'Coconut milk'] },
  { title: 'Spices / herbs', items: ['Garlic', 'Paprika', 'Basil', 'Cumin'] },
];

const INSPIRATION_PRESETS = [
  ['Chickpeas', 'Spinach', 'Tomatoes', 'Garlic', 'Cumin'],
  ['Pasta', 'Mushrooms', 'Spinach', 'Parmesan', 'Garlic'],
  ['Rice', 'Eggs', 'Carrots', 'Scallions', 'Soy sauce'],
  ['Potatoes', 'Chickpeas', 'Tomatoes', 'Coconut milk', 'Curry powder'],
];

export default function IngredientInput({ ingredients, onChange, onGenerate, isGenerating }) {
  const [draft, setDraft] = useState('');
  const normalizedIngredients = ingredients.map((item) => item.toLowerCase());

  const addIngredient = (value) => {
    const cleaned = value.trim().replace(/,+$/, '').trim();
    if (!cleaned || normalizedIngredients.includes(cleaned.toLowerCase())) return;
    onChange([...ingredients, cleaned]);
    setDraft('');
  };

  const handleInputKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addIngredient(draft);
    } else if (event.key === 'Backspace' && !draft && ingredients.length) {
      onChange(ingredients.slice(0, -1));
    }
  };

  const inspireMe = () => {
    const available = INSPIRATION_PRESETS.filter((preset) =>
      preset.some((item) => !normalizedIngredients.includes(item.toLowerCase())),
    );
    const selected = available[Math.floor(Math.random() * available.length)] || INSPIRATION_PRESETS[0];
    onChange([...new Set([...ingredients, ...selected])]);
  };

  return (
    <section className="glass rounded-[22px] p-5 sm:p-6" aria-label="Your ingredients">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow mb-1">What’s in your kitchen?</p>
          <p className="text-sm text-[#b8b8ac]">Start with what you have. We’ll take it from there.</p>
        </div>
        <button
          type="button"
          onClick={inspireMe}
          className="inline-flex items-center gap-2 rounded-full border border-[#e7a74f]/35 bg-[#e7a74f]/10 px-3.5 py-2 text-xs font-semibold text-[#f0c77f] transition hover:bg-[#e7a74f]/20"
        >
          <Lightbulb size={14} /> Inspire me
        </button>
      </div>

      <div className="min-h-[65px] rounded-xl border border-white/[0.12] bg-black/20 px-3 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {ingredients.map((ingredient) => (
            <motion.span
              layout
              key={ingredient.toLowerCase()}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#bdc6a5]/20 bg-[#bdc6a5]/10 py-1.5 pl-3 pr-2 text-xs font-medium text-[#dce2cd]"
            >
              {ingredient}
              <button
                type="button"
                aria-label={`Remove ${ingredient}`}
                onClick={() => onChange(ingredients.filter((item) => item.toLowerCase() !== ingredient.toLowerCase()))}
                className="rounded-full p-0.5 text-[#b8b8ac] transition hover:bg-white/10 hover:text-white"
              >
                <X size={12} />
              </button>
            </motion.span>
          ))}
          <div className="flex min-w-[170px] flex-1 items-center gap-2 px-1">
            <Plus size={15} className="shrink-0 text-[#9ea18f]" />
            <input
              value={draft}
              onChange={(event) => {
                if (event.target.value.includes(',')) {
                  const [first, ...rest] = event.target.value.split(',');
                  addIngredient(first);
                  setDraft(rest.join(',').trim());
                } else {
                  setDraft(event.target.value);
                }
              }}
              onKeyDown={handleInputKeyDown}
              placeholder={ingredients.length ? 'Add another ingredient…' : 'Type an ingredient and press Enter'}
              aria-label="Add an ingredient"
              className="w-full min-w-0 bg-transparent py-1 text-sm text-[#f3f0e7] placeholder:text-[#85877c] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {PANTRY_GROUPS.map((group) => (
          <div key={group.title} className="flex flex-wrap items-center gap-2">
            <span className="w-[105px] shrink-0 text-[10px] font-semibold uppercase tracking-[0.13em] text-[#85877c]">{group.title}</span>
            <div className="flex flex-wrap gap-1.5">
              {group.items.map((item) => {
                const added = normalizedIngredients.includes(item.toLowerCase());
                return (
                  <button
                    key={item}
                    type="button"
                    disabled={added}
                    onClick={() => addIngredient(item)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] transition ${
                      added
                        ? 'border-[#bdc6a5]/20 bg-[#bdc6a5]/10 text-[#aeb69a]/60'
                        : 'border-white/[0.1] bg-white/[0.025] text-[#bfc0b6] hover:border-white/25 hover:bg-white/[0.08] hover:text-white'
                    }`}
                  >
                    {added ? '✓ ' : '+ '}{item}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.09] pt-4">
        <button
          type="button"
          onClick={() => onChange([])}
          disabled={!ingredients.length}
          className="inline-flex items-center gap-1.5 text-xs text-[#9ea095] transition hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw size={13} /> Clear all
        </button>
        <button
          type="button"
          onClick={onGenerate}
          disabled={!ingredients.length || isGenerating}
          className="group inline-flex items-center gap-2 rounded-full bg-[#e7a74f] px-5 py-3 text-sm font-bold text-[#21190d] shadow-[0_8px_30px_rgba(231,167,79,0.16)] transition hover:-translate-y-0.5 hover:bg-[#f1bd70] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0"
        >
          <Sparkles size={16} />
          {isGenerating ? 'Stirring things up…' : 'Find my recipe'}
          {!isGenerating && <ArrowUpRight size={16} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}
        </button>
      </div>
    </section>
  );
}
